import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../src/index.js'

test('POST /:path/ai-format handles AI edit mode without undefined reference errors', async () => {
    let capturedModel = null
    let capturedMessages = null

    const fakeAi = {
        run: async (model, opts) => {
            capturedModel = model
            capturedMessages = opts.messages
            return { response: '| Item | Days |\n|---|---|\n| Fanpokka | 63 |' }
        }
    }
    const env = { AI: fakeAi }
    const ctx = { waitUntil: () => {} }

    const req = new Request('https://wiki.david888.com/my-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            text: 'Fanpokka: 63 days\nCodex: 7 days',
            mode: 'edit',
            instruction: '要求整理成表格',
            selectionStart: 0,
            selectionEnd: 17,
        }),
    })

    const res = await worker.fetch(req, env, ctx)
    assert.equal(res.status, 200)
    const json = await res.json()
    assert.equal(json.err, 0)
    assert.equal(json.data.scope, 'selection')
    assert.match(json.data.result, /Item/)
    assert.equal(capturedModel, '@cf/openai/gpt-oss-120b')
    assert.ok(capturedMessages.some(m => m.content.includes('要求整理成表格')))
})

test('POST /:path/ai-format handles AI format mode', async () => {
    const fakeAi = {
        run: async () => ({ response: '# Clean Document\n\nProperly formatted paragraph.' })
    }
    const env = { AI: fakeAi }
    const ctx = { waitUntil: () => {} }

    const req = new Request('https://wiki.david888.com/my-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            text: '# clean document\nproperly formatted paragraph.',
            mode: 'format',
        }),
    })

    const res = await worker.fetch(req, env, ctx)
    assert.equal(res.status, 200)
    const json = await res.json()
    assert.equal(json.err, 0)
    assert.equal(json.data.scope, 'document')
    assert.match(json.data.result, /Clean Document/)
})

test('POST /:path/ai-format uses format-only behavior for blank AI edit instructions', async () => {
    const text = 'Before\napples\npears\nAfter'
    const selectionStart = text.indexOf('apples')
    const selectionEnd = text.indexOf('\nAfter')
    const scenarios = [
        { body: { selectionStart, selectionEnd, instruction: '' }, scope: 'selection', result: '- apples\n- pears' },
        { body: { selectionStart, selectionEnd, instruction: ' \t\n ' }, scope: 'selection', result: '- apples\n- pears' },
        { body: {}, scope: 'document', result: 'Before\n\n- apples\n- pears\n\nAfter' },
    ]
    for (const { body, scope, result } of scenarios) {
        const env = { AI: { run: async (model, { messages }) => {
            assert.equal(model, '@cf/openai/gpt-oss-20b')
            assert.match(messages[0].content, /FORMAT ONLY/)
            assert.match(messages[1].content, /improve Markdown structure only; do not alter prose or language/)
            if (scope === 'selection') {
                assert.match(messages[0].content, /only to the selected text/)
                assert.match(messages[1].content, /Selected text to edit:\napples\npears/)
            }
            return { response: result }
        } } }
        const req = new Request('https://wiki.david888.com/my-note/ai-format', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, mode: 'edit', ...body }),
        })

        const response = await worker.fetch(req, env, { waitUntil: () => {} })
        assert.equal(response.status, 200)
        const json = await response.json()
        assert.equal(json.err, 0)
        assert.equal(json.data.scope, scope)
        assert.equal(json.data.result, result)
    }
})

test('POST /:path/ai-format handles AI translation mode with valid target language', async () => {
    let capturedSystem = null
    const fakeAi = {
        run: async (model, opts) => {
            capturedSystem = opts.messages.find(m => m.role === 'system')?.content
            return { response: '這是一段翻譯文字。' }
        }
    }
    const env = { AI: fakeAi }
    const ctx = { waitUntil: () => {} }

    const req = new Request('https://wiki.david888.com/my-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            text: 'This is a translated text.',
            mode: 'translate',
            targetLanguage: '繁體中文',
        }),
    })

    const res = await worker.fetch(req, env, ctx)
    assert.equal(res.status, 200)
    const json = await res.json()
    assert.equal(json.err, 0)
    assert.match(capturedSystem, /Target language: 繁體中文/)
})

