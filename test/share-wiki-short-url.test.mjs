import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

import worker from '../src/index.js'
import { saltPw } from '../src/helper.js'
import { generateCircleToken, generateShareToken, isCanonicalShareToken } from '../src/storage_driver.mjs'
import { loadPublicCircleView } from '../src/account_data.mjs'
import { getBaseCss } from '../src/styles/base.css.js'
import { HTML } from '../src/templates/base.js'

function createSqliteD1() {
    const sqlite = new DatabaseSync(':memory:')
    for (const file of [
        'notes_d1.sql',
        'notes_registry.sql',
        'note_history.sql',
        'note_history_meta.sql',
        'note_stats.sql',
        'note_annotations.sql',
    ]) {
        sqlite.exec(readFileSync(new URL(`../schema/${file}`, import.meta.url), 'utf8'))
    }
    const wrapStmt = (sql, boundArgs = []) => ({
        _sql: sql,
        _args: boundArgs,
        bind(...args) {
            return wrapStmt(sql, args)
        },
        async first() {
            return sqlite.prepare(sql).get(...boundArgs) ?? null
        },
        async all() {
            return { results: sqlite.prepare(sql).all(...boundArgs) }
        },
        async run() {
            const info = sqlite.prepare(sql).run(...boundArgs)
            return { success: true, meta: { changes: Number(info?.changes ?? 0) } }
        },
    })
    return {
        sqlite,
        prepare(sql) {
            return wrapStmt(sql)
        },
        async batch(statements) {
            sqlite.exec('BEGIN IMMEDIATE')
            try {
                const out = []
                for (const stmt of statements) {
                    const info = sqlite.prepare(stmt._sql).run(...stmt._args)
                    out.push({ success: true, meta: { changes: Number(info?.changes ?? 0) }, results: [] })
                }
                sqlite.exec('COMMIT')
                return out
            } catch (err) {
                sqlite.exec('ROLLBACK')
                throw err
            }
        },
    }
}

function createHarness() {
    const notesKv = new Map()
    const shareKv = new Map()
    const db = createSqliteD1()
    const env = {
        SCN_STORAGE_DRIVER: 'd1',
        SCN_SECRET: 'wiki-short-url-secret',
        SCN_SALT: 'wiki-short-url-salt',
        NOTES: {
            getWithMetadata: async (key) => notesKv.get(key) || { value: null, metadata: null },
            put: async (key, value, opts = {}) => notesKv.set(key, { value, metadata: opts.metadata || {} }),
            delete: async (key) => notesKv.delete(key),
            list: async () => ({
                keys: Array.from(notesKv.entries()).map(([name, item]) => ({ name, metadata: item.metadata })),
                list_complete: true,
            }),
        },
        SHARE: {
            get: async (key) => shareKv.get(key) || null,
            put: async (key, value) => shareKv.set(key, value),
            delete: async (key) => shareKv.delete(key),
        },
        NOTES_DB: db,
        NOTE_HISTORY_DB: db,
    }
    const ctx = { waitUntil: () => {} }
    return { env, ctx, db }
}

function cleanupGlobals() {
    for (const k of ['SCN_STORAGE_DRIVER', 'SCN_SECRET', 'SCN_SALT', 'NOTES', 'SHARE', 'NOTES_DB', 'NOTE_HISTORY_DB']) {
        delete globalThis[k]
    }
}

test('generateShareToken emits 6-char alphanumeric short tokens while keeping 22-char tokens valid', () => {
    for (let i = 0; i < 25; i += 1) {
        const tok = generateShareToken()
        assert.match(tok, /^[A-Za-z0-9]{6}$/)
        assert.equal(isCanonicalShareToken(tok), true)
    }
    assert.equal(isCanonicalShareToken('geilm1csAmQuhldLBFcHrw'), true)
})

