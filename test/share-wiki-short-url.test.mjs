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

test('open Wiki /share/:shareId exposes note_path in Accept: text/markdown, REST /api/shares/:shareId, and MCP, while protected/vault shares stay isolated', async () => {
    const { env, ctx } = createHarness()
    try {
        // 1. Open Wiki note (created via REST API so D1 + share registry are authoritative)
        const createOpenRes = await worker.fetch(new Request('https://wiki.david888.com/api/open-wiki-doc', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: '# Open Wiki\nInitial body', share: true }),
        }), env, ctx)
        assert.equal(createOpenRes.status, 200)
        const openShareId = (await createOpenRes.json()).data.shareUrl.split('/share/')[1]

        // 2. Expiring (vault-restricted) note
        const createExpRes = await worker.fetch(new Request('https://wiki.david888.com/api/expiring-secret', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: '# Expiring Secret', share: true, shareExpiresIn: '1h' }),
        }), env, ctx)
        assert.equal(createExpRes.status, 200)
        const expShareId = (await createExpRes.json()).data.shareUrl.split('/share/')[1]

        // Accept: text/markdown exposes note_path & edit_url for open Wiki share
        const openMdRes = await worker.fetch(new Request(`https://wiki.david888.com/share/${openShareId}`, {
            headers: { Accept: 'text/markdown' },
        }), env, ctx)
        assert.equal(openMdRes.status, 200)
        const openMd = await openMdRes.text()
        assert.match(openMd, /note_path:\s*"?open-wiki-doc"?/)
        assert.match(openMd, /edit_url:\s*"?https:\/\/wiki\.david888\.com\/open-wiki-doc"?/)

        // Accept: text/markdown omits note_path & edit_url for expiring/vault share
        const expMdRes = await worker.fetch(new Request(`https://wiki.david888.com/share/${expShareId}`, {
            headers: { Accept: 'text/markdown' },
        }), env, ctx)
        assert.equal(expMdRes.status, 200)
        const expMd = await expMdRes.text()
        assert.doesNotMatch(expMd, /note_path:/)
        assert.doesNotMatch(expMd, /expiring-secret/)

        // GET /api/shares/:shareId resolves open Wiki share
        const apiGetOpen = await worker.fetch(new Request(`https://wiki.david888.com/api/shares/${openShareId}`), env, ctx)
        assert.equal(apiGetOpen.status, 200)
        const apiGetOpenJson = await apiGetOpen.json()
        assert.equal(apiGetOpenJson.err, 0)
        assert.equal(apiGetOpenJson.data.editable, true)
        assert.equal(apiGetOpenJson.data.path, 'open-wiki-doc')
        assert.equal(apiGetOpenJson.data.editUrl, 'https://wiki.david888.com/open-wiki-doc')

        // GET /api/shares/:shareId hides path for expiring/vault share
        const apiGetExp = await worker.fetch(new Request(`https://wiki.david888.com/api/shares/${expShareId}`), env, ctx)
        assert.equal(apiGetExp.status, 200)
        const apiGetExpJson = await apiGetExp.json()
        assert.equal(apiGetExpJson.data.editable, false)
        assert.equal(apiGetExpJson.data.path, undefined)

        // POST /api/shares/:shareId appends directly to open Wiki share
        const apiPostOpen = await worker.fetch(new Request(`https://wiki.david888.com/api/shares/${openShareId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ append: true, text: 'Appended via REST shareId' }),
        }), env, ctx)
        assert.equal(apiPostOpen.status, 200)
        const afterRest = await (await worker.fetch(new Request('https://wiki.david888.com/api/open-wiki-doc'), env, ctx)).text()
        assert.match(afterRest, /Initial body/)
        assert.match(afterRest, /Appended via REST shareId/)

        // POST /api/shares/:shareId blocks non-author edits on expiring/vault share
        const apiPostExp = await worker.fetch(new Request(`https://wiki.david888.com/api/shares/${expShareId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ append: true, text: 'Should be blocked' }),
        }), env, ctx)
        assert.equal(apiPostExp.status, 403)

        // MCP read_note & append_note accept full /share/<shareId> URL
        const mcpReadRes = await worker.fetch(new Request('https://wiki.david888.com/mcp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 1,
                method: 'tools/call',
                params: {
                    name: 'read_note',
                    arguments: { path: `https://wiki.david888.com/share/${openShareId}` },
                },
            }),
        }), env, ctx)
        assert.equal(mcpReadRes.status, 200)
        const mcpReadJson = await mcpReadRes.json()
        const mcpReadText = mcpReadJson.result?.content?.[0]?.text || ''
        assert.match(mcpReadText, /\*Note Path:\* open-wiki-doc/)
        assert.match(mcpReadText, /\*Edit URL:\* https:\/\/wiki\.david888\.com\/open-wiki-doc/)

        const mcpAppendRes = await worker.fetch(new Request('https://wiki.david888.com/mcp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 2,
                method: 'tools/call',
                params: {
                    name: 'append_note',
                    arguments: {
                        share_url: `https://wiki.david888.com/share/${openShareId}`,
                        text: 'Appended via MCP share_url',
                    },
                },
            }),
        }), env, ctx)
        assert.equal(mcpAppendRes.status, 200)
        const mcpAppendJson = await mcpAppendRes.json()
        assert.equal(mcpAppendJson.result?.isError, false)
        const afterMcp = await (await worker.fetch(new Request('https://wiki.david888.com/api/open-wiki-doc'), env, ctx)).text()
        assert.match(afterMcp, /Appended via MCP share_url/)

        // MCP append_note blocks expiring/vault share
        const mcpAppendExpRes = await worker.fetch(new Request('https://wiki.david888.com/mcp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 3,
                method: 'tools/call',
                params: {
                    name: 'append_note',
                    arguments: {
                        share_id: expShareId,
                        text: 'Blocked via MCP',
                    },
                },
            }),
        }), env, ctx)
        const mcpAppendExpJson = await mcpAppendExpRes.json()
        assert.equal(mcpAppendExpJson.result?.isError, true)
    } finally {
        cleanupGlobals()
    }
})

