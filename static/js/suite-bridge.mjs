/**
 * 888 Suite Bridge for 888wiki
 * 提供跨 888 生產力套件的無縫聯動：
 * 1. #888handoff=<base64url> 接收器（來自 888keep 晉升筆記、888CloudSSH 維運報告等）
 * 2. 888tools 側邊工具抽屜與 postMessage 回填橋接
 * 3. 預覽區 Shell 程式碼區塊一鍵傳送至 888CloudSSH 命令片段
 * 4. 888 套件九宮格切換器（App Switcher）
 */

import { isImeComposing } from './ime-guard.mjs'

export const SUITE_APPS = Object.freeze([
    {
        id: 'wiki',
        name: '888wiki',
        url: 'https://wiki.david888.com',
        descZh: 'Markdown 知識工作台',
        descEn: 'Markdown Knowledge Workspace',
        badge: 'W',
    },
    {
        id: 'keep',
        name: '888keep',
        url: 'https://keep.david888.com',
        descZh: '快速便條與靈感捕捉',
        descEn: 'Quick Notes & Family Vault',
        badge: 'K',
    },
    {
        id: 'ssh',
        name: '888CloudSSH',
        url: 'https://ssh.david888.com',
        descZh: '雲端 SSH / SFTP 與維運 AI',
        descEn: 'Cloud Web SSH & Ops Agent',
        badge: 'S',
    },
    {
        id: 'tools',
        name: '888tools',
        url: 'https://tool.david888.com',
        descZh: '純前端開發者工具箱',
        descEn: 'Client-Side Developer Tools',
        badge: 'T',
    },
    {
        id: '2fa',
        name: '8882fa',
        url: 'https://2fa.david888.com',
        descZh: '邊緣離線 2FA 驗證器',
        descEn: 'Edge Offline 2FA Manager',
        badge: '2',
    },
    {
        id: 'passwd',
        name: '888PassWD',
        url: 'https://passwd.david888.com',
        descZh: 'Bitwarden 相容密碼庫',
        descEn: 'Bitwarden-Compatible Vault',
        badge: 'P',
    },
    {
        id: 'box',
        name: '888box',
        url: 'https://box.david888.com',
        descZh: '雲端附件與檔案快傳',
        descEn: 'Cloud File & Attachment Box',
        badge: 'B',
    },
])

export const SUITE_SERVICES = Object.freeze([
    {
        id: '2md',
        name: '2MD',
        url: 'https://2md.david888.com',
        descZh: '網頁 / OCR 轉 Markdown',
        descEn: 'Web & OCR to Markdown',
        badge: '2M',
    },
    {
        id: 'news',
        name: '888news',
        url: 'https://news2.david888.com',
        descZh: '全球 AI 情報雷達',
        descEn: 'Global AI News Radar',
        badge: 'AI',
    },
    {
        id: 'stockbot',
        name: 'StockBot',
        url: 'https://bot.david888.com',
        descZh: '台美股對話分析系統',
        descEn: 'Equity Valuation Chat',
        badge: 'ST',
    },
    {
        id: 'stockquant',
        name: 'StockQuant',
        url: 'https://stockdata.david888.com',
        descZh: '時間序列與籌碼量化',
        descEn: 'Quant & Chip Analytics',
        badge: 'SQ',
    },
    {
        id: 'storepulse',
        name: 'Store Pulse',
        url: 'https://storepulse.david888.com',
        descZh: '多店面評論管理平台',
        descEn: 'Multi-Store Review Ops',
        badge: 'SP',
    },
    {
        id: 'font',
        name: 'Font Workbench',
        url: 'https://font.david888.com',
        descZh: '繁簡字體加工與預覽',
        descEn: 'Font Studio & OpenAPI',
        badge: 'FN',
    },
    {
        id: 'webtalk',
        name: 'WebTalk 333',
        url: 'https://webtalk.david888.com',
        descZh: '免後端網頁聊天與摘要',
        descEn: 'Zero-Backend Web Chat',
        badge: 'WT',
    },
    {
        id: 'a2a',
        name: '888a2a-lite',
        url: 'https://a2a.david888.com',
        descZh: '公用 A2A Agent Hub',
        descEn: 'Public A2A Relay Hub',
        badge: 'A2',
    },
    {
        id: 'podcast',
        name: 'Daily Podcast',
        url: 'https://podcast.david888.com',
        descZh: '每日 AI 科技新聞播客',
        descEn: 'Daily AI Tech Podcast',
        badge: 'PC',
    },
    {
        id: 'qimen',
        name: '奇門遁甲',
        url: 'https://qi.david888.com',
        descZh: '奇門 · 八字 · 塔羅工具站',
        descEn: 'Qimen, Bazi & Tarot',
        badge: 'QI',
    },
    {
        id: 'ip',
        name: '888ip',
        url: 'https://ip.david888.com',
        descZh: 'IP 與網路診斷工具',
        descEn: 'IP & Network Utility',
        badge: 'IP',
    },
])

