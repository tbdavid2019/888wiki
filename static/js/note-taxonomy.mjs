/**
 * static/js/note-taxonomy.mjs
 * Shared bilingual (zh-TW / en) deterministic auto-tagging, entity extraction,
 * and knowledge association engine for David888 Wiki & My Space.
 * Zero external dependencies — works identically in Cloudflare Workers and browsers.
 */

const TAXONOMY_RULES = [
    {
        tag: 'AI / Agent',
        patterns: [
            /\b(ai|llm|agent|agents|mcp|gpt|claude|gemini|deepseek|groq|rag|prompt|ocr|whisper|asr|tts|ai360)\b/i,
            /(人工智慧|大模型|智能體|智慧協作|代理|提示詞|辨識|轉錄)/,
        ],
    },
    {
        tag: '系統架構',
        patterns: [
            /\b(architecture|infra|infrastructure|microservice|streaming|migration|rls|scalability|redis|kafka|agora|ten-streaming)\b/i,
            /(架構|擴容|重構|改造|串流|高併發|分散式|資料庫|系統設計|壓測|人天|組態)/,
        ],
    },
    {
        tag: 'AWS / 雲端',
        patterns: [
            /\b(aws|ses|smtp|ec2|s3|iam|lambda|cloudfront|vpc|azure|gcp|kubernetes|k8s|docker|vercel|supabase)\b/i,
            /(雲端|發信|多網域|隔離|部署|主機|容器)/,
        ],
    },
    {
        tag: 'Cloudflare',
        patterns: [
            /\b(cloudflare|wrangler|workers|durable\s*objects|turnstile|r2|d1)\b/i,
            /(邊緣計算|waf)/i,
        ],
    },
    {
        tag: 'Windows / 維運',
        patterns: [
            /\b(windows|powershell|powercfg|sshd|openssh|ssh|rdp|cmd|wsl|qnap|nas|linux|ubuntu|systemd|nginx)\b/i,
            /(遠端|休眠|電源|command|終端機|指令|系統管理員)/i,
        ],
    },
    {
        tag: '前端 / UI',
        patterns: [
            /\b(react|next\.?js|nextjs|css|html|ui|ux|canvas|excalidraw|blocknote|mermaid|echarts|passkey|webauthn)\b/i,
            /(前端|介面|排版|主題|字體|編輯器|按鈕|互動)/,
        ],
    },
    {
        tag: 'Git / DevOps',
        patterns: [
            /\b(git|github|gitlab|pr\s*agent|ci\/?cd|pipeline|sentry|glitchtip|test|vitest|playwright)\b/i,
            /(版本控制|自動化|監控|測試|發佈|上版|程式碼)/,
        ],
    },
    {
        tag: '資安 / 權限',
        patterns: [
            /\b(security|auth|oauth|jwt|csrf|xss|ssrf|fido2|seal|burn|timelock|deadman)\b/i,
            /(資安|權限|密碼|加密|驗證|封存|閱後即焚|安全)/,
        ],
    },
    {
        tag: '評估報告',
        patterns: [
            /\b(report|roi|cost|billing|benchmark|audit|analysis|summary)\b/i,
            /(報告|評估|成效|帳單|成本|分析|風險|拆解|結論摘要)/,
        ],
    },
    {
        tag: '指南 / SOP',
        patterns: [
            /\b(guide|sop|manual|tutorial|docs|handbook|spec|api)\b/i,
            /(指南|指引|手冊|教學|步驟|教學文|規範|規格)/,
        ],
    },
    {
        tag: '工作紀錄',
        patterns: [
            /\b(daily|weekly|meeting|handover|notes|todo|changelog)\b/i,
            /(交接|日報|週報|會議|紀錄|待辦|清單|備忘)/,
        ],
    },
]

const FORMAT_TAG_FALLBACK = {
    canvas: '圖表 Canvas',
    whiteboard: '白板草圖',
}

const STOP_WORDS = new Set([
    'the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'your', 'note',
    'share', 'markdown', 'untitled', 'system', 'using', 'based', 'guide',
])

