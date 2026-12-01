import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import { HTML } from '../src/templates/base.js'

test('ai-dock-shared sanitizeRenderedPreviewHtml restricts <input> to checkbox and strips unsafe hrefs', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>')
    const prevDoc = globalThis.document
    globalThis.document = dom.window.document
    try {
        const { sanitizeRenderedPreviewHtml } = await import('../static/js/ai-dock-shared.mjs')
        const html = sanitizeRenderedPreviewHtml(
            '<p><input type="text" value="secret"><input type="password"><input type="checkbox" checked></p>'
            + '<p><a href="javascript:alert(1)">Bad</a> <a href="https://example.com">Good</a></p>'
        )
        const wrap = dom.window.document.createElement('div')
        wrap.innerHTML = html
        const inputs = wrap.querySelectorAll('input')
        assert.equal(inputs.length, 1)
        assert.equal(inputs[0].getAttribute('type'), 'checkbox')
        assert.equal(inputs[0].hasAttribute('disabled'), true)

        const links = wrap.querySelectorAll('a')
        assert.equal(links.length, 2)
        assert.equal(links[0].hasAttribute('href'), false)
        assert.equal(links[1].getAttribute('href'), 'https://example.com')
        assert.equal(links[1].getAttribute('rel'), 'noopener noreferrer')
    } finally {
        if (prevDoc === undefined) delete globalThis.document
        else globalThis.document = prevDoc
    }
})

test('markdown-ai-dock preserves input focus & preview node, blocks stale apply, respects document scope, and handles More menu & modals', async () => {
    const dom = new JSDOM(
        '<!doctype html><html lang="zh-TW"><body>'
        + '<textarea id="contents">Initial note line 1\nInitial note line 2</textarea>'
        + '<div id="md-ai-dock"></div>'
        + '<div class="modal" id="test-modal"></div>'
        + '</body></html>',
        { url: 'https://wiki.david888.com/test-md' }
    )
    const globalsToRestore = {
        window: globalThis.window,
        document: globalThis.document,
        Event: globalThis.Event,
    }
    globalThis.window = dom.window
    globalThis.document = dom.window.document
    globalThis.Event = dom.window.Event
    const sentPayloads = []
    let nextReply = { type: 'proposal', result: 'Updated full note' }
    dom.window.__requestAiEdit = async (payload) => {
        sentPayloads.push(payload)
        return nextReply
    }

    try {
        const { initMarkdownAiDock } = await import('../static/js/markdown-ai-dock.mjs')
        initMarkdownAiDock()

        const dock = dom.window.document.getElementById('md-ai-dock')
        const textarea = dom.window.document.getElementById('contents')

        // Open via trigger button
        dock.querySelector('.david-blocknote-ai-trigger').click()
        const aiInput = dock.querySelector('.david-blocknote-ai-input')
        assert.ok(aiInput)
        aiInput.focus()
        assert.equal(dom.window.document.activeElement, aiInput)

        // Toggle options bar and verify input node & focus survive without replaceChildren wipe
        const optBtn = dock.querySelector('.david-blocknote-ai-icon-btn')
        optBtn.click()
        assert.equal(dock.querySelector('.david-blocknote-ai-input'), aiInput)
        assert.equal(dom.window.document.activeElement, aiInput)

        // More menu ARIA + Escape closes menu without collapsing dock + click-outside closes menu
        const moreBtn = dock.querySelector('.david-blocknote-ai-more-wrap > button')
        assert.equal(moreBtn.getAttribute('aria-haspopup'), 'menu')
        assert.equal(moreBtn.getAttribute('aria-expanded'), 'false')
        moreBtn.click()
        assert.equal(moreBtn.getAttribute('aria-expanded'), 'true')
        const menu = dock.querySelector('.david-blocknote-ai-more-menu')
        assert.equal(menu.getAttribute('role'), 'menu')

        dock.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        assert.equal(moreBtn.getAttribute('aria-expanded'), 'false')
        assert.ok(dock.classList.contains('is-expanded'))

        moreBtn.click()
        assert.equal(moreBtn.getAttribute('aria-expanded'), 'true')
        dom.window.document.body.dispatchEvent(new dom.window.Event('pointerdown', { bubbles: true }))
        assert.equal(moreBtn.getAttribute('aria-expanded'), 'false')

        // Select text, then manually cycle scope to 'document' -> Format chip must respect 'document'
        textarea.setSelectionRange(0, 7)
        textarea.dispatchEvent(new dom.window.Event('mouseup', { bubbles: true }))
        const scopeBtn = dock.querySelector('.david-blocknote-ai-scope-btn')
        assert.match(scopeBtn.textContent, /選取/)
        scopeBtn.click() // cycles selection -> document
        assert.match(scopeBtn.textContent, /整份筆記/)

        const formatBtn = [...dock.querySelectorAll('.david-blocknote-ai-chip')].find(b => b.textContent.includes('整理排版'))
        formatBtn.click()
        await new Promise(r => setTimeout(r, 10))
        assert.equal(sentPayloads[0].editorFormat, 'markdown')
        assert.equal(sentPayloads[0].selectionStart, undefined)

        // Stale document guard: modify textarea after draft generated -> apply button disabled & blocked
        const applyBtn = dock.querySelector('.david-blocknote-ai-card-btns .is-primary')
        assert.equal(applyBtn.disabled, false)
        textarea.value += '\nUser typed something new!'
        textarea.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
        assert.equal(applyBtn.disabled, true)
        applyBtn.click()
        assert.match(textarea.value, /User typed something new!/)

        // Cmd+J blocked when modal is open and on key repeat
        dom.window.document.getElementById('test-modal').classList.add('is-open')
        const wasExpanded = dock.classList.contains('is-expanded')
        dom.window.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'j', metaKey: true, bubbles: true }))
        assert.equal(dock.classList.contains('is-expanded'), wasExpanded)
        dom.window.document.getElementById('test-modal').classList.remove('is-open')
    } finally {
        for (const [k, v] of Object.entries(globalsToRestore)) {
            if (v === undefined) delete globalThis[k]
            else globalThis[k] = v
        }
    }
})