export const TOOLS_QUICK_LIST = Object.freeze([
    { slug: 'json-prettify', labelZh: 'JSON 格式化', labelEn: 'JSON Format' },
    { slug: 'jwt-parser', labelZh: 'JWT 解析', labelEn: 'JWT Parser' },
    { slug: 'crontab-generator', labelZh: 'Cron 排程', labelEn: 'Cron' },
    { slug: 'base64-string-converter', labelZh: 'Base64', labelEn: 'Base64' },
    { slug: 'url-encoder', labelZh: 'URL 編解碼', labelEn: 'URL Encode' },
    { slug: 'regex-tester', labelZh: 'Regex 測試', labelEn: 'Regex' },
    { slug: 'yaml-to-json-converter', labelZh: 'YAML ↔ JSON', labelEn: 'YAML/JSON' },
    { slug: 'text-diff', labelZh: '文字比對', labelEn: 'Text Diff' },
    { slug: 'hash-text', labelZh: '雜湊 Hash', labelEn: 'Hash' },
])

export const HANDOFF_HASH_PREFIX = '#888handoff='
export const MAX_HANDOFF_BYTES = 65536
export const ALLOWED_TOOLS_ORIGINS = new Set([
    'https://tool.david888.com',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
])

function bytesToBase64Url(bytes) {
    let binary = ''
    for (let i = 0; i < bytes.length; i += 1) {
        binary += String.fromCharCode(bytes[i])
    }
    const b64 = typeof btoa === 'function'
        ? btoa(binary)
        : Buffer.from(bytes).toString('base64')
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBytes(input) {
    const normalized = String(input || '').replace(/-/g, '+').replace(/_/g, '/')
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4))
    const b64 = normalized + pad
    if (typeof atob === 'function') {
        const binary = atob(b64)
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i += 1) {
            bytes[i] = binary.charCodeAt(i)
        }
        return bytes
    }
    return new Uint8Array(Buffer.from(b64, 'base64'))
}

export function encodeHandoffPayload(payload) {
    const json = JSON.stringify(payload || {})
    const bytes = new TextEncoder().encode(json)
    if (bytes.length > MAX_HANDOFF_BYTES) {
        throw new Error('Handoff payload exceeds 64KB limit')
    }
    return HANDOFF_HASH_PREFIX + bytesToBase64Url(bytes)
}

export function decodeHandoffPayload(hashStr) {
    const raw = String(hashStr || '')
    if (!raw.startsWith(HANDOFF_HASH_PREFIX)) return null
    const encoded = raw.slice(HANDOFF_HASH_PREFIX.length).trim()
    if (!encoded) return null
    try {
        const bytes = base64UrlToBytes(encoded)
        if (bytes.length > MAX_HANDOFF_BYTES) return null
        const parsed = JSON.parse(new TextDecoder().decode(bytes))
        if (!parsed || typeof parsed !== 'object') return null
        return {
            source: typeof parsed.source === 'string' ? parsed.source.slice(0, 64) : 'external',
            title: typeof parsed.title === 'string' ? parsed.title.slice(0, 240) : '',
            content: typeof parsed.content === 'string' ? parsed.content : '',
            tags: Array.isArray(parsed.tags)
                ? parsed.tags.map(tag => String(tag || '').trim()).filter(Boolean).slice(0, 20)
                : [],
            format: parsed.format === 'block' ? 'block' : 'md',
        }
    } catch {
        return null
    }
}

