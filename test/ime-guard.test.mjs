import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
import { JSDOM } from 'jsdom'
import { createImeGuard, DEFAULT_POST_COMPOSITION_WINDOW_MS } from '../static/js/ime-guard.mjs'
import { HTML } from '../src/templates/base.js'
import { createOfflinePageResponse } from '../src/offline_page.js'
import { Admin } from '../src/templates/admin.js'

const readRepoFile = (relPath) => readFileSync(new URL(`../${relPath}`, import.meta.url), 'utf8')

test('createImeGuard blocks isComposing, keyCode 229, which 229, Process key, and compositionstart..end', () => {
    let clock = 1000
    const guard = createImeGuard({ now: () => clock })

    assert.equal(guard.isComposing({ key: 'Enter', isComposing: false }), false)
    assert.equal(guard.isComposing({ key: 'Enter', isComposing: true }), true)
    assert.equal(guard.isComposing({ key: 'Enter', keyCode: 229 }), true)
    assert.equal(guard.isComposing({ key: 'Enter', which: 229 }), true)
    assert.equal(guard.isComposing({ key: 'Process' }), true)

    const fakeInput = {}
    guard.onCompositionStart({ target: fakeInput })
    assert.equal(guard.isComposing({ key: 'Escape', isComposing: false, target: fakeInput }), true)
    assert.equal(guard.isTargetComposing(fakeInput), true)

    guard.onBlur({ target: fakeInput })
    assert.equal(guard.isComposing({ key: 'Escape', isComposing: false, target: fakeInput }), false)
    assert.equal(guard.isTargetComposing(fakeInput), false)
})

test('createImeGuard implements Safari post-compositionend ~100ms single-consume guard for Enter/Escape', () => {
    let clock = 5000
    const guard = createImeGuard({ windowMs: DEFAULT_POST_COMPOSITION_WINDOW_MS, now: () => clock })

    guard.onCompositionStart({ target: {} })
    clock += 40
    guard.onCompositionEnd({ target: {} })

    // Safari fires keydown(Enter) immediately after compositionend with isComposing: false
    clock += 18
    const safariEnterEvent = { key: 'Enter', keyCode: 13, isComposing: false }
    assert.equal(guard.isComposing(safariEnterEvent), true)
    // Same event checked again during bubbling / React SyntheticEvent still reports true
    assert.equal(guard.isComposing({ key: 'Enter', nativeEvent: safariEnterEvent }), true)

    // Subsequent real Enter 20ms later must NOT be blocked (single-consume cleared the window)
    clock += 20
    const realEnterEvent = { key: 'Enter', keyCode: 13, isComposing: false }
    assert.equal(guard.isComposing(realEnterEvent), false)

    // Same for Escape right after compositionend
    guard.onCompositionStart({ target: {} })
    clock += 30
    guard.onCompositionEnd({ target: {} })
    clock += 50
    const safariEscapeEvent = { key: 'Escape', keyCode: 27, isComposing: false }
    assert.equal(guard.isComposing(safariEscapeEvent), true)
    clock += 10
    assert.equal(guard.isComposing({ key: 'Escape', keyCode: 27, isComposing: false }), false)

    // Enter after >100ms window expires must NOT be blocked
    guard.onCompositionStart({ target: {} })
    clock += 20
    guard.onCompositionEnd({ target: {} })
    clock += DEFAULT_POST_COMPOSITION_WINDOW_MS + 1
    assert.equal(guard.isComposing({ key: 'Enter', keyCode: 13, isComposing: false }), false)

    // A regular non-modifier keydown clears the post-composition window early
    guard.onCompositionStart({ target: {} })
    clock += 20
    guard.onCompositionEnd({ target: {} })
    clock += 15
    assert.equal(guard.isComposing({ key: 'a', isComposing: false }), false)
    clock += 15
    assert.equal(guard.isComposing({ key: 'Enter', isComposing: false }), false)
})

