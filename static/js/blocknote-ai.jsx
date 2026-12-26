import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
    STYLE_OPTIONS,
    TRANSLATE_PRESETS,
    callAiFormatEndpoint,
    formatAiDockError,
    getShortcutBadgeLabel,
    isModalBlockingShortcut,
    mergePreservedEmbeds,
    renderSafeMarkdownPreview,
    sanitizeAiGeneratedBlocks,
} from './ai-dock-shared.mjs'
import { createImeGuard } from './ime-guard.mjs'

const inlineText = content => {
    if (typeof content === 'string') return content
    if (!Array.isArray(content)) return ''
    return content.map(item => (typeof item === 'string' ? item : item?.type === 'link' ? inlineText(item.content) : (item?.text || ''))).join('')
}

function isDocumentEmpty(editor) {
    const docs = editor?.document || []
    if (docs.length !== 1) return docs.length === 0
    const first = docs[0]
    if (!first || first.type === 'davidEmbed') return false
    return !inlineText(first.content).trim() && (!Array.isArray(first.children) || first.children.length === 0)
}


export function BlockNoteAiCollaborator({ editor, isZh, save, normalizeImportedBlocks }) {
    const [isEmptyDoc, setIsEmptyDoc] = useState(() => isDocumentEmpty(editor))
    const [hasEmbeds, setHasEmbeds] = useState(() => (editor?.document || []).some(b => b?.type === 'davidEmbed'))
    const [userToggled, setUserToggled] = useState(null) // null = follow empty state, true/false = explicit
    const [scopeMode, setScopeMode] = useState('insert') // 'insert' | 'selection' | 'document'
    const [selectionInfo, setSelectionInfo] = useState({ blockIds: [], markdown: '', hasEmbeds: false })
    const [instruction, setInstruction] = useState('')
    const [styleId, setStyleId] = useState('none')
    const [showOptions, setShowOptions] = useState(false)
    const [showMoreChips, setShowMoreChips] = useState(false)
    const [showTranslateBar, setShowTranslateBar] = useState(false)
    const [targetLanguage, setTargetLanguage] = useState(isZh ? '英文' : 'English')
    const [bilingual, setBilingual] = useState(false)
    const [pending, setPending] = useState(false)
    const [statusText, setStatusText] = useState('')
    const [errorText, setErrorText] = useState('')
    const [turns, setTurns] = useState([])
    const [questionState, setQuestionState] = useState(null) // { question, options }
    const [proposal, setProposal] = useState('')
    const [proposalScope, setProposalScope] = useState('insert')
    const [proposalTargetIds, setProposalTargetIds] = useState([])

    const inputRef = useRef(null)
    const imeRef = useRef(null)
    const moreWrapRef = useRef(null)
    const moreBtnRef = useRef(null)
    const activeRequestRef = useRef(0)
    const pendingRef = useRef(pending)
    const proposalRef = useRef(proposal)
    const scopeModeRef = useRef(scopeMode)
    pendingRef.current = pending
    proposalRef.current = proposal
    scopeModeRef.current = scopeMode

    const isExpanded = userToggled !== null ? userToggled : isEmptyDoc

    const syncDocState = useCallback(() => {
        if (!editor) return
        setIsEmptyDoc(isDocumentEmpty(editor))
        setHasEmbeds((editor.document || []).some(b => b?.type === 'davidEmbed'))
    }, [editor])

    const captureSelection = useCallback(() => {
        if (!editor) return
        const selected = editor.getSelection?.()?.blocks || []
        const domSelectedText = window.getSelection?.()?.toString?.()?.trim() || ''
        let targetBlocks = selected
        if (!targetBlocks.length && domSelectedText) {
            const cursorBlock = editor.getTextCursorPosition?.()?.block
            if (cursorBlock) targetBlocks = [cursorBlock]
        }
        const nonEmbeds = targetBlocks.filter(b => b && b.type !== 'davidEmbed')
        const hasSelEmbeds = targetBlocks.some(b => b?.type === 'davidEmbed')
        let markdown = ''
        if (nonEmbeds.length) {
            try {
                markdown = String(editor.blocksToMarkdownLossy(nonEmbeds) || '').trim()
            } catch {
                markdown = ''
            }
        }
        const blockIds = nonEmbeds.map(b => b.id).filter(Boolean)
        setSelectionInfo({ blockIds, markdown, hasEmbeds: hasSelEmbeds })
        if (blockIds.length > 0 && markdown && scopeModeRef.current === 'insert' && !pendingRef.current && !proposalRef.current) {
            setScopeMode('selection')
        } else if (!blockIds.length && scopeModeRef.current === 'selection' && !pendingRef.current && !proposalRef.current) {
            setScopeMode('insert')
        }
    }, [editor])

    useEffect(() => {
        if (!editor) return
        syncDocState()
        const unsubChange = editor.onChange?.(() => syncDocState())
        const unsubSel = editor.onSelectionChange?.(() => captureSelection())
        return () => {
            unsubChange?.()
            unsubSel?.()
        }
    }, [editor, syncDocState, captureSelection])

    useEffect(() => {
        const handleOpen = () => {
            setUserToggled(true)
            setTimeout(() => inputRef.current?.focus(), 30)
        }
        const handleKeyDown = event => {
            if (event.repeat) return
            if ((event.metaKey || event.ctrlKey) && event.key?.toLowerCase() === 'j' && !event.shiftKey && !event.altKey) {
                if (isModalBlockingShortcut()) return
                event.preventDefault()
                setUserToggled(prev => {
                    const next = !(prev !== null ? prev : isDocumentEmpty(editor))
                    if (next) setTimeout(() => inputRef.current?.focus(), 30)
                    return next
                })
            }
        }
        const handlePointerDown = event => {
            if (moreWrapRef.current && !moreWrapRef.current.contains(event.target)) {
                setShowMoreChips(false)
            }
        }
        window.addEventListener('cf-notepad-block-ai-open', handleOpen)
        window.addEventListener('keydown', handleKeyDown)
        document.addEventListener('pointerdown', handlePointerDown)
        return () => {
            window.removeEventListener('cf-notepad-block-ai-open', handleOpen)
            window.removeEventListener('keydown', handleKeyDown)
            document.removeEventListener('pointerdown', handlePointerDown)
        }
    }, [editor])

    const getDocTextMarkdown = useCallback(() => {
        const textBlocks = (editor?.document || []).filter(b => b && b.type !== 'davidEmbed')
        if (!textBlocks.length) return ''
        try {
            return String(editor.blocksToMarkdownLossy(textBlocks) || '').trim()
        } catch {
            return ''
        }
    }, [editor])

    const resetSession = useCallback(() => {
        activeRequestRef.current += 1
        setPending(false)
        setStatusText('')
        setErrorText('')
        setTurns([])
        setQuestionState(null)
        setProposal('')
    }, [])

    const runAiRequest = useCallback(async ({
        mode,
        promptText = '',
        explicitScope = null,
        translateLang = '',
        isBilingual = false,
        resetTurns = false,
    }) => {
        if (pending) return
        const resolvedScope = explicitScope || scopeMode
        const docMarkdown = getDocTextMarkdown()
        const activeStyle = STYLE_OPTIONS.find(s => s.id === styleId)
        const baseInstruction = String(promptText || instruction).trim()
        const fullInstruction = activeStyle?.hint && baseInstruction && mode !== 'format' && mode !== 'translate'
            ? `${baseInstruction}\n(${activeStyle.hint})`
            : baseInstruction

        if ((mode === 'generate' || mode === 'edit') && !fullInstruction) {
            inputRef.current?.focus()
            return
        }
        if ((mode === 'format' || mode === 'translate') && !docMarkdown && !selectionInfo.markdown) {
            setErrorText(isZh ? '目前筆記沒有可整理的文字內容。' : 'Add some text blocks first.')
            return
        }

        const useSelection = resolvedScope === 'selection' && selectionInfo.blockIds.length > 0 && Boolean(selectionInfo.markdown)
        const payloadText = mode === 'generate'
            ? docMarkdown
            : (useSelection ? selectionInfo.markdown : docMarkdown)

        if (mode !== 'generate' && !payloadText.trim()) {
            setErrorText(isZh ? '目前筆記沒有可編輯的文字內容。' : 'No text blocks found to edit.')
            return
        }

        const reqId = activeRequestRef.current + 1
        activeRequestRef.current = reqId
        const isActive = () => activeRequestRef.current === reqId
        const currentTurns = resetTurns ? [] : turns

        setPending(true)
        setErrorText('')
        setQuestionState(null)
        setStatusText(isZh ? 'AI 正在生成內容…' : 'AI is drafting…')
        if (resetTurns) setTurns([])

        try {
            const payload = {
                text: payloadText,
                mode,
                editorFormat: 'block',
                ...(mode !== 'format' && mode !== 'translate' ? { instruction: fullInstruction } : {}),
                ...(mode === 'edit' || mode === 'generate' ? { conversation: currentTurns.slice(-6) } : {}),
                ...(mode === 'translate' ? { targetLanguage: translateLang || targetLanguage, bilingual: isBilingual } : {}),
            }

            const data = await callAiFormatEndpoint(payload, isActive)
            if (!isActive()) return
            if (!data) {
                setStatusText(isZh ? '已取消安全驗證，請再試一次。' : 'Verification canceled. Try again.')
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
                ? (isZh ? '整理排版為結構化區塊' : 'Format into clean blocks')
                : (isZh ? `翻譯成 ${translateLang || targetLanguage}` : `Translate to ${translateLang || targetLanguage}`))
            setTurns(prev => [...(resetTurns ? [] : prev), { instruction: recordedPrompt, type: replyType, reply: replyContent }])

            if (replyType === 'question') {
                setQuestionState({ question: replyContent, options: Array.isArray(data.options) ? data.options : [] })
                setProposal('')
                setStatusText('')
            } else {
                setQuestionState(null)
                setProposal(replyContent)
                const finalApplyScope = mode === 'generate'
                    ? 'insert'
                    : (useSelection ? 'selection' : 'document')
                setProposalScope(finalApplyScope)
                setProposalTargetIds(useSelection ? selectionInfo.blockIds : [])
                setStatusText(isZh ? '已產生區塊草稿，請確認套用方式' : 'Draft ready to apply')
            }
            setInstruction('')
        } catch (error) {
            if (!isActive()) return
            setErrorText(formatAiDockError(
                error,
                isZh,
                'AI 暫時無法完成請求，請稍後再試。',
                'AI could not complete the request. Try again.'
            ))
            setStatusText('')
        } finally {
            if (isActive()) setPending(false)
        }
    }, [pending, scopeMode, getDocTextMarkdown, styleId, instruction, isZh, selectionInfo, turns, targetLanguage])

    const handleSubmit = event => {
        event.preventDefault()
        if (imeRef.current?.shouldIgnoreSubmit()) return
        if (!instruction.trim() || pending) return
        const effectiveMode = scopeMode === 'insert' ? 'generate' : 'edit'
        runAiRequest({ mode: effectiveMode, promptText: instruction })
    }

    const handleQuickChip = chipId => {
        if (pending) return
        setShowMoreChips(false)
        if (chipId === 'translate') {
            setShowTranslateBar(v => !v)
            return
        }
        setShowTranslateBar(false)
        if (chipId === 'outline') {
            if (isEmptyDoc) {
                const prefix = isZh ? '建立以下主題的大綱：' : 'Create an outline for: '
                setInstruction(prefix)
                setScopeMode('insert')
                setTimeout(() => {
                    const el = inputRef.current
                    if (el) {
                        el.focus()
                        el.setSelectionRange(prefix.length, prefix.length)
                    }
                }, 10)
            } else {
                runAiRequest({
                    mode: 'generate',
                    explicitScope: 'insert',
                    resetTurns: true,
                    promptText: isZh ? '根據現有筆記內容，建立清楚的階層大綱與重點摘要。' : 'Create a clear structured outline summarizing the existing notes.',
                })
            }
            return
        }
        if (chipId === 'meeting') {
            runAiRequest({
                mode: isEmptyDoc ? 'generate' : 'edit',
                explicitScope: isEmptyDoc ? 'insert' : (scopeMode === 'document' ? 'document' : (selectionInfo.blockIds.length ? 'selection' : 'document')),
                resetTurns: true,
                promptText: isEmptyDoc
                    ? (isZh ? '建立一份實用的會議記錄範本，包含會議資訊、議程、討論重點、決議事項與待辦清單 (- [ ])。' : 'Create a clean meeting notes template with metadata, agenda, discussion points, decisions, and action items (- [ ]).')
                    : (isZh ? '將內容整理成結構化會議記錄（包含議程重點、決議事項與待辦清單 - [ ]）。' : 'Organize the content into structured meeting notes with key points, decisions, and action items (- [ ]).'),
            })
            return
        }
        if (chipId === 'tasks') {
            if (isEmptyDoc) {
                const prefix = isZh ? '為以下目標建立待辦清單：' : 'Create an action checklist for: '
                setInstruction(prefix)
                setScopeMode('insert')
                setTimeout(() => inputRef.current?.focus(), 10)
            } else {
                runAiRequest({
                    mode: 'generate',
                    explicitScope: 'insert',
                    resetTurns: true,
                    promptText: isZh ? '從目前筆記提取所有後續行動與待辦事項，輸出為 Markdown 待辦清單（- [ ]）。' : 'Extract actionable next steps from the current note as a Markdown checklist (- [ ]).',
                })
            }
            return
        }
        if (chipId === 'format') {
            runAiRequest({
                mode: 'format',
                explicitScope: scopeMode === 'document' ? 'document' : (selectionInfo.blockIds.length ? 'selection' : 'document'),
                resetTurns: true,
            })
            return
        }
        if (chipId === 'brainstorm') {
            const prefix = isZh ? '腦力激盪並列出 5 個切入點：' : 'Brainstorm 5 angles and ideas for: '
            setInstruction(prefix)
            setScopeMode('insert')
            setTimeout(() => inputRef.current?.focus(), 10)
        }
    }

    const applyProposalToBlocks = () => {
        if (!proposal || !editor) return
        try {
            const rawParsedBlocks = editor.tryParseMarkdownToBlocks(proposal)
            const parsedBlocks = sanitizeAiGeneratedBlocks(rawParsedBlocks, normalizeImportedBlocks)
            if (!parsedBlocks.length) throw new Error('No valid blocks')

            if (proposalScope === 'insert') {
                if (isDocumentEmpty(editor) && editor.document[0]) {
                    editor.replaceBlocks([editor.document[0]], parsedBlocks)
                } else {
                    const reference = editor.getTextCursorPosition?.()?.block || editor.document.at(-1)
                    if (reference) editor.insertBlocks(parsedBlocks, reference.id, 'after')
                    else editor.replaceBlocks(editor.document, parsedBlocks)
                }
            } else if (proposalScope === 'selection' && proposalTargetIds.length > 0) {
                const existingIds = new Set((editor.document || []).map(b => b.id))
                const validTargetIds = proposalTargetIds.filter(id => existingIds.has(id))
                if (validTargetIds.length > 0) {
                    editor.replaceBlocks(validTargetIds, parsedBlocks)
                } else {
                    const reference = editor.getTextCursorPosition?.()?.block || editor.document.at(-1)
                    if (reference) editor.insertBlocks(parsedBlocks, reference.id, 'after')
                }
            } else {
                const mergedBlocks = mergePreservedEmbeds(editor.document, parsedBlocks)
                editor.replaceBlocks(editor.document, mergedBlocks)
            }
            save()
            resetSession()
            if (!isDocumentEmpty(editor)) setUserToggled(false)
            window.showToast?.(isZh ? '已套用 AI 生成區塊' : 'AI blocks applied')
        } catch {
            setErrorText(isZh ? '無法將 AI 回覆轉換為區塊，請重試或調整指令。' : 'Could not convert AI response to blocks.')
        }
    }

    const previewHtml = useMemo(() => renderSafeMarkdownPreview(proposal), [proposal])

    const scopeLabel = scopeMode === 'selection' && selectionInfo.blockIds.length
        ? (isZh ? `選取 ${selectionInfo.blockIds.length} 區塊` : `${selectionInfo.blockIds.length} selected`)
        : scopeMode === 'document'
            ? (isZh ? '全文文字' : 'Whole doc')
            : (isZh ? '游標插入' : 'Insert')

    const cycleScopeMode = () => {
        if (isEmptyDoc) return
        if (scopeMode === 'insert') {
            setScopeMode(selectionInfo.blockIds.length ? 'selection' : 'document')
        } else if (scopeMode === 'selection') {
            setScopeMode('document')
        } else {
            setScopeMode('insert')
        }
    }

    if (!isExpanded) {
        return (
            <div className="david-blocknote-ai-dock is-collapsed">
                <button
                    type="button"
                    className="david-blocknote-ai-trigger"
                    onClick={() => {
                        setUserToggled(true)
                        setTimeout(() => inputRef.current?.focus(), 30)
                    }}
                    title={isZh ? '開啟 AI 寫作協作 (Cmd/Ctrl + J)' : 'Open AI Collaborator (Cmd/Ctrl + J)'}
                    aria-label={isZh ? '開啟 AI 寫作協作' : 'Open AI Collaborator'}
                >
                    <span className="david-blocknote-ai-sparkle" aria-hidden="true">✦</span>
                    <span>{isZh ? 'AI 協作' : 'AI Assist'}</span>
                    <kbd>{getShortcutBadgeLabel()}</kbd>
                </button>
            </div>
        )
    }

    return (
        <div
            className="david-blocknote-ai-dock is-expanded"
            role="region"
            aria-label={isZh ? 'Block AI 寫作協作' : 'Block AI Collaborator'}
            onKeyDown={e => {
                if (e.key !== 'Escape') return
                if (showMoreChips) {
                    e.preventDefault()
                    e.stopPropagation()
                    setShowMoreChips(false)
                    moreBtnRef.current?.focus()
                    return
                }
                if (showTranslateBar || showOptions) {
                    e.preventDefault()
                    e.stopPropagation()
                    setShowTranslateBar(false)
                    setShowOptions(false)
                }
            }}
        >
            {(proposal || questionState || statusText || errorText) && (
                <div className="david-blocknote-ai-card">
                    <header className="david-blocknote-ai-card-header">
                        <span className="david-blocknote-ai-card-title">
                            ✦ {isZh ? 'AI 協作預覽' : 'AI Collaboration Preview'}
                            {hasEmbeds && proposalScope === 'document' && (
                                <small className="david-blocknote-ai-embed-note">
                                    {isZh ? '（已保護既有嵌入/圖片區塊）' : ' (existing embeds preserved)'}
                                </small>
                            )}
                        </span>
                        <button type="button" className="david-blocknote-ai-card-close" onClick={resetSession} aria-label={isZh ? '清除預覽' : 'Discard preview'}>×</button>
                    </header>

                    {statusText && <div className="david-blocknote-ai-status" aria-live="polite">{statusText}</div>}
                    {errorText && <div className="david-blocknote-ai-error" role="alert">{errorText}</div>}

                    {questionState && (
                        <div className="david-blocknote-ai-question">
                            <p>{questionState.question}</p>
                            {questionState.options.length > 0 && (
                                <div className="david-blocknote-ai-question-options">
                                    {questionState.options.map(option => (
                                        <button
                                            key={option}
                                            type="button"
                                            className="david-blocknote-ai-chip"
                                            disabled={pending}
                                            onClick={() => runAiRequest({
                                                mode: scopeMode === 'insert' ? 'generate' : 'edit',
                                                promptText: option,
                                            })}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {proposal && (
                        <>
                            <div className="david-blocknote-ai-preview markdown-body">
                                {previewHtml
                                    ? <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
                                    : <pre>{proposal}</pre>}
                            </div>
                            <footer className="david-blocknote-ai-card-actions">
                                <span className="david-blocknote-ai-card-hint">
                                    {isZh ? '可繼續在下方輸入框微調內容，或直接套用' : 'Refine below or apply directly'}
                                </span>
                                <div className="david-blocknote-ai-card-btns">
                                    <button type="button" className="david-blocknote-ai-btn" onClick={resetSession}>
                                        {isZh ? '捨棄' : 'Discard'}
                                    </button>
                                    <button type="button" className="david-blocknote-ai-btn is-primary" onClick={applyProposalToBlocks}>
                                        {proposalScope === 'insert'
                                            ? (isZh ? '插入區塊' : 'Insert blocks')
                                            : proposalScope === 'selection'
                                                ? (isZh ? '取代選取區塊' : 'Replace selection')
                                                : (isZh ? '套用至筆記' : 'Apply to note')}
                                    </button>
                                </div>
                            </footer>
                        </>
                    )}
                </div>
            )}

            {showTranslateBar && (
                <div className="david-blocknote-ai-subbar">
                    <span className="david-blocknote-ai-subbar-label">{isZh ? '目標語言：' : 'Target:'}</span>
                    {TRANSLATE_PRESETS.map(item => {
                        const langVal = isZh ? item.value : item.enValue
                        return (
                            <button
                                key={item.value}
                                type="button"
                                className={`david-blocknote-ai-subchip ${targetLanguage === langVal ? 'is-active' : ''}`}
                                aria-pressed={targetLanguage === langVal}
                                onClick={() => setTargetLanguage(langVal)}
                            >
                                {isZh ? item.zh : item.en}
                            </button>
                        )
                    })}
                    <input
                        type="text"
                        className="david-blocknote-ai-lang-input"
                        value={targetLanguage}
                        onChange={e => setTargetLanguage(e.target.value)}
                        placeholder={isZh ? '其他語言' : 'Other language'}
                        aria-label={isZh ? '翻譯目標語言' : 'Target language'}
                    />
                    <label className="david-blocknote-ai-bilingual">
                        <input type="checkbox" checked={bilingual} onChange={e => setBilingual(e.target.checked)} />
                        <span>{isZh ? '雙語對照' : 'Bilingual'}</span>
                    </label>
                    <button
                        type="button"
                        className="david-blocknote-ai-btn is-primary"
                        disabled={pending || !targetLanguage.trim()}
                        onClick={() => {
                            setShowTranslateBar(false)
                            runAiRequest({
                                mode: 'translate',
                                explicitScope: scopeMode === 'document' ? 'document' : (selectionInfo.blockIds.length ? 'selection' : 'document'),
                                translateLang: targetLanguage,
                                isBilingual: bilingual,
                                resetTurns: true,
                            })
                        }}
                    >
                        {isZh ? '開始翻譯' : 'Translate'}
                    </button>
                </div>
            )}

            {showOptions && (
                <div className="david-blocknote-ai-subbar" role="group" aria-label={isZh ? '輸出風格選項' : 'Output style options'}>
                    <span className="david-blocknote-ai-subbar-label">{isZh ? '風格：' : 'Style:'}</span>
                    {STYLE_OPTIONS.map(opt => (
                        <button
                            key={opt.id}
                            type="button"
                            className={`david-blocknote-ai-subchip ${styleId === opt.id ? 'is-active' : ''}`}
                            aria-pressed={styleId === opt.id}
                            onClick={() => setStyleId(opt.id)}
                        >
                            {isZh ? opt.zh : opt.en}
                        </button>
                    ))}
                </div>
            )}

            <div className="david-blocknote-ai-chips" role="toolbar" aria-label={isZh ? 'AI 快速協作指令' : 'AI quick actions'}>
                <button type="button" className="david-blocknote-ai-chip" disabled={pending} onClick={() => handleQuickChip('outline')}>
                    <span aria-hidden="true">☰</span>
                    <span>{isZh ? '建立大綱' : 'Outline'}</span>
                </button>
                <button type="button" className="david-blocknote-ai-chip" disabled={pending} onClick={() => handleQuickChip('meeting')}>
                    <span aria-hidden="true">📝</span>
                    <span>{isZh ? '會議記錄' : 'Meeting notes'}</span>
                </button>
                <button type="button" className="david-blocknote-ai-chip" disabled={pending} onClick={() => handleQuickChip('tasks')}>
                    <span aria-hidden="true">☑</span>
                    <span>{isZh ? '待辦清單' : 'Action items'}</span>
                </button>
                {!isEmptyDoc && (
                    <button type="button" className="david-blocknote-ai-chip" disabled={pending} onClick={() => handleQuickChip('format')}>
                        <span aria-hidden="true">✨</span>
                        <span>{isZh ? '整理排版' : 'Format blocks'}</span>
                    </button>
                )}
                {!isEmptyDoc && (
                    <button type="button" className={`david-blocknote-ai-chip ${showTranslateBar ? 'is-active' : ''}`} aria-pressed={showTranslateBar} disabled={pending} onClick={() => handleQuickChip('translate')}>
                        <span aria-hidden="true">🌐</span>
                        <span>{isZh ? '翻譯' : 'Translate'}</span>
                    </button>
                )}
                <div className="david-blocknote-ai-more-wrap" ref={moreWrapRef}>
                    <button
                        ref={moreBtnRef}
                        type="button"
                        className="david-blocknote-ai-chip"
                        disabled={pending}
                        aria-haspopup="menu"
                        aria-expanded={showMoreChips}
                        onClick={() => setShowMoreChips(v => !v)}
                    >
                        <span aria-hidden="true">＋</span>
                        <span>{isZh ? '更多' : 'More'}</span>
                    </button>
                    {showMoreChips && (
                        <div className="david-blocknote-ai-more-menu" role="menu">
                            <button type="button" role="menuitem" onClick={() => handleQuickChip('brainstorm')}>
                                {isZh ? '💡 腦力激盪' : '💡 Brainstorm ideas'}
                            </button>
                            {!isEmptyDoc && (
                                <button type="button" role="menuitem" onClick={() => {
                                    setShowMoreChips(false)
                                    runAiRequest({
                                        mode: 'generate',
                                        explicitScope: 'insert',
                                        resetTurns: true,
                                        promptText: isZh ? '在文件開頭或目前位置補充一段精簡的執行摘要。' : 'Draft a concise executive summary for this note.',
                                    })
                                }}>
                                    {isZh ? '📌 生成摘要' : '📌 Executive summary'}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <form className="david-blocknote-ai-pill" onSubmit={handleSubmit}>
                <button
                    type="button"
                    className={`david-blocknote-ai-scope-btn ${isEmptyDoc ? 'is-static' : ''}`}
                    onClick={cycleScopeMode}
                    title={isZh ? '點擊切換作用範圍（游標插入 / 選取區塊 / 全文）' : 'Switch scope (Insert / Selection / Whole doc)'}
                    disabled={isEmptyDoc || pending}
                >
                    <span aria-hidden="true">{scopeMode === 'insert' ? '+' : '⇄'}</span>
                    <span>{scopeLabel}</span>
                </button>

                <button
                    type="button"
                    className={`david-blocknote-ai-icon-btn ${showOptions || styleId !== 'none' ? 'is-active' : ''}`}
                    onClick={() => setShowOptions(v => !v)}
                    title={isZh ? '設定風格與格式' : 'Style & format options'}
                    aria-label={isZh ? '設定風格與格式' : 'Style & format options'}
                    aria-expanded={showOptions}
                >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <line x1="4" x2="4" y1="21" y2="14" /><line x1="4" x2="4" y1="10" y2="3" />
                        <line x1="12" x2="12" y1="21" y2="12" /><line x1="12" x2="12" y1="8" y2="3" />
                        <line x1="20" x2="20" y1="21" y2="16" /><line x1="20" x2="20" y1="12" y2="3" />
                        <line x1="2" x2="6" y1="14" y2="14" /><line x1="10" x2="14" y1="8" y2="8" /><line x1="18" x2="22" y1="16" y2="16" />
                    </svg>
                </button>

                <input
                    ref={inputRef}
                    type="text"
                    className="david-blocknote-ai-input"
                    value={instruction}
                    onChange={e => setInstruction(e.target.value)}
                    onCompositionStart={() => {
                        if (!imeRef.current) imeRef.current = createImeGuard()
                        imeRef.current.onCompositionStart()
                    }}
                    onCompositionEnd={() => {
                        imeRef.current?.onCompositionEnd()
                    }}
                    onBlur={() => {
                        imeRef.current?.onBlur()
                    }}
                    onKeyDown={e => {
                        if (e.key === 'Escape') {
                            e.preventDefault()
                            setUserToggled(false)
                            return
                        }
                        if (!imeRef.current) imeRef.current = createImeGuard()
                        imeRef.current.handleInputKeyDown(e)
                    }}
                    placeholder={isZh ? '建立以下主題的大綱：…（或請 AI 改寫目前區塊）' : 'Create an outline for: … (or ask AI to edit blocks)'}
                    aria-label={isZh ? 'AI 協作指令' : 'AI collaboration prompt'}
                    readOnly={pending}
                />

                <button
                    type="button"
                    className="david-blocknote-ai-icon-btn"
                    onClick={() => setUserToggled(false)}
                    title={isZh ? '收合 AI 協作列' : 'Minimize AI bar'}
                    aria-label={isZh ? '收合 AI 協作列' : 'Minimize AI bar'}
                >
                    ×
                </button>

                <button
                    type="submit"
                    className="david-blocknote-ai-send"
                    disabled={pending || !instruction.trim()}
                    title={isZh ? '送出給 AI' : 'Send to AI'}
                    aria-label={isZh ? '送出給 AI' : 'Send to AI'}
                >
                    {pending ? '…' : '↑'}
                </button>
            </form>
        </div>
    )
}