export function formatHandoffMarkdown(payload) {
    if (!payload) return ''
    const title = String(payload.title || '').trim()
    const content = String(payload.content || '').trim()
    const tags = Array.isArray(payload.tags) ? payload.tags.filter(Boolean) : []
    const parts = []

    if (title && !/^#\s+/.test(content)) {
        parts.push(`# ${title}`)
    }
    if (content) {
        parts.push(content)
    }
    if (tags.length > 0) {
        const tagLine = tags.map(tag => (tag.startsWith('#') ? tag : `#${tag}`)).join(' ')
        if (!content.includes(tagLine)) {
            parts.push(tagLine)
        }
    }
    return parts.join('\n\n')
}

export function buildCloudSshSnippetUrl(command, { name = '', description = '', baseUrl = 'https://ssh.david888.com' } = {}) {
    const cleanCmd = String(command || '').trim()
    if (!cleanCmd) return ''
    const payload = {
        source: '888wiki',
        name: String(name || cleanCmd.split('\n')[0].slice(0, 48)).trim(),
        command: cleanCmd,
        description: String(description || '').trim(),
    }
    const bytes = new TextEncoder().encode(JSON.stringify(payload))
    const encoded = bytesToBase64Url(bytes)
    const normalizedBase = String(baseUrl || 'https://ssh.david888.com').replace(/\/+$/, '')
    return `${normalizedBase}/#888snippet=${encoded}`
}

export function isAllowedToolsOrigin(origin) {
    return ALLOWED_TOOLS_ORIGINS.has(String(origin || ''))
}

function isZhLocale() {
    const lang = (document.documentElement.lang || navigator.language || 'zh-TW').toLowerCase()
    return lang.startsWith('zh')
}

function showSuiteToast(message, durationMs = 4200) {
    let container = document.getElementById('suite-bridge-toast')
    if (!container) {
        container = document.createElement('div')
        container.id = 'suite-bridge-toast'
        container.setAttribute('role', 'status')
        container.setAttribute('aria-live', 'polite')
        Object.assign(container.style, {
            position: 'fixed',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: '10002',
            padding: '10px 16px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: '500',
            background: 'var(--bg-elevated, #1f2937)',
            color: 'var(--text-primary, #f9fafb)',
            border: '1px solid var(--border-color, rgba(255,255,255,0.14))',
            boxShadow: '0 8px 24px rgba(0,0,0,0.22)',
            backdropFilter: 'blur(10px)',
            transition: 'opacity 0.2s ease',
            maxWidth: '90vw',
            textAlign: 'center',
        })
        document.body.appendChild(container)
    }
    container.textContent = message
    container.style.opacity = '1'
    clearTimeout(container._hideTimer)
    container._hideTimer = setTimeout(() => {
        container.style.opacity = '0'
    }, durationMs)
}