test('wiki share pages expose back-to-edit link by default and password prompt + editUrl when pw is set', async () => {
    const { env, ctx, db } = createHarness()
    globalThis.SCN_SALT = env.SCN_SALT

    try {
        // 1. Publish an open (passwordless) wiki note via API -> mints 6-char short URL
        const pubRes = await worker.fetch(new Request('https://wiki.david888.com/api/open-wiki-page', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: '# Open Wiki Page', share: true }),
        }), env, ctx)
        assert.equal(pubRes.status, 200)
        const pubJson = await pubRes.json()
        const shareSlug = pubJson.data.shareUrl.split('/share/')[1]
        assert.match(shareSlug, /^[A-Za-z0-9]{6}$/)

        // Anonymous human (no cookies) visiting /share/:shareId sees the bottom-left Edit link back to /open-wiki-page
        const openShareRes = await worker.fetch(new Request(`https://wiki.david888.com/share/${shareSlug}`), env, ctx)
        assert.equal(openShareRes.status, 200)
        const openHtml = await openShareRes.text()
        assert.match(openHtml, /href="\/open-wiki-page"[^>]*readonly-edit-link/)
        assert.match(openHtml, /"path":"open-wiki-page"/)

        // 2. Existing 22-char share URL still resolves and offers back-to-edit for passwordless wiki note
        db.sqlite.prepare('INSERT INTO notes (path, content, metadata, updated_at) VALUES (?, ?, ?, ?)').run(
            'legacy-22-wiki',
            '# Legacy 22',
            JSON.stringify({ share: true, shareSlug: 'geilm1csAmQuhldLBFcHrw', shareId: 'geilm1csAmQuhldLBFcHrw', noteUid: 'uid-22', metaVersion: 1 }),
            1000,
        )
        db.sqlite.prepare('INSERT INTO share_token_registry (share_id, target_path, note_uid, is_csprng_v1, created_at) VALUES (?, ?, ?, 1, ?)').run(
            'geilm1csAmQuhldLBFcHrw', 'legacy-22-wiki', 'uid-22', 1000,
        )
        db.sqlite.prepare('INSERT INTO shares (share_id, path, created_at) VALUES (?, ?, ?)').run('geilm1csAmQuhldLBFcHrw', 'legacy-22-wiki', 1000)

        const legacy22Res = await worker.fetch(new Request('https://wiki.david888.com/share/geilm1csAmQuhldLBFcHrw'), env, ctx)
        assert.equal(legacy22Res.status, 200)
        const legacy22Html = await legacy22Res.text()
        assert.match(legacy22Html, /href="\/legacy-22-wiki"[^>]*readonly-edit-link/)

        // 3. Edit-password protected note hides direct path in HTML but renders #readonly-edit-btn and returns editUrl upon auth
        const pwHash = await saltPw('wiki-edit-pass')
        db.sqlite.prepare('INSERT INTO notes (path, content, metadata, updated_at) VALUES (?, ?, ?, ?)').run(
            'locked-wiki-slug',
            '# Locked Wiki',
            JSON.stringify({ share: true, shareSlug: 'Lock66', shareId: 'Lock66', noteUid: 'uid-lock', metaVersion: 1, pw: pwHash }),
            1000,
        )
        db.sqlite.prepare('INSERT INTO share_token_registry (share_id, target_path, note_uid, is_csprng_v1, created_at) VALUES (?, ?, ?, 1, ?)').run(
            'Lock66', 'locked-wiki-slug', 'uid-lock', 1000,
        )
        db.sqlite.prepare('INSERT INTO shares (share_id, path, created_at) VALUES (?, ?, ?)').run('Lock66', 'locked-wiki-slug', 1000)

        const lockedShareRes = await worker.fetch(new Request('https://wiki.david888.com/share/Lock66'), env, ctx)
        assert.equal(lockedShareRes.status, 200)
        const lockedHtml = await lockedShareRes.text()
        assert.equal(lockedHtml.includes('locked-wiki-slug'), false)
        assert.match(lockedHtml, /id="readonly-edit-btn"/)

        const authRes = await worker.fetch(new Request('https://wiki.david888.com/share/Lock66/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ passwd: 'wiki-edit-pass' }),
        }), env, ctx)
        assert.equal(authRes.status, 200)
        const authJson = await authRes.json()
        assert.equal(authJson.data.role, 'edit')
        assert.equal(authJson.data.editUrl, '/locked-wiki-slug')
        assert.equal(authJson.data.path, 'locked-wiki-slug')

        // 4. Pre-reveal burn-after-reading interstitial still omits edit link and secret path
        db.sqlite.prepare('INSERT INTO notes (path, content, metadata, updated_at) VALUES (?, ?, ?, ?)').run(
            'burn-wiki-slug',
            '# Burn Secret',
            JSON.stringify({ share: true, shareSlug: 'Burn66', shareId: 'Burn66', noteUid: 'uid-burn', metaVersion: 1, shareMode: 'burn' }),
            1000,
        )
        db.sqlite.prepare('INSERT INTO share_token_registry (share_id, target_path, note_uid, is_csprng_v1, created_at) VALUES (?, ?, ?, 1, ?)').run(
            'Burn66', 'burn-wiki-slug', 'uid-burn', 1000,
        )
        db.sqlite.prepare('INSERT INTO shares (share_id, path, created_at) VALUES (?, ?, ?)').run('Burn66', 'burn-wiki-slug', 1000)

        const burnRes = await worker.fetch(new Request('https://wiki.david888.com/share/Burn66'), env, ctx)
        assert.equal(burnRes.status, 200)
        const burnHtml = await burnRes.text()
        assert.equal(burnHtml.includes('burn-wiki-slug'), false)
        assert.doesNotMatch(burnHtml, /readonly-edit-link/)
        assert.doesNotMatch(burnHtml, /id="readonly-edit-btn"/)

        // 5. Expiring, unlocked timelock, and deadman-released vault shares do NOT leak edit path or Edit link to visitors
        const futureTs = Math.floor(Date.now() / 1000) + 3600
        const pastTs = Math.floor(Date.now() / 1000) - 3600
        for (const [slug, token, meta] of [
            ['expiring-vault-slug', 'Exp666', { share: true, shareSlug: 'Exp666', shareId: 'Exp666', noteUid: 'uid-exp', metaVersion: 1, shareMode: 'standard', shareExpiresAt: futureTs }],
            ['timelock-unlocked-slug', 'Tlk666', { share: true, shareSlug: 'Tlk666', shareId: 'Tlk666', noteUid: 'uid-tlk', metaVersion: 1, shareMode: 'timelock', shareUnlockAt: pastTs }],
            ['deadman-released-slug', 'Ded666', { share: true, shareSlug: 'Ded666', shareId: 'Ded666', noteUid: 'uid-ded', metaVersion: 1, shareMode: 'deadman', sharePulseDueAt: pastTs }],
        ]) {
            db.sqlite.prepare('INSERT INTO notes (path, content, metadata, updated_at) VALUES (?, ?, ?, ?)').run(slug, `# Vault ${token}`, JSON.stringify(meta), 1000)
            db.sqlite.prepare('INSERT INTO share_token_registry (share_id, target_path, note_uid, is_csprng_v1, created_at) VALUES (?, ?, ?, 1, ?)').run(token, slug, meta.noteUid, 1000)
            db.sqlite.prepare('INSERT INTO shares (share_id, path, created_at) VALUES (?, ?, ?)').run(token, slug, 1000)

            const vRes = await worker.fetch(new Request(`https://wiki.david888.com/share/${token}`), env, ctx)
            assert.equal(vRes.status, 200)
            const vHtml = await vRes.text()
            assert.equal(vHtml.includes(slug), false, `${slug} must not leak edit path to share visitor`)
            assert.doesNotMatch(vHtml, /readonly-edit-link/)
        }

        // 6. Anonymous GET /:path and collaborator edits on existing unprotected notes never mint cn_author_*, while initial creation POST /:path does
        const anonGetRes = await worker.fetch(new Request('https://wiki.david888.com/open-wiki-page'), env, ctx)
        assert.equal(anonGetRes.status, 200)
        assert.equal((anonGetRes.headers.get('set-cookie') || '').includes('cn_author_'), false)

        const editExistingForm = new FormData()
        editExistingForm.set('t', '# Collaborator Edit')
        const editExistingRes = await worker.fetch(new Request('https://wiki.david888.com/open-wiki-page', {
            method: 'POST',
            body: editExistingForm,
        }), env, ctx)
        assert.equal(editExistingRes.status, 200)
        assert.equal((editExistingRes.headers.get('set-cookie') || '').includes('cn_author_'), false)

        const createForm = new FormData()
        createForm.set('t', '# Brand New Creator Note')
        createForm.set('share', 'true')
        const createRes = await worker.fetch(new Request('https://wiki.david888.com/brand-new-wiki-note', {
            method: 'POST',
            body: createForm,
        }), env, ctx)
        assert.equal(createRes.status, 200)
        assert.match(createRes.headers.get('set-cookie') || '', /cn_author_/)
    } finally {
        cleanupGlobals()
    }
})

