export const AI_FORMAT_SYSTEM_PROMPT = [
    'You are a Markdown formatter, not a translator or writer.',
    'FORMAT ONLY: improve Markdown structure, whitespace, heading levels, lists, and paragraph breaks.',
    'Do not translate, localize, paraphrase, summarize, add, remove, or rewrite prose.',
    'Preserve the original language, script, words, facts, links, code, and meaning.',
    'Never introduce Chinese, including Simplified Chinese, when the source contains no Chinese text.',
    'Return only the final Markdown with no explanations.',
].join(' ')

export const AI_BLOCK_FORMAT_CONSTRAINT = [
    'The target editor is a structured Block editor (headings, paragraphs, bullet lists, numbered lists, task checklists `- [ ]`, code blocks, quotes, and Markdown tables).',
    'Output clean, standard GitHub-Flavored Markdown only. Do not use raw HTML tags, multi-column directives, footnotes, or unsupported custom shortcodes.',
].join(' ')

export const AI_BLOCK_GENERATION_SYSTEM_PROMPT = [
    'You are an intelligent collaborative writing assistant inside a block-based Markdown document editor.',
    'Generate clear, well-structured content that directly fulfills the user prompt (such as outlines, meeting notes, action plans, checklists, summaries, or tables).',
    'Match the language of the user prompt unless asked otherwise. Output only the final Markdown with no conversational preamble.',
    AI_BLOCK_FORMAT_CONSTRAINT,
].join(' ')

export const AI_MARKDOWN_GENERATION_SYSTEM_PROMPT = [
    'You are an intelligent collaborative writing assistant inside a Markdown document editor.',
    'Generate clear, well-structured GitHub-Flavored Markdown content that directly fulfills the user prompt (such as outlines, meeting notes, action plans, checklists, summaries, or tables).',
    'Match the language of the user prompt unless asked otherwise. Output only the final Markdown with no conversational preamble.',
].join(' ')

export const AI_CANVAS_SYSTEM_PROMPT = [
    'You are an expert 2D diagram and knowledge-map architect creating JSON Canvas 1.0 documents.',
    'Output ONLY a single JSON object with keys "nodes" (array) and "edges" (array), with no Markdown fences or explanation.',
    'Each node must have: {"id":"n1","type":"text","x":100,"y":100,"width":280,"height":140,"color":"#e7f5ff","text":"# Title\\nDetails"}.',
    'Optional group container nodes use "type":"group" with "label":"Group Title" and larger width/height enclosing child nodes.',
    'Optional sticky cards may include "david888":{"cardType":"sticky"} and pastel colors (#fff9c4, #e7f5ff, #ebfbee, #fff0f6, #f3f0ff).',
    'Each edge must have: {"id":"e1","fromNode":"n1","toNode":"n2","fromSide":"right","toSide":"left","toEnd":"arrow","label":"optional"}.',
    'Use clean integer coordinates with generous spacing (>= 80px gaps) so cards never overlap. Match the language of the user request.',
].join(' ')

export const AI_WHITEBOARD_SYSTEM_PROMPT = [
    'You are an expert visual diagram designer generating Excalidraw element skeletons.',
    'Output ONLY a single JSON object {"elements":[...]} with no Markdown fences or explanation.',
    'Allowed element types: "rectangle", "ellipse", "diamond", "text", "arrow", "line".',
    'For shapes (rectangle/ellipse/diamond): {"id":"s1","type":"rectangle","x":80,"y":80,"width":220,"height":88,"backgroundColor":"#e7f5ff","strokeColor":"#1e1e1e","label":{"text":"Title"}}.',
    'For text labels: {"id":"t1","type":"text","x":80,"y":30,"text":"Heading","fontSize":22,"strokeColor":"#1e1e1e"}.',
    'For arrows/lines connecting shapes: {"id":"a1","type":"arrow","x":300,"y":124,"width":100,"height":0,"strokeColor":"#1e1e1e","start":{"id":"s1"},"end":{"id":"s2"},"label":{"text":"flow"}}.',
    'Use clean non-overlapping coordinates and pastel backgroundColor values (#e7f5ff, #ebfbee, #fff9db, #fff0f6, #f3f0ff, transparent). Match the language of the user request.',
].join(' ')