function applyIncomingHandoff() {
    const payload = decodeHandoffPayload(window.location.hash)
    if (!payload) return

    // 立即清除 URL hash，避免重整重複覆寫或殘留在網址列
    try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
    } catch {}

    const markdown = formatHandoffMarkdown(payload)
    if (!markdown) return

    const textarea = document.querySelector('#contents')
    const zh = isZhLocale()
    if (!textarea) {
        // 若非 Markdown 編輯器模式，提供複製 fallback
        navigator.clipboard?.writeText(markdown).catch(() => {})
        showSuiteToast(
            zh
                ? `已接收來自 ${payload.source} 的內容並複製至剪貼簿`
                : `Received content from ${payload.source} (copied to clipboard)`
        )
        return
    }

    const existing = (textarea.value || '').trim()
    if (existing.length > 0) {
        const confirmed = window.confirm(
            zh
                ? `偵測到來自 ${payload.source} 的匯入草稿，是否附加到目前筆記尾端？\n（按取消將不變更目前內容）`
                : `Incoming draft from ${payload.source}. Append it to the current note?`
        )
        if (!confirmed) return
        textarea.value = `${textarea.value.trimEnd()}\n\n---\n\n${markdown}`
    } else {
        textarea.value = markdown
    }

    textarea.dispatchEvent(new Event('input', { bubbles: true }))
    textarea.focus()
    showSuiteToast(
        zh
            ? `已從 ${payload.source} 匯入草稿，可繼續編輯或按儲存發布`
            : `Imported draft from ${payload.source}. Ready to edit or save.`
    )
}

function insertTextIntoEditor(text) {
    const textarea = document.querySelector('#contents')
    if (!textarea || typeof text !== 'string') return false
    const start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length
    const end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : textarea.value.length
    const before = textarea.value.slice(0, start)
    const after = textarea.value.slice(end)
    textarea.value = before + text + after
    const nextPos = start + text.length
    textarea.setSelectionRange(nextPos, nextPos)
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
    textarea.focus()
    return true
}

function getSelectedEditorText() {
    const textarea = document.querySelector('#contents')
    if (!textarea) return ''
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    if (typeof start === 'number' && typeof end === 'number' && end > start) {
        return textarea.value.slice(start, end)
    }
    return ''
}