test('share footer consolidates Recent Share Links and My Space into the rightmost Passkey dropdown without duplicate middle buttons', async () => {
    const { env, ctx } = createHarness()
    try {
        const createRes = await worker.fetch(new Request('https://wiki.david888.com/api/footer-merge-note', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: '# Footer Merge Test', share: true }),
        }), env, ctx)
        assert.equal(createRes.status, 200)
        const shareId = (await createRes.json()).data.shareUrl.split('/share/')[1]

        const res = await worker.fetch(new Request(`https://wiki.david888.com/share/${shareId}`), env, ctx)
        assert.equal(res.status, 200)
        const html = await res.text()

        // Consolidated dropdown exists on the far right with #footer-passkey-btn and #share-history-btn inside
        assert.match(html, /id="footer-passkey-dropdown"/)
        assert.match(html, /id="footer-passkey-btn"/)
        assert.match(html, /id="share-history-btn" class="share-history-trigger dropdown-item dropdown-item-rich"/)
        // No duplicate standalone "紀錄" or "我的空間" toolbar button labels in the middle footer bar
        assert.doesNotMatch(html, /<span class="toolbar-button-label">紀錄<\/span>/)
        assert.doesNotMatch(html, /<span class="toolbar-button-label">我的空間<\/span>/)
        // Circle picker modal uses inline SVG close icon instead of raw Unicode ✕ (which renders as tofu in some fonts)
        const pickerSource = readFileSync(new URL('../static/js/account-circle-picker.mjs', import.meta.url), 'utf8')
        assert.doesNotMatch(pickerSource, /textContent\s*=\s*'✕'/)
        assert.match(pickerSource, /<svg[^>]*><line x1="18" y1="6" x2="6" y2="18"><\/line>/)

        // /share/:shareId/edit redirects directly to /<path> for open Wiki notes, and back to /share/:shareId for protected notes
        const openEditRes = await worker.fetch(new Request(`https://wiki.david888.com/share/${shareId}/edit`, { redirect: 'manual' }), env, ctx)
        assert.equal(openEditRes.status, 302)
        assert.equal(openEditRes.headers.get('Location'), 'https://wiki.david888.com/footer-merge-note')

        const createPwRes = await worker.fetch(new Request('https://wiki.david888.com/api/locked-edit-note', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: '# Locked', share: true, pw: 'secret123' }),
        }), env, ctx)
        assert.equal(createPwRes.status, 200)
        const pwShareId = (await createPwRes.json()).data.shareUrl.split('/share/')[1]
        const pwEditRes = await worker.fetch(new Request(`https://wiki.david888.com/share/${pwShareId}/edit`, { redirect: 'manual' }), env, ctx)
        assert.equal(pwEditRes.status, 302)
        assert.equal(pwEditRes.headers.get('Location'), `https://wiki.david888.com/share/${pwShareId}`)
    } finally {
        cleanupGlobals()
    }
})