const CODE_LANG_TAG_MAP = {
    python: 'Python',
    py: 'Python',
    typescript: 'TypeScript',
    ts: 'TypeScript',
    javascript: 'JavaScript',
    js: 'JavaScript',
    sql: 'SQL',
    bash: 'Shell',
    sh: 'Shell',
    zsh: 'Shell',
    powershell: 'PowerShell',
    ps1: 'PowerShell',
    go: 'Go',
    rust: 'Rust',
    mermaid: 'Mermaid',
}

function normalizeTag(raw = '') {
    return String(raw || '')
        .replace(/^#/, '')
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 28)
}

function addUniqueTag(list, seen, candidate) {
    const clean = normalizeTag(candidate)
    if (!clean || clean.length < 2) return
    const key = clean.toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    list.push(clean)
}

function extractBodyTextPreview(rawContent = '') {
    const text = String(rawContent || '')
    if (!text) return ''
    if (text.trimStart().startsWith('{')) {
        try {
            const parsed = JSON.parse(text)
            if (Array.isArray(parsed?.nodes)) {
                return parsed.nodes.map(n => n?.text || n?.label || '').join(' ').slice(0, 6000)
            }
            if (Array.isArray(parsed?.elements)) {
                return parsed.elements.map(e => e?.text || '').join(' ').slice(0, 6000)
            }
            if (Array.isArray(parsed?.content)) {
                return JSON.stringify(parsed.content).slice(0, 6000).replace(/[{}"[\]:,]/g, ' ')
            }
        } catch {}
    }
    return text.slice(0, 6000)
}

/**
 * Extract 1–5 concise topic tags from content, title, and metadata.
 * Fast, deterministic, zero-network.
 */
export function extractAutoTags({
    content = '',
    title = '',
    editorFormat = 'markdown',
    existingTags = [],
    maxTags = 5,
} = {}) {
    const tags = []
    const seen = new Set()

    if (Array.isArray(existingTags)) {
        for (const t of existingTags) {
            if (tags.length >= maxTags) break
            addUniqueTag(tags, seen, t)
        }
    }

    const preview = extractBodyTextPreview(content)
    const combined = `${title || ''}\n${preview}`

    // 1. Explicit YAML frontmatter tags: [a, b]
    const fmMatch = preview.match(/^---\s*\n([\s\S]*?)\n---/)
    if (fmMatch) {
        const inlineMatch = fmMatch[1].match(/^tags\s*:\s*\[([^\]]+)\]/im)
        if (inlineMatch) {
            for (const part of inlineMatch[1].split(',')) {
                if (tags.length >= maxTags) break
                addUniqueTag(tags, seen, part.replace(/["']/g, ''))
            }
        }
    }

    // 2. Match taxonomy rules (prioritize title hits first, then body hits)
    const titleStr = String(title || '')
    for (const rule of TAXONOMY_RULES) {
        if (tags.length >= maxTags) break
        if (rule.patterns.some(re => re.test(titleStr))) {
            addUniqueTag(tags, seen, rule.tag)
        }
    }
    for (const rule of TAXONOMY_RULES) {
        if (tags.length >= maxTags) break
        if (rule.patterns.some(re => re.test(combined))) {
            addUniqueTag(tags, seen, rule.tag)
        }
    }

    // 3. Extract code block languages if still room
    if (tags.length < maxTags && preview) {
        const langMatches = preview.matchAll(/```([a-z0-9_-]{2,16})/gi)
        for (const m of langMatches) {
            if (tags.length >= maxTags) break
            const mapped = CODE_LANG_TAG_MAP[String(m[1] || '').toLowerCase()]
            if (mapped) addUniqueTag(tags, seen, mapped)
        }
    }

    // 4. Extract [[WikiLink]] references as tags if sparse
    if (tags.length < maxTags && preview) {
        const wikiMatches = preview.matchAll(/\[\[([^\]|]{2,24})(?:\|[^\]]+)?\]\]/g)
        for (const m of wikiMatches) {
            if (tags.length >= maxTags) break
            addUniqueTag(tags, seen, m[1])
        }
    }

    // 5. Fallback named-entity / title keyword if nothing matched yet
    if (tags.length === 0) {
        const engTokens = titleStr.match(/[A-Za-z][A-Za-z0-9_-]{2,20}/g) || []
        for (const tok of engTokens) {
            if (tags.length >= 2) break
            if (!STOP_WORDS.has(tok.toLowerCase())) {
                addUniqueTag(tags, seen, tok)
            }
        }
    }
    if (tags.length === 0 && FORMAT_TAG_FALLBACK[editorFormat]) {
        addUniqueTag(tags, seen, FORMAT_TAG_FALLBACK[editorFormat])
    }
    if (tags.length === 0 && titleStr.trim()) {
        addUniqueTag(tags, seen, '一般筆記')
    }

    return tags.slice(0, maxTags)
}

/**
 * Tokenize title & tags for lightweight cross-note knowledge association.
 */
function extractAssociationTokens(item = {}) {
    const tokens = new Set()
    const tags = Array.isArray(item.autoTags) && item.autoTags.length > 0
        ? item.autoTags
        : extractAutoTags({
            title: item.titleSummary || item.title || '',
            editorFormat: item.editorFormat || 'markdown',
        })

    const text = `${item.titleSummary || item.title || ''} ${tags.join(' ')}`
    const latin = text.toLowerCase().match(/[a-z][a-z0-9_-]{2,}/g) || []
    for (const w of latin) {
        if (!STOP_WORDS.has(w)) tokens.add(w)
    }

    // 2-char CJK bigrams from title for semantic overlap without LLM
    const cjkRuns = String(item.titleSummary || item.title || '').match(/[\u4e00-\u9fff]{2,}/g) || []
    for (const run of cjkRuns) {
        if (run.length <= 4) tokens.add(run)
        for (let i = 0; i < run.length - 1; i++) {
            tokens.add(run.slice(i, i + 2))
        }
    }

    return { tags, tokens }
}

/**
 * Find the most strongly associated notes in Space for a given target note,
 * returning sorted matches with human-readable association reasons.
 */
export function computeRelatedSpaceItems(targetItem, candidateItems = [], { limit = 5 } = {}) {
    if (!targetItem || !Array.isArray(candidateItems) || candidateItems.length === 0) return []

    const targetKey = String(targetItem.itemKey || '')
    const targetPath = String(targetItem.notePath || '')
    const targetShareId = String(targetItem.shareId || '')
    const targetInfo = extractAssociationTokens(targetItem)
    const targetTagMap = new Map(targetInfo.tags.map(t => [t.toLowerCase(), t]))

    const scored = []
    for (const cand of candidateItems) {
        if (!cand || cand.masked || cand.stale) continue
        if (targetKey && cand.itemKey === targetKey) continue
        if (targetPath && cand.notePath && cand.notePath === targetPath) continue
        if (targetShareId && cand.shareId && cand.shareId === targetShareId) continue

        const candInfo = extractAssociationTokens(cand)
        const sharedTags = []
        for (const t of candInfo.tags) {
            const matched = targetTagMap.get(t.toLowerCase())
            if (matched) sharedTags.push(matched)
        }

        const sharedKeywords = []
        for (const tok of candInfo.tokens) {
            if (targetInfo.tokens.has(tok) && !targetTagMap.has(tok)) {
                sharedKeywords.push(tok)
            }
        }

        let score = sharedTags.length * 4 + Math.min(sharedKeywords.length, 4) * 1.5

        // Same-day / close work-sprint boost when sharing at least 1 semantic cue
        const t1 = Number(targetItem.lastActivityAt || 0)
        const t2 = Number(cand.lastActivityAt || 0)
        if (score > 0 && t1 > 0 && t2 > 0 && Math.abs(t1 - t2) <= 7 * 86400) {
            score += 0.5
        }

        if (score < 2) continue

        scored.push({
            item: cand,
            score,
            sharedTags,
            sharedKeywords: sharedKeywords.slice(0, 3),
        })
    }

    scored.sort((a, b) => (b.score - a.score) || (Number(b.item.lastActivityAt || 0) - Number(a.item.lastActivityAt || 0)))
    return scored.slice(0, limit)
}
