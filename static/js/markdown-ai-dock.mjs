const STYLE_OPTIONS = [
    { id: 'none', zh: '預設', en: 'Default', hint: '' },
    { id: 'concise', zh: '精簡', en: 'Concise', hint: 'Keep the output concise and scannable.' },
    { id: 'detailed', zh: '詳細', en: 'Detailed', hint: 'Provide thorough details, examples, and clear structure.' },
    { id: 'bullets', zh: '條列', en: 'Bullets', hint: 'Prefer bullet lists and clear headings.' },
    { id: 'table', zh: '表格', en: 'Table', hint: 'Organize structured comparisons or items into a Markdown table.' },
]

const TRANSLATE_PRESETS = [
    { zh: '英文', en: 'English' },
    { zh: '繁體中文', en: 'Traditional Chinese' },
    { zh: '日文', en: 'Japanese' },
]

function sanitizeMarkdownHtml(markdown) {
    if (!markdown || !window.marked?.parse || !window.DOMPurify?.sanitize) return null
    const html = window.marked.parse(markdown)
    return window.DOMPurify.sanitize(html, {
        ALLOWED_TAGS: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr', 'strong', 'em', 'del', 'a', 'blockquote', 'ul', 'ol', 'li', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'input'],
        ALLOWED_ATTR: ['align', 'colspan', 'rowspan', 'start', 'type', 'checked', 'disabled'],
        ALLOW_ARIA_ATTR: false,
        ALLOW_DATA_ATTR: false,
    })
}