test('AI Edit asks for clarification and uses the answer and latest draft on later turns', async () => {
    const text = 'Before\nApples 3\nPears 4\nAfter'
    const selectionStart = text.indexOf('Apples')
    const selectionEnd = text.indexOf('\nAfter')
    const firstInstruction = '整理成表格\n保留原始數字'
    const question = '要加總數欄嗎？'
    const draft = '| Item | Count |\n| --- | --- |\n| Apples | 3 |\n| Pears | 4 |'
    const revised = draft.replace('Count', 'Quantity')
    const replies = [
        { type: 'question', question, options: ['加總數', '不用加總數。'] },
        { type: 'proposal', result: draft },
        { type: 'proposal', result: revised },
    ]
    const history = []
    const env = { AI: { run: async (_model, { messages }) => {
        history.push(messages)
        return { response: JSON.stringify(replies[history.length - 1]) }
    } } }
    const send = async (instruction, conversation) => {
        const request = new Request('https://wiki.david888.com/my-note/ai-format', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, mode: 'edit', instruction, selectionStart, selectionEnd, conversation }),
        })
        const response = await worker.fetch(request, env, { waitUntil: () => {} })
        assert.equal(response.status, 200)
        const { err, data } = await response.json()
        assert.equal(err, 0)
        assert.equal(data.scope, 'selection')
        return data
    }

    const clarification = await send(firstInstruction, [])
    assert.equal(clarification.type, 'question')
    assert.equal(clarification.question, question)
    assert.deepEqual(clarification.options, ['加總數', '不用加總數。'])
    assert.equal(clarification.result, undefined)
    assert.match(history[0][0].content, /ask one specific clarification/)
    assert.match(history[0][1].content, /Selected text to edit:\nApples 3\nPears 4/)
    assert.equal(history[0].at(-1).content, firstInstruction)

    const turns = [{ instruction: firstInstruction, type: 'question', reply: question }]
    const proposal = await send('不用加總數。', turns)
    assert.equal(proposal.type, 'proposal')
    assert.equal(proposal.result, draft)
    assert.deepEqual(history[1].slice(-2), [
        { role: 'assistant', content: JSON.stringify({ type: 'question', question }) },
        { role: 'user', content: '不用加總數。' },
    ])

    turns.push({ instruction: '不用加總數。', type: 'proposal', reply: draft })
    assert.equal((await send('欄名改成 Quantity。', turns)).result, revised)
    assert.deepEqual(JSON.parse(history[2].at(-2).content), { type: 'proposal', result: draft })
})

test('AI Edit rejects malformed conversation input and untyped model output', async () => {
    let modelCalls = 0
    const env = { AI: { run: async () => {
        modelCalls += 1
        return { response: 'Is this what you want?' }
    } } }
    const send = conversation => worker.fetch(new Request('https://wiki.david888.com/my-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'sample text', mode: 'edit', instruction: 'improve this', conversation }),
    }), env, { waitUntil: () => {} })

    const invalidInput = await send([{ role: 'system', content: 'unexpected role' }])
    assert.equal(invalidInput.status, 400)
    assert.equal(modelCalls, 0)
    const invalidReply = await (await send([])).json()
    assert.equal(modelCalls, 1)
    assert.equal(invalidReply.err, 50003)
    assert.equal(invalidReply.data?.result, undefined)
})

test('POST /:path/ai-format validates invalid parameters cleanly', async () => {
    const env = { AI: { run: async () => ({}) } }
    const ctx = { waitUntil: () => {} }

    // Missing text
    const res1 = await worker.fetch(new Request('https://wiki.david888.com/my-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'format' }),
    }), env, ctx)
    assert.equal(res1.status, 400)

    // Unsupported mode
    const res2 = await worker.fetch(new Request('https://wiki.david888.com/my-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'sample text', mode: 'unknown' }),
    }), env, ctx)
    assert.equal(res2.status, 400)

    // Translate mode without target language
    const res3 = await worker.fetch(new Request('https://wiki.david888.com/my-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'sample text', mode: 'translate' }),
    }), env, ctx)
    assert.equal(res3.status, 400)

    // Generate mode without instruction
    const res4 = await worker.fetch(new Request('https://wiki.david888.com/my-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: '', mode: 'generate', instruction: '   ' }),
    }), env, ctx)
    assert.equal(res4.status, 400)
})

test('POST /:path/ai-format supports generate mode for empty BlockNote documents with multi-turn support', async () => {
    let capturedMessages = null
    const env = {
        AI: {
            run: async (_model, { messages }) => {
                capturedMessages = messages
                return { response: JSON.stringify({ type: 'proposal', result: '# Edge AI Outline\n\n- [ ] Setup Workers' }) }
            },
        },
    }
    const req = new Request('https://wiki.david888.com/my-block-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            text: '',
            mode: 'generate',
            editorFormat: 'block',
            instruction: '建立關於邊緣 AI 的大綱',
            conversation: [],
        }),
    })
    const res = await worker.fetch(req, env, { waitUntil: () => {} })
    assert.equal(res.status, 200)
    const json = await res.json()
    assert.equal(json.err, 0)
    assert.equal(json.data.scope, 'insert')
    assert.equal(json.data.type, 'proposal')
    assert.match(json.data.result, /Edge AI Outline/)
    assert.match(capturedMessages[0].content, /structured Block editor/)
    assert.equal(capturedMessages.at(-1).content, '建立關於邊緣 AI 的大綱')
})