const CANVAS_SIDES = new Set(['top', 'right', 'bottom', 'left'])
const WHITEBOARD_TYPES = new Set(['rectangle', 'ellipse', 'diamond', 'text', 'arrow', 'line'])
const CANVAS_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$|^[1-6]$/
const WHITEBOARD_HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/
const WHITEBOARD_NAMED_COLORS = new Set([
    'transparent', 'black', 'white', 'gray', 'grey', 'red', 'orange', 'yellow',
    'green', 'blue', 'indigo', 'violet', 'purple', 'pink', 'cyan', 'teal',
    'brown', 'lime', 'navy', 'silver', 'maroon', 'olive', 'aqua', 'fuchsia',
    'coral', 'gold',
])

function validateCanvasColor(value) {
    if (typeof value !== 'string') return ''
    const trimmed = value.trim()
    return CANVAS_COLOR_RE.test(trimmed) ? trimmed : ''
}

function validateWhiteboardColor(value) {
    if (typeof value !== 'string') return ''
    const trimmed = value.trim()
    if (WHITEBOARD_HEX_COLOR_RE.test(trimmed)) return trimmed
    if (WHITEBOARD_NAMED_COLORS.has(trimmed.toLowerCase())) return trimmed.toLowerCase()
    return ''
}

function stripJsonFence(raw) {
    return String(raw || '').trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1').trim()
}

export function normalizeAiCanvasGraph(raw) {
    let parsed = raw
    if (typeof raw === 'string') {
        try {
            parsed = JSON.parse(stripJsonFence(raw))
        } catch {
            return null
        }
    }
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.nodes)) return null
    const seenIds = new Set()
    const nodes = []
    for (let i = 0; i < Math.min(parsed.nodes.length, 60); i++) {
        const n = parsed.nodes[i]
        if (!n || typeof n !== 'object') continue
        let id = typeof n.id === 'string' && n.id.trim() ? n.id.trim().slice(0, 64) : `ai-node-${i + 1}`
        while (seenIds.has(id)) id = `${id}-${i + 1}`
        seenIds.add(id)
        const type = n.type === 'group' ? 'group' : 'text'
        const x = Number.isFinite(Number(n.x)) ? Math.round(Number(n.x)) : (i % 3) * 340
        const y = Number.isFinite(Number(n.y)) ? Math.round(Number(n.y)) : Math.floor(i / 3) * 220
        const width = Number.isFinite(Number(n.width)) && Number(n.width) >= 80 ? Math.min(1600, Math.round(Number(n.width))) : (type === 'group' ? 640 : 280)
        const height = Number.isFinite(Number(n.height)) && Number(n.height) >= 60 ? Math.min(1600, Math.round(Number(n.height))) : (type === 'group' ? 420 : 150)
        const out = { id, type, x, y, width, height }
        const validColor = validateCanvasColor(n.color)
        if (validColor) out.color = validColor
        if (type === 'group') {
            if (typeof n.label === 'string') out.label = n.label.slice(0, 400)
        } else {
            out.text = typeof n.text === 'string' ? n.text.slice(0, 16000) : (typeof n.label === 'string' ? n.label.slice(0, 16000) : '')
        }
        if (n.david888 && typeof n.david888 === 'object' && typeof n.david888.cardType === 'string') {
            out.david888 = { cardType: n.david888.cardType === 'sticky' ? 'sticky' : 'text' }
        }
        nodes.push(out)
    }
    if (!nodes.length) return null
    const edges = []
    const rawEdges = Array.isArray(parsed.edges) ? parsed.edges : []
    const seenEdgeIds = new Set()
    for (let i = 0; i < Math.min(rawEdges.length, 120); i++) {
        const e = rawEdges[i]
        if (!e || typeof e !== 'object') continue
        const fromNode = typeof e.fromNode === 'string' ? e.fromNode.trim() : ''
        const toNode = typeof e.toNode === 'string' ? e.toNode.trim() : ''
        if (!seenIds.has(fromNode) || !seenIds.has(toNode)) continue
        let id = typeof e.id === 'string' && e.id.trim() ? e.id.trim().slice(0, 64) : `ai-edge-${i + 1}`
        while (seenEdgeIds.has(id)) id = `${id}-${i + 1}`
        seenEdgeIds.add(id)
        const out = {
            id,
            fromNode,
            toNode,
            fromSide: CANVAS_SIDES.has(e.fromSide) ? e.fromSide : 'right',
            toSide: CANVAS_SIDES.has(e.toSide) ? e.toSide : 'left',
            toEnd: e.toEnd === 'none' ? 'none' : 'arrow',
        }
        if (typeof e.label === 'string' && e.label.trim()) out.label = e.label.trim().slice(0, 200)
        edges.push(out)
    }
    return { nodes, edges }
}