function createToolsDrawer() {
    let drawer = document.getElementById('suite-tools-drawer')
    if (drawer) return drawer

    const zh = isZhLocale()
    drawer = document.createElement('aside')
    drawer.id = 'suite-tools-drawer'
    drawer.setAttribute('aria-label', zh ? '888tools 工具抽屜' : '888tools Drawer')
    Object.assign(drawer.style, {
        position: 'fixed',
        top: '0',
        right: '0',
        width: 'min(520px, 94vw)',
        height: '100vh',
        zIndex: '10001',
        display: 'none',
        flexDirection: 'column',
        background: 'var(--bg-primary, #111827)',
        color: 'var(--text-primary, #f9fafb)',
        borderLeft: '1px solid var(--border-color, rgba(128,128,128,0.28))',
        boxShadow: '-12px 0 36px rgba(0,0,0,0.32)',
    })

    const header = document.createElement('div')
    Object.assign(header.style, {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 14px',
        borderBottom: '1px solid var(--border-color, rgba(128,128,128,0.22))',
        gap: '8px',
    })

    const titleEl = document.createElement('strong')
    titleEl.textContent = zh ? '🛠️ 888tools 隨手工具箱' : '🛠️ 888tools Drawer'
    titleEl.style.fontSize = '14px'

    const actions = document.createElement('div')
    actions.style.display = 'flex'
    actions.style.gap = '6px'

    const openTabLink = document.createElement('a')
    openTabLink.href = 'https://tool.david888.com'
    openTabLink.target = '_blank'
    openTabLink.rel = 'noopener noreferrer'
    openTabLink.textContent = zh ? '新分頁開啟' : 'Open Tab'
    Object.assign(openTabLink.style, {
        fontSize: '12px',
        padding: '4px 10px',
        borderRadius: '6px',
        textDecoration: 'none',
        color: 'inherit',
        border: '1px solid var(--border-color, rgba(128,128,128,0.35))',
    })

    const closeBtn = document.createElement('button')
    closeBtn.type = 'button'
    closeBtn.textContent = '✕'
    closeBtn.setAttribute('aria-label', zh ? '關閉工具抽屜' : 'Close tools drawer')
    Object.assign(closeBtn.style, {
        cursor: 'pointer',
        padding: '4px 9px',
        borderRadius: '6px',
        border: '1px solid var(--border-color, rgba(128,128,128,0.35))',
        background: 'transparent',
        color: 'inherit',
    })
    closeBtn.addEventListener('click', () => {
        drawer.style.display = 'none'
    })

    actions.append(openTabLink, closeBtn)
    header.append(titleEl, actions)

    const tabs = document.createElement('div')
    Object.assign(tabs.style, {
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px',
        padding: '8px 12px',
        borderBottom: '1px solid var(--border-color, rgba(128,128,128,0.2))',
    })

    const iframe = document.createElement('iframe')
    iframe.setAttribute('title', '888tools')
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-clipboard-write')
    Object.assign(iframe.style, {
        flex: '1',
        width: '100%',
        border: '0',
        background: '#ffffff',
    })

    let pendingInput = ''
    const loadSlug = slug => {
        const selected = getSelectedEditorText()
        if (selected) pendingInput = selected
        const url = `https://tool.david888.com/${slug}?embed=1&origin=wiki`
        openTabLink.href = `https://tool.david888.com/${slug}`
        iframe.src = url
        tabs.querySelectorAll('button').forEach(btn => {
            const active = btn.dataset.slug === slug
            btn.style.fontWeight = active ? '600' : '400'
            btn.style.opacity = active ? '1' : '0.78'
        })
    }

    iframe.addEventListener('load', () => {
        if (!pendingInput) return
        try {
            iframe.contentWindow?.postMessage(
                { type: '888tools:input', text: pendingInput },
                'https://tool.david888.com'
            )
            pendingInput = ''
        } catch {}
    })

    TOOLS_QUICK_LIST.forEach(item => {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.dataset.slug = item.slug
        btn.textContent = zh ? item.labelZh : item.labelEn
        Object.assign(btn.style, {
            cursor: 'pointer',
            fontSize: '12px',
            padding: '4px 8px',
            borderRadius: '999px',
            border: '1px solid var(--border-color, rgba(128,128,128,0.35))',
            background: 'transparent',
            color: 'inherit',
        })
        btn.addEventListener('click', () => loadSlug(item.slug))
        tabs.appendChild(btn)
    })

    drawer.append(header, tabs, iframe)
    document.body.appendChild(drawer)

    drawer._openWithSlug = (slug = 'json-prettify') => {
        drawer.style.display = 'flex'
        loadSlug(slug)
    }

    window.addEventListener('message', event => {
        if (!isAllowedToolsOrigin(event.origin)) return
        const data = event.data
        if (!data || typeof data !== 'object') return
        if (data.type === '888tools:result' && typeof data.text === 'string') {
            if (insertTextIntoEditor(data.text)) {
                showSuiteToast(zh ? '已將 888tools 結果回填至編輯器' : 'Inserted 888tools output into editor')
            } else {
                navigator.clipboard?.writeText(data.text).catch(() => {})
                showSuiteToast(zh ? '已將 888tools 結果複製至剪貼簿' : 'Copied 888tools output to clipboard')
            }
        }
    })

    return drawer
}

function enhanceShellCodeBlocks() {
    const preview = document.querySelector('#preview-md')
    if (!preview) return
    const zh = isZhLocale()

    const attachButtons = () => {
        const blocks = preview.querySelectorAll(
            'pre > code.language-bash, pre > code.language-sh, pre > code.language-shell, pre > code.language-zsh'
        )
        blocks.forEach(codeEl => {
            const pre = codeEl.parentElement
            if (!pre || pre.dataset.suiteSshBound === '1') return
            pre.dataset.suiteSshBound = '1'
            if (getComputedStyle(pre).position === 'static') {
                pre.style.position = 'relative'
            }
            const btn = document.createElement('button')
            btn.type = 'button'
            btn.className = 'suite-ssh-runbook-btn'
            btn.textContent = zh ? 'SSH 片段' : 'SSH Snippet'
            btn.title = zh ? '傳送到 888CloudSSH 建立命令片段' : 'Send to 888CloudSSH as command snippet'
            Object.assign(btn.style, {
                position: 'absolute',
                top: '8px',
                right: '78px',
                zIndex: '2',
                fontSize: '11px',
                padding: '3px 8px',
                borderRadius: '6px',
                cursor: 'pointer',
                border: '1px solid rgba(148,163,184,0.38)',
                background: 'rgba(15,23,42,0.72)',
                color: '#f8fafc',
                backdropFilter: 'blur(6px)',
            })
            btn.addEventListener('click', event => {
                event.preventDefault()
                event.stopPropagation()
                const command = (codeEl.textContent || '').trim()
                if (!command) return
                const noteTitle = document.title.replace(/\s*[-|–]\s*888wiki.*$/i, '').trim()
                const url = buildCloudSshSnippetUrl(command, {
                    name: noteTitle ? `${noteTitle.slice(0, 32)} cmd` : '',
                    description: `From 888wiki (${window.location.href})`,
                })
                window.open(url, '_blank', 'noopener,noreferrer')
            })
            pre.appendChild(btn)
        })
    }

    attachButtons()
    const observer = new MutationObserver(() => attachButtons())
    observer.observe(preview, { childList: true, subtree: true })
}