test('BlockNote AI helpers preserve davidEmbed relative positions and block dangerous AI embeds', async () => {
    const { mergePreservedEmbeds, sanitizeAiGeneratedBlocks, formatAiDockError } = await import('../static/js/ai-dock-shared.mjs')
    assert.match(formatAiDockError({ code: 40006, message: 'lang changed' }, true, 'fb', 'fb-en'), /語言/)
    assert.match(formatAiDockError({ code: 10002, status: 401, message: 'Password auth failed!' }, true, 'fb', 'fb-en'), /密碼授權/)

    const originalDoc = [
        { id: 'e-top', type: 'davidEmbed', props: { kind: 'image', src: 'https://example.com/1.png' } },
        { id: 'p1', type: 'paragraph', content: 'First' },
        { id: 'p2', type: 'paragraph', content: 'Second' },
        { id: 'e-mid', type: 'davidEmbed', props: { kind: 'youtube', url: 'https://youtu.be/abc' } },
        { id: 'p3', type: 'paragraph', content: 'Third' },
        { id: 'p4', type: 'paragraph', content: 'Fourth' },
    ]
    const parsedBlocks = [
        { id: 'n1', type: 'heading', content: 'A' },
        { id: 'n2', type: 'paragraph', content: 'B' },
        { id: 'n3', type: 'paragraph', content: 'C' },
        { id: 'n4', type: 'paragraph', content: 'D' },
    ]
    const merged = mergePreservedEmbeds(originalDoc, parsedBlocks)
    assert.equal(merged[0].id, 'e-top')
    assert.equal(merged[3].id, 'e-mid')
    assert.equal(merged.length, 6)

    const fakeNormalize = blocks => blocks.map(b => {
        if (b.type === 'codeBlock' && b.props?.language === 'html') {
            return { type: 'davidEmbed', props: { kind: 'raw', content: '<b>raw</b>' } }
        }
        if (b.type === 'codeBlock' && b.props?.language === 'mermaid') {
            return { type: 'davidEmbed', props: { kind: 'mermaid', source: 'graph TD; A-->B;' } }
        }
        return b
    })

    const sanitized = sanitizeAiGeneratedBlocks([
        { type: 'codeBlock', props: { language: 'html' }, content: [{ type: 'text', text: '<script>x</script>' }] },
        { type: 'audio', props: { url: 'https://evil.test/a.mp3' } },
        { type: 'davidEmbed', props: { kind: 'raw', content: '<img onerror=alert(1)>' } },
        { type: 'codeBlock', props: { language: 'mermaid' }, content: [{ type: 'text', text: 'graph TD; A-->B;' }] },
    ], fakeNormalize)

    assert.equal(sanitized.some(b => b.type === 'davidEmbed' && b.props?.kind === 'raw'), false)
    assert.equal(sanitized.some(b => b.type === 'davidEmbed' && b.props?.kind === 'audio'), false)
    assert.equal(sanitized[0].type, 'codeBlock')
    assert.equal(sanitized[0].props.language, 'html')
    assert.equal(sanitized.at(-1).type, 'davidEmbed')
    assert.equal(sanitized.at(-1).props.kind, 'mermaid')
})