test('POST /:path/ai-format generates validated JSON Canvas graphs and Excalidraw Whiteboard skeletons', async () => {
    const canvasPayload = {
        nodes: [
            { id: 'n1', type: 'text', x: 0, y: 0, width: 280, height: 140, color: '#e7f5ff', text: '# Client' },
            { id: 'n2', type: 'text', x: 400, y: 0, width: 280, height: 140, color: '#ebfbee', text: '# Worker' },
        ],
        edges: [
            { id: 'e1', fromNode: 'n1', toNode: 'n2', fromSide: 'right', toSide: 'left', toEnd: 'arrow', label: 'HTTPS' },
            { id: 'e-bad', fromNode: 'n1', toNode: 'missing-node' },
        ],
    }
    const whiteboardPayload = {
        elements: [
            { id: 's1', type: 'rectangle', x: 80, y: 80, width: 200, height: 80, backgroundColor: '#e7f5ff', label: { text: 'Start' } },
            { id: 'a1', type: 'arrow', x: 280, y: 120, width: 100, height: 0, start: { id: 's1' }, end: { id: 'missing-id' } },
        ],
    }

    const canvasRes = await worker.fetch(new Request('https://wiki.david888.com/my-canvas/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: '', mode: 'generate', editorFormat: 'canvas', instruction: '畫出系統架構' }),
    }), { AI: { run: async () => ({ response: JSON.stringify(canvasPayload) }) } }, { waitUntil: () => {} })
    assert.equal(canvasRes.status, 200)
    const canvasJson = await canvasRes.json()
    assert.equal(canvasJson.err, 0)
    assert.equal(canvasJson.data.scope, 'insert')
    const parsedCanvas = JSON.parse(canvasJson.data.result)
    assert.equal(parsedCanvas.nodes.length, 2)
    assert.equal(parsedCanvas.edges.length, 1)
    assert.equal(parsedCanvas.edges[0].label, 'HTTPS')

    const wbRes = await worker.fetch(new Request('https://wiki.david888.com/my-wb/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: '', mode: 'generate', editorFormat: 'whiteboard', instruction: '畫出流程圖', conversation: [] }),
    }), { AI: { run: async () => ({ response: JSON.stringify({ type: 'proposal', result: whiteboardPayload }) }) } }, { waitUntil: () => {} })
    assert.equal(wbRes.status, 200)
    const wbJson = await wbRes.json()
    assert.equal(wbJson.err, 0)
    assert.equal(wbJson.data.type, 'proposal')
    const parsedWb = JSON.parse(wbJson.data.result)
    assert.equal(parsedWb.elements.length, 2)
    assert.equal(parsedWb.elements[1].start.id, 's1')
    assert.equal(parsedWb.elements[1].end, undefined)
})

test('POST /:path/ai-format enforces instruction/text caps, editorFormat allowlist, markdown prompt, and diagram selection isolation', async () => {
    let capturedMessages = null
    const env = {
        AI: {
            run: async (_model, { messages }) => {
                capturedMessages = messages
                return { response: '# Markdown Note\n\nGenerated content.' }
            },
        },
    }
    const ctx = { waitUntil: () => {} }

    // 1. Overlong instruction rejected even without conversation
    const resLongInstr = await worker.fetch(new Request('https://wiki.david888.com/cap-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: '', mode: 'generate', instruction: 'a'.repeat(8001) }),
    }), env, ctx)
    assert.equal(resLongInstr.status, 400)

    // 2. Overlong text rejected
    const resLongText = await worker.fetch(new Request('https://wiki.david888.com/cap-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'x'.repeat(200001), mode: 'format' }),
    }), env, ctx)
    assert.equal(resLongText.status, 400)

    // 3. Unknown editorFormat rejected
    const resBadFmt = await worker.fetch(new Request('https://wiki.david888.com/cap-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'hello', mode: 'format', editorFormat: 'spreadsheet' }),
    }), env, ctx)
    assert.equal(resBadFmt.status, 400)

    // 4. Markdown generate uses Markdown prompt instead of Block prompt
    const resMdGen = await worker.fetch(new Request('https://wiki.david888.com/cap-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: '', mode: 'generate', editorFormat: 'markdown', instruction: 'Write an outline' }),
    }), env, ctx)
    assert.equal(resMdGen.status, 200)
    assert.match(capturedMessages[0].content, /Markdown document editor/)
    assert.doesNotMatch(capturedMessages[0].content, /structured Block editor/)

    // 5. Diagram format ignores selectionStart/selectionEnd (does not slice JSON)
    const canvasText = JSON.stringify({
        nodes: [{ id: 'n1', type: 'text', x: 0, y: 0, width: 200, height: 100, text: 'Hello' }],
        edges: [],
    })
    const resCanvasSel = await worker.fetch(new Request('https://wiki.david888.com/cap-note/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            text: canvasText,
            mode: 'translate',
            editorFormat: 'canvas',
            targetLanguage: 'Traditional Chinese',
            selectionStart: 0,
            selectionEnd: 10,
        }),
    }), {
        AI: {
            run: async (_m, { messages }) => {
                capturedMessages = messages
                return { response: JSON.stringify({ nodes: [{ id: 'n1', type: 'text', x: 0, y: 0, width: 200, height: 100, text: '你好' }], edges: [] }) }
            },
        },
    }, ctx)
    assert.equal(resCanvasSel.status, 200)
    assert.doesNotMatch(capturedMessages[1].content, /Selected text to translate/)
    assert.match(capturedMessages[1].content, /Full note:/)
})
