import React, { useCallback, useMemo, useState } from 'react'
import { DiagramAiDock } from '../../../diagram-ai-dock.jsx'
import { jsonCanvasToStoreState } from '../../model/jsonCanvasAdapter.mjs'
import { fitView } from '../Diagram/viewportHelpers.mjs'

export function CanvasAiCollaborator({ store }) {
    const isEdit = store(s => s.isEdit)
    const nodes = store(s => s.nodes)
    const edges = store(s => s.edges)
    const selectedNodeIds = store(s => s.selectedNodeIds)
    const [scopeMode, setScopeMode] = useState('insert') // 'insert' | 'replace'

    const isEmpty = nodes.length === 0

    const chips = useMemo(() => [
        {
            id: 'mindmap',
            icon: '🧠',
            zh: '心智圖',
            en: 'Mind map',
            prefillZh: '建立以下主題的心智圖卡片與連線：',
            prefillEn: 'Create a mind map of cards and edges for: ',
        },
        {
            id: 'flowchart',
            icon: '🔀',
            zh: '流程圖',
            en: 'Flowchart',
            prefillZh: '繪製以下流程的步驟卡片與箭頭：',
            prefillEn: 'Create a flowchart diagram for: ',
        },
        {
            id: 'sticky',
            icon: '💡',
            zh: '腦力激盪便籤',
            en: 'Sticky notes',
            prefillZh: '為以下主題生成 6 張彩色靈感便籤：',
            prefillEn: 'Brainstorm 6 colorful sticky notes for: ',
        },
        ...(!isEmpty ? [
            {
                id: 'expand',
                icon: '✨',
                zh: '延伸補充卡片',
                en: 'Expand ideas',
                mode: 'generate',
                promptZh: '根據現有畫布上的卡片內容，延伸設計 3～5 張相關的子概念卡片並加上有意義的連線標籤。',
                promptEn: 'Based on the existing cards, generate 3-5 related follow-up cards and labeled edges.',
            },
            {
                id: 'translate',
                icon: '🌐',
                zh: '翻譯節點',
                en: 'Translate',
            },
        ] : []),
    ], [isEmpty])

    const getContextText = useCallback(() => {
        const doc = store.getState().toJsonCanvas()
        if (selectedNodeIds.length > 0) {
            const selSet = new Set(selectedNodeIds)
            return JSON.stringify({
                selectedNodes: (doc.nodes || []).filter(n => selSet.has(n.id)),
                allNodesCount: (doc.nodes || []).length,
                nodes: doc.nodes || [],
                edges: doc.edges || [],
            })
        }
        return JSON.stringify(doc)
    }, [store, selectedNodeIds])

    const renderPreview = useCallback((proposalStr, zh) => {
        try {
            const parsed = JSON.parse(proposalStr)
            const list = Array.isArray(parsed.nodes) ? parsed.nodes : []
            const edgeList = Array.isArray(parsed.edges) ? parsed.edges : []
            return (
                <div>
                    <div style={{ fontWeight: 600, marginBottom: '6px' }}>
                        {zh ? `即將套用 ${list.length} 張卡片、${edgeList.length} 條連線：` : `Ready to apply ${list.length} cards and ${edgeList.length} edges:`}
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '18px', display: 'grid', gap: '4px' }}>
                        {list.slice(0, 10).map(n => (
                            <li key={n.id}>
                                {(n.label || n.text || n.id).split('\n')[0].replace(/^#+\s*/, '').slice(0, 80)}
                            </li>
                        ))}
                        {list.length > 10 && <li>{zh ? `…及其他 ${list.length - 10} 張卡片` : `…and ${list.length - 10} more`}</li>}
                    </ul>
                </div>
            )
        } catch {
            return <pre>{proposalStr}</pre>
        }
    }, [])

    const applyProposal = useCallback((proposalStr, meta = {}) => {
        const parsed = JSON.parse(proposalStr)
        const state = store.getState()
        const curDoc = state.toJsonCanvas()
        const shouldReplace = scopeMode === 'replace'
            || meta?.mode === 'translate'
            || meta?.mode === 'edit'
            || meta?.scope === 'document'
            || (curDoc.nodes || []).length === 0

        let nextDoc
        if (shouldReplace) {
            nextDoc = { nodes: parsed.nodes || [], edges: parsed.edges || [] }
        } else {
            const existingNodes = curDoc.nodes || []
            const maxX = existingNodes.reduce((m, n) => Math.max(m, (n.x || 0) + (n.width || 280)), 0)
            const minNewX = (parsed.nodes || []).reduce((m, n) => Math.min(m, n.x || 0), Infinity)
            const offsetX = Number.isFinite(minNewX) ? (maxX + 120 - minNewX) : 0
            const prefix = `ai-${Date.now().toString(36)}-`
            const idMap = new Map()
            const newNodes = (parsed.nodes || []).map(n => {
                const newId = prefix + n.id
                idMap.set(n.id, newId)
                return { ...n, id: newId, x: Math.round((n.x || 0) + offsetX) }
            })
            const newEdges = (parsed.edges || []).map((e, idx) => ({
                ...e,
                id: `${prefix}e-${idx}`,
                fromNode: idMap.get(e.fromNode) || e.fromNode,
                toNode: idMap.get(e.toNode) || e.toNode,
            }))
            nextDoc = {
                nodes: [...existingNodes, ...newNodes],
                edges: [...(curDoc.edges || []), ...newEdges],
            }
        }

        const converted = jsonCanvasToStoreState(nextDoc)
        state.applyDocumentUpdate(converted.nodes, converted.edges, {
            recordHistory: true,
            clearSelection: shouldReplace,
        })
        setTimeout(() => fitView({ padding: 0.2, duration: 400 }), 60)
        const zh = (document.documentElement.getAttribute('lang') || 'zh-TW').startsWith('zh')
        window.showToast?.(zh ? '已更新 Canvas 畫布卡片' : 'Canvas updated with AI cards')
    }, [store, scopeMode])

    const zh = typeof document !== 'undefined' && (document.documentElement.getAttribute('lang') || 'zh-TW').startsWith('zh')
    const scopeLabel = (scopeMode === 'replace' || isEmpty)
        ? (isEmpty ? (zh ? '建立畫布' : 'Generate') : (zh ? '取代畫布' : 'Replace'))
        : (selectedNodeIds.length > 0 ? (zh ? `加入畫布 (含選取 ${selectedNodeIds.length})` : `Add (${selectedNodeIds.length} ctx)`) : (zh ? '加入畫布' : 'Add cards'))

    return (
        <DiagramAiDock
            dockClassName={selectedNodeIds.length >= 2 ? 'is-canvas-dock has-selection-toolbar' : 'is-canvas-dock'}
            isEdit={isEdit}
            isEmpty={isEmpty}
            editorFormat="canvas"
            scopeMode={scopeMode}
            chips={chips}
            scopeLabel={scopeLabel}
            onCycleScope={isEmpty ? undefined : () => setScopeMode(m => (m === 'insert' ? 'replace' : 'insert'))}
            placeholderZh="描述想生成的架構圖、心智圖或流程…"
            placeholderEn="Describe the mind map, architecture, or flowchart to generate…"
            getContextText={getContextText}
            renderPreview={renderPreview}
            onApply={applyProposal}
            applyLabelZh={scopeMode === 'replace' || isEmpty ? '套用至畫布' : '加入畫布'}
            applyLabelEn={scopeMode === 'replace' || isEmpty ? 'Apply to canvas' : 'Add to canvas'}
        />
    )
}