async function callAiFormat(payload, isActive) {
    if (typeof window.__requestAiEdit === 'function') {
        return window.__requestAiEdit(payload, isActive)
    }
    const path = window.APP_STATE?.path || ''
    const response = await fetch('/' + encodeURIComponent(path) + '/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    })
    const json = await response.json()
    if (!response.ok || json?.err !== 0 || !json?.data) {
        throw new Error(json?.msg || 'AI request failed')
    }
    return json.data
}

function initMarkdownAiDock() {
    const dock = document.getElementById('md-ai-dock')
    const textarea = document.getElementById('contents')
    if (!dock || !textarea || textarea.tagName !== 'TEXTAREA') return

    const state = {
        userToggled: null,
        scopeMode: 'insert', // 'insert' | 'selection' | 'document'
        selection: { start: 0, end: 0, text: '' },
        instruction: '',
        styleId: 'none',
        showOptions: false,
        showMore: false,
        showTranslate: false,
        targetLanguage: (window.APP_STATE?.lang || 'zh-TW') === 'zh-TW' ? '英文' : 'English',
        bilingual: false,
        pending: false,
        status: '',
        error: '',
        turns: [],
        question: null,
        proposal: '',
        proposalScope: 'insert',
        proposalRange: { start: 0, end: 0 },
        requestSeq: 0,
    }

    const isZh = () => (document.documentElement.getAttribute('lang') || window.APP_STATE?.lang || 'zh-TW').startsWith('zh')
    const isEmptyDoc = () => !textarea.value.trim()
    const isExpanded = () => (state.userToggled !== null ? state.userToggled : isEmptyDoc())

    const captureSelection = () => {
        const start = textarea.selectionStart ?? 0
        const end = textarea.selectionEnd ?? 0
        if (end > start) {
            state.selection = { start, end, text: textarea.value.slice(start, end) }
            if (!state.pending && !state.proposal) state.scopeMode = 'selection'
        } else {
            state.selection = { start, end: start, text: '' }
            if (state.scopeMode === 'selection' && !state.pending && !state.proposal) state.scopeMode = 'insert'
        }
    }

    const resetSession = () => {
        state.requestSeq += 1
        state.pending = false
        state.status = ''
        state.error = ''
        state.turns = []
        state.question = null
        state.proposal = ''
    }

    const runAi = async ({ mode, promptText = '', explicitScope = null, translateLang = '', bilingual = false, resetTurns = false }) => {
        if (state.pending) return
        const zh = isZh()
        const resolvedScope = explicitScope || state.scopeMode
        const docText = textarea.value || ''
        const styleOpt = STYLE_OPTIONS.find(s => s.id === state.styleId)
        const baseInstruction = String(promptText || state.instruction).trim()
        const fullInstruction = styleOpt?.hint && baseInstruction && mode !== 'format' && mode !== 'translate'
            ? `${baseInstruction}\n(${styleOpt.hint})`
            : baseInstruction

        if ((mode === 'generate' || mode === 'edit') && !fullInstruction) {
            dock.querySelector('.david-blocknote-ai-input')?.focus()
            return
        }
        if (mode !== 'generate' && !docText.trim()) {
            state.error = zh ? '目前筆記沒有可編輯的內容。' : 'Enter some text first.'
            render()
            return
        }

        const useSelection = resolvedScope === 'selection' && state.selection.end > state.selection.start
        const seq = state.requestSeq + 1
        state.requestSeq = seq
        const isActive = () => state.requestSeq === seq
        const currentTurns = resetTurns ? [] : state.turns
        if (resetTurns) state.turns = []

        state.pending = true
        state.error = ''
        state.question = null
        state.status = zh ? 'AI 正在生成內容…' : 'AI is drafting…'
        render()

        try {
            const payload = {
                text: docText,
                mode,
                ...(useSelection ? { selectionStart: state.selection.start, selectionEnd: state.selection.end } : {}),
                ...(mode !== 'format' && mode !== 'translate' ? { instruction: fullInstruction } : {}),
                ...(mode === 'edit' || mode === 'generate' ? { conversation: currentTurns.slice(-6) } : {}),
                ...(mode === 'translate' ? { targetLanguage: translateLang || state.targetLanguage, bilingual } : {}),
            }
            const data = await callAiFormat(payload, isActive)
            if (!isActive()) return
            if (!data) {
                state.status = zh ? '已取消安全驗證，請再試一次。' : 'Verification canceled. Try again.'
                render()
                return
            }

            const replyType = (mode === 'format' || mode === 'translate') ? 'proposal' : data.type
            const replyContent = replyType === 'question' ? data.question : data.result
            if ((replyType !== 'question' && replyType !== 'proposal') || typeof replyContent !== 'string' || !replyContent.trim()) {
                throw new Error('Invalid AI reply')
            }

            const recordedPrompt = fullInstruction || (mode === 'format'
                ? (zh ? '整理排版，保留原文' : 'Format Markdown')
                : (zh ? `翻譯成 ${translateLang || state.targetLanguage}` : `Translate to ${translateLang || state.targetLanguage}`))
            state.turns = [...state.turns, { instruction: recordedPrompt, type: replyType, reply: replyContent }]

            if (replyType === 'question') {
                state.question = { question: replyContent, options: Array.isArray(data.options) ? data.options : [] }
                state.proposal = ''
                state.status = ''
            } else {
                state.question = null
                state.proposal = replyContent
                state.proposalScope = mode === 'generate' ? 'insert' : (useSelection ? 'selection' : 'document')
                state.proposalRange = useSelection
                    ? { start: state.selection.start, end: state.selection.end }
                    : { start: textarea.selectionStart ?? docText.length, end: textarea.selectionEnd ?? docText.length }
                state.status = zh ? '已產生改稿預覽，請確認套用方式' : 'Draft ready to apply'
            }
            state.instruction = ''
        } catch (error) {
            if (!isActive()) return
            state.error = error?.message === 'Request timeout'
                ? (zh ? 'AI 回應逾時，請再試一次。' : 'AI request timed out. Try again.')
                : (zh ? 'AI 暫時無法完成請求，請稍後再試。' : 'AI could not complete the request. Try again.')
            state.status = ''
        } finally {
            if (isActive()) {
                state.pending = false
                render()
            }
        }
    }

    const applyProposal = () => {
        if (!state.proposal) return
        const zh = isZh()
        const cur = textarea.value
        if (state.proposalScope === 'insert') {
            if (!cur.trim()) {
                textarea.setRangeText(state.proposal, 0, cur.length, 'end')
            } else {
                const pos = Math.min(cur.length, Math.max(0, state.proposalRange.end))
                const prefix = pos > 0 && cur[pos - 1] !== '\n' ? '\n\n' : ''
                const suffix = pos < cur.length && cur[pos] !== '\n' ? '\n\n' : ''
                textarea.setRangeText(prefix + state.proposal + suffix, pos, pos, 'end')
            }
        } else if (state.proposalScope === 'selection') {
            const { start, end } = state.proposalRange
            textarea.setRangeText(state.proposal, start, end, 'select')
        } else {
            textarea.setRangeText(state.proposal, 0, cur.length, 'end')
        }
        textarea.dispatchEvent(new Event('input', { bubbles: true }))
        textarea.focus()
        resetSession()
        if (!isEmptyDoc()) state.userToggled = false
        render()
        window.showToast?.(zh ? '已套用 AI 內容' : 'AI changes applied')
    }

    const makeEl = (tag, className, text) => {
        const el = document.createElement(tag)
        if (className) el.className = className
        if (text !== undefined) el.textContent = text
        return el
    }

    const render = () => {
        const zh = isZh()
        const empty = isEmptyDoc()
        dock.className = 'david-blocknote-ai-dock is-overlay is-markdown-dock ' + (isExpanded() ? 'is-expanded' : 'is-collapsed')
        dock.replaceChildren()

        if (!isExpanded()) {
            const trigger = makeEl('button', 'david-blocknote-ai-trigger')
            trigger.type = 'button'
            trigger.title = zh ? '開啟 AI 寫作協作 (Cmd/Ctrl + J)' : 'Open AI Collaborator (Cmd/Ctrl + J)'
            trigger.setAttribute('aria-label', zh ? '開啟 AI 寫作協作' : 'Open AI Collaborator')
            trigger.append(
                makeEl('span', 'david-blocknote-ai-sparkle', '✦'),
                makeEl('span', '', zh ? 'AI 協作' : 'AI Assist'),
                makeEl('kbd', '', '⌘J')
            )
            trigger.addEventListener('click', () => {
                captureSelection()
                state.userToggled = true
                render()
                dock.querySelector('.david-blocknote-ai-input')?.focus()
            })
            dock.append(trigger)
            return
        }

        dock.setAttribute('role', 'region')
        dock.setAttribute('aria-label', zh ? 'Markdown AI 寫作協作' : 'Markdown AI Collaborator')

        if (state.proposal || state.question || state.status || state.error) {
            const card = makeEl('div', 'david-blocknote-ai-card')
            const header = makeEl('header', 'david-blocknote-ai-card-header')
            header.append(makeEl('span', 'david-blocknote-ai-card-title', zh ? '✦ AI 協作預覽' : '✦ AI Collaboration Preview'))
            const closeBtn = makeEl('button', 'david-blocknote-ai-card-close', '×')
            closeBtn.type = 'button'
            closeBtn.setAttribute('aria-label', zh ? '清除預覽' : 'Discard preview')
            closeBtn.addEventListener('click', () => { resetSession(); render() })
            header.append(closeBtn)
            card.append(header)

            if (state.status) card.append(makeEl('div', 'david-blocknote-ai-status', state.status))
            if (state.error) card.append(makeEl('div', 'david-blocknote-ai-error', state.error))

            if (state.question) {
                const qWrap = makeEl('div', 'david-blocknote-ai-question')
                qWrap.append(makeEl('p', '', state.question.question))
                if (state.question.options?.length) {
                    const opts = makeEl('div', 'david-blocknote-ai-question-options')
                    for (const option of state.question.options) {
                        const btn = makeEl('button', 'david-blocknote-ai-chip', option)
                        btn.type = 'button'
                        btn.disabled = state.pending
                        btn.addEventListener('click', () => runAi({ mode: state.scopeMode === 'insert' ? 'generate' : 'edit', promptText: option }))
                        opts.append(btn)
                    }
                    qWrap.append(opts)
                }
                card.append(qWrap)
            }

            if (state.proposal) {
                const preview = makeEl('div', 'david-blocknote-ai-preview markdown-body')
                const safeHtml = sanitizeMarkdownHtml(state.proposal)
                if (safeHtml) preview.innerHTML = safeHtml
                else preview.append(makeEl('pre', '', state.proposal))
                card.append(preview)

                const actions = makeEl('footer', 'david-blocknote-ai-card-actions')
                actions.append(makeEl('span', 'david-blocknote-ai-card-hint', zh ? '可繼續在下方輸入框微調內容，或直接套用' : 'Refine below or apply directly'))
                const btns = makeEl('div', 'david-blocknote-ai-card-btns')
                const discardBtn = makeEl('button', 'david-blocknote-ai-btn', zh ? '捨棄' : 'Discard')
                discardBtn.type = 'button'
                discardBtn.addEventListener('click', () => { resetSession(); render() })
                const applyLabel = state.proposalScope === 'insert'
                    ? (zh ? '插入游標處' : 'Insert at cursor')
                    : state.proposalScope === 'selection'
                        ? (zh ? '取代選取文字' : 'Replace selection')
                        : (zh ? '套用至筆記' : 'Apply to note')
                const applyBtn = makeEl('button', 'david-blocknote-ai-btn is-primary', applyLabel)
                applyBtn.type = 'button'
                applyBtn.addEventListener('click', applyProposal)
                btns.append(discardBtn, applyBtn)
                actions.append(btns)
                card.append(actions)
            }
            dock.append(card)
        }

        if (state.showTranslate) {
            const subbar = makeEl('div', 'david-blocknote-ai-subbar')
            subbar.append(makeEl('span', 'david-blocknote-ai-subbar-label', zh ? '目標語言：' : 'Target:'))
            for (const item of TRANSLATE_PRESETS) {
                const val = zh ? item.zh : item.en
                const btn = makeEl('button', 'david-blocknote-ai-subchip' + (state.targetLanguage === val ? ' is-active' : ''), val)
                btn.type = 'button'
                btn.addEventListener('click', () => { state.targetLanguage = val; render() })
                subbar.append(btn)
            }
            const langInput = makeEl('input', 'david-blocknote-ai-lang-input')
            langInput.type = 'text'
            langInput.value = state.targetLanguage
            langInput.placeholder = zh ? '其他語言' : 'Other language'
            langInput.addEventListener('input', e => { state.targetLanguage = e.target.value })
            const biLabel = makeEl('label', 'david-blocknote-ai-bilingual')
            const biCb = makeEl('input')
            biCb.type = 'checkbox'
            biCb.checked = state.bilingual
            biCb.addEventListener('change', e => { state.bilingual = e.target.checked })
            biLabel.append(biCb, makeEl('span', '', zh ? '雙語對照' : 'Bilingual'))
            const goBtn = makeEl('button', 'david-blocknote-ai-btn is-primary', zh ? '開始翻譯' : 'Translate')
            goBtn.type = 'button'
            goBtn.disabled = state.pending || !state.targetLanguage.trim()
            goBtn.addEventListener('click', () => {
                state.showTranslate = false
                runAi({
                    mode: 'translate',
                    explicitScope: state.selection.end > state.selection.start ? 'selection' : 'document',
                    translateLang: state.targetLanguage,
                    bilingual: state.bilingual,
                    resetTurns: true,
                })
            })
            subbar.append(langInput, biLabel, goBtn)
            dock.append(subbar)
        }

        if (state.showOptions) {
            const optBar = makeEl('div', 'david-blocknote-ai-subbar')
            optBar.append(makeEl('span', 'david-blocknote-ai-subbar-label', zh ? '風格：' : 'Style:'))
            for (const opt of STYLE_OPTIONS) {
                const btn = makeEl('button', 'david-blocknote-ai-subchip' + (state.styleId === opt.id ? ' is-active' : ''), zh ? opt.zh : opt.en)
                btn.type = 'button'
                btn.addEventListener('click', () => { state.styleId = opt.id; render() })
                optBar.append(btn)
            }
            dock.append(optBar)
        }

        const chipsRow = makeEl('div', 'david-blocknote-ai-chips')
        chipsRow.setAttribute('role', 'toolbar')
        const addChip = (icon, label, active, onClick) => {
            const btn = makeEl('button', 'david-blocknote-ai-chip' + (active ? ' is-active' : ''))
            btn.type = 'button'
            btn.disabled = state.pending
            btn.append(makeEl('span', '', icon), makeEl('span', '', label))
            btn.addEventListener('click', onClick)
            chipsRow.append(btn)
        }

        addChip('☰', zh ? '建立大綱' : 'Outline', false, () => {
            state.showMore = false
            state.showTranslate = false
            if (empty) {
                const prefix = zh ? '建立以下主題的大綱：' : 'Create an outline for: '
                state.instruction = prefix
                state.scopeMode = 'insert'
                render()
                const inp = dock.querySelector('.david-blocknote-ai-input')
                if (inp) { inp.focus(); inp.setSelectionRange(prefix.length, prefix.length) }
            } else {
                runAi({ mode: 'generate', explicitScope: 'insert', resetTurns: true, promptText: zh ? '根據現有筆記內容，建立清楚的階層大綱與重點摘要。' : 'Create a clear structured outline summarizing this note.' })
            }
        })
        addChip('📝', zh ? '會議記錄' : 'Meeting notes', false, () => {
            state.showMore = false
            state.showTranslate = false
            runAi({
                mode: empty ? 'generate' : 'edit',
                explicitScope: empty ? 'insert' : (state.selection.end > state.selection.start ? 'selection' : 'document'),
                resetTurns: true,
                promptText: empty
                    ? (zh ? '建立一份實用的會議記錄範本，包含會議資訊、議程、討論重點、決議事項與待辦清單 (- [ ])。' : 'Create a meeting notes template with agenda, discussion, decisions, and checklist (- [ ]).')
                    : (zh ? '將內容整理成結構化會議記錄（包含議程重點、決議事項與待辦清單 - [ ]）。' : 'Organize the content into structured meeting notes with decisions and checklist (- [ ]).'),
            })
        })
        addChip('☑', zh ? '待辦清單' : 'Action items', false, () => {
            state.showMore = false
            state.showTranslate = false
            if (empty) {
                const prefix = zh ? '為以下目標建立待辦清單：' : 'Create an action checklist for: '
                state.instruction = prefix
                state.scopeMode = 'insert'
                render()
                dock.querySelector('.david-blocknote-ai-input')?.focus()
            } else {
                runAi({ mode: 'generate', explicitScope: 'insert', resetTurns: true, promptText: zh ? '從目前筆記提取所有後續行動與待辦事項，輸出為 Markdown 待辦清單（- [ ]）。' : 'Extract actionable next steps as a Markdown checklist (- [ ]).' })
            }
        })
        if (!empty) {
            addChip('✨', zh ? '整理排版' : 'Format', false, () => {
                state.showMore = false
                state.showTranslate = false
                runAi({ mode: 'format', explicitScope: state.selection.end > state.selection.start ? 'selection' : 'document', resetTurns: true })
            })
            addChip('🌐', zh ? '翻譯' : 'Translate', state.showTranslate, () => {
                state.showMore = false
                state.showTranslate = !state.showTranslate
                render()
            })
        }

        const moreWrap = makeEl('div', 'david-blocknote-ai-more-wrap')
        const moreBtn = makeEl('button', 'david-blocknote-ai-chip')
        moreBtn.type = 'button'
        moreBtn.disabled = state.pending
        moreBtn.append(makeEl('span', '', '＋'), makeEl('span', '', zh ? '更多' : 'More'))
        moreBtn.addEventListener('click', () => { state.showMore = !state.showMore; render() })
        moreWrap.append(moreBtn)
        if (state.showMore) {
            const menu = makeEl('div', 'david-blocknote-ai-more-menu')
            const b1 = makeEl('button', '', zh ? '💡 腦力激盪' : '💡 Brainstorm ideas')
            b1.type = 'button'
            b1.addEventListener('click', () => {
                state.showMore = false
                state.instruction = zh ? '腦力激盪並列出 5 個切入點：' : 'Brainstorm 5 angles for: '
                state.scopeMode = 'insert'
                render()
                dock.querySelector('.david-blocknote-ai-input')?.focus()
            })
            menu.append(b1)
            if (!empty) {
                const b2 = makeEl('button', '', zh ? '📌 生成摘要' : '📌 Executive summary')
                b2.type = 'button'
                b2.addEventListener('click', () => {
                    state.showMore = false
                    runAi({ mode: 'generate', explicitScope: 'insert', resetTurns: true, promptText: zh ? '為這份筆記撰寫一段精簡的執行摘要。' : 'Draft a concise executive summary for this note.' })
                })
                menu.append(b2)
            }
            moreWrap.append(menu)
        }
        chipsRow.append(moreWrap)
        dock.append(chipsRow)

        const form = makeEl('form', 'david-blocknote-ai-pill')
        const scopeLabel = state.scopeMode === 'selection' && state.selection.end > state.selection.start
            ? (zh ? `選取 ${state.selection.text.length} 字` : `${state.selection.text.length} chars`)
            : state.scopeMode === 'document'
                ? (zh ? '整份筆記' : 'Whole note')
                : (zh ? '游標插入' : 'Insert')
        const scopeBtn = makeEl('button', 'david-blocknote-ai-scope-btn' + (empty ? ' is-static' : ''))
        scopeBtn.type = 'button'
        scopeBtn.disabled = empty || state.pending
        scopeBtn.title = zh ? '點擊切換作用範圍（游標插入 / 選取文字 / 整份筆記）' : 'Switch scope (Insert / Selection / Whole note)'
        scopeBtn.append(makeEl('span', '', state.scopeMode === 'insert' ? '+' : '⇄'), makeEl('span', '', scopeLabel))
        scopeBtn.addEventListener('click', () => {
            if (empty) return
            if (state.scopeMode === 'insert') state.scopeMode = state.selection.end > state.selection.start ? 'selection' : 'document'
            else if (state.scopeMode === 'selection') state.scopeMode = 'document'
            else state.scopeMode = 'insert'
            render()
        })

        const optBtn = makeEl('button', 'david-blocknote-ai-icon-btn' + (state.showOptions || state.styleId !== 'none' ? ' is-active' : ''))
        optBtn.type = 'button'
        optBtn.title = zh ? '設定風格與格式' : 'Style & format options'
        optBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>'
        optBtn.addEventListener('click', () => { state.showOptions = !state.showOptions; render() })

        const input = makeEl('input', 'david-blocknote-ai-input')
        input.type = 'text'
        input.value = state.instruction
        input.readOnly = state.pending
        input.placeholder = zh ? '建立以下主題的大綱：…（或請 AI 改寫筆記）' : 'Create an outline for: … (or ask AI to edit)'
        input.setAttribute('aria-label', zh ? 'AI 協作指令' : 'AI collaboration prompt')
        input.addEventListener('input', e => {
            state.instruction = e.target.value
            const sendBtn = form.querySelector('.david-blocknote-ai-send')
            if (sendBtn) sendBtn.disabled = state.pending || !state.instruction.trim()
        })
        input.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                e.preventDefault()
                state.userToggled = false
                render()
            }
        })

        const minBtn = makeEl('button', 'david-blocknote-ai-icon-btn', '×')
        minBtn.type = 'button'
        minBtn.title = zh ? '收合 AI 協作列' : 'Minimize AI bar'
        minBtn.addEventListener('click', () => { state.userToggled = false; render() })

        const sendBtn = makeEl('button', 'david-blocknote-ai-send', state.pending ? '…' : '↑')
        sendBtn.type = 'submit'
        sendBtn.disabled = state.pending || !state.instruction.trim()
        sendBtn.title = zh ? '送出給 AI' : 'Send to AI'

        form.addEventListener('submit', e => {
            e.preventDefault()
            if (!state.instruction.trim() || state.pending) return
            runAi({ mode: state.scopeMode === 'insert' ? 'generate' : 'edit', promptText: state.instruction })
        })
        form.append(scopeBtn, optBtn, input, minBtn, sendBtn)
        dock.append(form)
    }

    textarea.addEventListener('input', () => {
        if (state.userToggled === null) render()
    })
    textarea.addEventListener('mouseup', () => {
        captureSelection()
        if (isExpanded()) render()
    })
    textarea.addEventListener('keyup', e => {
        if (e.shiftKey) {
            captureSelection()
            if (isExpanded()) render()
        }
    })
    window.addEventListener('keydown', e => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j' && !e.shiftKey && !e.altKey) {
            e.preventDefault()
            captureSelection()
            state.userToggled = !isExpanded()
            render()
            if (isExpanded()) dock.querySelector('.david-blocknote-ai-input')?.focus()
        }
    })
    window.addEventListener('cf-notepad-lang-change', render)

    render()
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMarkdownAiDock)
} else {
    initMarkdownAiDock()
}
