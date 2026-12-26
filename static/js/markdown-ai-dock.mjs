import {
    STYLE_OPTIONS,
    TRANSLATE_PRESETS,
    callAiFormatEndpoint,
    formatAiDockError,
    getShortcutBadgeLabel,
    isModalBlockingShortcut,
    renderSafeMarkdownPreview,
} from './ai-dock-shared.mjs'
import { guardFormImeEnter, isImeComposing } from './ime-guard.mjs'

export function initMarkdownAiDock() {
    const dock = document.getElementById('md-ai-dock')
    const textarea = document.getElementById('contents')
    if (!dock || !textarea || textarea.tagName !== 'TEXTAREA') return
    if (dock.dataset.aiDockInitialized === '1') return
    dock.dataset.aiDockInitialized = '1'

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
        sourceTextSnapshot: null,
        requestSeq: 0,
    }

    const isZh = () => (document.documentElement.getAttribute('lang') || window.APP_STATE?.lang || 'zh-TW').startsWith('zh')
    const isEmptyDoc = () => !textarea.value.trim()
    const isExpanded = () => (state.userToggled !== null ? state.userToggled : isEmptyDoc())
    const isProposalStale = () => Boolean(state.proposal && typeof state.sourceTextSnapshot === 'string' && textarea.value !== state.sourceTextSnapshot)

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
        state.sourceTextSnapshot = null
    }

    const makeEl = (tag, className, text) => {
        const el = document.createElement(tag)
        if (className) el.className = className
        if (text !== undefined) el.textContent = text
        return el
    }

    const setVisible = (el, visible) => {
        el.hidden = !visible
        el.style.display = visible ? '' : 'none'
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
            input.focus()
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

        state.sourceTextSnapshot = docText
        state.pending = true
        state.error = ''
        state.question = null
        state.status = zh ? 'AI 正在生成內容…' : 'AI is drafting…'
        render()

        try {
            const payload = {
                text: docText,
                mode,
                editorFormat: 'markdown',
                ...(useSelection ? { selectionStart: state.selection.start, selectionEnd: state.selection.end } : {}),
                ...(mode !== 'format' && mode !== 'translate' ? { instruction: fullInstruction } : {}),
                ...(mode === 'edit' || mode === 'generate' ? { conversation: currentTurns.slice(-6) } : {}),
                ...(mode === 'translate' ? { targetLanguage: translateLang || state.targetLanguage, bilingual } : {}),
            }
            const data = await callAiFormatEndpoint(payload, isActive)
            if (!isActive()) return
            if (!data) {
                state.status = zh ? '已取消安全驗證，請再試一次。' : 'Verification canceled. Try again.'
                render()
                return
            }

            const replyType = (mode === 'format' || mode === 'translate')
                ? 'proposal'
                : (data.type || (typeof data.result === 'string' ? 'proposal' : ''))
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
            state.error = formatAiDockError(
                error,
                zh,
                'AI 暫時無法完成請求，請稍後再試。',
                'AI could not complete the request. Try again.'
            )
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
        if (isProposalStale()) {
            state.error = zh
                ? '原文在 AI 生成後已變更，請捨棄並重新產生以避免錯位覆蓋。'
                : 'Document changed since this draft was generated. Discard and regenerate to avoid overwriting.'
            render()
            return
        }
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
            const start = Math.min(cur.length, Math.max(0, state.proposalRange.start))
            const end = Math.min(cur.length, Math.max(start, state.proposalRange.end))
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

    // Build persistent DOM elements once so focus, IME, and preview scroll never reset on re-render.
    const triggerBtn = makeEl('button', 'david-blocknote-ai-trigger')
    triggerBtn.type = 'button'
    const triggerSparkle = makeEl('span', 'david-blocknote-ai-sparkle', '✦')
    triggerSparkle.setAttribute('aria-hidden', 'true')
    const triggerText = makeEl('span', '', '')
    const triggerKbd = makeEl('kbd', '', getShortcutBadgeLabel())
    triggerBtn.append(triggerSparkle, triggerText, triggerKbd)
    triggerBtn.addEventListener('click', () => {
        captureSelection()
        state.userToggled = true
        render()
        input.focus()
    })

    const card = makeEl('div', 'david-blocknote-ai-card')
    const cardHeader = makeEl('header', 'david-blocknote-ai-card-header')
    const cardTitle = makeEl('span', 'david-blocknote-ai-card-title', '')
    const cardCloseBtn = makeEl('button', 'david-blocknote-ai-card-close', '×')
    cardCloseBtn.type = 'button'
    cardCloseBtn.addEventListener('click', () => { resetSession(); render() })
    cardHeader.append(cardTitle, cardCloseBtn)
    const statusEl = makeEl('div', 'david-blocknote-ai-status')
    statusEl.setAttribute('aria-live', 'polite')
    const errorEl = makeEl('div', 'david-blocknote-ai-error')
    errorEl.setAttribute('role', 'alert')
    const staleWarnEl = makeEl('div', 'david-blocknote-ai-error')
    staleWarnEl.setAttribute('role', 'alert')
    const questionWrap = makeEl('div', 'david-blocknote-ai-question')
    const questionTextEl = makeEl('p', '')
    const questionOptsEl = makeEl('div', 'david-blocknote-ai-question-options')
    questionWrap.append(questionTextEl, questionOptsEl)
    const previewEl = makeEl('div', 'david-blocknote-ai-preview markdown-body')
    const cardActions = makeEl('footer', 'david-blocknote-ai-card-actions')
    const cardHintEl = makeEl('span', 'david-blocknote-ai-card-hint', '')
    const cardBtns = makeEl('div', 'david-blocknote-ai-card-btns')
    const discardBtn = makeEl('button', 'david-blocknote-ai-btn', '')
    discardBtn.type = 'button'
    discardBtn.addEventListener('click', () => { resetSession(); render() })
    const applyBtn = makeEl('button', 'david-blocknote-ai-btn is-primary', '')
    applyBtn.type = 'button'
    applyBtn.addEventListener('click', applyProposal)
    cardBtns.append(discardBtn, applyBtn)
    cardActions.append(cardHintEl, cardBtns)
    card.append(cardHeader, statusEl, errorEl, staleWarnEl, questionWrap, previewEl, cardActions)

    const translateBar = makeEl('div', 'david-blocknote-ai-subbar')
    const translateLabelEl = makeEl('span', 'david-blocknote-ai-subbar-label', '')
    const translatePresetBtns = TRANSLATE_PRESETS.map(item => {
        const btn = makeEl('button', 'david-blocknote-ai-subchip', '')
        btn.type = 'button'
        btn.addEventListener('click', () => {
            const val = isZh() ? item.zh : item.en
            state.targetLanguage = val
            langInput.value = val
            render()
        })
        return { item, btn }
    })
    const langInput = makeEl('input', 'david-blocknote-ai-lang-input')
    langInput.type = 'text'
    langInput.value = state.targetLanguage
    langInput.addEventListener('input', e => {
        state.targetLanguage = e.target.value
        translateGoBtn.disabled = state.pending || !state.targetLanguage.trim()
    })
    const biLabel = makeEl('label', 'david-blocknote-ai-bilingual')
    const biCb = makeEl('input')
    biCb.type = 'checkbox'
    biCb.checked = state.bilingual
    biCb.addEventListener('change', e => { state.bilingual = e.target.checked })
    const biSpan = makeEl('span', '', '')
    biLabel.append(biCb, biSpan)
    const translateGoBtn = makeEl('button', 'david-blocknote-ai-btn is-primary', '')
    translateGoBtn.type = 'button'
    translateGoBtn.addEventListener('click', () => {
        state.showTranslate = false
        runAi({
            mode: 'translate',
            explicitScope: state.scopeMode === 'document'
                ? 'document'
                : (state.selection.end > state.selection.start ? 'selection' : 'document'),
            translateLang: state.targetLanguage,
            bilingual: state.bilingual,
            resetTurns: true,
        })
    })
    translateBar.append(
        translateLabelEl,
        ...translatePresetBtns.map(p => p.btn),
        langInput,
        biLabel,
        translateGoBtn
    )

    const optionsBar = makeEl('div', 'david-blocknote-ai-subbar')
    optionsBar.setAttribute('role', 'group')
    const optionsLabelEl = makeEl('span', 'david-blocknote-ai-subbar-label', '')
    const styleBtns = STYLE_OPTIONS.map(opt => {
        const btn = makeEl('button', 'david-blocknote-ai-subchip', '')
        btn.type = 'button'
        btn.addEventListener('click', () => { state.styleId = opt.id; render() })
        return { opt, btn }
    })
    optionsBar.append(optionsLabelEl, ...styleBtns.map(s => s.btn))

    const chipsRow = makeEl('div', 'david-blocknote-ai-chips')
    chipsRow.setAttribute('role', 'toolbar')
    const makeChipBtn = (icon, onClick) => {
        const btn = makeEl('button', 'david-blocknote-ai-chip')
        btn.type = 'button'
        const iconSpan = makeEl('span', '', icon)
        iconSpan.setAttribute('aria-hidden', 'true')
        const labelSpan = makeEl('span', '', '')
        btn.append(iconSpan, labelSpan)
        btn.addEventListener('click', onClick)
        return { btn, labelSpan }
    }

    const outlineChip = makeChipBtn('☰', () => {
        const zh = isZh()
        state.showMore = false
        state.showTranslate = false
        if (isEmptyDoc()) {
            const prefix = zh ? '建立以下主題的大綱：' : 'Create an outline for: '
            state.instruction = prefix
            state.scopeMode = 'insert'
            render()
            input.focus()
            input.setSelectionRange(prefix.length, prefix.length)
        } else {
            runAi({
                mode: 'generate',
                explicitScope: 'insert',
                resetTurns: true,
                promptText: zh ? '根據現有筆記內容，建立清楚的階層大綱與重點摘要。' : 'Create a clear structured outline summarizing this note.',
            })
        }
    })
    const meetingChip = makeChipBtn('📝', () => {
        const zh = isZh()
        const empty = isEmptyDoc()
        state.showMore = false
        state.showTranslate = false
        runAi({
            mode: empty ? 'generate' : 'edit',
            explicitScope: empty
                ? 'insert'
                : (state.scopeMode === 'document' ? 'document' : (state.selection.end > state.selection.start ? 'selection' : 'document')),
            resetTurns: true,
            promptText: empty
                ? (zh ? '建立一份實用的會議記錄範本，包含會議資訊、議程、討論重點、決議事項與待辦清單 (- [ ])。' : 'Create a meeting notes template with agenda, discussion, decisions, and checklist (- [ ]).')
                : (zh ? '將內容整理成結構化會議記錄（包含議程重點、決議事項與待辦清單 - [ ]）。' : 'Organize the content into structured meeting notes with decisions and checklist (- [ ]).'),
        })
    })
    const tasksChip = makeChipBtn('☑', () => {
        const zh = isZh()
        state.showMore = false
        state.showTranslate = false
        if (isEmptyDoc()) {
            const prefix = zh ? '為以下目標建立待辦清單：' : 'Create an action checklist for: '
            state.instruction = prefix
            state.scopeMode = 'insert'
            render()
            input.focus()
        } else {
            runAi({
                mode: 'generate',
                explicitScope: 'insert',
                resetTurns: true,
                promptText: zh ? '從目前筆記提取所有後續行動與待辦事項，輸出為 Markdown 待辦清單（- [ ]）。' : 'Extract actionable next steps as a Markdown checklist (- [ ]).',
            })
        }
    })
    const formatChip = makeChipBtn('✨', () => {
        state.showMore = false
        state.showTranslate = false
        runAi({
            mode: 'format',
            explicitScope: state.scopeMode === 'document'
                ? 'document'
                : (state.selection.end > state.selection.start ? 'selection' : 'document'),
            resetTurns: true,
        })
    })
    const translateChip = makeChipBtn('🌐', () => {
        state.showMore = false
        state.showTranslate = !state.showTranslate
        render()
    })

    const moreWrap = makeEl('div', 'david-blocknote-ai-more-wrap')
    const moreBtn = makeEl('button', 'david-blocknote-ai-chip')
    moreBtn.type = 'button'
    moreBtn.setAttribute('aria-haspopup', 'menu')
    const moreIconSpan = makeEl('span', '', '＋')
    moreIconSpan.setAttribute('aria-hidden', 'true')
    const moreLabelSpan = makeEl('span', '', '')
    moreBtn.append(moreIconSpan, moreLabelSpan)
    moreBtn.addEventListener('click', () => { state.showMore = !state.showMore; render() })
    const moreMenu = makeEl('div', 'david-blocknote-ai-more-menu')
    moreMenu.setAttribute('role', 'menu')
    const brainstormItem = makeEl('button', '', '')
    brainstormItem.type = 'button'
    brainstormItem.setAttribute('role', 'menuitem')
    brainstormItem.addEventListener('click', () => {
        state.showMore = false
        state.instruction = isZh() ? '腦力激盪並列出 5 個切入點：' : 'Brainstorm 5 angles for: '
        state.scopeMode = 'insert'
        render()
        input.focus()
    })
    const summaryItem = makeEl('button', '', '')
    summaryItem.type = 'button'
    summaryItem.setAttribute('role', 'menuitem')
    summaryItem.addEventListener('click', () => {
        state.showMore = false
        runAi({
            mode: 'generate',
            explicitScope: 'insert',
            resetTurns: true,
            promptText: isZh() ? '為這份筆記撰寫一段精簡的執行摘要。' : 'Draft a concise executive summary for this note.',
        })
    })
    moreMenu.append(brainstormItem, summaryItem)
    moreWrap.append(moreBtn, moreMenu)
    chipsRow.append(
        outlineChip.btn,
        meetingChip.btn,
        tasksChip.btn,
        formatChip.btn,
        translateChip.btn,
        moreWrap
    )

    const form = makeEl('form', 'david-blocknote-ai-pill')
    const scopeBtn = makeEl('button', 'david-blocknote-ai-scope-btn')
    scopeBtn.type = 'button'
    const scopeIconSpan = makeEl('span', '', '+')
    scopeIconSpan.setAttribute('aria-hidden', 'true')
    const scopeTextSpan = makeEl('span', '', '')
    scopeBtn.append(scopeIconSpan, scopeTextSpan)
    scopeBtn.addEventListener('click', () => {
        if (isEmptyDoc()) return
        if (state.scopeMode === 'insert') state.scopeMode = state.selection.end > state.selection.start ? 'selection' : 'document'
        else if (state.scopeMode === 'selection') state.scopeMode = 'document'
        else state.scopeMode = 'insert'
        render()
    })

    const optBtn = makeEl('button', 'david-blocknote-ai-icon-btn')
    optBtn.type = 'button'
    optBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>'
    optBtn.addEventListener('click', () => { state.showOptions = !state.showOptions; render() })

    const input = makeEl('input', 'david-blocknote-ai-input')
    input.type = 'text'
    input.addEventListener('input', e => {
        state.instruction = e.target.value
        sendBtn.disabled = state.pending || !state.instruction.trim()
    })

    const minBtn = makeEl('button', 'david-blocknote-ai-icon-btn', '×')
    minBtn.type = 'button'
    minBtn.addEventListener('click', () => { state.userToggled = false; render() })

    const sendBtn = makeEl('button', 'david-blocknote-ai-send', '↑')
    sendBtn.type = 'submit'

    guardFormImeEnter(form)
    form.addEventListener('submit', e => {
        e.preventDefault()
        if (!state.instruction.trim() || state.pending) return
        runAi({ mode: state.scopeMode === 'insert' ? 'generate' : 'edit', promptText: state.instruction })
    })
    form.append(scopeBtn, optBtn, input, minBtn, sendBtn)

    dock.replaceChildren(triggerBtn, card, translateBar, optionsBar, chipsRow, form)

    let renderedProposalText = null
    let renderedQuestionKey = null

    const render = () => {
        const zh = isZh()
        const empty = isEmptyDoc()
        const expanded = isExpanded()
        const stale = isProposalStale()
        dock.className = 'david-blocknote-ai-dock is-overlay is-markdown-dock ' + (expanded ? 'is-expanded' : 'is-collapsed')

        if (expanded) {
            dock.setAttribute('role', 'region')
            dock.setAttribute('aria-label', zh ? 'Markdown AI 寫作協作' : 'Markdown AI Collaborator')
        } else {
            dock.removeAttribute('role')
            dock.removeAttribute('aria-label')
        }

        triggerBtn.title = zh ? '開啟 AI 寫作協作 (Cmd/Ctrl + J)' : 'Open AI Collaborator (Cmd/Ctrl + J)'
        triggerBtn.setAttribute('aria-label', zh ? '開啟 AI 寫作協作' : 'Open AI Collaborator')
        triggerText.textContent = zh ? 'AI 協作' : 'AI Assist'
        triggerKbd.textContent = getShortcutBadgeLabel()
        setVisible(triggerBtn, !expanded)

        const showCard = expanded && Boolean(state.proposal || state.question || state.status || state.error)
        setVisible(card, showCard)
        if (showCard) {
            cardTitle.textContent = zh ? '✦ AI 協作預覽' : '✦ AI Collaboration Preview'
            cardCloseBtn.setAttribute('aria-label', zh ? '清除預覽' : 'Discard preview')
            statusEl.textContent = state.status
            setVisible(statusEl, Boolean(state.status))
            errorEl.textContent = state.error
            setVisible(errorEl, Boolean(state.error))
            staleWarnEl.textContent = stale
                ? (zh ? '原文在 AI 生成後已變更，請捨棄並重新產生以避免錯位覆蓋。' : 'Document changed since this draft was generated. Discard and regenerate to avoid overwriting.')
                : ''
            setVisible(staleWarnEl, stale)

            const qKey = state.question ? JSON.stringify(state.question) : ''
            setVisible(questionWrap, Boolean(state.question))
            if (state.question && qKey !== renderedQuestionKey) {
                renderedQuestionKey = qKey
                questionTextEl.textContent = state.question.question
                questionOptsEl.replaceChildren()
                if (state.question.options?.length) {
                    for (const option of state.question.options) {
                        const btn = makeEl('button', 'david-blocknote-ai-chip', option)
                        btn.type = 'button'
                        btn.disabled = state.pending
                        btn.addEventListener('click', () => runAi({ mode: state.scopeMode === 'insert' ? 'generate' : 'edit', promptText: option }))
                        questionOptsEl.append(btn)
                    }
                }
            } else if (!state.question) {
                renderedQuestionKey = ''
            }
            if (state.question) {
                questionOptsEl.querySelectorAll('button').forEach(btn => { btn.disabled = state.pending })
            }

            const hasProposal = Boolean(state.proposal)
            setVisible(previewEl, hasProposal)
            setVisible(cardActions, hasProposal)
            if (hasProposal) {
                if (state.proposal !== renderedProposalText) {
                    renderedProposalText = state.proposal
                    const safeHtml = renderSafeMarkdownPreview(state.proposal)
                    if (safeHtml !== null) previewEl.innerHTML = safeHtml
                    else previewEl.replaceChildren(makeEl('pre', '', state.proposal))
                }
                cardHintEl.textContent = zh ? '可繼續在下方輸入框微調內容，或直接套用' : 'Refine below or apply directly'
                discardBtn.textContent = zh ? '捨棄' : 'Discard'
                applyBtn.textContent = state.proposalScope === 'insert'
                    ? (zh ? '插入游標處' : 'Insert at cursor')
                    : state.proposalScope === 'selection'
                        ? (zh ? '取代選取文字' : 'Replace selection')
                        : (zh ? '套用至筆記' : 'Apply to note')
                applyBtn.disabled = state.pending || stale
            } else {
                renderedProposalText = null
            }
        }

        setVisible(translateBar, expanded && state.showTranslate)
        translateLabelEl.textContent = zh ? '目標語言：' : 'Target:'
        for (const { item, btn } of translatePresetBtns) {
            const val = zh ? item.zh : item.en
            btn.textContent = val
            const active = state.targetLanguage === val
            btn.className = 'david-blocknote-ai-subchip' + (active ? ' is-active' : '')
            btn.setAttribute('aria-pressed', active ? 'true' : 'false')
        }
        langInput.placeholder = zh ? '其他語言' : 'Other language'
        langInput.setAttribute('aria-label', zh ? '翻譯目標語言' : 'Target language')
        if (document.activeElement !== langInput && langInput.value !== state.targetLanguage) {
            langInput.value = state.targetLanguage
        }
        biCb.checked = state.bilingual
        biSpan.textContent = zh ? '雙語對照' : 'Bilingual'
        translateGoBtn.textContent = zh ? '開始翻譯' : 'Translate'
        translateGoBtn.disabled = state.pending || !state.targetLanguage.trim()

        setVisible(optionsBar, expanded && state.showOptions)
        optionsBar.setAttribute('aria-label', zh ? '輸出風格選項' : 'Output style options')
        optionsLabelEl.textContent = zh ? '風格：' : 'Style:'
        for (const { opt, btn } of styleBtns) {
            btn.textContent = zh ? opt.zh : opt.en
            const active = state.styleId === opt.id
            btn.className = 'david-blocknote-ai-subchip' + (active ? ' is-active' : '')
            btn.setAttribute('aria-pressed', active ? 'true' : 'false')
        }

        setVisible(chipsRow, expanded)
        chipsRow.setAttribute('aria-label', zh ? 'AI 快速協作指令' : 'AI quick actions')
        outlineChip.labelSpan.textContent = zh ? '建立大綱' : 'Outline'
        meetingChip.labelSpan.textContent = zh ? '會議記錄' : 'Meeting notes'
        tasksChip.labelSpan.textContent = zh ? '待辦清單' : 'Action items'
        formatChip.labelSpan.textContent = zh ? '整理排版' : 'Format'
        translateChip.labelSpan.textContent = zh ? '翻譯' : 'Translate'
        translateChip.btn.className = 'david-blocknote-ai-chip' + (state.showTranslate ? ' is-active' : '')
        translateChip.btn.setAttribute('aria-pressed', state.showTranslate ? 'true' : 'false')

        outlineChip.btn.disabled = state.pending
        meetingChip.btn.disabled = state.pending
        tasksChip.btn.disabled = state.pending
        formatChip.btn.disabled = state.pending
        translateChip.btn.disabled = state.pending
        setVisible(formatChip.btn, !empty)
        setVisible(translateChip.btn, !empty)

        moreLabelSpan.textContent = zh ? '更多' : 'More'
        moreBtn.disabled = state.pending
        moreBtn.setAttribute('aria-expanded', state.showMore ? 'true' : 'false')
        setVisible(moreMenu, expanded && state.showMore)
        brainstormItem.textContent = zh ? '💡 腦力激盪' : '💡 Brainstorm ideas'
        summaryItem.textContent = zh ? '📌 生成摘要' : '📌 Executive summary'
        setVisible(summaryItem, !empty)

        setVisible(form, expanded)
        const scopeLabel = state.scopeMode === 'selection' && state.selection.end > state.selection.start
            ? (zh ? `選取 ${state.selection.text.length} 字` : `${state.selection.text.length} chars`)
            : state.scopeMode === 'document'
                ? (zh ? '整份筆記' : 'Whole note')
                : (zh ? '游標插入' : 'Insert')
        scopeBtn.className = 'david-blocknote-ai-scope-btn' + (empty ? ' is-static' : '')
        scopeBtn.disabled = empty || state.pending
        scopeBtn.title = zh ? '點擊切換作用範圍（游標插入 / 選取文字 / 整份筆記）' : 'Switch scope (Insert / Selection / Whole note)'
        scopeIconSpan.textContent = state.scopeMode === 'insert' ? '+' : '⇄'
        scopeTextSpan.textContent = scopeLabel

        optBtn.className = 'david-blocknote-ai-icon-btn' + (state.showOptions || state.styleId !== 'none' ? ' is-active' : '')
        optBtn.title = zh ? '設定風格與格式' : 'Style & format options'
        optBtn.setAttribute('aria-label', zh ? '設定風格與格式' : 'Style & format options')
        optBtn.setAttribute('aria-expanded', state.showOptions ? 'true' : 'false')

        if (input.value !== state.instruction && document.activeElement !== input) {
            input.value = state.instruction
        }
        input.readOnly = state.pending
        input.placeholder = zh ? '建立以下主題的大綱：…（或請 AI 改寫筆記）' : 'Create an outline for: … (or ask AI to edit)'
        input.setAttribute('aria-label', zh ? 'AI 協作指令' : 'AI collaboration prompt')

        minBtn.title = zh ? '收合 AI 協作列' : 'Minimize AI bar'
        minBtn.setAttribute('aria-label', zh ? '收合 AI 協作列' : 'Minimize AI bar')
        sendBtn.textContent = state.pending ? '…' : '↑'
        sendBtn.disabled = state.pending || !state.instruction.trim()
        sendBtn.title = zh ? '送出給 AI' : 'Send to AI'
        sendBtn.setAttribute('aria-label', zh ? '送出給 AI' : 'Send to AI')
    }

    dock.addEventListener('keydown', e => {
        if (isImeComposing(e) || e.key !== 'Escape') return
        if (state.showMore) {
            e.preventDefault()
            e.stopPropagation()
            state.showMore = false
            render()
            moreBtn.focus()
            return
        }
        if (state.showTranslate || state.showOptions) {
            e.preventDefault()
            e.stopPropagation()
            state.showTranslate = false
            state.showOptions = false
            render()
            return
        }
        if (isExpanded()) {
            e.preventDefault()
            state.userToggled = false
            render()
        }
    })

    document.addEventListener('pointerdown', e => {
        if (state.showMore && !moreWrap.contains(e.target)) {
            state.showMore = false
            render()
        }
    })

    textarea.addEventListener('input', () => {
        if (state.userToggled === null || state.proposal) render()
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
        if (e.repeat || isImeComposing(e)) return
        if ((e.metaKey || e.ctrlKey) && e.key?.toLowerCase() === 'j' && !e.shiftKey && !e.altKey) {
            if (isModalBlockingShortcut()) return
            e.preventDefault()
            captureSelection()
            state.userToggled = !isExpanded()
            render()
            if (isExpanded()) input.focus()
        }
    })

    render()
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMarkdownAiDock)
    } else {
        initMarkdownAiDock()
    }
}