export function normalizeAiWhiteboardSkeleton(raw) {
    let parsed = raw
    if (typeof raw === 'string') {
        try {
            parsed = JSON.parse(stripJsonFence(raw))
        } catch {
            return null
        }
    }
    const rawList = Array.isArray(parsed) ? parsed : (parsed && typeof parsed === 'object' && Array.isArray(parsed.elements) ? parsed.elements : null)
    if (!rawList) return null
    const seenIds = new Set()
    const elements = []
    for (let i = 0; i < Math.min(rawList.length, 120); i++) {
        const el = rawList[i]
        if (!el || typeof el !== 'object' || !WHITEBOARD_TYPES.has(el.type)) continue
        const baseId = typeof el.id === 'string' && el.id.trim() ? el.id.trim().slice(0, 64) : `wb-ai-${i + 1}`
        let id = baseId
        let suffix = 2
        while (seenIds.has(id)) id = `${baseId}-${suffix++}`
        const out = {
            id,
            type: el.type,
            x: Number.isFinite(Number(el.x)) ? Math.round(Number(el.x)) : (i % 4) * 260,
            y: Number.isFinite(Number(el.y)) ? Math.round(Number(el.y)) : Math.floor(i / 4) * 160,
        }
        if (el.type === 'text') {
            const textVal = typeof el.text === 'string' ? el.text : (typeof el.label?.text === 'string' ? el.label.text : '')
            if (!textVal.trim()) continue
            out.text = textVal.slice(0, 4000)
            if (Number.isFinite(Number(el.fontSize))) out.fontSize = Math.min(64, Math.max(12, Math.round(Number(el.fontSize))))
            const strokeColor = validateWhiteboardColor(el.strokeColor)
            if (strokeColor) out.strokeColor = strokeColor
        } else {
            out.width = Number.isFinite(Number(el.width)) ? Math.round(Number(el.width)) : (el.type === 'arrow' || el.type === 'line' ? 120 : 200)
            out.height = Number.isFinite(Number(el.height)) ? Math.round(Number(el.height)) : (el.type === 'arrow' || el.type === 'line' ? 0 : 90)
            const strokeColor = validateWhiteboardColor(el.strokeColor)
            if (strokeColor) out.strokeColor = strokeColor
            const backgroundColor = validateWhiteboardColor(el.backgroundColor)
            if (backgroundColor) out.backgroundColor = backgroundColor
            if (el.label && typeof el.label === 'object' && typeof el.label.text === 'string' && el.label.text.trim()) {
                out.label = { text: el.label.text.trim().slice(0, 1000) }
            }
            if ((el.type === 'arrow' || el.type === 'line')) {
                if (el.start && typeof el.start.id === 'string' && el.start.id.trim()) out.start = { id: el.start.id.trim().slice(0, 64) }
                if (el.end && typeof el.end.id === 'string' && el.end.id.trim()) out.end = { id: el.end.id.trim().slice(0, 64) }
            }
        }
        seenIds.add(id)
        elements.push(out)
    }
    if (!elements.length) return null
    const keptBindableIds = new Set(
        elements.filter(e => e.type !== 'arrow' && e.type !== 'line').map(e => e.id)
    )
    for (const el of elements) {
        if (el.start?.id && !keptBindableIds.has(el.start.id)) delete el.start
        if (el.end?.id && !keptBindableIds.has(el.end.id)) delete el.end
    }
    return { elements }
}

