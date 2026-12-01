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
