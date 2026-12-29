/**
 * src/font_data.js
 * Central font registry for separated CJK & English preview/reader fonts:
 * - CJK bundled fonts (888wiki Gothic TW derived from JetGothic-TW, GenJyuu Gothic CJK)
 * - English local bundled fonts (JetBrains Mono, Maple Mono, Luciole Mono)
 * - On-demand English Google Fonts CDN fonts (loaded lazily only when selected)
 */

export const DEFAULT_CJK_FONT = 'wiki-gothic-tw'

export const CJK_FONTS = Object.freeze([
    {
        id: 'wiki-gothic-tw',
        label: '888wiki Gothic TW',
        shortLabel: 'Gothic TW',
        subLabel: '源自 JetGothic-TW',
        subLabelEn: 'from JetGothic-TW',
        badge: '預設',
        badgeEn: 'Default',
        source: 'local',
        familyCss: '"888wiki Gothic TW"',
    },
    {
        id: 'genjyuu',
        label: '源柔黑體 GenJyuu',
        shortLabel: '源柔黑體',
        subLabel: '舊版經典黑體',
        subLabelEn: 'Classic CJK Gothic',
        badge: '舊版',
        badgeEn: 'Classic',
        source: 'local',
        familyCss: '"GenJyuu Gothic CJK"',
    },
])

export const CJK_FONT_MAP = Object.freeze(
    Object.fromEntries(CJK_FONTS.map(font => [font.id, font]))
)

export const CJK_FONT_IDS = Object.freeze(CJK_FONTS.map(font => font.id))

export const isValidCjkFont = value => {
    if (typeof value !== 'string') return false
    return Object.prototype.hasOwnProperty.call(CJK_FONT_MAP, value.trim())
}

export const normalizeCjkFont = value => {
    if (typeof value === 'string') {
        const trimmed = value.trim()
        if (Object.prototype.hasOwnProperty.call(CJK_FONT_MAP, trimmed)) {
            return trimmed
        }
    }
    return DEFAULT_CJK_FONT
}

export const getCjkFontMeta = value => CJK_FONT_MAP[normalizeCjkFont(value)]

export const getCjkFontCssVars = () => CJK_FONTS
    .map(font => `    --cjk-font-${font.id}-family: ${font.familyCss};`)
    .join('\n')

export const getCjkFontBodyCss = () => CJK_FONTS
    .map(font => `        body[data-cjk-font="${font.id}"],\n        body.cjk-font-${font.id} {\n            --cjk-font-family: var(--cjk-font-${font.id}-family);\n        }`)
    .join('\n')

export const DEFAULT_SHARE_FONT = 'jetbrains'

export const SHARE_FONTS = Object.freeze([
    {
        id: 'jetbrains',
        label: 'JetBrains Mono',
        shortLabel: 'JB',
        source: 'local',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "JetBrains Mono", "SF Mono", "Monaco", "Cascadia Code", "Fira Code", "JetBrains Mono NL", "Roboto Mono", "Consolas", "Menlo", monospace',
        googleFontsUrl: '',
    },
    {
        id: 'maple',
        label: 'Maple Mono',
        shortLabel: 'Maple',
        source: 'local',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Maple Mono", "Menlo", "Monaco", "Courier New", monospace',
        googleFontsUrl: '',
    },
    {
        id: 'luciole-mono',
        label: 'Luciole Mono',
        shortLabel: 'Luciole',
        source: 'local',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Luciole Mono", "SF Mono", "Monaco", "Menlo", monospace',
        googleFontsUrl: '',
    },
    {
        id: 'fira-code',
        label: 'Fira Code',
        shortLabel: 'Fira Code',
        source: 'google-fonts',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Fira Code", "SF Mono", "Monaco", "Menlo", monospace',
        googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&display=swap',
    },
    {
        id: 'google-sans-code',
        label: 'Google Sans Code',
        shortLabel: 'GS Code',
        source: 'google-fonts',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Google Sans Code", "SF Mono", "Monaco", "Menlo", monospace',
        googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Google+Sans+Code:wght@400;500;600;700&display=swap',
    },
    {
        id: 'geist-mono',
        label: 'Geist Mono',
        shortLabel: 'Geist Mono',
        source: 'google-fonts',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Geist Mono", "SF Mono", "Monaco", "Menlo", monospace',
        googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600;700&display=swap',
    },
    {
        id: 'source-code-pro',
        label: 'Source Code Pro',
        shortLabel: 'Source Code',
        source: 'google-fonts',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Source Code Pro", "SF Mono", "Monaco", "Menlo", monospace',
        googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Source+Code+Pro:wght@400;500;600;700&display=swap',
    },
    {
        id: 'intel-one-mono',
        label: 'Intel One Mono',
        shortLabel: 'Intel One',
        source: 'google-fonts',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Intel One Mono", "SF Mono", "Monaco", "Menlo", monospace',
        googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Intel+One+Mono:wght@400;500;600;700&display=swap',
    },
    {
        id: 'lilex',
        label: 'Lilex',
        shortLabel: 'Lilex',
        source: 'google-fonts',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Lilex", "SF Mono", "Monaco", "Menlo", monospace',
        googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Lilex:wght@400;500;600;700&display=swap',
    },
    {
        id: 'atkinson-hyperlegible-mono',
        label: 'Atkinson Hyperlegible Mono',
        shortLabel: 'Atkinson Mono',
        source: 'google-fonts',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Atkinson Hyperlegible Mono", "SF Mono", "Monaco", "Menlo", monospace',
        googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@400;500;600;700&display=swap',
    },
    {
        id: 'atkinson-hyperlegible',
        label: 'Atkinson Hyperlegible',
        shortLabel: 'Atkinson',
        source: 'google-fonts',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Atkinson Hyperlegible", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap',
    },
    {
        id: 'anonymous-pro',
        label: 'Anonymous Pro',
        shortLabel: 'Anonymous Pro',
        source: 'google-fonts',
        familyCss: 'var(--cjk-font-family, "888wiki Gothic TW"), "Anonymous Pro", "SF Mono", "Monaco", "Menlo", monospace',
        googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Anonymous+Pro:wght@400;700&display=swap',
    },
])

export const SHARE_FONT_MAP = Object.freeze(
    Object.fromEntries(SHARE_FONTS.map(font => [font.id, font]))
)

export const SHARE_FONT_IDS = Object.freeze(SHARE_FONTS.map(font => font.id))

export const isValidShareFont = value => {
    if (typeof value !== 'string') return false
    const trimmed = value.trim()
    return trimmed === 'true' || Object.prototype.hasOwnProperty.call(SHARE_FONT_MAP, trimmed)
}

export const normalizeShareFont = value => {
    if (value === true || value === 'true') return 'maple'
    if (typeof value === 'string') {
        const trimmed = value.trim()
        if (Object.prototype.hasOwnProperty.call(SHARE_FONT_MAP, trimmed)) {
            return trimmed
        }
    }
    return DEFAULT_SHARE_FONT
}

export const getShareFontMeta = value => SHARE_FONT_MAP[normalizeShareFont(value)]

export const getShareFontCssVars = () => SHARE_FONTS
    .map(font => `    --share-font-${font.id}-family: ${font.familyCss};`)
    .join('\n')

export const getShareFontBodyCss = () => SHARE_FONTS
    .map(font => `        body[data-share-font="${font.id}"],\n        body.share-font-${font.id} {\n            --share-font-family: var(--share-font-${font.id}-family);\n        }`)
    .join('\n')