test('guardFormImeEnter and guardLiveInput protect DOM forms and search inputs in jsdom', async () => {
    const dom = new JSDOM(
        '<!doctype html><html><body>'
        + '<form id="test-form"><input id="test-input" type="text" /><textarea id="test-ta"></textarea><button type="submit">Go</button></form>'
        + '<input id="live-search" type="search" />'
        + '</body></html>',
        { url: 'https://wiki.david888.com/' }
    )
    const prevDoc = globalThis.document
    globalThis.document = dom.window.document
    try {
        const guard = createImeGuard()
        guard.attach(dom.window.document)

        const form = dom.window.document.getElementById('test-form')
        const input = dom.window.document.getElementById('test-input')
        const ta = dom.window.document.getElementById('test-ta')
        const liveSearch = dom.window.document.getElementById('live-search')

        let submitCount = 0
        form.addEventListener('submit', (e) => {
            e.preventDefault()
            submitCount += 1
        })
        guard.guardFormImeEnter(form)

        // 1. Keydown Enter with keyCode 229 is prevented
        const ime229 = new dom.window.KeyboardEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true })
        input.dispatchEvent(ime229)
        assert.equal(ime229.defaultPrevented, true)

        // 2. Safari compositionend followed immediately by Enter is prevented
        input.dispatchEvent(new dom.window.CompositionEvent('compositionstart', { bubbles: true }))
        input.dispatchEvent(new dom.window.CompositionEvent('compositionend', { bubbles: true, data: '中文' }))
        const safariEnter = new dom.window.KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true, cancelable: true })
        input.dispatchEvent(safariEnter)
        assert.equal(safariEnter.defaultPrevented, true)

        // 3. Second Enter after consumption is NOT prevented
        const normalEnter = new dom.window.KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true, cancelable: true })
        input.dispatchEvent(normalEnter)
        assert.equal(normalEnter.defaultPrevented, false)

        // 4. Plain Enter inside textarea during composition is not hijacked, while Cmd+Enter is prevented
        ta.dispatchEvent(new dom.window.CompositionEvent('compositionstart', { bubbles: true }))
        const taPlainEnter = new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
        ta.dispatchEvent(taPlainEnter)
        assert.equal(taPlainEnter.defaultPrevented, false)
        const taCmdEnter = new dom.window.KeyboardEvent('keydown', { key: 'Enter', metaKey: true, bubbles: true, cancelable: true })
        ta.dispatchEvent(taCmdEnter)
        assert.equal(taCmdEnter.defaultPrevented, true)
        ta.dispatchEvent(new dom.window.CompositionEvent('compositionend', { bubbles: true }))

        // 5. Submit during active composition is blocked; normal submit succeeds
        input.dispatchEvent(new dom.window.CompositionEvent('compositionstart', { bubbles: true }))
        form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
        assert.equal(submitCount, 0)
        input.dispatchEvent(new dom.window.CompositionEvent('compositionend', { bubbles: true }))
        form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
        assert.equal(submitCount, 1)

        // 6. guardLiveInput defers filtering until compositionend
        const committedValues = []
        guard.guardLiveInput(liveSearch, () => committedValues.push(liveSearch.value))
        liveSearch.dispatchEvent(new dom.window.CompositionEvent('compositionstart', { bubbles: true }))
        liveSearch.value = 'w o'
        liveSearch.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
        assert.deepEqual(committedValues, [])
        liveSearch.value = '我'
        liveSearch.dispatchEvent(new dom.window.CompositionEvent('compositionend', { bubbles: true, data: '我' }))
        assert.deepEqual(committedValues, ['我'])
    } finally {
        if (prevDoc === undefined) delete globalThis.document
        else globalThis.document = prevDoc
    }
})

test('markdown-ai-dock ignores IME Escape and Enter during composition', async () => {
    const dom = new JSDOM(
        '<!doctype html><html lang="zh-TW"><body>'
        + '<textarea id="contents">Hello</textarea>'
        + '<div id="md-ai-dock"></div>'
        + '</body></html>',
        { url: 'https://wiki.david888.com/ime-dock' }
    )
    const restore = { window: globalThis.window, document: globalThis.document, Event: globalThis.Event }
    globalThis.window = dom.window
    globalThis.document = dom.window.document
    globalThis.Event = dom.window.Event
    let aiRequests = 0
    dom.window.__requestAiEdit = async () => {
        aiRequests += 1
        return { type: 'proposal', result: 'Updated' }
    }
    try {
        const { initMarkdownAiDock } = await import('../static/js/markdown-ai-dock.mjs')
        initMarkdownAiDock()
        const dock = dom.window.document.getElementById('md-ai-dock')
        dock.querySelector('.david-blocknote-ai-trigger').click()
        const input = dock.querySelector('.david-blocknote-ai-input')
        input.value = '整理大綱'
        input.dispatchEvent(new dom.window.Event('input', { bubbles: true }))

        // Escape during IME composition must NOT collapse dock
        input.dispatchEvent(new dom.window.CompositionEvent('compositionstart', { bubbles: true }))
        input.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
        assert.equal(dock.classList.contains('is-expanded'), true)

        // Enter right after Safari compositionend must NOT submit form
        input.dispatchEvent(new dom.window.CompositionEvent('compositionend', { bubbles: true }))
        const enterEv = new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
        input.dispatchEvent(enterEv)
        assert.equal(enterEv.defaultPrevented, true)
        assert.equal(aiRequests, 0)

        // Real Escape collapses dock
        input.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
        assert.equal(dock.classList.contains('is-expanded'), false)
    } finally {
        Object.assign(globalThis, restore)
    }
})

