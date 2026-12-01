/**
 * Excalidraw Whiteboard Editor entry point
 * 100% turnkey Excalidraw React component with standard JSON persistence.
 */

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { createRoot } from 'react-dom/client'
import '@excalidraw/excalidraw/index.css'
import { Excalidraw, convertToExcalidrawElements, CaptureUpdateAction } from '@excalidraw/excalidraw'
import { DiagramAiDock } from './diagram-ai-dock.jsx'

if (typeof window !== 'undefined' && !window.EXCALIDRAW_ASSET_PATH) {
    window.EXCALIDRAW_ASSET_PATH = 'https://unpkg.com/@excalidraw/excalidraw@0.18.1/dist/prod/'
}

function getInitialTheme() {
    if (typeof document === 'undefined') return 'light'
    const attr = document.documentElement.getAttribute('data-ui-theme')
    if (attr === 'dark') return 'dark'
    if (attr === 'light') return 'light'
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function parseInitialData(rawText) {
    if (!rawText || typeof rawText !== 'string') return null
    try {
        const parsed = JSON.parse(rawText)
        if (parsed && (parsed.type === 'excalidraw' || Array.isArray(parsed.elements))) {
            const elements = convertToExcalidrawElements(parsed.elements || [], { regenerateIds: false })
            return {
                elements,
                appState: parsed.appState || {},
                files: parsed.files || {},
                libraryItems: parsed.libraryItems || [],
            }
        }
    } catch {}
    return null
}

export function WhiteboardApp({ contentsEl, isEdit }) {
    const initialDataRef = useRef(null)
    if (!initialDataRef.current) {
        initialDataRef.current = parseInitialData(contentsEl.value)
    }

    const [theme, setTheme] = useState(getInitialTheme)
    const [scopeMode, setScopeMode] = useState('insert')
    const [isEmptyScene, setIsEmptyScene] = useState(() => !(initialDataRef.current?.elements || []).some(el => el && !el.isDeleted))
    const saveTimerRef = useRef(null)
    const apiRef = useRef(null)
    const libraryItemsRef = useRef(initialDataRef.current?.libraryItems || [])

    useEffect(() => {
        const observer = new MutationObserver(() => {
            setTheme(getInitialTheme())
        })
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-ui-theme'] })
        return () => observer.disconnect()
    }, [])

    const handleChange = useCallback((elements, appState, files) => {
        if (!isEdit) return
        setIsEmptyScene(!elements.some(el => el && !el.isDeleted))
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current)

        saveTimerRef.current = setTimeout(() => {
            const safeAppState = {
                viewBackgroundColor: appState.viewBackgroundColor,
                gridSize: appState.gridSize,
            }
            const payload = {
                type: 'excalidraw',
                version: 2,
                source: 'https://wiki.david888.com',
                elements,
                appState: safeAppState,
                files: files || {},
                libraryItems: libraryItemsRef.current,
            }
            contentsEl.value = JSON.stringify(payload, null, 2)
            contentsEl.dispatchEvent(new Event('input', { bubbles: true }))
        }, 300)
    }, [contentsEl, isEdit])

    const handleLibraryChange = useCallback((libraryItems) => {
        libraryItemsRef.current = Array.isArray(libraryItems) ? libraryItems : []
        if (!isEdit) return
        try {
            const current = JSON.parse(contentsEl.value || '{}')
            contentsEl.value = JSON.stringify({
                ...current,
                libraryItems: libraryItemsRef.current,
            }, null, 2)
            contentsEl.dispatchEvent(new Event('input', { bubbles: true }))
        } catch (error) {
            console.warn('[whiteboard] library persistence skipped:', error)
        }
    }, [contentsEl, isEdit])

    const isZh = () => {
        if (typeof document === 'undefined') return true
        const lang = document.documentElement.getAttribute('lang') || document.body.getAttribute('data-lang')
        return lang && lang.startsWith('zh')
    }

    const wbChips = useMemo(() => [
        {
            id: 'flowchart',
            icon: '🔀',
            zh: '手繪流程圖',
            en: 'Flowchart',
            prefillZh: '繪製以下主題的手繪流程圖：',
            prefillEn: 'Draw a flowchart diagram for: ',
        },
        {
            id: 'architecture',
            icon: '🏗️',
            zh: '系統架構圖',
            en: 'Architecture',
            prefillZh: '繪製以下系統的元件與資料流架構圖：',
            prefillEn: 'Draw a system architecture diagram for: ',
        },
        {
            id: 'mindmap',
            icon: '🧠',
            zh: '心智圖',
            en: 'Mind map',
            prefillZh: '建立以下主題的心智圖分支：',
            prefillEn: 'Draw a mind map for: ',
        },
        {
            id: 'stickies',
            icon: '🗒️',
            zh: '白板便籤牆',
            en: 'Sticky board',
            prefillZh: '為以下討論主題生成 6 張分組便籤：',
            prefillEn: 'Create 6 grouped sticky notes for: ',
        },
        ...(!isEmptyScene ? [{
            id: 'translate',
            icon: '🌐',
            zh: '翻譯文字',
            en: 'Translate',
        }] : []),
    ], [isEmptyScene])

    const getWhiteboardContext = useCallback((mode = 'generate') => {
        const api = apiRef.current
        const elements = (api?.getSceneElements?.() || []).filter(el => el && !el.isDeleted)
        if (mode === 'translate') {
            const textItems = elements
                .filter(el => el.type === 'text' && typeof el.text === 'string' && el.text.trim())
                .map(el => ({ id: el.id, type: 'text', text: el.text }))
            return JSON.stringify({ elements: textItems })
        }
        const boundTextByContainer = new Map()
        for (const el of elements) {
            if (el.type === 'text' && el.containerId && typeof el.text === 'string') {
                boundTextByContainer.set(el.containerId, el.text)
            }
        }
        const summary = elements
            .filter(el => !(el.type === 'text' && el.containerId && boundTextByContainer.has(el.containerId)))
            .map(el => ({
                id: el.id,
                type: el.type,
                x: Math.round(el.x || 0),
                y: Math.round(el.y || 0),
                width: Math.round(el.width || 0),
                height: Math.round(el.height || 0),
                ...(el.strokeColor ? { strokeColor: el.strokeColor } : {}),
                ...(el.backgroundColor ? { backgroundColor: el.backgroundColor } : {}),
                ...(el.type === 'text' && el.fontSize ? { fontSize: el.fontSize } : {}),
                ...(el.text ? { text: el.text } : {}),
                ...(boundTextByContainer.has(el.id) ? { label: { text: boundTextByContainer.get(el.id) } } : {}),
                ...(el.startBinding?.elementId ? { start: { id: el.startBinding.elementId } } : {}),
                ...(el.endBinding?.elementId ? { end: { id: el.endBinding.elementId } } : {}),
            }))
        return JSON.stringify({ elements: summary })
    }, [])

    const renderWhiteboardPreview = useCallback((proposalStr, zh) => {
        try {
            const parsed = JSON.parse(proposalStr)
            const list = Array.isArray(parsed.elements) ? parsed.elements : []
            const shapes = list.filter(el => el.type !== 'arrow' && el.type !== 'line')
            const arrows = list.filter(el => el.type === 'arrow' || el.type === 'line')
            const labels = list.map(el => el.label?.text || el.text).filter(Boolean)
            return (
                <div>
                    <div style={{ fontWeight: 600, marginBottom: '6px' }}>
                        {zh ? `即將繪製 ${shapes.length} 個圖形／文字、${arrows.length} 條連線：` : `Ready to draw ${shapes.length} shapes/text and ${arrows.length} arrows:`}
                    </div>
                    {labels.length > 0 && (
                        <ul style={{ margin: 0, paddingLeft: '18px', display: 'grid', gap: '4px' }}>
                            {labels.slice(0, 10).map((t, idx) => <li key={idx}>{String(t).split('\n')[0].slice(0, 80)}</li>)}
                            {labels.length > 10 && <li>{zh ? `…及其他 ${labels.length - 10} 項標籤` : `…and ${labels.length - 10} more`}</li>}
                        </ul>
                    )}
                </div>
            )
        } catch {
            return <pre>{proposalStr}</pre>
        }
    }, [])

    const applyWhiteboardProposal = useCallback((proposalStr, meta = {}) => {
        const api = apiRef.current
        if (!api) throw new Error('Whiteboard is still loading')
        const parsed = JSON.parse(proposalStr)
        const skeletons = Array.isArray(parsed.elements) ? parsed.elements : []
        if (!skeletons.length) throw new Error('No elements generated')

        const allSceneElements = api.getSceneElements() || []
        const existing = allSceneElements.filter(el => el && !el.isDeleted)

        if (meta?.mode === 'translate') {
            const translationMap = new Map()
            for (const item of skeletons) {
                if (!item || typeof item.id !== 'string') continue
                const textVal = typeof item.text === 'string'
                    ? item.text
                    : (typeof item.label?.text === 'string' ? item.label.text : '')
                if (textVal.trim()) translationMap.set(item.id, textVal)
            }
            if (!translationMap.size) throw new Error('No translated text returned')
            const nextElements = allSceneElements.map(el => {
                if (el && !el.isDeleted && el.type === 'text' && translationMap.has(el.id)) {
                    const nextText = translationMap.get(el.id)
                    return {
                        ...el,
                        text: nextText,
                        originalText: nextText,
                        version: (el.version || 1) + 1,
                        versionNonce: Math.floor(Math.random() * 2147483647),
                    }
                }
                return el
            })
            api.updateScene({
                elements: nextElements,
                captureUpdate: CaptureUpdateAction.IMMEDIATELY,
            })
            window.showToast?.(isZh() ? '已就地更新白板翻譯文字' : 'Whiteboard text translated in place')
            return
        }

        const shouldReplace = scopeMode === 'replace' || meta?.mode === 'edit' || meta?.scope === 'document' || existing.length === 0

        let adjustedSkeletons = skeletons
        if (shouldReplace) {
            const existingById = new Map(existing.map(el => [el.id, el]))
            adjustedSkeletons = skeletons.map(skel => {
                const prev = existingById.get(skel.id)
                if (!prev) return skel
                return {
                    ...skel,
                    ...(prev.strokeColor && !skel.strokeColor ? { strokeColor: prev.strokeColor } : {}),
                    ...(prev.backgroundColor && !skel.backgroundColor ? { backgroundColor: prev.backgroundColor } : {}),
                    ...(prev.fontSize && !skel.fontSize ? { fontSize: prev.fontSize } : {}),
                    ...(prev.fontFamily ? { fontFamily: prev.fontFamily } : {}),
                    ...(prev.strokeWidth ? { strokeWidth: prev.strokeWidth } : {}),
                    ...(prev.roughness !== undefined ? { roughness: prev.roughness } : {}),
                    ...(prev.fillStyle ? { fillStyle: prev.fillStyle } : {}),
                }
            })
        } else {
            const maxY = existing.reduce((m, el) => Math.max(m, (el.y || 0) + (el.height || 0)), 0)
            const minNewY = skeletons.reduce((m, el) => Math.min(m, el.y || 0), Infinity)
            const offsetY = Number.isFinite(minNewY) ? (maxY + 90 - minNewY) : 0
            adjustedSkeletons = skeletons.map(el => ({ ...el, y: Math.round((el.y || 0) + offsetY) }))
        }

        const converted = convertToExcalidrawElements(adjustedSkeletons, { regenerateIds: !shouldReplace })
        let nextElements
        if (shouldReplace) {
            const convertedIds = new Set(converted.map(el => el.id))
            const preservedNonSkeleton = existing.filter(el => (el.type === 'freedraw' || el.type === 'image') && !convertedIds.has(el.id))
            nextElements = [...preservedNonSkeleton, ...converted]
        } else {
            nextElements = [...existing, ...converted]
        }
        api.updateScene({
            elements: nextElements,
            captureUpdate: CaptureUpdateAction.IMMEDIATELY,
        })
        setTimeout(() => api.scrollToContent?.(converted, { fitToContent: true, animate: true }), 60)
        window.showToast?.(isZh() ? '已將 AI 圖形繪製到白板' : 'AI sketch added to whiteboard')
    }, [scopeMode])

    const zh = isZh()
    const wbScopeLabel = (scopeMode === 'replace' || isEmptyScene)
        ? (isEmptyScene ? (zh ? '建立白板' : 'Draw') : (zh ? '重建白板' : 'Replace'))
        : (zh ? '加入白板' : 'Add to scene')

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative' }}>
            <Excalidraw
                excalidrawAPI={(api) => { apiRef.current = api }}
                initialData={initialDataRef.current}
                onChange={handleChange}
                viewModeEnabled={!isEdit}
                zenModeEnabled={false}
                gridModeEnabled={false}
                theme={theme}
                langCode={zh ? 'zh-TW' : 'en'}
                libraryReturnUrl={typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : undefined}
                onLibraryChange={handleLibraryChange}
                UIOptions={{
                    canvasActions: {
                        loadScene: isEdit,
                        saveAsImage: true,
                        export: isEdit ? { saveFileToDisk: true } : false,
                    },
                }}
            />
            <DiagramAiDock
                dockClassName="is-whiteboard-dock"
                isEdit={isEdit}
                isEmpty={isEmptyScene}
                editorFormat="whiteboard"
                scopeMode={scopeMode}
                chips={wbChips}
                scopeLabel={wbScopeLabel}
                onCycleScope={isEmptyScene ? undefined : () => setScopeMode(m => (m === 'insert' ? 'replace' : 'insert'))}
                placeholderZh="描述想手繪的流程圖、架構圖或白板便籤…"
                placeholderEn="Describe a flowchart, architecture diagram, or sticky board to sketch…"
                getContextText={getWhiteboardContext}
                renderPreview={renderWhiteboardPreview}
                onApply={applyWhiteboardProposal}
                applyLabelZh={scopeMode === 'replace' || isEmptyScene ? '繪製至白板' : '加入白板'}
                applyLabelEn={scopeMode === 'replace' || isEmptyScene ? 'Draw on whiteboard' : 'Add to whiteboard'}
            />
        </div>
    )
}

