import React, { useEffect, useCallback } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import { Diagram } from './components/Diagram/Diagram.jsx'
import { MainToolbar } from './components/Toolbar/MainToolbar.jsx'
import { TopFloatingBar } from './components/Toolbar/TopFloatingBar.jsx'
import { fitView } from './components/Diagram/viewportHelpers.mjs'
import { selectIsEdit } from './store/selectors.mjs'
import { CanvasTitleEditor } from './components/Toolbar/CanvasTitleEditor.jsx'
import { CanvasAiCollaborator } from './components/Toolbar/CanvasAiCollaborator.jsx'
import { isImeComposing } from '../ime-guard.mjs'

export function CanvasEditorView({ store }) {
    const isEdit = store(selectIsEdit)
    const nodes = store(state => state.nodes)
    const selectedNodeIds = store(state => state.selectedNodeIds)
    const selectedNode = nodes.find(n => n.id === selectedNodeIds[0])

    // Keyboard shortcuts
    const handleKeyDown = useCallback((e) => {
        if (isImeComposing(e)) return
        const isCmdOrCtrl = e.metaKey || e.ctrlKey
        const targetTag = e.target?.tagName?.toLowerCase()
        const isInput = targetTag === 'input' || targetTag === 'textarea'

        if (isCmdOrCtrl && e.key.toLowerCase() === 'z') {
            if (isInput) return
            e.preventDefault()
            if (e.shiftKey) {
                store.getState().redo()
            } else {
                store.getState().undo()
            }
        } else if (isCmdOrCtrl && e.key.toLowerCase() === 'y') {
            if (isInput) return
            e.preventDefault()
            store.getState().redo()
        } else if (e.key === 'Delete' || e.key === 'Backspace') {
            if (isInput) return
            const state = store.getState()
            if (state.selectedNodeIds.length > 0) {
                e.preventDefault()
                state.deleteNodes(state.selectedNodeIds)
            } else if (state.selectedEdgeIds.length > 0) {
                e.preventDefault()
                state.deleteEdges(state.selectedEdgeIds)
            }
        }
    }, [store])

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [handleKeyDown])

    return (
        <ReactFlowProvider>
            <div className="canvas-v2-root">
                <CanvasTitleEditor isEdit={isEdit} />
                <TopFloatingBar selectedNode={selectedNode} store={store} />
                <Diagram store={store} />
                <CanvasAiCollaborator store={store} />
                <MainToolbar store={store} onFitView={() => fitView({ padding: 0.2, duration: 400 })} />
            </div>
        </ReactFlowProvider>
    )
}