export const AI_EDIT_CONVERSATION_PROMPT = [
    'Follow the latest instruction in the conversation. Earlier proposals are drafts, and the original note remains the source of truth for content outside the requested changes.',
    'When a choice would materially change the result and the user has not resolved it, ask one specific clarification in the language of their instructions. Otherwise make the edit.',
    'Respond with exactly one JSON object, with no Markdown fences or commentary.',
    'For a clarification, use {"type":"question","question":"Your question","options":["First answer","Second answer"]}.',
    'Offer two or three short suggested answers where appropriate, or omit options for an open-ended question.',
    'For an edit, use {"type":"proposal","result":"The complete replacement Markdown"}.',
    'These JSON envelopes override any output-only-Markdown instructions above. The result field itself must contain only the replacement Markdown.',
].join(' ')

const MAX_AI_EDIT_TURNS = 6

export function normalizeAiEditConversation(conversation) {
    if (!Array.isArray(conversation) || conversation.length > MAX_AI_EDIT_TURNS) return null
    const turns = []
    for (const turn of conversation) {
        const { instruction, type, reply } = turn || {}
        if (typeof instruction !== 'string' || !instruction.trim() || instruction.length > 8000
            || (type !== 'question' && type !== 'proposal')
            || typeof reply !== 'string' || !reply.trim() || reply.length > 64000) return null
        turns.push({ instruction, type, reply })
    }
    return turns
}

