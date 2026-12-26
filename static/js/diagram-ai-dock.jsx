import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
    TRANSLATE_PRESETS,
    callAiFormatEndpoint,
    formatAiDockError,
    getShortcutBadgeLabel,
    isModalBlockingShortcut,
} from './ai-dock-shared.mjs'
import { guardFormImeEnter, isImeComposing } from './ime-guard.mjs'
export function DiagramAiDock({
    dockClassName = '',
    isEdit = true,
    isEmpty = false,
    editorFormat,
    scopeMode = 'insert',
    chips = [],
    scopeLabel = '',
    onCycleScope,
    placeholderZh = '',
    placeholderEn = '',
    getContextText,
    renderPreview,
    onApply,
    applyLabelZh = '套用',
    applyLabelEn = 'Apply',
}) {
    const [userToggled, setUserToggled] = useState(null)
    const [instruction, setInstruction] = useState('')
    const [showTranslate, setShowTranslate] = useState(false)
    const [targetLanguage, setTargetLanguage] = useState('英文')
    const [pending, setPending] = useState(false)
    const [statusText, setStatusText] = useState('')
    const [errorText, setErrorText] = useState('')
    const [turns, setTurns] = useState([])
    const [questionState, setQuestionState] = useState(null)
    const [proposal, setProposal] = useState('')
    const [proposalMeta, setProposalMeta] = useState({ mode: 'generate', scope: 'insert' })
    const [isZh, setIsZh] = useState(() => {
        if (typeof document === 'undefined') return true
        return (document.documentElement.getAttribute('lang') || window.APP_STATE?.lang || 'zh-TW').startsWith('zh')
    })

    const inputRef = useRef(null)
    const formRef = useRef(null)
    const requestSeqRef = useRef(0)

    useEffect(() => {
        const syncLang = () => {
            const zh = (document.documentElement.getAttribute('lang') || window.APP_STATE?.lang || 'zh-TW').startsWith('zh')
            setIsZh(zh)
        }
        const observer = new MutationObserver(syncLang)
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
        return () => observer.disconnect()
    }, [])

    useEffect(() => {
        if (!isEdit) return
        const onKeyDown = event => {
            if (event.repeat || isImeComposing(event)) return
            if ((event.metaKey || event.ctrlKey) && event.key?.toLowerCase() === 'j' && !event.shiftKey && !event.altKey) {
                if (isModalBlockingShortcut()) return
                event.preventDefault()
                setUserToggled(prev => {
                    const next = !(prev !== null ? prev : isEmpty)
                    if (next) setTimeout(() => inputRef.current?.focus(), 30)
                    return next
                })
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [isEdit, isEmpty])

    const isExpanded = userToggled !== null ? userToggled : isEmpty

    useEffect(() => {
        if (!isEdit || !isExpanded) return undefined
        return guardFormImeEnter(formRef.current)
    }, [isEdit, isExpanded])

    const resetSession = useCallback(() => {
        requestSeqRef.current += 1
        setPending(false)
        setStatusText('')
        setErrorText('')
        setTurns([])
        setQuestionState(null)
        setProposal('')
        setProposalMeta({ mode: 'generate', scope: 'insert' })
    }, [])
    const runAi = useCallback(async ({ mode = 'generate', promptText = '', translateLang = '', resetTurns = false }) => {
        if (pending) return
        const basePrompt = String(promptText || instruction).trim()
        if (mode !== 'translate' && !basePrompt) {
            inputRef.current?.focus()
            return
        }
        const seq = requestSeqRef.current + 1
        requestSeqRef.current = seq
        const isActive = () => requestSeqRef.current === seq
        const currentTurns = resetTurns ? [] : turns
        if (resetTurns) setTurns([])

        setPending(true)
        setErrorText('')
        setQuestionState(null)
        setStatusText(isZh ? 'AI 正在繪製結構與內容…' : 'AI is designing the diagram…')

        try {
            const contextText = String(getContextText?.(mode) || '')
            if (mode === 'translate' && editorFormat === 'whiteboard') {
                try {
                    const parsedCtx = JSON.parse(contextText)
                    if (!Array.isArray(parsedCtx?.elements) || parsedCtx.elements.length === 0) {
                        setErrorText(isZh ? '白板目前沒有可翻譯的文字元素。' : 'No text elements found on the whiteboard to translate.')
                        setStatusText('')
                        setPending(false)
                        return
                    }
                } catch {}
            }
            const payload = {
                text: contextText,
                mode,
                editorFormat,
                ...(mode !== 'translate' ? { instruction: basePrompt } : {}),
                ...(mode === 'edit' || mode === 'generate' ? { conversation: currentTurns.slice(-6) } : {}),
                ...(mode === 'translate' ? { targetLanguage: translateLang || targetLanguage, bilingual: false } : {}),
            }
            const data = await callAiFormatEndpoint(payload, isActive)
            if (!isActive()) return
            if (!data) {
                setStatusText(isZh ? '已取消安全驗證，請再試一次。' : 'Verification canceled. Try again.')
                return
            }

            if (data.type === 'question' && data.question) {
                setTurns(prev => [...(resetTurns ? [] : prev), { instruction: basePrompt, type: 'question', reply: data.question }])
                setQuestionState({ question: data.question, options: Array.isArray(data.options) ? data.options : [] })
                setProposal('')
                setStatusText('')
            } else if (typeof data.result === 'string' && data.result.trim()) {
                const recorded = basePrompt || (isZh ? `翻譯成 ${translateLang || targetLanguage}` : `Translate to ${translateLang || targetLanguage}`)
                setTurns(prev => [...(resetTurns ? [] : prev), { instruction: recorded, type: 'proposal', reply: data.result }])
                setQuestionState(null)
                setProposal(data.result)
                setProposalMeta({
                    mode,
                    scope: data.scope || (mode === 'generate' ? 'insert' : 'document'),
                })
                setStatusText(isZh ? '已產生草稿，預覽後即可套用' : 'Draft ready to preview and apply')
            } else {
                throw new Error('Invalid AI response')
            }
            setInstruction('')
        } catch (error) {
            if (!isActive()) return
            setErrorText(formatAiDockError(
                error,
                isZh,
                'AI 暫時無法產生有效結構，請換個說法再試。',
                'AI could not generate a valid diagram. Try refining your prompt.'
            ))
            setStatusText('')
        } finally {
            if (isActive()) setPending(false)
        }
    }, [pending, instruction, isZh, turns, getContextText, editorFormat, targetLanguage])

    if (!isEdit) return null

    if (!isExpanded) {
        return (
            <div className={`david-blocknote-ai-dock is-overlay is-collapsed ${dockClassName}`} onClick={e => e.stopPropagation()}>
                <button
                    type="button"
                    className="david-blocknote-ai-trigger"
                    onClick={() => {
                        setUserToggled(true)
                        setTimeout(() => inputRef.current?.focus(), 30)
                    }}
                    title={isZh ? '開啟 AI 協作 (Cmd/Ctrl + J)' : 'Open AI Collaborator (Cmd/Ctrl + J)'}
                    aria-label={isZh ? '開啟 AI 協作' : 'Open AI Collaborator'}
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
            className={`david-blocknote-ai-dock is-overlay is-expanded ${dockClassName} nodrag nopan`}
            onClick={e => e.stopPropagation()}
            onKeyDown={e => {
                if (isImeComposing(e) || e.key !== 'Escape') return
                if (showTranslate) {
                    e.preventDefault()
                    e.stopPropagation()
                    setShowTranslate(false)
                    return
                }
                e.preventDefault()
                setUserToggled(false)
            }}
            role="region"
            aria-label="AI Collaborator"
        >
            {(proposal || questionState || statusText || errorText) && (
                <div className="david-blocknote-ai-card">
                    <header className="david-blocknote-ai-card-header">
                        <span className="david-blocknote-ai-card-title">✦ {isZh ? 'AI 協作預覽' : 'AI Collaboration Preview'}</span>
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
                                        <button key={option} type="button" className="david-blocknote-ai-chip" disabled={pending} onClick={() => runAi({ mode: isEmpty || scopeMode === 'insert' ? 'generate' : 'edit', promptText: option })}>
                                            {option}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {proposal && (
                        <>
                            <div className="david-blocknote-ai-preview">
                                {renderPreview ? renderPreview(proposal, isZh) : <pre>{proposal}</pre>}
                            </div>
                            <footer className="david-blocknote-ai-card-actions">
                                <span className="david-blocknote-ai-card-hint">
                                    {isZh ? '可繼續輸入調整要求，或直接套用（支援 Cmd+Z 復原）' : 'Refine below or apply (supports Undo)'}
                                </span>
                                <div className="david-blocknote-ai-card-btns">
                                    <button type="button" className="david-blocknote-ai-btn" onClick={resetSession}>
                                        {isZh ? '捨棄' : 'Discard'}
                                    </button>
                                    <button
                                        type="button"
                                        className="david-blocknote-ai-btn is-primary"
                                        onClick={() => {
                                            try {
                                                onApply?.(proposal, proposalMeta)
                                                resetSession()
                                                setUserToggled(false)
                                            } catch (err) {
                                                setErrorText(err?.message || (isZh ? '套用失敗' : 'Apply failed'))
                                            }
                                        }}
                                    >
                                        {proposalMeta.mode === 'translate'
                                            ? (editorFormat === 'whiteboard'
                                                ? (isZh ? '就地更新文字' : 'Update text')
                                                : (isZh ? '取代並套用翻譯' : 'Replace with translation'))
                                            : ((proposalMeta.mode === 'edit' || proposalMeta.scope === 'document') && !isEmpty && scopeMode === 'insert'
                                                ? (isZh ? '取代並套用' : 'Replace & apply')
                                                : (isZh ? applyLabelZh : applyLabelEn))}
                                    </button>
                                </div>
                            </footer>
                        </>
                    )}
                </div>
            )}

            {showTranslate && (
                <div className="david-blocknote-ai-subbar">
                    <span className="david-blocknote-ai-subbar-label">{isZh ? '翻譯成：' : 'Target:'}</span>
                    {TRANSLATE_PRESETS.map(item => {
                        const val = isZh ? item.zh : item.en
                        return (
                            <button key={val} type="button" className={`david-blocknote-ai-subchip ${targetLanguage === val ? 'is-active' : ''}`} aria-pressed={targetLanguage === val} onClick={() => setTargetLanguage(val)}>
                                {val}
                            </button>
                        )
                    })}
                    <input
                        type="text"
                        className="david-blocknote-ai-lang-input"
                        value={targetLanguage}
                        onChange={e => setTargetLanguage(e.target.value)}
                        placeholder={isZh ? '其他語言' : 'Other'}
                        aria-label={isZh ? '翻譯目標語言' : 'Target language'}
                    />
                    <button
                        type="button"
                        className="david-blocknote-ai-btn is-primary"
                        disabled={pending || !targetLanguage.trim()}
                        onClick={() => {
                            setShowTranslate(false)
                            runAi({ mode: 'translate', translateLang: targetLanguage, resetTurns: true })
                        }}
                    >
                        {isZh ? '開始翻譯' : 'Translate'}
                    </button>
                </div>
            )}

            <div className="david-blocknote-ai-chips" role="toolbar" aria-label={isZh ? 'AI 快速協作指令' : 'AI quick actions'}>
                {chips.map(chip => (
                    <button
                        key={chip.id}
                        type="button"
                        className={`david-blocknote-ai-chip ${chip.id === 'translate' && showTranslate ? 'is-active' : ''}`}
                        aria-pressed={chip.id === 'translate' ? showTranslate : undefined}
                        disabled={pending}
                        onClick={() => {
                            if (chip.id === 'translate') {
                                setShowTranslate(v => !v)
                                return
                            }
                            setShowTranslate(false)
                            if (chip.prefillZh || chip.prefillEn) {
                                const prefix = isZh ? (chip.prefillZh || '') : (chip.prefillEn || '')
                                setInstruction(prefix)
                                setTimeout(() => {
                                    const el = inputRef.current
                                    if (el) { el.focus(); el.setSelectionRange(prefix.length, prefix.length) }
                                }, 10)
                            } else {
                                runAi({
                                    mode: chip.mode || 'generate',
                                    promptText: isZh ? chip.promptZh : chip.promptEn,
                                    resetTurns: true,
                                })
                            }
                        }}
                    >
                        <span aria-hidden="true">{chip.icon}</span>
                        <span>{isZh ? chip.zh : chip.en}</span>
                    </button>
                ))}
            </div>

            <form
                ref={formRef}
                className="david-blocknote-ai-pill"
                onSubmit={e => {
                    e.preventDefault()
                    if (!instruction.trim() || pending) return
                    runAi({ mode: isEmpty || scopeMode === 'insert' ? 'generate' : 'edit', promptText: instruction })
                }}
            >
                <button
                    type="button"
                    className={`david-blocknote-ai-scope-btn ${!onCycleScope ? 'is-static' : ''}`}
                    onClick={onCycleScope}
                    disabled={!onCycleScope || pending}
                    title={isZh ? '切換套用範圍' : 'Switch scope'}
                >
                    <span aria-hidden="true">⇄</span>
                    <span>{scopeLabel}</span>
                </button>
                <input
                    ref={inputRef}
                    type="text"
                    className="david-blocknote-ai-input"
                    value={instruction}
                    onChange={e => setInstruction(e.target.value)}
                    onKeyDown={e => {
                        if (isImeComposing(e)) return
                        if (e.key === 'Escape') {
                            e.preventDefault()
                            e.stopPropagation()
                            setUserToggled(false)
                        }
                    }}
                    placeholder={isZh ? placeholderZh : placeholderEn}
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