function mountSuiteSwitcher() {
    if (document.getElementById('suite-switcher-root')) return
    const zh = isZhLocale()
    const toolbar = document.querySelector('[data-markdown-toolbar]')

    const root = document.createElement('div')
    root.id = 'suite-switcher-root'
    if (toolbar) {
        Object.assign(root.style, {
            position: 'relative',
            marginLeft: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            flexShrink: '0',
            zIndex: '9999',
            fontFamily: 'inherit',
        })
    } else {
        Object.assign(root.style, {
            position: 'fixed',
            top: '44px',
            right: '12px',
            zIndex: '9999',
            fontFamily: 'inherit',
        })
    }

    const trigger = document.createElement('button')
    trigger.type = 'button'
    trigger.id = 'suite-switcher-trigger'
    trigger.setAttribute('aria-haspopup', 'true')
    trigger.setAttribute('aria-expanded', 'false')
    trigger.setAttribute('title', zh ? '切換 888 生產力套件' : 'Switch 888 Suite Apps')
    trigger.textContent = '⊞ 888'
    Object.assign(trigger.style, {
        cursor: 'pointer',
        padding: toolbar ? '4px 10px' : '6px 11px',
        borderRadius: '999px',
        fontSize: '12px',
        fontWeight: '600',
        letterSpacing: '0.02em',
        lineHeight: '1.2',
        border: '1px solid var(--border-color, rgba(148,163,184,0.35))',
        background: 'var(--bg-elevated, rgba(24,24,27,0.86))',
        color: 'var(--text-primary, #f4f4f5)',
        backdropFilter: 'blur(10px)',
        boxShadow: toolbar ? 'none' : '0 4px 14px rgba(0,0,0,0.16)',
    })

    const menu = document.createElement('div')
    menu.id = 'suite-switcher-menu'
    menu.setAttribute('role', 'menu')
    Object.assign(menu.style, {
        display: 'none',
        position: 'absolute',
        top: 'calc(100% + 8px)',
        right: '0',
        width: '264px',
        maxHeight: 'min(65vh, 460px)',
        overflowY: 'auto',
        padding: '8px',
        borderRadius: '14px',
        border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
        background: 'var(--bg-elevated, rgba(24,24,27,0.96))',
        color: 'var(--text-primary, #f4f4f5)',
        backdropFilter: 'blur(14px)',
        boxShadow: '0 14px 36px rgba(0,0,0,0.28)',
    })

    const toolsBtn = document.createElement('button')
    toolsBtn.type = 'button'
    toolsBtn.textContent = zh ? '🛠️ 開啟 888tools 側邊工具抽屜' : '🛠️ Open 888tools Side Drawer'
    Object.assign(toolsBtn.style, {
        width: '100%',
        textAlign: 'left',
        cursor: 'pointer',
        padding: '8px 10px',
        marginBottom: '6px',
        borderRadius: '10px',
        fontSize: '12px',
        fontWeight: '600',
        border: '1px solid var(--border-color, rgba(148,163,184,0.28))',
        background: 'rgba(99,102,241,0.16)',
        color: 'inherit',
    })
    toolsBtn.addEventListener('click', () => {
        menu.style.display = 'none'
        trigger.setAttribute('aria-expanded', 'false')
        const drawer = createToolsDrawer()
        drawer._openWithSlug('json-prettify')
    })
    menu.appendChild(toolsBtn)

    const appendSectionLabel = (text, hasDivider = false) => {
        const heading = document.createElement('div')
        heading.textContent = text
        Object.assign(heading.style, {
            padding: hasDivider ? '8px 8px 4px' : '4px 8px 6px',
            marginTop: hasDivider ? '6px' : '0',
            borderTop: hasDivider ? '1px solid var(--border-color, rgba(148,163,184,0.22))' : 'none',
            fontSize: '10px',
            fontWeight: '700',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            opacity: '0.7',
        })
        menu.appendChild(heading)
    }

    const appendSuiteLinks = items => {
        items.forEach(app => {
            const link = document.createElement('a')
            link.href = app.url
            link.target = app.id === 'wiki' ? '_self' : '_blank'
            link.rel = 'noopener noreferrer'
            link.setAttribute('role', 'menuitem')
            Object.assign(link.style, {
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '7px 9px',
                borderRadius: '9px',
                textDecoration: 'none',
                color: 'inherit',
                fontSize: '13px',
                opacity: app.id === 'wiki' ? '0.68' : '1',
            })

            const badge = document.createElement('span')
            badge.textContent = app.badge
            Object.assign(badge.style, {
                width: '24px',
                height: '24px',
                borderRadius: '7px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '10px',
                fontWeight: '700',
                background: 'rgba(148,163,184,0.2)',
                flexShrink: '0',
            })

            const meta = document.createElement('span')
            meta.style.display = 'flex'
            meta.style.flexDirection = 'column'
            const nameEl = document.createElement('span')
            nameEl.textContent = app.name
            nameEl.style.fontWeight = '600'
            const descEl = document.createElement('span')
            descEl.textContent = zh ? app.descZh : app.descEn
            descEl.style.fontSize = '11px'
            descEl.style.opacity = '0.72'
            meta.append(nameEl, descEl)

            link.append(badge, meta)
            menu.appendChild(link)
        })
    }

    appendSectionLabel(zh ? '888 生產力套件' : '888 Productivity Suite', false)
    appendSuiteLinks(SUITE_APPS)
    appendSectionLabel(zh ? '其他線上服務' : 'Live Services & Tools', true)
    appendSuiteLinks(SUITE_SERVICES)

    menu.style.position = 'fixed'
    menu.style.zIndex = '10000'
    menu.style.top = '48px'
    menu.style.right = '14px'

    trigger.addEventListener('click', event => {
        event.stopPropagation()
        const isOpen = menu.style.display === 'block'
        if (!isOpen) {
            const rect = trigger.getBoundingClientRect()
            menu.style.top = `${Math.round(rect.bottom + 8)}px`
            menu.style.right = `${Math.max(10, Math.round(window.innerWidth - rect.right))}px`
        }
        menu.style.display = isOpen ? 'none' : 'block'
        trigger.setAttribute('aria-expanded', String(!isOpen))
    })

    document.addEventListener('click', event => {
        if (!root.contains(event.target) && !menu.contains(event.target)) {
            menu.style.display = 'none'
            trigger.setAttribute('aria-expanded', 'false')
        }
    })

    document.addEventListener('keydown', event => {
        if (isImeComposing(event)) return
        if (event.key === 'Escape') {
            menu.style.display = 'none'
            trigger.setAttribute('aria-expanded', 'false')
        }
    })

    root.append(trigger)
    ;(toolbar || document.body).appendChild(root)
    document.body.appendChild(menu)
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const boot = () => {
        applyIncomingHandoff()
        enhanceShellCodeBlocks()
        mountSuiteSwitcher()
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot, { once: true })
    } else {
        boot()
    }
}
