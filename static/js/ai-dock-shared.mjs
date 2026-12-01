export const STYLE_OPTIONS = [
    { id: 'none', zh: '預設', en: 'Default', hint: '' },
    { id: 'concise', zh: '精簡', en: 'Concise', hint: 'Keep the output concise and scannable.' },
    { id: 'detailed', zh: '詳細', en: 'Detailed', hint: 'Provide thorough details, examples, and clear structure.' },
    { id: 'bullets', zh: '條列', en: 'Bullets', hint: 'Prefer bullet lists and clear headings.' },
    { id: 'table', zh: '表格', en: 'Table', hint: 'Organize structured comparisons or items into a Markdown table.' },
]

export const TRANSLATE_PRESETS = [
    { value: '英文', zh: '英文', en: 'English', enValue: 'English' },
    { value: '繁體中文', zh: '繁體中文', en: 'Traditional Chinese', enValue: 'Traditional Chinese' },
    { value: '日文', zh: '日文', en: 'Japanese', enValue: 'Japanese' },
]

export function getShortcutBadgeLabel() {
    if (typeof navigator !== 'undefined') {
        const platform = `${navigator.platform || ''} ${navigator.userAgent || ''}`
        if (/Mac|iPhone|iPad|iPod/i.test(platform)) return '⌘J'
    }
    return 'Ctrl+J'
}

export function isModalBlockingShortcut() {
    if (typeof document === 'undefined') return false
    return Boolean(
        document.querySelector(
            '.modal.is-open, [aria-modal="true"]:not([hidden]):not([aria-hidden="true"]), .tiptap-dialog:not([hidden]), .david-blocknote-dialog'
        )
    )
}

const SAFE_HREF_RE = /^(?:https?:\/\/|mailto:|\/|#)/i

export function sanitizeRenderedPreviewHtml(html) {
    if (!html || typeof html !== 'string') return ''
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
        return html
    }
    const tpl = document.createElement('template')
    tpl.innerHTML = html
    const root = tpl.content || tpl
    root.querySelectorAll?.('input').forEach(inp => {
        const type = String(inp.getAttribute('type') || '').trim().toLowerCase()
        if (type !== 'checkbox') {
            inp.remove()
            return
        }
        inp.setAttribute('type', 'checkbox')
        inp.setAttribute('disabled', '')
    })
    root.querySelectorAll?.('a').forEach(anchor => {
        const href = String(anchor.getAttribute('href') || '').trim()
        if (!href || !SAFE_HREF_RE.test(href)) {
            anchor.removeAttribute('href')
            anchor.removeAttribute('target')
            anchor.removeAttribute('rel')
        } else {
            anchor.setAttribute('target', '_blank')
            anchor.setAttribute('rel', 'noopener noreferrer')
        }
    })
    return tpl.innerHTML
}

export function renderSafeMarkdownPreview(markdown) {
    if (!markdown || typeof window === 'undefined') return null
    if (window.marked?.parse && window.DOMPurify?.sanitize) {
        const html = window.marked.parse(markdown)
        const clean = window.DOMPurify.sanitize(html, {
            ALLOWED_TAGS: [
                'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr',
                'strong', 'em', 'del', 'a', 'blockquote', 'ul', 'ol', 'li',
                'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'input',
            ],
            ALLOWED_ATTR: ['align', 'colspan', 'rowspan', 'start', 'type', 'checked', 'disabled', 'href'],
            ALLOW_ARIA_ATTR: false,
            ALLOW_DATA_ATTR: false,
        })
        return sanitizeRenderedPreviewHtml(clean)
    }
    return null
}

export async function callAiFormatEndpoint(payload, isActive) {
    if (typeof window !== 'undefined' && typeof window.__requestAiEdit === 'function') {
        return window.__requestAiEdit(payload, isActive)
    }
    const path = (typeof window !== 'undefined' && window.APP_STATE?.path) ? window.APP_STATE.path : ''
    const response = await fetch('/' + encodeURIComponent(path) + '/ai-format', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    })
    let json = null
    try {
        json = await response.json()
    } catch {
        json = null
    }
    if (!response.ok || json?.err !== 0 || !json?.data) {
        const err = new Error(json?.msg || 'AI request failed')
        err.code = json?.err
        err.status = response.status
        throw err
    }
    return json.data
}

export function formatAiDockError(error, isZh, fallbackZh, fallbackEn) {
    if (error?.message === 'Request timeout') {
        return isZh ? 'AI 回應逾時，請再試一次。' : 'AI request timed out. Try again.'
    }
    if (error?.code === 40006 || error?.status === 422) {
        return isZh
            ? 'AI 排版意外變更了原文語言，已保留原文內容。'
            : (error?.message || 'AI formatting changed the document language. Original content kept.')
    }
    if (error?.code === 10002 || error?.status === 401) {
        return isZh
            ? '需要筆記編輯密碼授權，請重新驗證後再試。'
            : (error?.message || 'Edit authorization required.')
    }
    if (
        error?.message
        && !['Invalid AI response', 'Invalid AI reply', 'AI request failed'].includes(error.message)
        && (error?.code || (error?.status && error.status >= 400 && error.status < 500))
    ) {
        return error.message
    }
    return isZh ? fallbackZh : fallbackEn
}

const ALLOWED_AI_EMBED_KINDS = new Set(['mermaid', 'echarts'])

export function sanitizeAiGeneratedBlocks(rawBlocks, normalizeFn) {
    const list = Array.isArray(rawBlocks) ? rawBlocks : []
    const safeNormalized = list.flatMap(block => {
        if (!block || typeof block !== 'object') return []
        if (block.type === 'audio' || block.type === 'davidEmbed') {
            const kind = String(block.props?.kind || '')
            if (block.type === 'davidEmbed' && ALLOWED_AI_EMBED_KINDS.has(kind)) {
                return [block]
            }
            return []
        }
        if (block.type === 'codeBlock') {
            const lang = String(block.props?.language || '').trim().toLowerCase()
            if (lang === 'html') {
                return [block]
            }
        }
        return typeof normalizeFn === 'function' ? normalizeFn([block]) : [block]
    })
    return safeNormalized.flatMap(block => {
        if (!block || block.type !== 'davidEmbed') return [block]
        const kind = String(block.props?.kind || '')
        if (ALLOWED_AI_EMBED_KINDS.has(kind)) return [block]
        if (kind === 'raw') {
            return [{
                type: 'codeBlock',
                props: { language: 'html' },
                content: [{ type: 'text', text: String(block.props?.content || ''), styles: {} }],
            }]
        }
        return []
    })
}

export function mergePreservedEmbeds(originalDoc, parsedBlocks) {
    const doc = Array.isArray(originalDoc) ? originalDoc : []
    const next = Array.isArray(parsedBlocks) ? [...parsedBlocks] : []
    const totalTextBlocks = doc.filter(b => b && b.type !== 'davidEmbed').length
    const embedEntries = []
    let seenTextBlocks = 0
    for (const block of doc) {
        if (!block) continue
        if (block.type === 'davidEmbed') {
            const ratio = totalTextBlocks > 0 ? seenTextBlocks / totalTextBlocks : 1
            embedEntries.push({ block, ratio })
        } else {
            seenTextBlocks += 1
        }
    }
    if (!embedEntries.length) return next
    const out = [...next]
    let offset = 0
    for (const entry of embedEntries) {
        const baseIdx = Math.min(next.length, Math.max(0, Math.round(entry.ratio * next.length)))
        out.splice(baseIdx + offset, 0, entry.block)
        offset += 1
    }
    return out
}