export class WhiteboardErrorBoundary extends React.Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false, error: null }
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error }
    }

    componentDidCatch(error, errorInfo) {
        console.error('[whiteboard] runtime error caught by boundary:', error, errorInfo)
    }

    render() {
        if (this.state.hasError) {
            const isZh = typeof document !== 'undefined' && document.documentElement?.getAttribute('lang')?.startsWith('zh')
            return (
                <div className="whiteboard-error-fallback" style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-color, #333)', height: '100%', minHeight: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚠️</div>
                    <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>
                        {isZh ? '白板編輯器遇到暫時性錯誤' : 'Whiteboard encountered a temporary error'}
                    </h3>
                    <p style={{ color: 'var(--text-muted, #888)', fontSize: '14px', maxWidth: '480px', margin: '0 auto 16px', wordBreak: 'break-word' }}>
                        {this.state.error?.message || (isZh ? '請點擊下方按鈕重新載入或重整網頁。' : 'Please click below to retry or refresh the page.')}
                    </p>
                    <button
                        type="button"
                        onClick={() => this.setState({ hasError: false, error: null })}
                        style={{
                            padding: '8px 18px',
                            borderRadius: '8px',
                            border: '1px solid var(--border-color, #ccc)',
                            background: 'var(--bg-secondary, #eee)',
                            color: 'inherit',
                            fontWeight: 500,
                            cursor: 'pointer',
                        }}
                    >
                        {isZh ? '重試載入' : 'Retry'}
                    </button>
                </div>
            )
        }
        return this.props.children
    }
}

export function mountWhiteboardEditor(rootEl, contentsEl, options = {}) {
    const isEdit = options.isEdit === true
    const reactRoot = createRoot(rootEl)
    reactRoot.render(
        <WhiteboardErrorBoundary>
            <WhiteboardApp contentsEl={contentsEl} isEdit={isEdit} />
        </WhiteboardErrorBoundary>
    )
    return reactRoot
}

const root = document.querySelector('#whiteboard-editor')
const source = document.querySelector('#contents')

if (root && source) {
    const isEditableMode = root.getAttribute('data-editable') === 'true' || window.APP_STATE?.isEdit === true
    mountWhiteboardEditor(root, source, { isEdit: isEditableMode })
}