export function parseAiEditReply(text) {
    try {
        const response = JSON.parse(text.replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1'))
        if (response?.type === 'question' && typeof response.question === 'string'
            && response.question.trim() && response.question.length <= 8000) {
            const options = Array.isArray(response.options)
                ? [...new Set(response.options.slice(0, 3)
                    .filter(option => typeof option === 'string' && option.trim() && option.length <= 120)
                    .map(option => option.trim()))]
                : []
            return { type: 'question', question: response.question.trim(), options }
        }
        if (response?.type === 'proposal' && typeof response.result === 'string'
            && response.result.trim() && response.result.length <= 64000) {
            return { type: 'proposal', result: response.result }
        }
    } catch {
        // A reply without a valid envelope cannot become an edit.
    }
    return null
}

export function parseDiagramAiEnvelope(text, normalizeDiagram) {
    const clean = stripJsonFence(text)
    try {
        const parsed = JSON.parse(clean)
        if (parsed?.type === 'question' && typeof parsed.question === 'string' && parsed.question.trim()) {
            const options = Array.isArray(parsed.options)
                ? [...new Set(parsed.options.slice(0, 3)
                    .filter(option => typeof option === 'string' && option.trim() && option.length <= 120)
                    .map(option => option.trim()))]
                : []
            return { type: 'question', question: parsed.question.trim(), options }
        }
        const candidate = parsed?.type === 'proposal' ? parsed.result : parsed
        const normalized = normalizeDiagram(candidate)
        if (normalized) return { type: 'proposal', result: JSON.stringify(normalized) }
    } catch {}
    return null
}

export const AUDIO_SMART_FORMAT_SYSTEM_PROMPT = [
    'You are an editor who turns a raw Whisper transcript into clear, useful Markdown.',
    'Clarify the wording and organize the content so the reader can understand it quickly.',
    'Correct obvious transcription mistakes, punctuation, sentence boundaries, and repeated filler when the intended meaning is clear.',
    'Use headings, paragraphs, bullet lists, numbered lists, checklists, or tables only when the transcript supports that structure.',
    'Preserve the original meaning, facts, names, numbers, decisions, and uncertainty.',
    'Do not invent facts, speakers, conclusions, action items, or details that are not in the transcript.',
    'If a passage is genuinely unclear, keep it cautious instead of guessing.',
    'Return only the final Markdown with no explanations about the editing process.',
].join(' ')

export const buildAudioSmartFormatPrompt = transcript => [
    'Task: turn the following raw Whisper transcript into clear, well-organized Markdown.',
    'Make the content easier to read and understand while preserving its meaning and all important information.',
    'Do not invent facts or add information that is not supported by the transcript.',
    '',
    'Raw Whisper transcript:',
    String(transcript || ''),
    '',
    'Return only the final Markdown.',
].join('\n')

const HAN_CHARACTER = /\p{Script=Han}/u
const LANGUAGE_NAME = /^[\p{L}\p{M}\p{N}\s()（）\-/,]+$/u

export const normalizeTranslationTargetLanguage = value => {
    const target = String(value || '').trim().replace(/\s+/g, ' ')
    return target && target.length <= 80 && LANGUAGE_NAME.test(target) ? target : ''
}

export const preservesFormatLanguage = (source, result) => {
    const sourceText = String(source || '')
    const resultText = String(result || '')
    return HAN_CHARACTER.test(sourceText) || !HAN_CHARACTER.test(resultText)
}

export const buildTranslationSystemPrompt = ({ targetLanguage, bilingual, selectionOnly = false }) => {
    const target = String(targetLanguage || '').trim()
    const subject = selectionOnly ? 'selected Markdown only' : 'full note'
    const outputMode = bilingual
        ? `Create a bilingual document for the ${subject}: keep every original Markdown block, then place its translation in the requested target language directly after it. Preserve links, code blocks, and Markdown structure.`
        : `Translate the ${subject} into the requested target language. Preserve links, code blocks, facts, and Markdown structure.`

    return [
        'You are a careful Markdown translation assistant.',
        outputMode,
        `Target language: ${target}.`,
        'Do not summarize, omit content, or add commentary.',
        'Return only the final Markdown with no explanations.',
    ].join(' ')
}

export const buildAiUserPrompt = ({
    mode,
    text,
    instruction = '',
    selectionStart = 0,
    selectionEnd = 0,
    hasSelection = false,
    targetLanguage = '',
    bilingual = false,
}) => {
    const source = String(text || '')
    const requirements = String(instruction || '').trim()

    if (mode === 'generate') {
        const contextSection = source.trim()
            ? ['', 'Existing document context (for reference only; generate new blocks to insert):', source]
            : []
        return [
            'Task: generate new Markdown content to insert into the document.',
            `User request: ${requirements}`,
            ...contextSection,
        ].join('\n')
    }

    if (hasSelection && mode === 'translate') {
        return [
            'Task: translate the selected text only.',
            `Target language: ${targetLanguage}. Output mode: ${bilingual === true ? 'bilingual' : 'translation only'}.`,
            '',
            'Selected text to translate:',
            source.slice(selectionStart, selectionEnd),
        ].join('\n')
    }

    if (hasSelection) {
        return [
            mode === 'format' ? 'Task: format the selected text only.' : 'Task: replace the selected text only.',
            `User requirements: ${requirements || 'improve Markdown structure only; do not alter prose or language.'}`,
            '',
            'Text before selection (context only):',
            source.slice(0, selectionStart),
            '',
            'Selected text to edit:',
            source.slice(selectionStart, selectionEnd),
            '',
            'Text after selection (context only):',
            source.slice(selectionEnd),
        ].join('\n')
    }

    return [
        mode === 'edit' ? 'Task: edit this full note.' : mode === 'translate' ? 'Task: translate this full note.' : 'Task: format this full note only.',
        mode === 'translate'
            ? `Target language: ${targetLanguage}. Output mode: ${bilingual === true ? 'bilingual' : 'translation only'}.`
            : requirements ? `User requirements: ${requirements}` : 'User requirements: improve Markdown structure only; do not alter prose or language.',
        '',
        'Full note:',
        source,
    ].join('\n')
}