test('Whiteboard, Canvas, plain-mode HTML, and print/mobile CSS invariants hold', () => {
    const wbSource = readFileSync(new URL('../static/js/whiteboard-editor.jsx', import.meta.url), 'utf8')
    const canvasAiSource = readFileSync(new URL('../static/js/canvas-v2/components/Toolbar/CanvasAiCollaborator.jsx', import.meta.url), 'utf8')
    const baseCss = readFileSync(new URL('../src/styles/base.css.js', import.meta.url), 'utf8')
    const editorCss = readFileSync(new URL('../src/styles/editor.css.js', import.meta.url), 'utf8')

    // Whiteboard uses CaptureUpdateAction.IMMEDIATELY and does not duplicate handleChange after updateScene
    assert.match(wbSource, /CaptureUpdateAction/)
    assert.match(wbSource, /captureUpdate:\s*CaptureUpdateAction\.IMMEDIATELY/)
    assert.doesNotMatch(wbSource, /handleChange\(nextElements,\s*api\.getAppState/)
    assert.match(wbSource, /meta\?\.mode === 'translate'/)
    assert.match(wbSource, /el\.type === 'freedraw' \|\| el\.type === 'image'/)

    // Canvas AI uses atomic applyDocumentUpdate and replaces on translate/edit
    const diagramDockSource = readFileSync(new URL('../static/js/diagram-ai-dock.jsx', import.meta.url), 'utf8')
    assert.match(diagramDockSource, /runAi\(\{\s*mode:\s*isEmpty \|\| scopeMode === 'insert' \? 'generate' : 'edit',\s*promptText:\s*option\s*\}\)/)
    assert.match(canvasAiSource, /state\.applyDocumentUpdate/)
    assert.match(canvasAiSource, /meta\?\.mode === 'translate'/)
    assert.match(canvasAiSource, /has-selection-toolbar/)

    // Print CSS hides both docks; mobile CSS separates selection toolbar and canvas AI dock
    const printCss = baseCss.slice(baseCss.indexOf('@media print'))
    assert.match(printCss, /\.david-blocknote-ai-dock,/)
    assert.match(printCss, /#md-ai-dock,/)
    assert.match(editorCss, /\.david-blocknote-ai-dock\.is-overlay\.is-canvas-dock\.has-selection-toolbar\s*\{\s*bottom:\s*120px;\s*\}/)

    // Plain mode edit page must NOT load markdown-ai-dock.mjs
    const plainHtml = HTML({
        lang: 'en-US',
        title: 'Plain Note',
        content: 'hello',
        isEdit: true,
        ext: { mode: 'plain' },
        path: 'plain-note',
    })
    assert.doesNotMatch(plainHtml, /markdown-ai-dock\.mjs/)
    assert.doesNotMatch(plainHtml, /id="md-ai-dock"/)
})