test('inline script templates (base.js, offline_page.js, admin.js) include IME guard and parse with zero syntax errors', async () => {
    const baseHtml = HTML({ lang: 'zh-TW', title: 'IME', content: '# Hi', ext: { noteHistoryEnabled: true }, isEdit: true, path: 'ime-test' })
    const offlineHtml = await createOfflinePageResponse().text()
    const adminHtml = Admin({ lang: 'zh-TW', adminPath: '/admin', notes: [], stats: {}, pagination: {}, filters: {} })
    const adminLoginHtml = Admin({ lang: 'zh-TW', adminPath: '/admin' })

    for (const [name, html] of [['base', baseHtml], ['offline', offlineHtml], ['admin', adminHtml], ['admin-login', adminLoginHtml]]) {
        assert.match(html, /createInlineImeGuard/, `${name} must include createInlineImeGuard`)
        assert.match(html, /isImeComposing/, `${name} must use isImeComposing`)
        const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
        for (const match of scripts) {
            if (match[1].includes('application/ld+json') || match[1].includes('text/template')) continue
            const code = match[2].trim()
            if (!code) continue
            if (match[1].includes('type="module"')) {
                const sanitized = code.replace(/import\s+[\s\S]*?\s+from\s+['"][^'"]+['"];?/g, '')
                assert.doesNotThrow(() => new Function(sanitized), `Module script syntax error in ${name}`)
            } else {
                assert.doesNotThrow(() => new vm.Script(code), `Inline script syntax error in ${name}`)
            }
        }
    }

    const baseSrc = readRepoFile('src/templates/base.js')
    assert.match(baseSrc, /guardLiveInput\(searchInput,\s*findMatches\)/)
    assert.match(baseSrc, /guardLiveInput\(\$cpSearch/)
    assert.match(baseSrc, /guardLiveInput\(searchInput,\s*filterBookToc\)/)
    assert.match(baseSrc, /guardFormImeEnter\(\$urlImportForm\)/)
    assert.match(baseSrc, /document\.querySelectorAll\('form'\)\.forEach\(guardFormImeEnter\)/)
})

test('all static/js modules and canvas-v2 components integrate ime-guard.mjs', () => {
    const expectedFiles = [
        'static/js/markdown-ai-dock.mjs',
        'static/js/blocknote-ai.jsx',
        'static/js/diagram-ai-dock.jsx',
        'static/js/blocknote-editor.jsx',
        'static/js/markdown-toolbar.mjs',
        'static/js/share-annotations.mjs',
        'static/js/account-space.mjs',
        'static/js/account-circle-picker.mjs',
        'static/js/editor-preference.mjs',
        'static/js/floating-controls.mjs',
        'static/js/reading-progress.mjs',
        'static/js/suite-bridge.mjs',
        'static/js/canvas-v2/CanvasEditorView.jsx',
        'static/js/canvas-v2/components/Toolbar/CanvasSearch.jsx',
        'static/js/canvas-v2/components/Toolbar/CanvasTitleEditor.jsx',
        'static/js/canvas-v2/components/Toolbar/AddMenu.jsx',
        'static/js/canvas-v2/components/Toolbar/FileMenu.jsx',
        'static/js/canvas-v2/components/Edge/EdgeLabel.jsx',
        'static/js/canvas-v2/components/Edge/EdgeToolbar.jsx',
        'static/js/canvas-v2/components/Node/GroupNode.jsx',
        'static/js/canvas-v2/components/Node/LinkNode.jsx',
        'static/js/canvas-v2/components/Node/WikiNode.jsx',
        'static/js/canvas-v2/components/Node/StickyNode.jsx',
        'static/js/canvas-v2/components/Node/MarkdownNode.jsx',
    ]

    for (const file of expectedFiles) {
        const src = readRepoFile(file)
        assert.match(src, /ime-guard\.mjs/, `${file} must import ime-guard.mjs`)
        assert.match(src, /(isImeComposing|guardFormImeEnter|guardLiveInput)/, `${file} must invoke an IME guard helper`)
    }
})