test('open-Wiki POST /api/shares/:shareId blocks lockout/unshare/vault and omits author cookie; edit cookie still works on pw notes', async () => {
    const { env, ctx, db } = createHarness()
    globalThis.SCN_SALT = env.SCN_SALT
    try {
        const pubRes = await worker.fetch(new Request('https://wiki.david888.com/api/open-guard-note', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: '# Open Guard', share: true }),
        }), env, ctx)
        assert.equal(pubRes.status, 200)
        const shareId = (await pubRes.json()).data.shareUrl.split('/share/')[1]

        // Anonymous content edit succeeds and does NOT mint cn_author_*
        const editRes = await worker.fetch(new Request(`https://wiki.david888.com/api/shares/${shareId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: '# Open Guard Updated' }),
        }), env, ctx)
        assert.equal(editRes.status, 200)
        assert.equal((editRes.headers.get('set-cookie') || '').includes('cn_author_'), false)

        // Anonymous attempts to lock, unshare (incl. non-boolean coercions), or change vault mode are rejected with 403
        for (const payload of [
            { text: '# Hacked', pw: 'evil' },
            { text: '# Hacked', vpw: 'evil' },
            { text: '# Hacked', share: false },
            { text: '# Hacked', share: 'false' },
            { text: '# Hacked', share: null },
            { text: '# Hacked', public: 0 },
            { text: '# Hacked', shareMode: 'burn' },
        ]) {
            const badRes = await worker.fetch(new Request(`https://wiki.david888.com/api/shares/${shareId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            }), env, ctx)
            assert.equal(badRes.status, 403, `Expected 403 for ${JSON.stringify(payload)}`)
        }

        // MCP write_note via share_id also blocks share_mode and non-boolean make_private
        const mcpBadRes = await worker.fetch(new Request('https://wiki.david888.com/mcp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 1,
                method: 'tools/call',
                params: {
                    name: 'write_note',
                    arguments: { share_id: shareId, text: '# Hacked MCP', share_mode: 'burn_after_reading' },
                },
            }),
        }), env, ctx)
        assert.equal(mcpBadRes.status, 200)
        const mcpBadJson = await mcpBadRes.json()
        assert.equal(mcpBadJson.result?.isError, true)
        assert.match(mcpBadJson.result?.content?.[0]?.text || '', /403/)

        // Password-protected note allows POST /api/shares/:shareId when holding valid edit JWT cookie
        const lockedCreate = await worker.fetch(new Request('https://wiki.david888.com/api/pw-cookie-edit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: '# Secret', share: true, pw: 'edit-secret' }),
        }), env, ctx)
        assert.equal(lockedCreate.status, 200)
        const lockedShareId = (await lockedCreate.json()).data.shareUrl.split('/share/')[1]

        const authRes = await worker.fetch(new Request(`https://wiki.david888.com/share/${lockedShareId}/auth`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ passwd: 'edit-secret' }),
        }), env, ctx)
        assert.equal(authRes.status, 200)
        const editCookie = (authRes.headers.get('set-cookie') || '').split(';')[0]
        assert.ok(editCookie.startsWith('auth='))

        const cookieEditRes = await worker.fetch(new Request(`https://wiki.david888.com/api/shares/${lockedShareId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Cookie: editCookie },
            body: JSON.stringify({ text: '# Secret Updated Via Share Cookie' }),
        }), env, ctx)
        assert.equal(cookieEditRes.status, 200)

        // GET /api/:path?format=json strips internal tokens/nonces
        const row = db.sqlite.prepare('SELECT metadata FROM notes WHERE path = ?').get('open-guard-note')
        const patchedMeta = { ...JSON.parse(row.metadata), sharePulseToken: 'secret-pulse', claimNonce: 'cn-1', shareOpNonce: 'op-1' }
        db.sqlite.prepare('UPDATE notes SET metadata = ? WHERE path = ?').run(JSON.stringify(patchedMeta), 'open-guard-note')
        const apiJsonRes = await worker.fetch(new Request('https://wiki.david888.com/api/open-guard-note?format=json'), env, ctx)
        assert.equal(apiJsonRes.status, 200)
        const apiJson = await apiJsonRes.json()
        assert.equal(apiJson.data.metadata.sharePulseToken, undefined)
        assert.equal(apiJson.data.metadata.claimNonce, undefined)
        assert.equal(apiJson.data.metadata.shareOpNonce, undefined)
    } finally {
        cleanupGlobals()
    }
})