test('generateCircleToken stays >=16 chars and loadPublicCircleView rejects 6-char tokens', async () => {
    const circleTok = generateCircleToken()
    assert.match(circleTok, /^[A-Za-z0-9_-]{16,128}$/)
    const shortRes = await loadPublicCircleView({ publicToken: 'AbC123' })
    assert.deepEqual(shortRes, { found: false })
})

test('footer horizontal overflow renders clickable left/right scroll buttons and vertical wheel-to-horizontal scroll', () => {
    const css = getBaseCss()
    assert.match(css, /\.scroll-indicator-arrow\.show\s*\{[^}]*pointer-events:\s*auto/)
    const baseSource = readFileSync(new URL('../src/templates/base.js', import.meta.url), 'utf8')
    assert.match(baseSource, /createScrollButton\('prev'\)/)
    assert.match(baseSource, /createScrollButton\('next'\)/)
    assert.match(baseSource, /container\.scrollBy\(\{\s*left:\s*dir \* step/)
    assert.match(baseSource, /container\.addEventListener\('wheel'/)
})

test('author preview banner only renders when Seal or expiration is active, not on standard share notes', () => {
    const standardHtml = HTML({
        lang: 'zh-TW',
        title: 'Standard Share',
        content: '# Hello',
        isEdit: false,
        path: 'std1',
        shareId: 'Std666',
        ext: { isAuthor: true, shareMode: 'standard', sharePath: '/share/Std666' },
    })
    assert.doesNotMatch(standardHtml, /<div class="share-author-preview-banner">/)

    const burnHtml = HTML({
        lang: 'zh-TW',
        title: 'Burn Share',
        content: '# Secret',
        isEdit: false,
        path: 'brn1',
        shareId: 'Brn666',
        ext: { isAuthor: true, shareMode: 'burn', shareBurnAfterReading: true, sharePath: '/share/Brn666' },
    })
    assert.match(burnHtml, /<div class="share-author-preview-banner">/)

    const expiringHtml = HTML({
        lang: 'zh-TW',
        title: 'Expiring Share',
        content: '# Expiring',
        isEdit: false,
        path: 'exp1',
        shareId: 'Exp666',
        ext: { isAuthor: true, shareMode: 'standard', shareExpiresAt: Math.floor(Date.now() / 1000) + 3600, sharePath: '/share/Exp666' },
    })
    assert.match(expiringHtml, /<div class="share-author-preview-banner">/)
})

test('autosave, image insert, tab-hide sync, and Cmd+S handle Turnstile and never falsely mark savedContent', () => {
    const baseSource = readFileSync(new URL('../src/templates/base.js', import.meta.url), 'utf8')
    const toolbarSource = readFileSync(new URL('../static/js/markdown-toolbar.mjs', import.meta.url), 'utf8')

    // 1. HTTPS clearance checks actual cookie rather than stale sessionStorage alone
    assert.match(baseSource, /function hasTurnstileClearance\(\)[\s\S]*window\.location\?\.protocol === 'https:'/)
    // 2. Autosave and Cmd+S prompt Turnstile when needed instead of silently failing
    assert.match(baseSource, /canAutoPrompt[\s\S]*openTurnstileVerificationModal\(\)/)
    assert.match(baseSource, /if \(APP_STATE\.isPublished\) \{\s*saveCurrentNote\(\{ showBlocked: true \}\)/)
    // 3. visibilitychange uses verified saveCurrentNote instead of blind sendBeacon + savedContent = content
    assert.match(baseSource, /if \(!isPageHide\) \{\s*saveCurrentNote\(\{ showBlocked: false, keepalive: true \}\)/)
    const flushBlock = baseSource.match(/const flushPendingCloudSync = [\s\S]*?document\.addEventListener\('visibilitychange'/)?.[0] || ''
    assert.doesNotMatch(flushBlock, /savedContent\s*=\s*content/)
    // 4. Image insertion triggers immediate cloud autosave in both base.js and markdown-toolbar.mjs
    assert.match(baseSource, /triggerCloudAutosaveSoon\(150\)/)
    assert.match(toolbarSource, /window\.uploadImageToR2/)
    assert.match(toolbarSource, /window\.__triggerCloudAutosaveSoon\(150\)/)
})
