/**
 * src/styles/base.css.js
 * Base CSS styles: reset, layout, loading, footer, utilities
 * Returns CSS as a string for inlining in templates
 */
import { getCjkFontCssVars, getShareFontCssVars } from '../font_data.js'

export const getBaseCss = () => `
@font-face {
    font-family: "Maple Mono";
    src: url("/fonts/MapleMonoNormal-Medium.woff2") format("woff2");
    font-style: normal;
    font-weight: 500;
    font-display: swap;
}

@font-face {
    font-family: "JetBrains Mono";
    src: url("/fonts/JetBrainsMono-Medium.woff2") format("woff2");
    font-style: normal;
    font-weight: 500;
    font-display: swap;
}

/* Luciole Mono (CC-BY 4.0 derivative of Luciole © Laurent Bourcellier & Jonathan Perez) */
@font-face {
    font-family: "Luciole Mono";
    src: url("/fonts/LucioleMono-Regular.woff2") format("woff2");
    font-style: normal;
    font-weight: 400;
    font-display: swap;
}

@font-face {
    font-family: "Luciole Mono";
    src: url("/fonts/LucioleMono-Italic.woff2") format("woff2");
    font-style: italic;
    font-weight: 400;
    font-display: swap;
}

@font-face {
    font-family: "Luciole Mono";
    src: url("/fonts/LucioleMono-Bold.woff2") format("woff2");
    font-style: normal;
    font-weight: 700;
    font-display: swap;
}

@font-face {
    font-family: "Luciole Mono";
    src: url("/fonts/LucioleMono-BoldItalic.woff2") format("woff2");
    font-style: italic;
    font-weight: 700;
    font-display: swap;
}

/* 888wiki Gothic TW (SIL OFL 1.1 derivative of JetGothic-TW / ChillDINGothic / Noto Sans CJK) */
@font-face {
    font-family: "888wiki Gothic TW";
    src: url("/fonts/WikiGothicTW.woff2") format("woff2");
    font-style: normal;
    font-weight: 100 900;
    font-display: swap;
    unicode-range: U+3000-303F, U+3040-30FF, U+3100-312F, U+31A0-31BF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF, U+20000-2EBEF;
}

/* GenJyuu Gothic CJK (經典源柔黑體，保留並與 888wiki Gothic TW 並存切換) */
@font-face {
    font-family: "GenJyuu Gothic CJK";
    src: url("/fonts/GenJyuuGothic-Medium.woff2") format("woff2");
    font-style: normal;
    font-weight: 500;
    font-display: swap;
    unicode-range: U+3000-303F, U+3040-30FF, U+3100-312F, U+31A0-31BF, U+3400-4DBF, U+4E00-9FFF, U+F900-FAFF, U+FF00-FFEF, U+20000-2EBEF;
}

:root {
    --cjk-font-family: "888wiki Gothic TW";
    --editor-font-family: var(--cjk-font-family, "888wiki Gothic TW"), "JetBrains Mono", "SF Mono", "Monaco", "Cascadia Code", "Fira Code", "Maple Mono", "Consolas", "Menlo", monospace;
${getCjkFontCssVars()}
${getShareFontCssVars()}
    --preview-max-width: 100%;
    --toolbar-height: 28px;
    --toolbar-radius: 4px;
    --toolbar-border: #ddc58b;
    --toolbar-bg: #fff9e8;
    --toolbar-bg-hover: #fff0cc;
    --toolbar-bg-active: color-mix(in srgb, #ffb010 26%, #fff9e8);
    --toolbar-text: #2b251a;
    --toolbar-muted: #655a43;
    --toolbar-accent: #a9471d;
    --toolbar-active-bg: var(--toolbar-bg-active);
    --toolbar-active-text: #17324d;
    --toolbar-active-border: #a9471d;
    --toolbar-primary-bg: #17324d;
    --toolbar-primary-border: #11253a;
    --toolbar-primary-text: #ffffff;
    --toolbar-success: #2e5d4e;
    --toolbar-success-bg: color-mix(in srgb, #2e5d4e 16%, #fff9e8);
    --toolbar-success-text: #1b3b31;
    --toolbar-publish-bg: var(--toolbar-primary-bg);
    --toolbar-layout-bg: var(--toolbar-primary-bg);
    --toolbar-appearance-bg: var(--toolbar-primary-bg);
    --toolbar-language-bg: var(--toolbar-primary-bg);
    --toolbar-danger: #b83d3d;
    --toolbar-danger-bg-hover: #fbe9e6;
    --footer-bg: #fff9e8;
    --footer-border: #ddc58b;
    --footer-text: #2b251a;
    --toolbar-fg: #2b251a;
    --modal-bg: #fff9e8;
    --modal-border: #ddc58b;
    --modal-text: #2b251a;
    --modal-muted: #655a43;
    --modal-surface: #fff0cc;
    --modal-surface-hover: #fbf0d8;
    --modal-surface-active: #fae9c3;
    --modal-accent: #17324d;
    --status-bg: #fff0cc;
    --status-border: #ddc58b;
    --status-text: #2b251a;
    --status-muted: #655a43;
    --status-strong: #17324d;
    --status-link: #17324d;
    --status-control-bg: #fff9e8;
    --status-success-bg: var(--toolbar-success-bg);
    --status-success-border: #7aa892;
    --status-success-text: #1b3b31;
    --status-muted-bg: #f5ebd2;
    --status-muted-text: #2b251a;
    --progress-track-bg: #eee3c7;
    --progress-track-border: #ddc58b;
    --progress-track-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.14), 0 1px 2px rgba(255, 255, 255, 0.6);
    --progress-control-bg: #fff9e8;
    --progress-control-border: #ddc58b;
    --progress-control-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    --progress-marker-color: color-mix(in srgb, #2b251a 22%, transparent);
    --progress-marker-minor-color: #655a43;
    --progress-marker-shadow: 0 0.5px 1px rgba(255, 255, 255, 0.5);
    --text-color: #2b251a;
    --input-bg: #ffffff;
    --workspace-surface: #ffffff;
    --divider-bg: #f4efe3;
    --divider-border: #e2d7bd;
    --divider-hover-bg: #ebe2ce;
    --editor-bg: #fdfbf6;
    --editor-surface: #fdfbf6;
    --editor-surface-muted: #f4efe3;
    --editor-text: #24211b;
    --editor-muted: #7a705b;
    --editor-gutter-bg: #f7f2e7;
    --editor-gutter-text: #8c8168;
    --editor-status-bg: #f4efe3;
    --editor-status-border: #e2d7bd;
    --editor-status-text: #5c5340;
    --editor-caret: #a9471d;
    --editor-selection: rgba(169, 71, 29, 0.16);
    --accent-color: #a9471d;
}

html[data-ui-theme="dark"],
html[data-ui-theme="dark"] body {
    background: #131b24;
    --toolbar-border: #2e3d4e;
    --toolbar-bg: #131b24;
    --toolbar-bg-hover: #1c2532;
    --toolbar-bg-active: color-mix(in srgb, #ffb010 24%, #131b24);
    --toolbar-text: #f5ebd4;
    --toolbar-fg: #f5ebd4;
    --toolbar-muted: #ad9f88;
    --toolbar-accent: #ffb010;
    --toolbar-active-bg: var(--toolbar-bg-active);
    --toolbar-active-text: #ffb010;
    --toolbar-active-border: #ffb010;
    --toolbar-primary-bg: #ffb010;
    --toolbar-primary-border: #e69d05;
    --toolbar-primary-text: #131b24;
    --footer-bg: #131b24;
    --footer-border: #2e3d4e;
    --footer-text: #f5ebd4;
    --modal-bg: #1a2430;
    --modal-border: #2e3d4e;
    --modal-text: #f5ebd4;
    --modal-muted: #ad9f88;
    --modal-surface: #131b24;
    --modal-surface-hover: #222f3e;
    --modal-surface-active: #263647;
    --modal-accent: #ffb010;
    --toolbar-success: #4ade80;
    --toolbar-success-bg: color-mix(in srgb, #4ade80 18%, #131b24);
    --toolbar-success-text: #dcfce7;
    --toolbar-publish-bg: var(--toolbar-primary-bg);
    --toolbar-layout-bg: var(--toolbar-primary-bg);
    --toolbar-appearance-bg: var(--toolbar-primary-bg);
    --toolbar-language-bg: var(--toolbar-primary-bg);
    --toolbar-danger: #ff7b72;
    --toolbar-danger-bg-hover: rgba(248, 81, 73, 0.2);
    --status-bg: #131b24;
    --status-border: #2e3d4e;
    --status-text: #f5ebd4;
    --status-muted: #ad9f88;
    --status-strong: #ffffff;
    --status-link: #6bb3f5;
    --status-control-bg: #1a2430;
    --status-success-bg: var(--toolbar-success-bg);
    --status-success-border: #4ade80;
    --status-success-text: #dcfce7;
    --status-muted-bg: #222f3e;
    --status-muted-text: #f5ebd4;
    --progress-track-bg: #10171f;
    --progress-track-border: #2e3d4e;
    --progress-track-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.5), 0 1px 0 rgba(255, 255, 255, 0.04);
    --progress-control-bg: #1a2430;
    --progress-control-border: #2e3d4e;
    --progress-control-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    --progress-marker-color: color-mix(in srgb, #f5ebd4 25%, transparent);
    --progress-marker-minor-color: #ad9f88;
    --progress-marker-shadow: 0 0.5px 1px rgba(0, 0, 0, 0.6);
    --text-color: #f5ebd4;
    --input-bg: #1a2430;
    --workspace-surface: #131b24;
    --divider-bg: #18222e;
    --divider-border: #2e3d4e;
    --divider-hover-bg: #223041;
    --editor-bg: #161d26;
    --editor-surface: #161d26;
    --editor-surface-muted: #1e2836;
    --editor-text: #eef1f7;
    --editor-muted: #9aa6bc;
    --editor-gutter-bg: #131922;
    --editor-gutter-text: #7e8ca6;
    --editor-status-bg: #131b24;
    --editor-status-border: #2e3d4e;
    --editor-status-text: #ad9f88;
    --editor-caret: #ffb010;
    --editor-selection: rgba(255, 176, 16, 0.22);
    --accent-color: #ffb010;
    color-scheme: dark;
}

@media (prefers-color-scheme: dark) {
    html[data-ui-theme="auto"],
    html[data-ui-theme="auto"] body,
    html:not([data-ui-theme]),
    html:not([data-ui-theme]) body {
        background: #131b24;
        --toolbar-border: #2e3d4e;
        --toolbar-bg: #131b24;
        --toolbar-bg-hover: #1c2532;
        --toolbar-bg-active: color-mix(in srgb, #ffb010 24%, #131b24);
        --toolbar-text: #f5ebd4;
        --toolbar-fg: #f5ebd4;
        --toolbar-muted: #ad9f88;
        --toolbar-accent: #ffb010;
        --toolbar-active-bg: var(--toolbar-bg-active);
        --toolbar-active-text: #ffb010;
        --toolbar-active-border: #ffb010;
        --toolbar-primary-bg: #ffb010;
        --toolbar-primary-border: #e69d05;
        --toolbar-primary-text: #131b24;
        --footer-bg: #131b24;
        --footer-border: #2e3d4e;
        --footer-text: #f5ebd4;
        --modal-bg: #1a2430;
        --modal-border: #2e3d4e;
        --modal-text: #f5ebd4;
        --modal-muted: #ad9f88;
        --modal-surface: #131b24;
        --modal-surface-hover: #222f3e;
        --modal-surface-active: #263647;
        --modal-accent: #ffb010;
        --toolbar-success: #4ade80;
        --toolbar-success-bg: color-mix(in srgb, #4ade80 18%, #131b24);
        --toolbar-success-text: #dcfce7;
        --toolbar-publish-bg: var(--toolbar-primary-bg);
        --toolbar-layout-bg: var(--toolbar-primary-bg);
        --toolbar-appearance-bg: var(--toolbar-primary-bg);
        --toolbar-language-bg: var(--toolbar-primary-bg);
        --toolbar-danger: #ff7b72;
        --toolbar-danger-bg-hover: rgba(248, 81, 73, 0.2);
        --status-bg: #131b24;
        --status-border: #2e3d4e;
        --status-text: #f5ebd4;
        --status-muted: #ad9f88;
        --status-strong: #ffffff;
        --status-link: #6bb3f5;
        --status-control-bg: #1a2430;
        --status-success-bg: var(--toolbar-success-bg);
        --status-success-border: #4ade80;
        --status-success-text: #dcfce7;
        --status-muted-bg: #222f3e;
        --status-muted-text: #f5ebd4;
        --progress-track-bg: #10171f;
        --progress-track-border: #2e3d4e;
        --progress-track-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.5), 0 1px 0 rgba(255, 255, 255, 0.04);
        --progress-control-bg: #1a2430;
        --progress-control-border: #2e3d4e;
        --progress-control-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
        --progress-marker-color: color-mix(in srgb, #f5ebd4 25%, transparent);
        --progress-marker-minor-color: #ad9f88;
        --progress-marker-shadow: 0 0.5px 1px rgba(0, 0, 0, 0.6);
        --text-color: #f5ebd4;
        --input-bg: #1a2430;
        --workspace-surface: #131b24;
        --divider-bg: #18222e;
        --divider-border: #2e3d4e;
        --divider-hover-bg: #223041;
        --editor-bg: #161d26;
        --editor-surface: #161d26;
        --editor-surface-muted: #1e2836;
        --editor-text: #eef1f7;
        --editor-muted: #9aa6bc;
        --editor-gutter-bg: #131922;
        --editor-gutter-text: #7e8ca6;
        --editor-status-bg: #131b24;
        --editor-status-border: #2e3d4e;
        --editor-status-text: #ad9f88;
        --editor-caret: #ffb010;
        --editor-selection: rgba(255, 176, 16, 0.22);
        --accent-color: #ffb010;
        color-scheme: dark;
    }
}

/* Reset & Base */
body { padding: 0; margin: 0; background: var(--workspace-surface, #fff9e8); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: var(--toolbar-text, #2b251a); height: 100vh; height: 100dvh; overflow: hidden; }
* { box-sizing: border-box; }

/* Scrollbar */
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--toolbar-muted, #655a43) 45%, transparent); border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--toolbar-muted, #655a43) 70%, transparent); }

/* Layout */
.note-container { height: 100vh; height: 100dvh; display: flex; flex-direction: column; }
.stack { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; position: relative; }
.layer_1, .layer_2 { flex: 1; min-height: 0; height: 100%; display: flex; flex-direction: column; overflow: hidden; }
.layer_3 { flex: 1 1 auto; min-height: 0; height: 100%; display: flex; flex-direction: row; background: var(--workspace-surface, #ffffff); }

/* Utilities */
.hide { display: none !important; }
.divide-line {
    width: 6px;
    background-color: var(--divider-bg, #f4efe3);
    border-left: 1px solid var(--divider-border, #e2d7bd);
    border-right: 1px solid var(--divider-border, #e2d7bd);
    cursor: col-resize;
    z-index: 10;
    flex-shrink: 0;
    transition: background-color 0.16s ease, border-color 0.16s ease;
}
.divide-line:hover { background-color: var(--divider-hover-bg, #ebe2ce); }

/* Loading spinner */
#loading { position: fixed; top: 10px; right: 10px; width: 20px; height: 20px; border: 2px solid #f3f3f3; border-top: 2px solid #3498db; border-radius: 50%; animation: spin 1s linear infinite; display: none; z-index: 9999; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

@media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        scroll-behavior: auto !important;
        transition-duration: 0.01ms !important;
    }
}

/* Tips / overlays */
.tips { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); color: #ccc; font-size: 32px; pointer-events: none; }
.modal { display: none; }
.modal-mask { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; }
.editor-preference-content {
    position: fixed;
    top: 50%;
    left: 50%;
    z-index: 1001;
    width: min(560px, calc(100vw - 32px));
    box-sizing: border-box;
    padding: 26px;
    transform: translate(-50%, -50%);
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 14px;
    background: var(--modal-bg, #ffffff);
    color: var(--modal-text, #24292f);
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
}
.editor-preference-header-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
}
.editor-preference-lang-group {
    display: inline-flex;
    align-items: center;
    background: var(--modal-surface, #f6f8fa);
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 999px;
    padding: 2px;
    gap: 2px;
}
.editor-pref-lang-btn {
    border: 0;
    background: transparent;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    color: var(--modal-muted, #6e7781);
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    line-height: 1.2;
}
.editor-pref-lang-btn:hover {
    color: var(--modal-text, #24292f);
}
.editor-pref-lang-btn.is-active {
    background: var(--modal-bg, #ffffff);
    color: var(--modal-accent, #0969da);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}
html[data-ui-theme="dark"] .editor-pref-lang-btn.is-active {
    background: var(--modal-bg, #1e293b);
    color: var(--modal-accent, #38bdf8);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
}
.editor-preference-content h2 { margin: 0 0 8px 0; font-size: 20px; color: var(--modal-text, #24292f); }
.editor-preference-content > p { margin: 0 0 18px; color: var(--modal-muted, #6e7781); font-size: 14px; line-height: 1.55; }
.editor-preference-close { border: 0; background: transparent; color: inherit; cursor: pointer; font-size: 22px; line-height: 1; padding: 0 4px; }
.editor-preference-close:focus-visible { outline: 2px solid var(--modal-accent, #0969da); outline-offset: 2px; }
.editor-preference-options { display: grid; gap: 10px; margin: 0; padding: 0; border: 0; }
.editor-preference-grid { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
.editor-preference-option {
    display: flex;
    gap: 11px;
    align-items: flex-start;
    padding: 14px;
    border: 1.5px solid var(--modal-border, #d0d7de);
    border-radius: 12px;
    cursor: pointer;
    transition: border-color 0.16s ease, background 0.16s ease, transform 0.14s ease, box-shadow 0.14s ease;
    background: var(--modal-surface, #f6f8fa);
    color: var(--modal-text, #24292f);
}
.editor-preference-option:hover {
    border-color: var(--modal-accent, #0969da);
    background: var(--modal-surface-hover, #eef1f4);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}
.editor-preference-option:has(input:checked), .editor-preference-option.is-selected {
    border-color: var(--modal-accent, #0969da);
    background: var(--modal-surface-active, #edf4ff);
}
.editor-preference-option.is-recommended { border-color: var(--modal-accent, #0969da); }
.editor-preference-option input { margin: 3px 0 0; accent-color: var(--modal-accent, #0969da); }
.editor-preference-copy { display: flex !important; flex-direction: column; gap: 6px; width: 100%; }
.editor-preference-header { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.editor-preference-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 999px;
    background: var(--modal-surface-hover, rgba(0, 0, 0, 0.06));
    color: var(--modal-muted, #6e7781);
    white-space: nowrap;
}
.editor-preference-badge-accent {
    background: color-mix(in srgb, var(--modal-accent, #0969da) 18%, transparent);
    color: var(--modal-accent, #0969da);
}
.editor-card-action { margin-top: 6px; width: 100%; font-size: 13px; height: 32px; }
.editor-preference-option span { display: grid; gap: 3px; }
.editor-preference-option strong { font-size: 14px; }
.editor-preference-option small { color: var(--modal-muted, #6e7781); font-size: 12px; line-height: 1.45; }
.editor-preference-remember { display: inline-flex; align-items: center; gap: 8px; margin: 16px 0 0; font-size: 13px; cursor: pointer; color: var(--modal-text, #24292f); }
.editor-preference-remember input { accent-color: var(--modal-accent, #0969da); }
.editor-preference-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 20px; }
.editor-preference-actions .opt-button { min-width: 76px; }
.katex, .katex-display {
    cursor: pointer;
    border-radius: 4px;
    transition: background-color 0.16s ease, outline-color 0.16s ease, transform 0.1s ease;
}
.katex:hover {
    background-color: color-mix(in srgb, var(--toolbar-accent, #c8654b) 12%, transparent);
    outline: 1px dashed var(--toolbar-accent, #c8654b);
    outline-offset: 2px;
}
.katex-display:hover {
    background-color: color-mix(in srgb, var(--toolbar-accent, #c8654b) 8%, transparent);
    outline: 1px dashed var(--toolbar-accent, #c8654b);
    outline-offset: 4px;
}
.katex.katex-copied, .katex-display.katex-copied {
    background-color: rgba(46, 160, 67, 0.22) !important;
    outline: 2px solid #2ea043 !important;
    animation: katex-copied-pulse 0.45s ease-out;
}
@keyframes katex-copied-pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.025); }
    100% { transform: scale(1); }
}
.math-icon-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
    width: 14px;
    height: 14px;
    font-weight: 700;
    font-style: italic;
    font-family: "KaTeX_Math", "Times New Roman", Cambria, Georgia, serif;
}
.math-icon-badge .svg-icon {
    width: 14px;
    height: 14px;
}
.modal-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: var(--modal-bg, #ffffff);
    color: var(--modal-text, #24292f);
    border: 1px solid var(--modal-border, #d0d7de);
    padding: 24px;
    border-radius: 12px;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
    z-index: 1001;
    width: min(440px, calc(100vw - 32px));
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.modal-content .modal-body {
    display: flex;
    gap: 10px;
    align-items: center;
    width: 100%;
}
.modal-content input {
    flex: 1;
    padding: 10px 12px;
    border: 1px solid var(--modal-border, #d0d7de);
    background: var(--modal-surface, #fff);
    color: var(--modal-text, #24292f);
    border-radius: 6px;
    font-size: 14px;
    outline: none;
}
.modal-content input:focus-visible {
    outline: 2px solid var(--modal-accent, #0969da);
    outline-offset: 1px;
}
.modal .close-btn,
.modal-content .close-btn,
.embed-modal-content .close-btn,
.url-import-modal-content .close-btn,
.cite-modal-content .close-btn {
    position: absolute;
    top: 12px;
    right: 14px;
    width: 32px;
    height: 32px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    background: transparent;
    color: var(--modal-muted, #6e7781);
    cursor: pointer;
    font-size: 20px;
    line-height: 1;
    border-radius: 8px;
    transition: background 0.15s ease, color 0.15s ease;
    z-index: 10;
}
.modal .close-btn:hover,
.modal-content .close-btn:hover,
.embed-modal-content .close-btn:hover,
.url-import-modal-content .close-btn:hover,
.cite-modal-content .close-btn:hover {
    background: var(--modal-surface-hover, rgba(0, 0, 0, 0.08));
    color: var(--modal-text, #24292f);
}
.modal .close-btn:focus-visible,
.modal-content .close-btn:focus-visible,
.embed-modal-content .close-btn:focus-visible,
.url-import-modal-content .close-btn:focus-visible,
.cite-modal-content .close-btn:focus-visible {
    outline: 2px solid var(--modal-accent, #0969da);
    outline-offset: 2px;
}
.embed-modal-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: var(--modal-bg, #ffffff);
    color: var(--modal-text, #24292f);
    border: 1px solid var(--modal-border, #d0d7de);
    padding: 24px;
    border-radius: 12px;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
    z-index: 1001;
    width: min(620px, calc(100vw - 32px));
    box-sizing: border-box;
}
.embed-modal-content h2 { margin: 0 0 8px; color: var(--modal-text, #24292f); }
.embed-modal-content p { margin: 0 0 14px; color: var(--modal-muted, #6e7781); }
.embed-modal-code {
    width: 100%;
    min-height: 110px;
    box-sizing: border-box;
    resize: vertical;
    margin-bottom: 14px;
    padding: 10px 12px;
    border: 1px solid var(--modal-border, #d0d7de);
    background: var(--modal-surface, #fff);
    color: var(--modal-text, #24292f);
    border-radius: 6px;
    font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
}
.url-import-modal-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: var(--modal-bg, #ffffff);
    color: var(--modal-text, #24292f);
    border: 1px solid var(--modal-border, #d0d7de);
    padding: 24px;
    border-radius: 12px;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
    z-index: 1001;
    width: min(520px, calc(100vw - 32px));
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
}
.url-import-modal-title {
    margin: 0 0 8px 0;
    font-size: 1.15rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--modal-text, #24292f);
}
.url-import-modal-desc {
    margin: 0 0 16px 0;
    font-size: 0.88rem;
    line-height: 1.5;
    color: var(--modal-muted, #6e7781);
}
.url-import-input-field {
    width: 100%;
    padding: 10px 14px;
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 8px;
    font-size: 0.95rem;
    box-sizing: border-box;
    background: var(--modal-surface, #fff);
    color: var(--modal-text, #24292f);
    outline: none;
}
.url-import-input-field:focus {
    border-color: var(--modal-accent, #0969da);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--modal-accent, #0969da) 20%, transparent);
}
.url-import-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 18px; }
.cite-modal-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: var(--modal-bg, #ffffff);
    color: var(--modal-text, #24292f);
    border: 1px solid var(--modal-border, #d0d7de);
    padding: 24px;
    border-radius: 12px;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
    z-index: 1001;
    width: min(580px, calc(100vw - 32px));
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
}
.cite-modal-title {
    margin: 0 0 8px 0;
    font-size: 1.15rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--modal-text, #24292f);
}
.cite-modal-desc {
    margin: 0 0 14px 0;
    font-size: 0.88rem;
    line-height: 1.5;
    color: var(--modal-muted, #6e7781);
}
.cite-tabs { display: flex; gap: 6px; margin-bottom: 12px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: thin; }
.cite-tab-btn {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid var(--modal-border, #d0d7de);
    background: var(--modal-surface, #f6f8fa);
    color: var(--modal-text, #24292f);
    cursor: pointer;
    font-size: 0.84rem;
    font-weight: 500;
    white-space: nowrap;
    transition: all 0.15s ease;
}
.cite-tab-btn:hover { background: var(--modal-surface-hover, #eef1f4); }
.cite-tab-btn.active {
    background: var(--toolbar-primary-bg, #17324d);
    color: var(--toolbar-primary-text, #ffffff);
    border-color: var(--toolbar-primary-border, #11253a);
    font-weight: 600;
}
.cite-preview-container { margin-bottom: 14px; }
.cite-preview-text {
    width: 100%;
    min-height: 105px;
    box-sizing: border-box;
    resize: vertical;
    padding: 10px 12px;
    font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    font-size: 0.88rem;
    line-height: 1.55;
    border-radius: 8px;
    border: 1px solid var(--modal-border, #d0d7de);
    background: var(--modal-surface, #f6f8fa);
    color: var(--modal-text, #24292f);
    outline: none;
}
.cite-preview-text:focus {
    border-color: var(--modal-accent, #0969da);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--modal-accent, #0969da) 20%, transparent);
}
.cite-modal-actions { display: flex; justify-content: flex-end; gap: 10px; }
.share-index-prompt {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 6px;
}
.share-index-prompt strong {
    color: #24292f;
    font-size: 14px;
    line-height: 1.45;
}
.share-index-prompt p {
    margin: 0;
    color: #57606a;
    font-size: 12px;
    line-height: 1.55;
}
.share-index-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
}
.publish-nudge-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: var(--modal-bg, #ffffff);
    color: var(--modal-text, #24292f);
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 12px;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
    z-index: 1001;
    width: min(420px, calc(100vw - 32px));
    padding: 22px;
}
.publish-nudge-content h2 {
    margin: 0 28px 8px 0;
    font-size: 18px;
    line-height: 1.35;
    color: var(--modal-text, #24292f);
}
.publish-nudge-content p {
    margin: 0 0 14px;
    color: var(--modal-muted, #6e7781);
    font-size: 14px;
    line-height: 1.6;
}
.publish-preferences {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    border: 0;
}
.publish-preference-row {
    display: grid;
    grid-template-columns: 20px minmax(0, 1fr);
    gap: 10px;
    align-items: start;
    padding: 10px 12px;
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 8px;
    background: var(--modal-surface, #f6f8fa);
    color: var(--modal-text, #24292f);
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease;
}
.publish-preference-row:hover {
    background: var(--modal-surface-hover, #eef1f4);
    border-color: var(--modal-accent, #0969da);
}
.publish-preference-row:focus-within {
    border-color: var(--modal-accent, #0969da);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--modal-accent, #0969da) 25%, transparent);
}
.publish-preference-row input {
    width: 16px;
    height: 16px;
    margin: 2px 0 0;
    accent-color: var(--modal-accent, #0969da);
}
.publish-preference-row strong,
.publish-preference-row small {
    display: block;
}
.publish-preference-row strong {
    font-size: 14px;
    line-height: 1.35;
    color: var(--modal-text, #24292f);
}
.publish-preference-row small {
    margin-top: 2px;
    color: var(--modal-muted, #6e7781);
    font-size: 12px;
    line-height: 1.45;
}
.publish-preference-row.is-dependent-disabled {
    opacity: 0.52;
    cursor: not-allowed;
}
.publish-nudge-content .publish-preferences-note {
    margin: 10px 0 16px;
    color: var(--modal-muted, #6e7781);
    font-size: 12px;
}
.publish-nudge-content .close-btn {
    position: absolute;
    right: 12px;
    top: 10px;
    width: 24px;
    height: 24px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    background: transparent;
    color: var(--modal-muted, #6e7781);
    cursor: pointer;
    font-size: 18px;
    line-height: 1;
    border-radius: 4px;
}
.publish-nudge-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}
.publish-nudge-later {
    background: var(--modal-surface, #f6f8fa);
    color: var(--modal-text, #24292f);
    border: 1px solid var(--modal-border, #d0d7de);
}
.publish-nudge-later:hover { background: var(--modal-surface-hover, #eef1f4); }
.publish-nudge-publish { background: #1f883d; color: #ffffff; border: 1px solid transparent; }
.publish-nudge-publish:hover { background: #1a7f37; }
.password-modal-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: var(--modal-bg, #fff);
    color: var(--modal-text, #24292f);
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 8px;
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.3);
    z-index: 1001;
    width: min(420px, calc(100vw - 32px));
    padding: 22px;
}
.password-modal-content h2 {
    margin: 0 28px 8px 0;
    font-size: 18px;
    line-height: 1.35;
    color: var(--modal-text, #24292f);
}
.password-modal-message {
    margin: 0 0 14px;
    color: var(--modal-muted, #57606a);
    font-size: 14px;
    line-height: 1.55;
}
.password-modal-input {
    width: 100%;
    height: 38px;
    padding: 0 12px;
    border: 1px solid var(--modal-border, #d0d7de);
    background: var(--modal-surface, #fff);
    color: var(--modal-text, #24292f);
    border-radius: 6px;
    font-size: 14px;
    margin-bottom: 16px;
}
.password-modal-input:focus-visible {
    outline: 2px solid var(--modal-accent, #0969da);
    outline-offset: 1px;
}
.password-modal-content .close-btn {
    position: absolute;
    right: 12px;
    top: 10px;
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    background: transparent;
    color: var(--modal-muted, #6e7781);
    cursor: pointer;
    font-size: 18px;
    line-height: 1;
    border-radius: 6px;
    transition: color 0.15s ease, background 0.15s ease;
}
.password-modal-content .close-btn:hover {
    color: var(--modal-text, #24292f);
}
.password-modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
}
.password-modal-cancel {
    background: var(--modal-surface, #f6f8fa);
    color: var(--modal-text, #24292f);
    border: 1px solid var(--modal-border, #d0d7de);
}
.password-modal-cancel:hover { background: var(--modal-surface-hover, #eef1f4); }
.ai-edit-modal .modal-mask {
    backdrop-filter: blur(3px);
}
body:has(.ai-edit-modal[aria-hidden="false"]) .turnstile-modal {
    position: relative;
    z-index: 1002;
}
.ai-edit-panel {
    position: fixed;
    inset: 50% auto auto 50%;
    transform: translate(-50%, -50%);
    z-index: 1001;
    width: min(660px, calc(100vw - 32px));
    max-height: calc(100dvh - 32px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: 12px;
    background: var(--modal-bg);
    color: var(--modal-text);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.32);
    font: 14px/1.5 system-ui, sans-serif;
}
.ai-edit-header {
    padding: 16px 56px 12px 20px;
}
.ai-edit-header h2 {
    margin: 0;
    font-size: 18px;
}
.ai-edit-header p {
    margin: 2px 0 0;
    color: var(--modal-muted);
}
.ai-edit-content {
    position: relative;
    overflow: auto;
    overscroll-behavior: contain;
    padding-inline: 20px;
}
.ai-edit-message {
    width: fit-content;
    max-width: 90%;
    margin: 0 0 10px;
    padding: 8px 12px;
    border: 1px solid var(--modal-border);
    border-radius: 8px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}
.ai-edit-message[data-role="user"] {
    margin-inline-start: auto;
    background: var(--modal-surface);
}
.ai-edit-message strong {
    display: block;
    font-size: 12px;
    color: var(--modal-muted);
}
.ai-edit-options {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 10px;
}
.ai-edit-options[hidden] { display: none; }
.ai-edit-options .opt-button {
    max-width: 100%;
    white-space: normal;
    overflow-wrap: anywhere;
}
.ai-edit-preview {
    margin-bottom: 12px;
    padding: 12px;
    border: 1px solid var(--modal-border);
    border-radius: 8px;
}
.ai-edit-preview h3 {
    margin: 0 0 8px;
    color: var(--modal-muted);
    font-size: 13px;
}
.ai-edit-preview-body {
    overflow: auto;
    overflow-wrap: anywhere;
}
.ai-edit-preview-body[data-source] { white-space: pre-wrap; }
.ai-edit-preview-body > :first-child { margin-top: 0; }
.ai-edit-preview-body > :last-child { margin-bottom: 0; }
.ai-edit-preview-body table { border-collapse: collapse; }
.ai-edit-preview-body th,
.ai-edit-preview-body td {
    padding: 5px 8px;
    border: 1px solid var(--modal-border);
}
.ai-edit-preview-body th,
.ai-edit-preview-body pre { background: var(--modal-surface); }
.ai-edit-preview-body pre { padding: 8px; overflow: auto; }
.ai-edit-status {
    margin: 0;
    padding: 4px 20px 8px;
    color: var(--modal-muted);
}
.ai-edit-status:not([data-visible]) {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
}
.ai-edit-form {
    padding: 12px 20px 16px;
    border-top: 1px solid var(--modal-border);
}
.ai-edit-form label {
    display: block;
    margin-bottom: 4px;
    font-weight: 600;
    color: var(--modal-text);
}
.ai-edit-form textarea {
    display: block;
    width: 100%;
    min-height: 56px;
    max-height: 24dvh;
    padding: 8px 10px;
    field-sizing: content;
    resize: vertical;
    font: inherit;
    color: var(--modal-text);
    background: var(--modal-surface);
    border: 1px solid var(--modal-border);
    border-radius: 6px;
}
.ai-edit-form textarea::placeholder { color: var(--modal-muted); opacity: 1; }
.ai-edit-form textarea:focus-visible { outline: 2px solid var(--modal-accent); }
.ai-edit-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 10px;
}
.ai-edit-actions .opt-button[hidden] { display: none; }
.ai-edit-actions .opt-button:disabled { opacity: 0.55; cursor: not-allowed; }
.ai-edit-actions [data-ai-edit-format] { margin-inline-end: auto; }
.app-dialog-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 1001;
    width: min(440px, calc(100vw - 32px));
    display: grid;
    grid-template-columns: 34px 1fr;
    gap: 12px;
    padding: 22px;
    border: 1px solid var(--modal-border, #e6dfd8);
    border-radius: 10px;
    background: var(--modal-bg, #fff);
    color: var(--modal-text, #24292f);
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.3);
}
.app-dialog-icon {
    width: 30px;
    height: 30px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--modal-surface, #f2f4f7);
    color: var(--modal-muted, #57606a);
    font-size: 16px;
    font-weight: 800;
}
.app-dialog-content[data-dialog-kind="error"] .app-dialog-icon {
    background: #fff1f0;
    color: #cf222e;
}
.app-dialog-content[data-dialog-kind="confirm"] .app-dialog-icon {
    background: #fff8c5;
    color: #9a6700;
}
.app-dialog-copy h2 {
    margin: 0 28px 6px 0;
    font-size: 17px;
    line-height: 1.35;
    color: var(--modal-text, #24292f);
}
.app-dialog-copy p {
    margin: 0;
    color: var(--modal-muted, #57606a);
    font-size: 14px;
    line-height: 1.6;
    white-space: pre-wrap;
}
.app-dialog-actions {
    grid-column: 2;
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 4px;
}
.app-dialog-cancel { background: var(--modal-surface, #f6f8fa); color: var(--modal-text, #24292f); border: 1px solid var(--modal-border, #d0d7de); }
.app-dialog-cancel:hover { background: var(--modal-surface-hover, #eef1f4); }
.app-dialog-modal .modal-mask, .import-options-modal .modal-mask, .file-drop-modal .modal-mask, .image-ocr-modal .modal-mask, .turnstile-modal .modal-mask { z-index: 1000; }
.turnstile-modal-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 1001;
    width: min(440px, calc(100vw - 32px));
    padding: 24px;
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 12px;
    background: var(--modal-bg, #ffffff);
    color: var(--modal-text, #24292f);
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
}
.turnstile-modal-header {
    display: flex;
    gap: 12px;
    align-items: flex-start;
}
.turnstile-modal-icon {
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border-radius: 8px;
    background: var(--modal-surface, #f2f4f7);
    font-size: 20px;
    flex-shrink: 0;
}
.turnstile-modal-titles h3 {
    margin: 0 0 4px 0;
    font-size: 17px;
    font-weight: 700;
    color: var(--modal-text, #24292f);
}
.turnstile-modal-titles p {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    color: var(--modal-muted, #57606a);
}
.turnstile-modal-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 70px;
    padding: 6px 0;
}
.cf-turnstile-slot {
    min-height: 65px;
    min-width: 300px;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
}
.turnstile-modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
}
.turnstile-status-hint {
    font-size: 13px;
    font-weight: 500;
    text-align: center;
    margin-top: 6px;
    min-height: 18px;
}
.turnstile-modal-cancel {
    background: var(--modal-surface, #f6f8fa);
    color: var(--modal-text, #24292f);
    border: 1px solid var(--modal-border, #d0d7de);
}
.turnstile-modal-cancel:hover {
    background: var(--modal-surface-hover, #eef1f4);
}
.import-action-cancel, .import-action-insert { background: var(--modal-surface, #f6f8fa); color: var(--modal-text, #24292f); border: 1px solid var(--modal-border, #d0d7de); }
.import-action-cancel:hover, .import-action-insert:hover { background: var(--modal-surface-hover, #eef1f4); }

.editor-code-shell.is-dragover {
    outline: 2px dashed var(--toolbar-accent, #cc785c) !important;
    outline-offset: -4px !important;
    background: color-mix(in srgb, var(--toolbar-bg, #faf9f5) 85%, var(--toolbar-accent, #cc785c)) !important;
}
.file-drop-dialog-content {
    width: min(480px, calc(100vw - 32px));
}
.file-drop-actions {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 8px;
}
.file-drop-actions .btn {
    width: 100%;
    min-height: 42px;
    padding: 10px 14px;
    font-size: 13px;
    font-weight: 600;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.15s ease;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
    border: 1px solid transparent;
}
.file-drop-action-primary {
    background: var(--toolbar-primary-bg, #17324d);
    color: var(--toolbar-primary-text, #ffffff);
}
.file-drop-action-primary:hover {
    filter: brightness(1.08);
}
.file-drop-action-secondary, .file-drop-action-tertiary {
    background: var(--modal-surface, #f6f8fa);
    color: var(--modal-text, #24292f);
    border-color: var(--modal-border, #d0d7de) !important;
}
.file-drop-action-secondary:hover, .file-drop-action-tertiary:hover {
    background: var(--modal-surface-hover, #eef1f4);
}
.file-drop-action-cancel {
    background: transparent;
    color: var(--modal-muted, #6e7781);
    justify-content: center;
    text-align: center;
}
.file-drop-action-cancel:hover {
    color: var(--modal-text, #24292f);
}
.image-ocr-dialog-content {
    width: min(500px, calc(100vw - 32px));
}
.image-ocr-icon .svg-icon {
    width: 18px;
    height: 18px;
    margin: 0;
}
.image-ocr-privacy-note {
    margin-top: 8px !important;
    color: var(--modal-accent, #0969da) !important;
    font-size: 12px !important;
}
.image-ocr-remember {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;
    padding: 8px 10px;
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 8px;
    background: var(--modal-surface, #f6f8fa);
    color: var(--modal-text, #24292f);
    font-size: 12.5px;
    line-height: 1.45;
    cursor: pointer;
    user-select: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
}
.image-ocr-remember:hover {
    background: var(--modal-surface-hover, #eef1f4);
}
.image-ocr-remember input {
    flex-shrink: 0;
    margin: 0;
    accent-color: var(--modal-accent, #0969da);
    cursor: pointer;
}
.image-ocr-actions {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: 8px;
}
.image-ocr-actions .btn.is-preferred {
    border-color: var(--modal-accent, #0969da) !important;
    box-shadow: 0 0 0 1px var(--modal-accent, #0969da);
}
.image-ocr-actions .btn {
    min-height: 42px;
    padding: 10px 14px;
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 8px;
    color: var(--modal-text, #24292f);
    background: var(--modal-surface, #f6f8fa);
    font: inherit;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease, filter 0.15s ease;
}
.image-ocr-actions .btn:hover {
    background: var(--modal-surface-hover, #eef1f4);
}
.image-ocr-actions .btn:disabled {
    cursor: not-allowed;
    opacity: 0.55;
}
.image-ocr-actions .btn:focus-visible {
    outline: 2px solid var(--modal-accent, #0969da);
    outline-offset: 2px;
}
.image-ocr-action-ocr {
    color: var(--toolbar-primary-text, #ffffff) !important;
    background: var(--toolbar-primary-bg, #17324d) !important;
    border-color: var(--toolbar-primary-border, #11253a) !important;
}
.image-ocr-action-ocr:hover { filter: brightness(1.08); }
.image-ocr-action-table {
    grid-column: 1 / -1;
    color: var(--modal-accent, #0969da) !important;
    border-color: var(--modal-accent, #0969da) !important;
}
.image-ocr-action-table:hover {
    background: color-mix(in srgb, var(--modal-accent, #0969da) 10%, var(--modal-surface, #f6f8fa));
}
.image-ocr-action-cancel {
    grid-column: 1 / -1;
    border-color: transparent !important;
    background: transparent !important;
    color: var(--modal-muted, #6e7781) !important;
}
.image-ocr-action-cancel:hover { color: var(--modal-text, #24292f) !important; }
@media (max-width: 520px) {
    .image-ocr-actions { grid-template-columns: 1fr; }
    .image-ocr-action-cancel { grid-column: auto; }
}
.ocr-status {
    position: fixed;
    top: 18px;
    right: 18px;
    z-index: 20030;
    display: inline-flex;
    align-items: center;
    gap: 9px;
    max-width: min(420px, calc(100vw - 36px));
    padding: 10px 13px;
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 10px;
    background: var(--modal-bg, #fff);
    color: var(--modal-text, #24292f);
    box-shadow: 0 14px 32px rgba(15, 23, 42, 0.16);
    font-size: 13px;
    line-height: 1.4;
}
.ocr-status[hidden] { display: none; }
.ocr-status-indicator {
    width: 9px;
    height: 9px;
    flex: 0 0 auto;
    border-radius: 50%;
    background: var(--toolbar-accent, #cc785c);
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--toolbar-accent, #cc785c) 18%, transparent);
    animation: ocrStatusPulse 1.2s ease-in-out infinite;
}
@keyframes ocrStatusPulse {
    0%, 100% { opacity: 0.45; transform: scale(0.9); }
    50% { opacity: 1; transform: scale(1); }
}
@media (prefers-reduced-motion: reduce) {
    .ocr-status-indicator { animation: none; }
}

/* SVG Icon Utility */
.svg-icon {
    width: 14px;
    height: 14px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: middle;
    stroke-width: 2px;
    flex-shrink: 0;
    line-height: 1;
    transition: transform 0.15s ease;
}
.lock-combo-icon {
    width: 18px;
    height: 18px;
}
.toolbar-icon-button .lock-combo-icon {
    margin: 0;
}
.opt-button .svg-icon,
.toolbar-icon-button .svg-icon,
.dropdown-item .svg-icon {
    margin: 0;
}

.share-button-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
}

.toolbar-icon-button.dropdown-trigger,
.dropdown-trigger {
    display: inline-flex !important;
    align-items: center;
    justify-content: center;
    gap: 4px;
}
.btn-label {
    margin-left: 4px;
    display: inline;
}

/* Dropdown Menu */
.dropdown-container {
    position: relative;
    display: inline-block;
}
.dropdown-menu {
    position: absolute;
    bottom: calc(100% + 8px);
    left: 0;
    z-index: 1060;
    min-width: 180px;
    background: var(--modal-bg, #fff);
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 10px;
    box-shadow: 0 14px 32px rgba(15, 23, 42, 0.16), 0 3px 8px rgba(15, 23, 42, 0.08);
    padding: 10px 8px;
    display: none;
    flex-direction: column;
    animation: dropdownFadeIn 0.15s cubic-bezier(0.16, 1, 0.3, 1);
    box-sizing: border-box;
}
.share-menu-published,
.share-menu-unpublished,
.copy-quick-urls-section {
    display: flex;
    flex-direction: column;
}
.share-menu-published[hidden],
.share-menu-unpublished[hidden],
.copy-quick-urls-section[hidden] {
    display: none;
}
.dropdown-container.show .dropdown-menu {
    display: flex;
}
.dropdown-menu.floating-menu-open {
    display: flex;
    z-index: 20020;
}
.dropdown-group-card {
    background: var(--modal-surface, #f8fafc);
    border: 1px solid var(--modal-border, #e2e8f0);
    border-radius: 8px;
    padding: 0;
    margin: 4px 0 10px;
    display: flex;
    flex-direction: column;
    gap: 0;
    overflow: hidden;
    box-sizing: border-box;
}
.dropdown-group-danger {
    background: transparent;
    border: 1px solid transparent;
    margin: 4px 0 0;
    padding: 0;
}
.dropdown-menu > *,
.dropdown-group-card > * {
    flex: 0 0 auto;
}
.dropdown-item {
    display: flex;
    align-items: center;
    justify-content: flex-start !important;
    width: 100%;
    height: auto;
    padding: 8px 10px;
    font-size: 13px;
    font-family: inherit;
    line-height: 1.4;
    color: var(--modal-text, #24292f);
    background: transparent;
    border: 0;
    border-radius: 8px;
    text-align: left;
    cursor: pointer;
    text-decoration: none;
    box-sizing: border-box;
    gap: 10px;
    transition: background-color 0.12s ease, color 0.12s ease;
    -webkit-appearance: none;
    appearance: none;
}
.dropdown-item span {
    text-align: left;
    white-space: nowrap;
}
.dropdown-item svg {
    flex-shrink: 0;
    width: 16px;
    height: 16px;
}
.dropdown-menu-label {
    padding: 5px 8px 4px;
    color: var(--toolbar-muted, #64748b);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
}
.dropdown-item-rich {
    align-items: flex-start;
    padding: 9px 10px;
    border-radius: 8px;
}
.dropdown-item-rich svg {
    color: var(--modal-accent, #0969da);
    margin-top: 2px;
}
.dropdown-item-rich .dropdown-item-copy {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    flex: 1;
    text-align: left;
    white-space: normal;
}
.dropdown-item-copy strong,
.dropdown-item-copy small {
    display: block;
    white-space: nowrap;
}
.dropdown-item-copy strong {
    font-size: 13px;
    font-weight: 600;
    line-height: 1.25;
    color: var(--modal-text, #24292f);
}
.dropdown-item-copy small {
    color: var(--toolbar-muted, #64748b);
    font-size: 11px;
    font-weight: 400;
    line-height: 1.3;
}
.dropdown-menu > .dropdown-item-rich,
.dropdown-group-card > .dropdown-item-rich {
    width: 100%;
    margin: 0;
    padding-inline: 10px;
}
.copy-quick-urls-section > .dropdown-item-rich {
    width: 100%;
    margin: 0;
    padding-inline: 10px;
}
.dropdown-item:hover,
.dropdown-item:focus-visible {
    background: var(--toolbar-bg-hover, #ebe6df);
}
.dropdown-item:focus-visible {
    outline: 2px solid var(--modal-accent, #0969da);
    outline-offset: -2px;
}
.dropdown-item:hover:not(.dropdown-danger-item) {
    color: var(--modal-accent, #0969da);
}
.dropdown-item:hover:not(.dropdown-danger-item) strong {
    color: var(--modal-accent, #0969da);
}
.dropdown-item-toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    border-radius: 8px;
    font-size: 13px;
    color: var(--modal-text, #24292f);
}
.dropdown-item-toggle .opt-button {
    height: 26px;
    min-width: 60px;
    padding: 0 10px;
    font-size: 11px;
    font-weight: 600;
    border-radius: 6px;
}
.dropdown-divider {
    height: 1px;
    background-color: var(--modal-border, #d0d7de);
    margin: 8px 0;
}
.dropdown-danger-item {
    color: var(--toolbar-danger, #cf222e);
    font-weight: 600;
    border-radius: 6px;
    padding: 8px 10px;
}
.dropdown-danger-item:hover {
    background: var(--toolbar-danger-bg-hover, #ffebe9);
    color: var(--toolbar-danger, #cf222e);
}
@keyframes dropdownFadeIn {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
}

.dropdown-item-control {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    border-radius: 8px;
    font-size: 13px;
    color: var(--modal-text, #24292f);
    gap: 8px;
}
.dropdown-item-control label {
    font-weight: 500;
}
.dropdown-item-label-group {
    display: flex;
    flex-direction: column;
    gap: 2px;
}
.dropdown-item-hint {
    font-size: 11px;
    color: var(--toolbar-muted, #64748b);
    line-height: 1.3;
}
.opt-select,
.share-vault-mode-select,
.share-expires-select,
.share-unlock-select,
.share-pulse-select {
    height: 28px;
    padding: 2px 8px;
    font-size: 12px;
    font-weight: 500;
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 6px;
    background: var(--modal-bg, #fff);
    color: var(--modal-text, #24292f);
    cursor: pointer;
    max-width: 170px;
    outline: none;
    box-sizing: border-box;
}
.opt-select:focus-visible,
.share-vault-mode-select:focus-visible,
.share-expires-select:focus-visible,
.share-unlock-select:focus-visible,
.share-pulse-select:focus-visible {
    border-color: var(--modal-accent, #0969da);
    outline: 2px solid var(--modal-accent, #0969da);
    outline-offset: 1px;
}
html[data-ui-theme="dark"] .opt-select,
html[data-ui-theme="dark"] .share-vault-mode-select,
html[data-ui-theme="dark"] .share-expires-select,
html[data-ui-theme="dark"] .share-unlock-select,
html[data-ui-theme="dark"] .share-pulse-select {
    background: var(--modal-bg, #1e293b);
    color: var(--modal-text, #f1f5f9);
    border-color: var(--modal-border, #334155);
}
html[data-ui-theme="dark"] .opt-select option,
html[data-ui-theme="dark"] .share-vault-mode-select option,
html[data-ui-theme="dark"] .share-expires-select option,
html[data-ui-theme="dark"] .share-unlock-select option,
html[data-ui-theme="dark"] .share-pulse-select option {
    background: #1e293b;
    color: #f1f5f9;
}
.share-status-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    margin: 4px 8px;
}
.share-status-badge-burning {
    background: rgba(225, 29, 72, 0.1);
    color: #e11d48;
    border: 1px solid rgba(225, 29, 72, 0.2);
}
.share-status-badge-expiring {
    background: rgba(234, 88, 12, 0.1);
    color: #ea580c;
    border: 1px solid rgba(234, 88, 12, 0.2);
}
.share-author-preview-banner {
    position: sticky;
    top: 0;
    z-index: 999;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px 16px;
    background: #fffbeb;
    color: #92400e;
    border-bottom: 1px solid #fde68a;
    font-size: 13px;
    font-weight: 500;
    text-align: center;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
/* Share notices and the reader occupy separate rows. Without this, the
   author notice becomes a full-height flex column beside the article and
   leaves mobile readers with a blank page. */
body.share-view .layer_3 {
    flex-direction: column;
    box-sizing: border-box;
    transition: padding-left 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}
@media (min-width: 1024px) {
    body.share-view.is-toc-pinned .layer_3 {
        padding-left: 280px;
    }
}
body.share-view .share-author-preview-banner,
body.share-view .share-deadman-released-banner,
body.share-view .share-burn-active-banner,
body.share-view .share-meta-bar {
    flex: 0 0 auto;
    width: 100%;
}
body.share-view .share-meta-bar {
    background: color-mix(in srgb, var(--workspace-surface, #ffffff) 96%, var(--toolbar-bg, #fff9e8));
    border-bottom: 1px solid color-mix(in srgb, var(--footer-border, #ddc58b) 42%, transparent);
    color: var(--toolbar-muted, #655a43);
    font-size: 12px;
    line-height: 1.4;
}
body.share-view .share-meta-bar-inner {
    max-width: var(--preview-max-width, 100%);
    margin: 0 auto;
    width: 100%;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: 30px;
    padding: 5px 16px;
}
@media (min-width: 769px) {
    body.share-view:not(.is-toc-pinned) .share-meta-bar-inner {
        padding-left: max(64px, env(safe-area-inset-left, 0px) + 64px);
        padding-right: max(32px, env(safe-area-inset-right, 0px) + 32px);
        transition: padding-left 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                    padding-right 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    }
    body.share-view.is-toc-pinned .share-meta-bar-inner {
        padding-left: max(36px, env(safe-area-inset-left, 0px) + 36px);
        padding-right: max(32px, env(safe-area-inset-right, 0px) + 32px);
        transition: padding-left 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                    padding-right 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    }
}
body.share-view #preview-md,
body.share-view #preview-plain {
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    min-height: 0;
    height: 0;
    box-sizing: border-box;
}
@media (min-width: 769px) {
    body.share-view:not(.is-toc-pinned) #preview-md.markdown-body,
    body.share-view:not(.is-toc-pinned) #preview-plain.markdown-body {
        padding-left: max(64px, env(safe-area-inset-left, 0px) + 64px);
        padding-right: max(32px, env(safe-area-inset-right, 0px) + 32px);
        transition: padding-left 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                    padding-right 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    }
    body.share-view.is-toc-pinned #preview-md.markdown-body,
    body.share-view.is-toc-pinned #preview-plain.markdown-body {
        padding-left: max(36px, env(safe-area-inset-left, 0px) + 36px);
        padding-right: max(32px, env(safe-area-inset-right, 0px) + 32px);
        transition: padding-left 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                    padding-right 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    }
}
body.share-view .canvas-editor-pane,
body.share-view .whiteboard-editor-pane {
    flex: 1 1 auto;
    min-height: 0;
    height: 0;
}
@media (prefers-color-scheme: dark) {
    .share-author-preview-banner {
        background: #2e2008;
        color: #fef08a;
        border-bottom-color: #78350f;
    }
}
.share-burn-active-banner {
    position: sticky;
    top: 0;
    z-index: 999;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 8px 16px;
    background: #fff1f2;
    color: #be123c;
    border-bottom: 1px solid #fecdd3;
    font-size: 13px;
    font-weight: 600;
    text-align: center;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}
@media (prefers-color-scheme: dark) {
    .share-burn-active-banner {
        background: #3f0713;
        color: #fda4af;
        border-bottom-color: #9f1239;
    }
}
.share-burn-interstitial {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 60vh;
    padding: 32px 16px;
}
.burn-interstitial-card {
    max-width: 480px;
    width: 100%;
    background: var(--modal-bg, #ffffff);
    border: 1px solid var(--modal-border, #e2e8f0);
    border-radius: 16px;
    padding: 32px 24px;
    text-align: center;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
}
.burn-interstitial-icon {
    font-size: 48px;
    margin-bottom: 16px;
    line-height: 1;
}
.burn-interstitial-card h2 {
    margin: 0 0 12px;
    font-size: 20px;
    font-weight: 700;
    color: var(--modal-text, #1e293b);
}
.burn-interstitial-desc {
    margin: 0 0 20px;
    font-size: 14px;
    line-height: 1.6;
    color: var(--toolbar-muted, #64748b);
}
.burn-interstitial-warning {
    display: flex;
    align-items: center;
    gap: 8px;
    background: rgba(225, 29, 72, 0.08);
    border: 1px solid rgba(225, 29, 72, 0.2);
    border-radius: 8px;
    padding: 10px 14px;
    margin-bottom: 24px;
    font-size: 13px;
    color: #be123c;
    text-align: left;
}
.burn-reveal-btn {
    width: 100%;
    height: 44px;
    background: #e11d48;
    color: #ffffff;
    font-size: 15px;
    font-weight: 600;
    border: 0;
    border-radius: 10px;
    cursor: pointer;
    transition: background 0.15s ease, transform 0.1s ease;
}
.burn-reveal-btn:hover {
    background: #be123c;
    transform: translateY(-1px);
}
.burn-reveal-btn:active {
    transform: translateY(0);
}
.share-status-page {
    text-align: center;
    max-width: 440px;
    margin: 40px auto;
    padding: 32px 24px;
}
.share-status-icon {
    font-size: 48px;
    margin-bottom: 16px;
}
.share-status-page h2 {
    margin: 0 0 12px;
    font-size: 22px;
    font-weight: 700;
}
.share-status-desc {
    font-size: 14px;
    color: var(--toolbar-muted, #64748b);
    line-height: 1.6;
    margin: 0 0 20px;
}
.share-status-author-hint {
    font-size: 13px;
    color: var(--modal-accent, #0969da);
    background: rgba(9, 105, 218, 0.08);
    border: 1px solid rgba(9, 105, 218, 0.2);
    border-radius: 8px;
    padding: 10px 14px;
    margin: 0 0 20px;
}
.share-status-actions {
    display: flex;
    justify-content: center;
    gap: 12px;
}
.share-countdown-wrapper {
    display: flex;
    justify-content: center;
    gap: 10px;
    margin: 20px auto;
}
.countdown-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 58px;
    padding: 10px 8px;
    background: var(--toolbar-bg, #ffffff);
    border: 1px solid var(--modal-border, #e2dacd);
    border-radius: 10px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}
.countdown-val {
    font-size: 22px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--modal-accent, #c8654b);
    line-height: 1.2;
}
.countdown-lbl {
    font-size: 11px;
    color: var(--toolbar-muted, #716c65);
    margin-top: 4px;
    text-transform: uppercase;
}
.share-countdown-notice {
    font-size: 12px;
    color: var(--toolbar-muted, #716c65);
    margin-bottom: 20px;
}
.share-deadman-released-banner {
    background: rgba(220, 38, 38, 0.08);
    border: 1px solid rgba(220, 38, 38, 0.3);
    color: #dc2626;
    padding: 10px 16px;
    border-radius: 8px;
    margin-bottom: 16px;
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
}
.share-vault-mode-select {
    max-width: 170px;
    flex-shrink: 0;
}
.security-group-card {
    padding: 6px;
    gap: 5px;
}
.security-group-card .security-item-row,
.security-group-card .vault-preset-menu-row {
    margin: 0;
    padding: 0;
}
.security-menu-btn {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    height: 34px;
    font-weight: 500;
    font-size: 12px;
    padding: 0 10px;
    border-radius: 6px;
    border: 1px solid var(--modal-border, rgba(0, 0, 0, 0.08));
    background: var(--input-bg, #ffffff);
    color: var(--modal-text, #24292f);
    cursor: pointer;
    box-sizing: border-box;
    transition: background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}
.security-menu-btn:hover {
    background: var(--btn-hover-bg, rgba(0, 0, 0, 0.04));
    border-color: var(--modal-accent, #0969da);
}
html[data-ui-theme="dark"] .security-menu-btn {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.1);
    color: #e6edf3;
}
html[data-ui-theme="dark"] .security-menu-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    border-color: var(--modal-accent, #38bdf8);
}
.security-menu-btn-left {
    display: inline-flex;
    align-items: center;
    gap: 7px;
}
.security-menu-btn-left svg {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
}
.vault-preset-menu-row {
    margin-bottom: 8px;
}
.vault-presets-toolbar-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
}
.vault-presets-modal-content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: var(--modal-bg, #ffffff);
    color: var(--modal-text, #2c2a29);
    border: 1px solid var(--modal-border, #e2dacd);
    padding: 20px 24px;
    border-radius: 14px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.32);
    z-index: 1001;
    width: min(860px, calc(100vw - 32px));
    max-height: min(88vh, 780px);
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}
html[data-ui-theme="dark"] .vault-presets-modal-content {
    background: var(--modal-bg, #1e293b);
    color: var(--modal-text, #f1f5f9);
    border-color: var(--modal-border, #334155);
}
.vault-presets-header-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    flex-shrink: 0;
}
.vault-presets-header-bar .close-btn {
    position: static;
}
.vault-presets-lang-group {
    display: inline-flex;
    align-items: center;
    background: var(--input-border, rgba(0, 0, 0, 0.08));
    padding: 2px;
    border-radius: 999px;
    gap: 2px;
}
.vault-pref-lang-btn {
    border: 0;
    background: transparent;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    color: var(--modal-muted, #7c7670);
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    line-height: 1.2;
}
.vault-pref-lang-btn:hover {
    color: var(--modal-text, #2c2a29);
}
.vault-pref-lang-btn.is-active {
    background: var(--modal-bg, #ffffff);
    color: var(--theme-accent, #c8654b);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}
html[data-ui-theme="dark"] .vault-presets-lang-group {
    background: var(--modal-border, rgba(255, 255, 255, 0.1));
}
html[data-ui-theme="dark"] .vault-pref-lang-btn {
    color: var(--modal-muted, #94a3b8);
}
html[data-ui-theme="dark"] .vault-pref-lang-btn:hover {
    color: var(--modal-text, #f1f5f9);
}
html[data-ui-theme="dark"] .vault-pref-lang-btn.is-active {
    background: var(--modal-surface, #334155);
    color: var(--theme-accent, #f97316);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
}
.vault-presets-modal-content .close-btn {
    position: static;
    top: auto;
    right: auto;
    width: 30px;
    height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    background: transparent;
    color: var(--modal-muted, #7c7670);
    cursor: pointer;
    font-size: 22px;
    line-height: 1;
    border-radius: 8px;
    transition: background 0.15s ease, color 0.15s ease;
    flex-shrink: 0;
}
.vault-presets-modal-content .close-btn:hover {
    background: var(--modal-surface-hover, rgba(0, 0, 0, 0.08));
    color: var(--modal-text, #2c2a29);
}
html[data-ui-theme="dark"] .vault-presets-modal-content .close-btn {
    color: var(--modal-muted, #94a3b8);
}
html[data-ui-theme="dark"] .vault-presets-modal-content .close-btn:hover {
    background: var(--modal-surface-hover, rgba(255, 255, 255, 0.1));
    color: var(--modal-text, #f1f5f9);
}
.vault-presets-header {
    margin-bottom: 12px;
    padding-right: 0;
    flex-shrink: 0;
}
.vault-presets-title {
    margin: 0 0 6px 0;
    font-size: 1.15rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--modal-text, #2c2a29);
}
.vault-presets-title svg {
    width: 22px;
    height: 22px;
    color: var(--modal-accent, #c8654b);
}
html[data-ui-theme="dark"] .vault-presets-title {
    color: var(--modal-text, #f1f5f9);
}
.vault-presets-subtitle {
    margin: 0;
    font-size: 0.86rem;
    color: var(--modal-muted, #7c7670);
    line-height: 1.45;
}
html[data-ui-theme="dark"] .vault-presets-subtitle {
    color: var(--modal-muted, #94a3b8);
}
.seal-modal-body-scroll {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    padding-right: 6px;
    margin-right: -4px;
    -webkit-overflow-scrolling: touch;
    scrollbar-gutter: stable;
}
.seal-modal-body-scroll::-webkit-scrollbar {
    width: 6px;
}
.seal-modal-body-scroll::-webkit-scrollbar-track {
    background: transparent;
}
.seal-modal-body-scroll::-webkit-scrollbar-thumb {
    background: var(--modal-border, #cbd5e1);
    border-radius: 4px;
}
.seal-modal-body-scroll::-webkit-scrollbar-thumb:hover {
    background: var(--modal-muted, #94a3b8);
}
html[data-ui-theme="dark"] .seal-modal-body-scroll::-webkit-scrollbar-thumb {
    background: #475569;
}
html[data-ui-theme="dark"] .seal-modal-body-scroll::-webkit-scrollbar-thumb:hover {
    background: #64748b;
}
.vault-presets-body {
    padding: 2px 2px 6px 2px;
}
.vault-presets-modal-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
}
@media (max-width: 768px) {
    .vault-presets-modal-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}
@media (max-width: 640px) {
    .vault-presets-modal-grid {
        grid-template-columns: 1fr;
    }
}
.vault-preset-card {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 14px 15px;
    border-radius: 12px;
    border: 1px solid var(--modal-border, #e2dacd);
    background: var(--modal-surface, #f8fafc);
    color: var(--modal-text, #2c2a29);
    cursor: pointer;
    transition: all 0.16s cubic-bezier(0.16, 1, 0.3, 1);
    text-align: left;
    position: relative;
    outline: none;
    box-sizing: border-box;
}
html[data-ui-theme="dark"] .vault-preset-card {
    background: var(--modal-surface, #0f172a);
    color: var(--modal-text, #f1f5f9);
    border-color: var(--modal-border, #334155);
}
.vault-preset-card:hover {
    border-color: var(--modal-accent, #c8654b);
    background: var(--modal-surface-hover, rgba(200, 101, 75, 0.05));
    transform: translateY(-2px);
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
}
html[data-ui-theme="dark"] .vault-preset-card:hover {
    border-color: var(--modal-accent, #38bdf8);
    background: var(--modal-surface-hover, #1e293b);
}
.vault-preset-card:focus-visible {
    outline: 2px solid var(--modal-accent, #c8654b);
    outline-offset: 2px;
}
html[data-ui-theme="dark"] .vault-preset-card:focus-visible {
    outline-color: var(--modal-accent, #38bdf8);
}
.vault-preset-card.active {
    border-color: var(--modal-accent, #c8654b);
    background: rgba(200, 101, 75, 0.1);
}
html[data-ui-theme="dark"] .vault-preset-card.active {
    border-color: var(--modal-accent, #38bdf8);
    background: rgba(56, 189, 248, 0.15);
}
.preset-card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}
.preset-card-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--modal-surface-hover, rgba(0, 0, 0, 0.05));
    color: var(--modal-accent, #c8654b);
    flex-shrink: 0;
}
.preset-card-icon svg {
    width: 18px;
    height: 18px;
}
.preset-card-icon.mode-burn {
    color: #ea580c;
    background: rgba(234, 88, 12, 0.12);
}
.preset-card-icon.mode-timelock {
    color: #6366f1;
    background: rgba(99, 102, 241, 0.12);
}
.preset-card-icon.mode-deadman {
    color: #e11d48;
    background: rgba(225, 29, 72, 0.12);
}
.preset-card-icon.mode-standard {
    color: #0284c7;
    background: rgba(2, 132, 199, 0.12);
}
.preset-card-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 6px;
    line-height: 1.3;
    white-space: nowrap;
}
.preset-card-badge.mode-burn {
    color: #c2410c;
    background: rgba(234, 88, 12, 0.12);
}
.preset-card-badge.mode-timelock {
    color: #4f46e5;
    background: rgba(99, 102, 241, 0.12);
}
.preset-card-badge.mode-deadman {
    color: #be123c;
    background: rgba(225, 29, 72, 0.12);
}
.preset-card-badge.mode-standard {
    color: #0369a1;
    background: rgba(2, 132, 199, 0.12);
}
html[data-ui-theme="dark"] .preset-card-badge.mode-burn {
    color: #fb923c;
    background: rgba(234, 88, 12, 0.22);
}
html[data-ui-theme="dark"] .preset-card-badge.mode-timelock {
    color: #818cf8;
    background: rgba(99, 102, 241, 0.22);
}
html[data-ui-theme="dark"] .preset-card-badge.mode-deadman {
    color: #f43f5e;
    background: rgba(225, 29, 72, 0.22);
}
html[data-ui-theme="dark"] .preset-card-badge.mode-standard {
    color: #38bdf8;
    background: rgba(2, 132, 199, 0.22);
}
.preset-card-title {
    display: block;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--modal-text, #2c2a29);
    line-height: 1.3;
}
html[data-ui-theme="dark"] .preset-card-title {
    color: var(--modal-text, #f1f5f9);
}
.preset-card-desc {
    display: block;
    font-size: 12px;
    color: var(--modal-muted, #7c7670);
    line-height: 1.4;
}
html[data-ui-theme="dark"] .preset-card-desc {
    color: var(--modal-muted, #94a3b8);
}
.vault-presets-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--modal-border, #e2dacd);
}
html[data-ui-theme="dark"] .vault-presets-footer {
    border-color: var(--modal-border, #334155);
}
.vault-presets-tip {
    font-size: 12px;
    color: var(--modal-muted, #7c7670);
}
html[data-ui-theme="dark"] .vault-presets-tip {
    color: var(--modal-muted, #94a3b8);
}

/* Seal Access Control Toolbar & Dropdown & Modal Styles */
.seal-toolbar-btn {
    position: relative;
}
.seal-dot-indicator {
    position: absolute;
    top: 2px;
    right: 2px;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 0 1.5px var(--toolbar-bg, #ffffff);
}
.seal-status-pill {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--input-border, rgba(0, 0, 0, 0.08));
    color: var(--modal-muted, #64748b);
    line-height: 1.2;
}
.seal-status-pill.is-sealed {
    background: rgba(16, 185, 129, 0.15);
    color: #059669;
}
html[data-ui-theme="dark"] .seal-status-pill.is-sealed {
    background: rgba(16, 185, 129, 0.25);
    color: #34d399;
}
.security-status-pill {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--input-border, rgba(0, 0, 0, 0.08));
    color: var(--modal-muted, #64748b);
    line-height: 1.2;
}
.security-status-pill.is-active {
    background: rgba(239, 68, 68, 0.12);
    color: #dc2626;
}
html[data-ui-theme="dark"] .security-status-pill.is-active {
    background: rgba(239, 68, 68, 0.22);
    color: #f87171;
}

.seal-modal-header-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
}
.seal-header-badge-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
}
.seal-status-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 999px;
    line-height: 1.3;
}
.seal-status-badge.badge-unsealed {
    background: var(--input-border, rgba(0, 0, 0, 0.08));
    color: var(--modal-muted, #7c7670);
    border: 1px solid transparent;
}
html[data-ui-theme="dark"] .seal-status-badge.badge-unsealed {
    background: rgba(255, 255, 255, 0.08);
    color: var(--modal-muted, #94a3b8);
}
.seal-status-badge.badge-sealed {
    background: rgba(16, 185, 129, 0.12);
    color: #059669;
    border: 1px solid rgba(16, 185, 129, 0.3);
}
html[data-ui-theme="dark"] .seal-status-badge.badge-sealed {
    background: rgba(16, 185, 129, 0.2);
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.4);
}
.seal-header-right-actions {
    display: flex;
    align-items: center;
    gap: 8px;
}
.seal-modal-header {
    margin-bottom: 14px;
}
.seal-modal-title {
    margin: 0 0 6px 0;
    font-size: 1.15rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--modal-text, #2c2a29);
}
.seal-modal-subtitle {
    margin: 0;
    font-size: 0.84rem;
    color: var(--modal-muted, #7c7670);
    line-height: 1.45;
}
html[data-ui-theme="dark"] .seal-modal-subtitle {
    color: var(--modal-muted, #94a3b8);
}

.seal-config-section {
    background: var(--modal-surface, #f8fafc);
    border: 1px solid var(--modal-border, #e2dacd);
    border-radius: 12px;
    padding: 14px 16px;
    margin-bottom: 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
}
html[data-ui-theme="dark"] .seal-config-section {
    background: var(--modal-surface, #0f172a);
    border-color: var(--modal-border, #334155);
}
.seal-form-row {
    display: flex;
    align-items: flex-start;
    gap: 14px;
}
@media (max-width: 640px) {
    .seal-form-row {
        flex-direction: column;
        gap: 6px;
    }
}
.seal-form-label {
    width: 140px;
    font-size: 13px;
    font-weight: 600;
    color: var(--modal-text, #2c2a29);
    padding-top: 7px;
    flex-shrink: 0;
}
html[data-ui-theme="dark"] .seal-form-label {
    color: var(--modal-text, #f1f5f9);
}
.seal-form-control {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
}
.seal-mode-select {
    max-width: 280px;
    width: 100%;
    height: 36px;
    font-size: 13px;
    font-weight: 500;
}
.seal-input-composite {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    width: 100%;
}
.seal-input {
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid var(--input-border, #cbd5e1);
    background: var(--input-bg, #ffffff);
    color: var(--modal-text, #1e293b);
    font-size: 13px;
    box-sizing: border-box;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
html[data-ui-theme="dark"] .seal-input {
    background: var(--input-bg, #1e293b);
    border-color: var(--input-border, #475569);
    color: var(--modal-text, #f1f5f9);
}
.seal-input:focus {
    border-color: var(--modal-accent, #c8654b);
    box-shadow: 0 0 0 2px rgba(200, 101, 75, 0.15);
    outline: none;
}
html[data-ui-theme="dark"] .seal-input:focus {
    border-color: var(--modal-accent, #38bdf8);
    box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.2);
}
.seal-number-input {
    width: 120px;
}
.seal-input-addon {
    font-size: 12.5px;
    color: var(--modal-muted, #64748b);
    white-space: nowrap;
}
.seal-quick-chips {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;
}
.seal-chip-btn {
    border: 1px solid var(--modal-border, #cbd5e1);
    background: var(--modal-bg, #ffffff);
    color: var(--modal-text, #334155);
    padding: 4px 9px;
    border-radius: 6px;
    font-size: 11.5px;
    font-weight: 500;
    cursor: pointer;
    line-height: 1.3;
    transition: all 0.12s ease;
}
html[data-ui-theme="dark"] .seal-chip-btn {
    background: var(--modal-surface, #1e293b);
    border-color: var(--modal-border, #334155);
    color: var(--modal-text, #cbd5e1);
}
.seal-chip-btn:hover {
    border-color: var(--modal-accent, #c8654b);
    color: var(--modal-accent, #c8654b);
    background: var(--modal-surface-hover, rgba(0, 0, 0, 0.04));
}
html[data-ui-theme="dark"] .seal-chip-btn:hover {
    border-color: var(--modal-accent, #38bdf8);
    color: var(--modal-accent, #38bdf8);
    background: var(--modal-surface-hover, rgba(255, 255, 255, 0.06));
}
.seal-field-hint {
    font-size: 11.5px;
    color: var(--modal-muted, #7c7670);
    line-height: 1.4;
}
.seal-timezone-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 2px;
}
.seal-timezone-label {
    font-size: 12px;
    font-weight: 600;
    color: var(--modal-muted, #64748b);
    white-space: nowrap;
}
.seal-timezone-select {
    flex: 1 1 220px;
    min-width: 180px;
    max-width: 100%;
    height: 32px;
    font-size: 12px;
}
.seal-tz-preview {
    font-size: 11.5px;
    color: var(--modal-accent, #c8654b);
    font-weight: 500;
    line-height: 1.4;
    font-variant-numeric: tabular-nums;
}
html[data-ui-theme="dark"] .seal-timezone-label {
    color: var(--modal-muted, #94a3b8);
}
html[data-ui-theme="dark"] .seal-tz-preview {
    color: var(--modal-accent, #38bdf8);
}
html[data-ui-theme="dark"] .seal-field-hint {
    color: var(--modal-muted, #94a3b8);
}
.seal-deadman-live-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 12px;
    border-radius: 8px;
    background: rgba(225, 29, 72, 0.08);
    border: 1px solid rgba(225, 29, 72, 0.2);
    margin-top: 4px;
}
.seal-deadman-live-text {
    font-size: 12px;
    font-weight: 500;
    color: #e11d48;
}
.seal-pulse-btn {
    padding: 4px 10px !important;
    font-size: 12px !important;
    height: 28px !important;
}
.seal-presets-accordion {
    margin-top: 4px;
}
.seal-presets-accordion-header {
    margin-bottom: 8px;
}
.seal-presets-accordion-title {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--modal-text, #2c2a29);
}
html[data-ui-theme="dark"] .seal-presets-accordion-title {
    color: var(--modal-text, #f1f5f9);
}
.seal-modal-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid var(--modal-border, #e2dacd);
    flex-shrink: 0;
}
html[data-ui-theme="dark"] .seal-modal-footer {
    border-color: var(--modal-border, #334155);
}
.seal-footer-left {
    display: flex;
    align-items: center;
    gap: 8px;
}
.seal-footer-right {
    display: flex;
    align-items: center;
    gap: 8px;
}
.opt-button-danger {
    background: #b91c1c !important;
    color: #ffffff !important;
    border-color: #991b1b !important;
}
.opt-button-danger:hover {
    background: #991b1b !important;
}

/* Seal Visitor Status Page Card */
.seal-visitor-brand {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--modal-muted, #64748b);
    margin-bottom: 12px;
}
.seal-visitor-info-box {
    background: var(--modal-surface, #f8fafc);
    border: 1px solid var(--modal-border, #e2dacd);
    border-radius: 12px;
    padding: 14px 18px;
    margin: 16px 0;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 13px;
}
html[data-ui-theme="dark"] .seal-visitor-info-box {
    background: var(--modal-surface, #0f172a);
    border-color: var(--modal-border, #334155);
}
.seal-info-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 10px;
}
.seal-info-label {
    color: var(--modal-muted, #64748b);
    font-weight: 500;
}
.seal-info-value {
    color: var(--modal-text, #1e293b);
    font-weight: 600;
}
html[data-ui-theme="dark"] .seal-info-value {
    color: var(--modal-text, #f1f5f9);
}
.seal-countdown-sentence {
    font-size: 18px;
    font-weight: 700;
    color: var(--modal-accent, #c8654b);
    margin: 10px 0 4px;
    font-variant-numeric: tabular-nums;
}
html[data-ui-theme="dark"] .seal-countdown-sentence {
    color: var(--modal-accent, #38bdf8);
}

/* Share, New note, Export, Copy & Theme dropdowns */
.share-dropdown .dropdown-menu,
.new-note-dropdown .dropdown-menu,
.export-dropdown .dropdown-menu,
.copy-dropdown .dropdown-menu,
.save-dropdown .dropdown-menu,
.dev-info-dropdown .dropdown-menu {
    min-width: 250px;
    max-height: min(620px, calc(100dvh - 24px));
    overflow-y: auto;
    scrollbar-gutter: stable;
    border-radius: 12px;
}
.share-menu-trigger,
.new-note-menu-trigger,
.export-menu-trigger,
.copy-menu-trigger,
.save-menu-trigger,
.dev-info-menu-trigger {
    width: auto;
    min-width: var(--toolbar-height);
    padding: 0 6px;
    gap: 4px;
}
.share-menu-trigger .toolbar-button-caret,
.new-note-menu-trigger .toolbar-button-caret,
.export-menu-trigger .toolbar-button-caret,
.copy-menu-trigger .toolbar-button-caret,
.save-menu-trigger .toolbar-button-caret,
.dev-info-menu-trigger .toolbar-button-caret,
.toolbar-button-caret {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    line-height: 1;
    opacity: 0.7;
    flex-shrink: 0;
}
.share-menu-trigger.is-published {
    color: var(--toolbar-publish-active-color, #1a7f37);
    font-weight: 600;
}
html[data-ui-theme="dark"] .share-menu-trigger.is-published {
    color: #3fb950;
}
.new-note-plus {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 14px;
    height: 14px;
    font-size: 15px;
    font-weight: 600;
    line-height: 1;
    text-align: center;
}

/* Split action capsule for Share mode (Edit + New dropdown) */
.split-action-group {
    display: inline-flex;
    align-items: stretch;
    background: var(--toolbar-bg);
    border: 1px solid var(--toolbar-border);
    border-radius: var(--toolbar-radius);
    height: var(--toolbar-height);
    box-sizing: border-box;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
}
.split-action-group:hover {
    border-color: var(--toolbar-border-hover, var(--toolbar-accent));
}
.split-action-group .split-action-main {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 0 8px;
    width: auto !important;
    min-width: 32px;
    height: 100%;
    border: 0;
    background: transparent;
    color: var(--toolbar-text);
    text-decoration: none;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
    border-top-left-radius: calc(var(--toolbar-radius) - 1px);
    border-bottom-left-radius: calc(var(--toolbar-radius) - 1px);
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
    transition: background-color 0.12s ease, color 0.12s ease, transform 0.1s ease;
}
.split-action-group .split-action-main:hover {
    background: var(--toolbar-bg-hover);
    color: var(--toolbar-accent);
}
.split-action-group .split-action-main:active {
    transform: scale(0.96);
}
.split-action-group .split-action-main .svg-icon,
.split-action-group .split-action-main .lock-combo-icon {
    width: 17px !important;
    height: 17px !important;
    margin: 0;
    flex-shrink: 0;
}
.split-action-group .split-action-dropdown {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 0 7px;
    width: auto !important;
    min-width: 28px;
    height: 100%;
    border: 0;
    border-left: 1px solid var(--toolbar-border);
    background: transparent;
    color: var(--toolbar-text);
    cursor: pointer;
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
    border-top-right-radius: calc(var(--toolbar-radius) - 1px);
    border-bottom-right-radius: calc(var(--toolbar-radius) - 1px);
    transition: background-color 0.12s ease, color 0.12s ease, transform 0.1s ease;
}
.split-action-group .split-action-dropdown:hover {
    background: var(--toolbar-bg-hover);
    color: var(--toolbar-accent);
}
.split-action-group .split-action-dropdown .active,
.split-action-group .split-action-dropdown:active {
    transform: scale(0.96);
}
.split-action-group .split-action-dropdown .new-note-plus {
    font-size: 14px;
    font-weight: 700;
    line-height: 1;
}
.split-action-group .split-action-dropdown .toolbar-button-caret {
    font-size: 10px;
    opacity: 0.75;
}

.theme-dropdown .dropdown-menu {
    width: min(470px, calc(100vw - 24px));
    min-width: min(440px, calc(100vw - 24px));
    max-height: min(74vh, 560px);
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 10px 12px 12px;
}
.theme-appearance-panel {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 4px 2px 6px;
}
.theme-appearance-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
}
.theme-appearance-row-stack {
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
}
.theme-appearance-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}
.theme-appearance-hint {
    font-size: 11px;
    color: var(--modal-muted, #655a43);
    opacity: 0.85;
}
.cp-font-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px;
    padding: 4px;
    border: 1px solid var(--modal-border, #ddc58b);
    border-radius: 7px;
    background: var(--modal-bg, #fff9e8);
}
.cp-font-btn {
    justify-content: space-between !important;
    padding: 0 8px;
    height: 28px;
    font-size: 12px;
    width: 100%;
    min-width: 0;
}
.cp-font-btn-cjk {
    height: auto;
    min-height: 38px;
    padding: 5px 8px;
    align-items: center;
    gap: 6px;
}
.cp-font-btn-copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
    min-width: 0;
    line-height: 1.22;
}
.cp-font-btn-sub {
    font-size: 10.5px;
    font-weight: 500;
    opacity: 0.72;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
}
.cp-font-btn-wide {
    grid-column: 1 / -1;
}
.cp-font-btn-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
}
.cp-font-badge {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.02em;
    padding: 1px 5px;
    border-radius: 4px;
    background: color-mix(in srgb, currentColor 12%, transparent);
    opacity: 0.78;
    flex-shrink: 0;
}
.cp-font-badge-cjk {
    background: color-mix(in srgb, var(--toolbar-accent, #a9471d) 14%, transparent);
    color: var(--toolbar-accent, #a9471d);
    opacity: 0.95;
}
.theme-appearance-label {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--modal-muted, #655a43);
    white-space: nowrap;
}
.theme-dropdown-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px;
}
.theme-item {
    display: flex;
    align-items: center;
    justify-content: flex-start !important;
    padding: 8px 10px;
    font-size: 13px;
    cursor: pointer;
    border: 1px solid transparent;
    background: transparent;
    width: 100%;
    box-sizing: border-box;
    color: var(--toolbar-text, #24292f);
    border-radius: 8px;
    text-align: left !important;
    transition: background 0.1s ease, color 0.1s ease, border-color 0.1s ease;
}
.theme-item:hover,
.theme-item:focus-visible,
.width-item:hover,
.width-item:focus-visible {
    background: var(--toolbar-bg-hover, #ebe6df);
}
.theme-item.is-active {
    font-weight: 600;
    color: var(--toolbar-active-text, #0969da);
    background: var(--toolbar-active-bg);
    border-color: color-mix(in srgb, var(--toolbar-active-border, #a9471d) 65%, transparent);
}
.theme-item-name {
    text-align: left;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
@media (max-width: 560px) {
    .theme-dropdown-grid {
        grid-template-columns: 1fr;
    }
    .theme-appearance-row {
        flex-wrap: wrap;
    }
}
.theme-item-check {
    font-weight: bold;
    color: var(--accent-color, #0969da);
    margin-left: auto;
    padding-left: 8px;
    flex-shrink: 0;
}

.width-dropdown .dropdown-menu {
    min-width: 175px;
}
.width-item {
    display: flex;
    align-items: center;
    justify-content: space-between !important;
    padding: 8px 10px;
    font-size: 13px;
    cursor: pointer;
    border: 0;
    background: transparent;
    width: 100%;
    box-sizing: border-box;
    color: var(--toolbar-text, #24292f);
    border-radius: 8px;
    transition: background 0.1s ease, color 0.1s ease;
}
.width-item.is-active {
    font-weight: 600;
    color: var(--accent-color, #0969da);
}
.width-item-name {
    text-align: left;
}
.width-item-check {
    font-weight: bold;
    color: var(--accent-color, #0969da);
    margin-left: 8px;
}

/* Mobile more dropdown: hidden on desktop, shown on mobile */
.more-dropdown {
    display: none !important;
    position: relative;
}
.mobile-more-btn {
    display: none !important;
}
.more-dropdown-menu {
    min-width: 250px;
    max-width: 320px;
}

/* Dev & Agent info dropdown */
.dev-info-dropdown .dropdown-menu {
    min-width: 260px;
    max-width: 320px;
    left: auto;
    right: 0;
}

/* Single status dot lives inside .sync-status-badge-inline; avoid duplicate ::after dot */
.share-dropdown {
    position: relative;
}

.selection-ai-menu {
    position: fixed;
    z-index: 20010;
    display: none;
    align-items: center;
    gap: 5px;
    padding: 4px;
    border: 1px solid #b95f42;
    border-radius: 8px;
    background: #24221f;
    box-shadow: 0 8px 24px rgba(37, 35, 32, 0.24);
}
.selection-ai-menu.visible {
    display: inline-flex;
}
.selection-ai-button {
    appearance: none;
    border: 0;
    padding: 7px 11px;
    border-radius: 5px;
    background: transparent;
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    line-height: 1;
    cursor: pointer;
}
.selection-ai-button:hover {
    background: #cc785c;
}

/* Bottom Sheet (Mobile) */
.bottom-sheet {
    position: fixed;
    inset: 0;
    z-index: 1050;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    pointer-events: none;
}
.bottom-sheet.show {
    pointer-events: auto;
}
.bottom-sheet-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(37, 35, 32, 0.4);
    backdrop-filter: blur(2px);
    opacity: 0;
    transition: opacity 0.25s ease;
    pointer-events: none;
}
.bottom-sheet.show .bottom-sheet-backdrop {
    opacity: 1;
    pointer-events: auto;
}
.bottom-sheet-content {
    position: relative;
    background: var(--modal-bg, #fff9e8);
    color: var(--modal-text, #2b251a);
    border-radius: 16px 16px 0 0;
    box-shadow: 0 -8px 30px rgba(108, 106, 100, 0.15);
    width: 100%;
    max-height: 80dvh;
    display: flex;
    flex-direction: column;
    transform: translateY(100%);
    transition: transform 0.28s cubic-bezier(0.32, 0.94, 0.6, 1);
    z-index: 1;
}
.bottom-sheet.show .bottom-sheet-content {
    transform: translateY(0);
}
.bottom-sheet-drag-handle {
    width: 36px;
    height: 4px;
    background: var(--toolbar-border, #d0d7de);
    border-radius: 2px;
    margin: 8px auto 0;
    cursor: grab;
}
.bottom-sheet-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px 8px;
    border-bottom: 1px solid var(--toolbar-border, #d0d7de);
}
.bottom-sheet-header h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    color: var(--toolbar-text, #24292f);
}
.bottom-sheet-close-btn {
    background: transparent;
    border: 0;
    color: var(--toolbar-muted, #57606a);
    padding: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
}
.bottom-sheet-body {
    padding: 16px 16px calc(16px + env(safe-area-inset-bottom));
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 16px;
    touch-action: pan-y;
}
.bottom-sheet-body .footer-section {
    width: 100%;
    flex-wrap: wrap;
    align-items: flex-start;
    border-right: 0;
    border-bottom: 1px solid var(--toolbar-border, #d8dee4);
    padding: 0 0 16px;
}
.bottom-sheet-body .footer-section:last-child {
    border-bottom: 0;
    padding-bottom: 0;
}
.bottom-sheet-body .footer-section-body {
    width: 100%;
    flex-wrap: wrap;
    gap: 10px;
}

/* Toast System */
#toast-container {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 20000;
    display: flex;
    flex-direction: column;
    gap: 8px;
    pointer-events: none;
    width: min(520px, calc(100vw - 32px));
    align-items: center;
}
.toast {
    background: rgba(20, 20, 19, 0.95);
    border: 1px solid rgba(230, 223, 216, 0.15);
    backdrop-filter: blur(8px);
    color: #fff;
    padding: 10px 18px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    box-shadow: 0 8px 24px rgba(108, 106, 100, 0.15);
    display: flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    text-align: center;
    opacity: 0;
    transform: translateY(-8px);
    transition: opacity 0.22s ease, transform 0.22s ease;
}
.toast.show {
    opacity: 1;
    transform: translateY(0);
}
.toast-check {
    font-weight: bold;
    margin-right: 2px;
    color: #cc785c;
}

/* Footer */
.footer {
    font-weight: bold;
    min-height: 44px;
    background: var(--footer-bg, #fff9e8);
    border-top: 1px solid var(--footer-border, #ddc58b);
    display: block;
    padding: 0 12px;
    font-size: 13px;
    color: var(--footer-text, #2b251a);
    position: relative;
    z-index: 100;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    transition: transform 0.22s ease, opacity 0.22s ease, background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}
.footer.footer-ide-edit {
    --toolbar-height: 32px;
    min-height: 44px;
    padding: 0 14px;
}
.footer::-webkit-scrollbar {
    display: none;
}
.footer-sections {
    min-height: 44px;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: nowrap;
    white-space: nowrap;
    padding: 4px 0;
}
.footer.footer-ide-edit .footer-sections {
    min-height: 44px;
    width: 100%;
    gap: 8px;
}
.footer-section {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 2px 10px 2px 0;
    border-right: 1px solid var(--footer-border, #ddc58b);
    background: transparent;
}
.footer.footer-ide-edit .footer-section {
    padding: 0 10px 0 0;
    border-right-color: color-mix(in srgb, var(--footer-border, #ddc58b) 70%, transparent);
}
.footer-section:last-child {
    border-right: 0;
    padding-right: 0;
}
.footer-section-create {
    flex: 0 0 auto;
}
.footer-section-edit {
    flex: 0 0 auto;
}
.footer-section-publish {
    flex: 0 0 auto;
}
.footer-section-appearance {
    flex: 1 1 auto;
    min-width: max-content;
}
.footer.footer-ide-edit .footer-section-appearance {
    margin-left: auto;
    justify-content: flex-end;
    flex: 0 0 auto;
    border-right: 0;
    padding-right: 0;
}
.footer-section-info {
    flex: 0 0 auto;
}
.footer-section-body {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: nowrap;
}
.ide-cursor-status {
    display: inline-flex;
    align-items: center;
    padding-left: 6px;
    margin-left: 2px;
    color: var(--toolbar-muted, #655a43);
    font-family: var(--editor-font-family);
    font-size: 12.5px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    user-select: none;
}
.ide-kbd {
    display: inline-flex;
    align-items: center;
    padding: 1px 6px;
    border-radius: 4px;
    border: 1px solid color-mix(in srgb, var(--toolbar-border, #ddc58b) 85%, transparent);
    background: color-mix(in srgb, var(--toolbar-bg, #fff9e8) 70%, var(--toolbar-text, #2b251a) 6%);
    color: var(--toolbar-muted, #655a43);
    font-family: inherit;
    font-size: 11px;
    font-weight: 600;
    line-height: 1.25;
}
.footer-select {
    display: inline-block;
    width: auto;
    font-size: 12px;
    vertical-align: middle;
    --wa-input-border-radius: var(--toolbar-radius);
}
.footer-select::part(combobox) {
    height: var(--toolbar-height);
    min-height: var(--toolbar-height);
    border-color: var(--toolbar-border);
    border-radius: var(--toolbar-radius);
    background: var(--toolbar-bg);
    color: var(--toolbar-text);
    transition: border-color 0.15s ease, background-color 0.15s ease;
}
.footer-select::part(display-input) {
    font-size: 12px;
    color: var(--toolbar-text);
    font-weight: 700;
}
.footer-select::part(icon) {
    color: var(--toolbar-text);
}
.footer-select::part(listbox) {
    width: min(360px, calc(100vw - 16px));
    max-width: calc(100vw - 16px);
    overflow-x: hidden;
}
.footer-select::part(combobox):hover {
    background-color: var(--toolbar-bg-hover);
    border-color: var(--toolbar-accent);
}
#preview-width-selector {
    width: 112px;
    max-width: 112px;
}
#theme-selector {
    width: auto;
    min-width: 104px;
    max-width: 130px;
}
.footer-control-group {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: 1px;
}
.share-meta-bar-items {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    min-width: 0;
}
.share-meta-item,
.share-view-count {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: var(--toolbar-muted, #655a43);
    font-size: 12px;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
}
.share-view-count .svg-icon {
    width: 14px;
    height: 14px;
    flex: 0 0 auto;
    opacity: 0.85;
}
.share-meta-dot {
    opacity: 0.55;
    margin-right: 1px;
}
.share-meta-author-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 1px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
    flex: 0 0 auto;
    background: color-mix(in srgb, var(--toolbar-accent, #a9471d) 10%, transparent);
    color: var(--toolbar-accent, #a9471d);
    border: 1px solid color-mix(in srgb, var(--toolbar-accent, #a9471d) 24%, transparent);
}
.footer-toggle-control-group {
    height: var(--toolbar-height);
    justify-content: center;
}
#language-selector,
#share-font-selector {
    display: inline-flex;
    align-items: center;
    height: var(--toolbar-height);
    line-height: 0;
}
.footer-view-settings-group {
    display: inline-flex;
    align-items: center;
    gap: 0; /* Primer button group collapses gap */
    height: var(--toolbar-height);
    padding: 0;
    border: 0;
    background: transparent;
}
.footer-view-settings-group .footer-control-group {
    display: inline-flex;
    gap: 0;
}
.footer-view-settings-group .footer-rail-switch {
    border-radius: 0;
    margin-right: -1px;
}
.footer-view-settings-group > :first-child .footer-rail-switch {
    border-top-left-radius: 4px;
    border-bottom-left-radius: 4px;
}
.footer-view-settings-group > :last-child .footer-rail-switch {
    border-top-right-radius: 4px;
    border-bottom-right-radius: 4px;
    margin-right: 0;
}
.footer-view-settings-group .footer-rail-switch:hover,
.footer-view-settings-group .footer-rail-switch:focus-visible,
.footer-view-settings-group .footer-rail-switch.is-checked {
    z-index: 1;
}
.footer-control-label {
    font-size: 10px;
    font-weight: 600;
    color: var(--toolbar-muted, #6c6a64);
    line-height: 1;
    pointer-events: none;
}
.sync-status-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 10px;
    border: 1px solid var(--toolbar-border, #e6dfd8);
    border-radius: 9999px;
    background: var(--toolbar-bg, #faf9f5);
    color: var(--toolbar-fg, var(--toolbar-text, #2b2a27));
    font-size: 11px;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    user-select: none;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}
.sync-status-badge:hover {
    border-color: var(--toolbar-accent, #cc785c);
    background: color-mix(in srgb, var(--toolbar-bg, #faf9f5) 90%, var(--toolbar-accent, #cc785c));
    transform: translateY(-0.5px);
}
.sync-status-badge:active {
    transform: scale(0.97);
}
.sync-status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #10b981;
    display: inline-block;
    flex-shrink: 0;
    transition: background-color 0.25s ease, transform 0.25s ease;
}
.sync-status-badge[data-status="local"] .sync-status-dot {
    background: #10b981;
}
.sync-status-badge[data-status="cloud-synced"] .sync-status-dot {
    background: #3b82f6;
}
.sync-status-badge[data-status="syncing"] .sync-status-dot {
    background: #f59e0b;
    animation: sync-dot-pulse 1s infinite alternate;
}
.sync-status-badge[data-status="pending"] .sync-status-dot {
    background: #f97316;
}
.sync-status-badge[data-status="error"] .sync-status-dot {
    background: #ef4444;
}
@keyframes sync-dot-pulse {
    from { opacity: 0.4; transform: scale(0.8); }
    to { opacity: 1; transform: scale(1.2); }
}
/* Publish & Sync Joint Capsule Group & Unified Dropdown */
.publish-sync-capsule-group {
    display: inline-flex !important;
    align-items: center !important;
    position: relative;
    height: var(--toolbar-height, 30px) !important;
    padding: 0 !important;
    gap: 6px !important;
    border: none !important;
    background: transparent !important;
    box-shadow: none !important;
}
.publish-sync-dropdown {
    display: inline-flex !important;
    align-items: center !important;
    position: relative;
    height: var(--toolbar-height, 30px) !important;
    padding: 0 !important;
    gap: 6px !important;
    border: none !important;
    background: transparent !important;
    box-shadow: none !important;
}
.publish-sync-capsule-group .share-dropdown,
.publish-sync-dropdown .share-dropdown {
    position: relative;
    display: inline-flex;
    align-items: center;
    height: 100%;
}
.publish-sync-capsule-group .share-menu-trigger,
.publish-sync-dropdown .share-menu-trigger {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    width: auto !important;
    min-width: 38px !important;
    height: var(--toolbar-height, 32px) !important;
    padding: 0 11px !important;
    gap: 6px !important;
    border: 1px solid var(--toolbar-border, #e6dfd8) !important;
    border-radius: 6px !important;
    background: var(--toolbar-bg, #faf9f5) !important;
    color: var(--toolbar-text, #252320);
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    box-sizing: border-box !important;
    white-space: nowrap !important;
    transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}
.publish-sync-capsule-group .share-menu-trigger:hover,
.publish-sync-capsule-group .share-dropdown.show .share-menu-trigger,
.publish-sync-dropdown .share-menu-trigger:hover,
.publish-sync-dropdown.show .share-menu-trigger {
    border-color: var(--toolbar-accent, #cc785c) !important;
    color: var(--toolbar-accent, #cc785c);
    background: color-mix(in srgb, var(--toolbar-bg, #faf9f5) 90%, var(--toolbar-accent, #cc785c)) !important;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}
.publish-sync-capsule-group .share-menu-trigger.is-published,
.publish-sync-dropdown .share-menu-trigger.is-published {
    border-color: color-mix(in srgb, #10b981 40%, var(--toolbar-border, #e6dfd8)) !important;
}
.publish-sync-capsule-group .save-dropdown:not(.share-dropdown),
.publish-sync-dropdown .save-dropdown:not(.share-dropdown),
.publish-sync-dropdown .save-dropdown-alias {
    display: none !important;
}
.publish-sync-dropdown #sync-status-badge,
.sync-status-badge-inline {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    border: none !important;
    background: transparent !important;
    box-shadow: none !important;
    line-height: 1 !important;
    flex-shrink: 0 !important;
}
.publish-sync-dropdown .sync-status-icon,
.share-menu-trigger .sync-status-icon {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    color: inherit;
    line-height: 1 !important;
}
.share-menu-trigger .sync-icon-draft {
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
.share-menu-trigger .sync-icon-live {
    display: none;
    align-items: center;
    justify-content: center;
}
.share-menu-trigger.is-published .sync-icon-draft {
    display: none;
}
.share-menu-trigger.is-published .sync-icon-live {
    display: inline-flex;
    color: #059669;
}
.share-menu-trigger[data-status="syncing"] .sync-status-icon {
    animation: sync-dot-pulse 0.9s infinite alternate;
}
.publish-sync-dropdown .sync-status-icon svg,
.share-menu-trigger .sync-status-icon svg {
    width: 14px !important;
    height: 14px !important;
    display: block !important;
}
.publish-sync-dropdown .sync-status-dot,
.share-menu-trigger .sync-status-dot {
    display: none !important;
}
.publish-sync-dropdown .toolbar-button-caret,
.share-menu-trigger .toolbar-button-caret {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    font-size: 9px !important;
    line-height: 1 !important;
    opacity: 0.75 !important;
    flex-shrink: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
}
.publish-sync-dropdown .toolbar-button-label,
.publish-sync-capsule-group .toolbar-button-label {
    display: inline !important;
}
.quick-share-url-btn {
    border-color: color-mix(in srgb, var(--toolbar-accent, #a9471d) 45%, var(--toolbar-border, #ddc58b)) !important;
    background: color-mix(in srgb, var(--toolbar-accent, #a9471d) 10%, var(--toolbar-bg, #fff9e8)) !important;
    color: var(--toolbar-active-text, #17324d) !important;
}
.quick-share-url-btn.is-published {
    border-color: color-mix(in srgb, var(--toolbar-success, #2e5d4e) 48%, var(--toolbar-border, #ddc58b)) !important;
    background: var(--toolbar-success-bg, color-mix(in srgb, #2e5d4e 14%, #fff9e8)) !important;
    color: var(--toolbar-success-text, #1b3b31) !important;
}
.quick-share-url-btn.is-copied {
    border-color: var(--toolbar-success, #2e5d4e) !important;
}
.quick-share-url-btn .quick-share-icon-copied {
    display: none;
}
.quick-share-url-btn.is-copied .quick-share-icon-default {
    display: none;
}
.quick-share-url-btn.is-copied .quick-share-icon-copied {
    display: inline-flex;
}
.quick-share-url-btn.is-busy {
    opacity: 0.72;
    cursor: wait;
}
@media (max-width: 640px) {
    .publish-sync-dropdown .share-menu-trigger,
    .publish-sync-capsule-group .share-menu-trigger {
        padding: 0 8px !important;
        gap: 4px !important;
    }
}
.save-dropdown {
    position: relative;
    display: inline-flex;
}
.save-control-group {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 4px;
    border: 1px solid var(--toolbar-border, #e6dfd8);
    border-radius: var(--toolbar-radius, 6px);
    background: color-mix(in srgb, var(--toolbar-bg, #faf9f5) 92%, var(--toolbar-accent, #cc785c));
}
.save-control-group.save-capsule-group {
    display: inline-flex;
    align-items: stretch;
    height: 28px;
    padding: 0;
    gap: 0;
    border: 1px solid var(--toolbar-border, #e6dfd8);
    border-radius: var(--toolbar-radius, 4px);
    background: var(--toolbar-bg, #faf9f5);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    overflow: hidden;
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.save-control-group.save-capsule-group:hover,
.save-dropdown.show .save-capsule-group {
    border-color: var(--toolbar-accent, #cc785c);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}
.save-capsule-group .sync-status-badge {
    border: none;
    border-radius: 0;
    box-shadow: none;
    background: transparent;
    height: 100%;
    padding: 0 7px;
    gap: 4px;
    transform: none !important;
    transition: background-color 0.15s ease;
}
.sync-status-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    flex-shrink: 0;
}
.sync-status-icon .svg-icon {
    width: 15px;
    height: 15px;
}
.save-capsule-group .sync-status-badge:hover {
    background: color-mix(in srgb, var(--toolbar-bg, #faf9f5) 86%, var(--toolbar-accent, #cc785c));
}
.save-capsule-group .save-menu-trigger {
    border: none;
    border-left: 1px solid color-mix(in srgb, var(--toolbar-border, #e6dfd8) 80%, transparent);
    border-radius: 0;
    box-shadow: none;
    background: transparent;
    height: 100%;
    width: 22px;
    min-width: 22px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--toolbar-muted, #6c6a64);
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease;
}
.save-capsule-group .save-menu-trigger:hover,
.save-dropdown.show .save-menu-trigger {
    background: color-mix(in srgb, var(--toolbar-bg, #faf9f5) 86%, var(--toolbar-accent, #cc785c));
    color: var(--toolbar-accent, #cc785c);
}
.save-capsule-group .save-menu-trigger .toolbar-button-caret {
    display: inline-block;
    font-size: 10px;
    line-height: 1;
    transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.save-dropdown.show .save-menu-trigger .toolbar-button-caret {
    transform: rotate(180deg);
}
.save-dropdown-menu {
    min-width: 270px;
    border-radius: 12px;
}
.save-dropdown-menu .dropdown-item.toolbar-icon-button {
    width: 100% !important;
    height: auto !important;
    min-width: 0 !important;
    border: none !important;
    border-radius: 8px !important;
    background: transparent;
    padding: 8px 10px !important;
    justify-content: flex-start !important;
    box-sizing: border-box !important;
}
.save-dropdown-menu .dropdown-item-rich {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
}
.save-dropdown-menu .dropdown-shortcut {
    margin-left: auto;
    font-family: inherit;
    font-size: 10px;
    font-weight: 600;
    padding: 2px 5px;
    border-radius: 4px;
    border: 1px solid var(--modal-border, rgba(0, 0, 0, 0.12));
    background: color-mix(in srgb, var(--modal-bg, #ffffff) 80%, var(--modal-text, #000000));
    color: var(--modal-muted, #6c6a64);
    line-height: 1.2;
}
.autosave-toggle-label {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    min-height: var(--toolbar-height);
    padding: 0 4px;
    color: var(--toolbar-muted, #6c6a64);
    font-size: 10px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
}
.autosave-toggle-label input {
    margin: 0;
    accent-color: var(--toolbar-accent, #cc785c);
}
.autosave-toggle-label input:disabled {
    cursor: not-allowed;
}

/* Flat Segmented Rail Switch (instant state transition without 3D flip motion) */
.footer-rail-switch {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--toolbar-height);
    height: var(--toolbar-height);
    padding: 0;
    border: 1px solid var(--toolbar-border, #e2dacd);
    border-radius: 6px;
    background: var(--toolbar-bg, #fff9e8);
    color: var(--toolbar-text, #2c2a29);
    cursor: pointer;
    box-sizing: border-box;
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}
.footer-rail-switch:focus-visible {
    outline: 2px solid var(--toolbar-accent, #c8654b);
    outline-offset: 1px;
}

.footer-rail-switch .btn-flip-front,
.footer-rail-switch .btn-flip-back {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    padding: 0 10px;
    gap: 5px;
    background: transparent;
    box-sizing: border-box;
    transition: background-color 0.15s ease, color 0.15s ease;
}

.footer-rail-switch .btn-flip-front {
    position: relative;
    display: inline-flex;
    color: var(--toolbar-muted, #655a43);
}

.footer-rail-switch .btn-flip-back {
    display: none;
    background: var(--rail-checked-bg, var(--toolbar-active-bg));
    color: var(--rail-checked-text, var(--toolbar-active-text));
}

.footer-rail-switch.is-checked .btn-flip-front {
    display: none;
}
.footer-rail-switch.is-checked .btn-flip-back {
    display: inline-flex;
}
.footer-rail-switch.is-checked {
    border-color: var(--toolbar-active-border);
}

.footer-rail-switch .footer-rail-value {
    font-size: 12.5px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
}
.footer-rail-switch .footer-rail-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
.footer-rail-switch .svg-icon {
    width: 13px;
    height: 13px;
    stroke-width: 2.2;
}


/* Body-level floating tooltip: remains visible outside horizontal scrollers. */
.floating-tooltip {
    position: fixed;
    z-index: 20030;
    max-width: calc(100vw - 16px);
    padding: 4px 8px;
    background: var(--tooltip-bg, #2c2a29);
    color: var(--tooltip-text, #f9f6f0);
    font-size: 11px;
    font-weight: 600;
    line-height: 1.2;
    white-space: nowrap;
    border-radius: 5px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.22);
    pointer-events: none;
    animation: floatingTooltipIn 0.1s ease-out;
}
.floating-tooltip[hidden] {
    display: none;
}
@keyframes floatingTooltipIn {
    from { opacity: 0; transform: translateY(3px) scale(0.96); }
    to { opacity: 1; transform: translateY(0) scale(1); }
}

.share-font-toggle {
    display: inline-flex;
    align-items: center;
}
.share-font-trigger {
    max-width: 148px;
}
.share-font-trigger .share-font-current-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.share-font-dropdown .dropdown-menu {
    min-width: 230px;
    max-height: min(65vh, 420px);
    overflow-y: auto;
}
.share-font-item {
    display: flex;
    align-items: center;
    justify-content: space-between !important;
    gap: 8px;
    padding: 7px 10px;
    font-size: 13px;
}
.share-font-item-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.share-font-item-meta {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
    flex-shrink: 0;
}
.share-font-item-check {
    font-weight: bold;
    color: var(--accent-color, #0969da);
}
.share-font-switch {
    min-width: 62px;
    width: auto;
}
#share-font-selector .share-font-trigger.is-active,
#share-font-selector .footer-rail-switch {
    --rail-checked-bg: var(--toolbar-active-bg);
}
#language-selector .footer-rail-switch {
    --rail-checked-bg: var(--toolbar-active-bg);
    min-width: var(--toolbar-height);
    width: var(--toolbar-height);
    padding: 0;
}
#language-selector .footer-rail-switch .btn-flip-front,
#language-selector .footer-rail-switch .btn-flip-back {
    padding: 0;
    gap: 0;
}
#language-selector .footer-rail-switch .svg-icon {
    width: 15px;
    height: 15px;
}
.footer.footer-ide-edit #language-selector .footer-rail-switch {
    border-radius: 6px;
}
.autosave-rail-switch {
    min-width: 48px;
    --rail-checked-bg: var(--toolbar-active-bg);
}
.autosave-rail-switch[disabled],
.autosave-rail-switch.is-disabled {
    opacity: 0.65;
    cursor: pointer;
    pointer-events: auto;
}
#split-direction-selector .footer-rail-switch {
    min-width: 58px;
    width: auto;
    --rail-checked-bg: var(--toolbar-active-bg);
}
.preview-device-toggle {
    min-width: 68px;
    width: auto;
    --rail-checked-bg: var(--toolbar-active-bg);
}
.footer-select:hover {
    cursor: pointer;
}
.footer-select:focus-visible {
    outline: 2px solid var(--toolbar-accent);
    outline-offset: 1px;
}
.segmented-toggle {
    display: inline-flex;
    align-items: center;
    height: var(--toolbar-height);
    border: 1px solid var(--toolbar-border);
    border-radius: var(--toolbar-radius);
    background: var(--toolbar-bg);
    overflow: hidden;
}
.segmented-toggle-btn {
    min-width: 34px;
    height: calc(var(--toolbar-height) - 2px);
    padding: 0 8px;
    border: 0;
    border-right: 1px solid var(--toolbar-border);
    background: transparent;
    color: var(--toolbar-muted);
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    line-height: calc(var(--toolbar-height) - 2px);
    transition: background-color 0.15s ease, color 0.15s ease;
}
.segmented-toggle-btn:last-child {
    border-right: 0;
}
.segmented-toggle-btn:hover {
    background: var(--toolbar-bg-hover);
    color: var(--toolbar-text);
}
.segmented-toggle-btn.active {
    background: var(--toolbar-active-bg);
    color: var(--toolbar-active-text);
    box-shadow: inset 0 -2px 0 var(--toolbar-active-border);
}
.segmented-toggle-btn:focus-visible {
    position: relative;
    z-index: 1;
    outline: 2px solid var(--toolbar-accent);
    outline-offset: -2px;
}
.preview-device-toggle .segmented-toggle-btn {
    min-width: 48px;
}
.footer-label {
    font-size: 12px;
    color: var(--toolbar-muted);
    white-space: nowrap;
    margin-right: 4px;
}
.footer :is(button, a, label) {
    font-weight: 700;
}
.opt-button {
    height: var(--toolbar-height);
    min-width: var(--toolbar-height);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 0 10px;
    border: 1px solid var(--toolbar-border);
    border-radius: var(--toolbar-radius);
    background: var(--toolbar-bg);
    color: var(--toolbar-text);
    cursor: pointer;
    font-size: 12px;
    font-weight: 650;
    line-height: 1;
    text-decoration: none;
    transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease, transform 0.08s ease;
}
.opt-button:active,
.toolbar-icon-button:active {
    transform: scale(0.95);
}
.opt-button:hover,
.toolbar-icon-button:hover {
    background: var(--toolbar-bg-hover);
    border-color: var(--toolbar-accent);
}
.opt-button:focus-visible,
.toolbar-icon-button:focus-visible {
    outline: 2px solid var(--toolbar-accent);
    outline-offset: 1px;
}
.opt-button:disabled,
.toolbar-icon-button:disabled {
    cursor: not-allowed;
    color: var(--toolbar-muted);
    background: color-mix(in srgb, var(--toolbar-bg) 86%, var(--toolbar-text));
}
.opt-button-icon {
    width: var(--toolbar-height);
    padding: 0;
    font-size: 14px;
}
.toolbar-icon-button,
.toolbar-icon-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: var(--toolbar-height);
    width: var(--toolbar-height);
    min-width: var(--toolbar-height);
    padding: 0;
    font-size: 14px;
    box-sizing: border-box;
    border-radius: 4px;
    background: transparent;
    border: 1px solid var(--toolbar-border, #e2dacd);
    color: var(--toolbar-text, #2c2a29);
    transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.1s ease;
}
.toolbar-icon-button:hover,
.toolbar-icon-link:hover {
    background: var(--toolbar-bg-hover, #eae3d5);
    color: var(--toolbar-accent, #c8654b);
    border-color: var(--toolbar-accent, #c8654b);
}

.toolbar-button-label {
    display: none !important;
}

.footer.footer-ide-edit .toolbar-icon-button,
.footer.footer-ide-edit .toolbar-icon-link {
    width: auto;
    min-width: var(--toolbar-height);
    padding: 0 11px;
    gap: 6px;
    border-radius: 6px;
    font-size: 13px;
}
.footer.footer-ide-edit .toolbar-button-label {
    display: inline !important;
    font-size: 13px;
    font-weight: 600;
    line-height: 1;
    white-space: nowrap;
}
.footer.footer-ide-edit .toolbar-button-caret {
    font-size: 10px;
    opacity: 0.72;
    line-height: 1;
}
.footer.footer-ide-edit .command-palette-trigger {
    background: color-mix(in srgb, var(--toolbar-bg-hover, #fff0cc) 60%, var(--toolbar-bg, #fff9e8));
}

@media (min-width: 1180px) {
    .footer.footer-share-view .toolbar-icon-button,
    .footer.footer-share-view .toolbar-icon-link {
        width: auto;
        min-width: var(--toolbar-height);
        padding: 0 9px;
        gap: 5px;
        border-radius: 6px;
        font-size: 12px;
    }
    .footer.footer-share-view .toolbar-button-label {
        display: inline !important;
        font-size: 12px;
        font-weight: 600;
        line-height: 1;
        white-space: nowrap;
    }
}

.copy-button-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 14px;
}
.copy-button-icon-success { display: none; }
.copy-md-button.copy-success {
    color: var(--toolbar-success, #1a7f37);
    border-color: var(--toolbar-success, #1a7f37);
    background: color-mix(in srgb, var(--toolbar-success, #1a7f37) 12%, var(--toolbar-bg, #fff));
}
.copy-md-button.copy-success .copy-button-icon-default { display: none; }
.copy-md-button.copy-success .copy-button-icon-success { display: inline-flex; }
.copy-md-button.copy-success .toolbar-button-label { color: var(--toolbar-success, #1a7f37); }
.copy-md-button.copy-success .copy-button-icon-success .svg-icon {
    animation: copy-check-pop 240ms ease-out;
}
@keyframes copy-check-pop {
    0% { transform: scale(0.55); opacity: 0.25; }
    70% { transform: scale(1.16); opacity: 1; }
    100% { transform: scale(1); opacity: 1; }
}
.opt-button-accent {
    color: var(--toolbar-accent);
}
.opt-button-accent:hover {
    border-color: var(--toolbar-accent);
    background: var(--toolbar-bg-active);
}
.toolbar-danger-button {
    color: var(--toolbar-danger);
}
.toolbar-danger-button:hover {
    border-color: var(--toolbar-danger);
    background: var(--toolbar-danger-bg-hover);
}
.toolbar-active-button {
    border-color: var(--toolbar-primary-border);
    background: var(--toolbar-primary-bg);
    color: var(--toolbar-primary-text);
}
.opt-switcher {
    height: var(--toolbar-height);
    display: inline-flex;
    align-items: center;
    gap: 7px;
    cursor: pointer;
    padding: 0 8px;
    border: 1px solid var(--toolbar-border);
    border-radius: var(--toolbar-radius);
    background: var(--toolbar-bg);
    color: var(--toolbar-muted);
    font-size: 12px;
    font-weight: 650;
}
.opt-switcher:hover {
    background: var(--toolbar-bg-hover);
}
.opt-switcher input { display: none; }
.opt-switcher .slider {
    width: 32px;
    height: 16px;
    background: #d8dee4;
    border-radius: 16px;
    position: relative;
    transition: background 0.16s ease;
}
.opt-switcher .slider:before {
    content: "";
    position: absolute;
    height: 12px;
    width: 12px;
    left: 2px;
    bottom: 2px;
    background: white;
    border-radius: 50%;
    transition: transform 0.16s ease;
    box-shadow: 0 1px 2px rgba(31, 35, 40, 0.25);
}
.opt-switcher input:checked + .slider { background: var(--toolbar-success); }
.opt-switcher input:checked + .slider:before { transform: translateX(16px); }
.opt-share-link {
    height: var(--toolbar-height);
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 0 4px 0 8px;
    border: 1px solid #9be9a8;
    border-radius: var(--toolbar-radius);
    background: #dafbe1;
}
.publish-status {
    color: #116329;
    font-size: 12px;
    font-weight: 650;
    line-height: 1;
}
.share-url-link {
    min-width: 0;
    height: calc(var(--toolbar-height) - 2px);
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 0 10px;
    border-radius: calc(var(--toolbar-radius) - 1px);
    background: rgba(255, 255, 255, 0.65);
    color: var(--toolbar-accent);
    font-size: 12px;
    font-weight: 650;
    text-decoration: none;
}
.share-url-link:hover {
    background: #fff;
    text-decoration: none;
}
.public-index-btn {
    min-width: 68px;
    padding: 0 8px;
    font-size: 11px;
}
.share-font-toggle .segmented-toggle-btn {
    min-width: 28px;
    padding: 0 7px;
}
.share-history-trigger,
.note-history-trigger {
    color: var(--toolbar-accent);
}
.share-history-trigger:hover,
.note-history-trigger:hover {
    border-color: #8cbbf7;
    background: #ddf4ff;
}
.toolbar-icon-link,
.github-link,
.doc-link {
    height: var(--toolbar-height);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 0 8px;
    border: 1px solid transparent;
    border-radius: var(--toolbar-radius);
    color: var(--toolbar-text);
    text-decoration: none;
    font-size: 13px;
    font-weight: 650;
}
.toolbar-icon-link {
    width: auto;
    min-width: var(--toolbar-height);
    padding: 1px 7px;
    border: 1px solid transparent;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1px;
    font-size: 14px;
}
.toolbar-icon-link:hover {
    border-color: var(--toolbar-border);
    background: var(--toolbar-bg-hover);
}
.ui-theme-toggle-btn .ui-theme-icon-sun {
    display: none;
}
.ui-theme-toggle-btn .ui-theme-icon-moon {
    display: inline-flex;
}
.ui-theme-toggle-btn.is-dark .ui-theme-icon-sun {
    display: inline-flex;
}
.ui-theme-toggle-btn.is-dark .ui-theme-icon-moon {
    display: none;
}
.sr-only,
.visually-hidden-file-input {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
}
.share-history-content {
    position: fixed;
    right: 24px;
    bottom: 76px;
    z-index: 1001;
    width: min(440px, calc(100vw - 32px));
    max-height: min(520px, calc(100dvh - 112px));
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px;
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 12px;
    background: var(--modal-bg, #fff);
    color: var(--modal-text, #24292f);
    box-shadow: 0 18px 44px rgba(0, 0, 0, 0.25);
}
.share-history-content h2 {
    margin: 0 28px 0 0;
    font-size: 17px;
    line-height: 1.35;
    color: var(--modal-text, #24292f);
}
.share-history-close {
    position: absolute;
    top: 10px;
    right: 12px;
    border: 0;
    background: transparent;
    color: var(--modal-muted, #6e7781);
    cursor: pointer;
    font-size: 18px;
    transition: color 0.15s ease;
}
.share-history-close:hover {
    color: var(--modal-text, #24292f);
}
.share-history-tabs {
    display: flex;
    padding: 3px;
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 8px;
    background: var(--modal-surface, #f6f8fa);
}
.share-history-tab {
    flex: 1;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--modal-muted, #57606a);
    cursor: pointer;
    font-size: 13px;
    font-weight: 700;
    padding: 7px 10px;
    transition: background 0.15s ease, color 0.15s ease;
}
.share-history-tab.active {
    background: var(--toolbar-layout-bg, #24292f);
    color: #fff;
}
.share-history-list {
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
}
.share-history-empty {
    margin: 8px 0 4px;
    color: var(--modal-muted, #6e7781);
    font-size: 13px;
    line-height: 1.6;
}
.share-history-item {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 6px 10px;
    padding: 10px;
    border: 1px solid var(--modal-border, #d8dee4);
    border-radius: 8px;
    background: var(--modal-surface, #fff);
}
.share-history-link {
    min-width: 0;
    color: var(--modal-accent, #0969da);
    font-size: 13px;
    font-weight: 700;
    line-height: 1.4;
    overflow: hidden;
    text-decoration: none;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.share-history-link:hover {
    text-decoration: underline;
}
.share-history-meta {
    grid-column: 1 / -1;
    color: var(--modal-muted, #6e7781);
    font-size: 11px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.share-history-copy {
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 6px;
    background: var(--modal-surface, #f6f8fa);
    color: var(--modal-text, #24292f);
    cursor: pointer;
    font-size: 12px;
    padding: 4px 8px;
    transition: background 0.15s ease, border-color 0.15s ease;
}
.share-history-copy:hover {
    background: var(--modal-surface-hover, #eef1f4);
}
.note-history-content {
    position: fixed;
    right: 24px;
    bottom: 76px;
    z-index: 1001;
    width: min(920px, calc(100vw - 32px));
    max-height: min(680px, calc(100dvh - 112px));
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px;
    border: 1px solid var(--modal-border, #d0d7de);
    border-radius: 12px;
    background: var(--modal-bg, #fff);
    color: var(--modal-text, #24292f);
    box-shadow: 0 18px 44px rgba(0, 0, 0, 0.3);
}
.note-history-content h2 {
    margin: 0 28px 0 0;
    font-size: 17px;
    line-height: 1.35;
    color: var(--modal-text, #24292f);
}
.note-history-close {
    position: absolute;
    top: 10px;
    right: 12px;
    border: 0;
    background: transparent;
    color: var(--modal-muted, #6e7781);
    cursor: pointer;
    font-size: 18px;
    transition: color 0.15s ease;
}
.note-history-close:hover {
    color: var(--modal-text, #24292f);
}
.note-history-toolbar {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
}
.note-history-render-toggle {
    margin-right: auto;
}
.note-history-layout {
    min-height: 0;
    display: grid;
    grid-template-columns: minmax(220px, 280px) minmax(0, 1fr);
    gap: 12px;
    flex: 1;
}
.note-history-list {
    min-height: 0;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-right: 4px;
}
.note-history-entry {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 10px;
    border: 1px solid var(--modal-border, #d8dee4);
    border-radius: 8px;
    background: var(--modal-surface, #fff);
    color: var(--modal-text, #24292f);
    cursor: pointer;
    text-align: left;
    transition: border-color 0.15s ease, background 0.15s ease;
}
.note-history-entry:hover {
    border-color: var(--modal-accent, #0969da);
    background: var(--modal-surface-hover, #f6f8fa);
}
.note-history-entry.active {
    border-color: var(--modal-accent, #0969da);
    background: var(--modal-surface-active, #edf4ff);
}
.note-history-entry-title {
    color: var(--modal-accent, #0969da);
    font-size: 13px;
    font-weight: 700;
    line-height: 1.45;
}
.note-history-entry-preview {
    color: var(--modal-muted, #57606a);
    font-size: 12px;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.note-history-entry-meta {
    color: var(--modal-muted, #6e7781);
    font-size: 11px;
    line-height: 1.4;
}
.note-history-viewer {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    border: 1px solid var(--modal-border, #d8dee4);
    border-radius: 10px;
    background: var(--modal-surface, #f6f8fa);
    overflow: hidden;
}
.note-history-viewer-header {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px 14px;
    border-bottom: 1px solid var(--modal-border, #d8dee4);
    background: var(--modal-surface, #fff);
}
.note-history-viewer-header strong {
    color: var(--modal-text, #24292f);
    font-size: 13px;
    line-height: 1.45;
}
.note-history-viewer-header span {
    color: var(--modal-muted, #6e7781);
    font-size: 11px;
    line-height: 1.4;
}
.note-history-body {
    min-height: 0;
    flex: 1;
    overflow: auto;
    padding: 14px;
    background: var(--modal-bg, #fff);
    color: var(--modal-text, #24292f);
    font-size: 13px;
    line-height: 1.65;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}
.note-history-body.markdown-body {
    white-space: normal;
}
html[data-ui-theme="dark"] .note-history-body.markdown-body,
[data-ui-theme="dark"] .note-history-body.markdown-body {
    background: #1e293b;
    color: #f1f5f9;
}
html[data-ui-theme="dark"] .note-history-body.markdown-body h1,
html[data-ui-theme="dark"] .note-history-body.markdown-body h2,
html[data-ui-theme="dark"] .note-history-body.markdown-body h3,
[data-ui-theme="dark"] .note-history-body.markdown-body h1,
[data-ui-theme="dark"] .note-history-body.markdown-body h2,
[data-ui-theme="dark"] .note-history-body.markdown-body h3 {
    color: #f1f5f9;
}
html[data-ui-theme="dark"] .note-history-body.markdown-body code,
[data-ui-theme="dark"] .note-history-body.markdown-body code {
    background: #0f172a;
    color: #f87171;
}
html[data-ui-theme="dark"] .note-history-body.markdown-body pre,
[data-ui-theme="dark"] .note-history-body.markdown-body pre {
    background: #0f172a;
    color: #f8fafc;
}
html[data-ui-theme="dark"] .note-history-body.markdown-body blockquote,
[data-ui-theme="dark"] .note-history-body.markdown-body blockquote {
    background: #0f172a;
    color: #94a3b8;
    border-left-color: #38bdf8;
}
.note-history-status {
    color: var(--modal-muted, #6e7781);
}
.note-history-status.error {
    color: #cf222e;
}
@media (max-width: 860px) {
    .note-history-layout {
        grid-template-columns: 1fr;
    }
    .note-history-list {
        max-height: 220px;
    }
}
@media (max-width: 640px) {
    .share-history-content,
    .note-history-content {
        right: 12px;
        left: 12px;
        bottom: 68px;
        width: auto;
        max-height: calc(100dvh - 92px);
        padding: 14px;
    }
    .note-history-toolbar > * {
        width: 100%;
    }
}
.share-back-to-top {
    position: fixed;
    right: 22px;
    bottom: 78px;
    z-index: 130;
    width: 38px;
    height: 38px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(208, 215, 222, 0.92);
    border-radius: 999px;
    background: rgba(36, 41, 47, 0.86);
    color: #fff;
    cursor: pointer;
    font-size: 20px;
    line-height: 1;
    opacity: 0;
    pointer-events: none;
    transform: translateY(8px);
    transition: opacity 0.18s ease, transform 0.18s ease, background 0.18s ease;
    box-shadow: 0 10px 24px rgba(31, 35, 40, 0.18);
}
.share-back-to-top:hover {
    background: rgba(9, 105, 218, 0.92);
}
.share-back-to-top.visible {
    opacity: 1;
    pointer-events: auto;
    transform: translateY(0);
}
.opt,
.share-footer-actions,
.footer-spacer,
.footer-controls {
    display: contents;
}

.preview-pane {
    flex: 1;
    min-width: 0;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--workspace-surface, #ffffff);
    position: relative;
}

body.ide-single-bar #editor-status,
body.ide-single-bar .editor-publication-status {
    display: none !important;
}

.preview-pane > .contents {
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
}

.editor-publication-status {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    height: 32px;
    min-height: 32px;
    padding: 2px 8px;
    border-top: 1px solid var(--status-border);
    border-bottom: none;
    background: var(--status-bg);
    color: var(--status-text);
    font: 12px/1.35 var(--editor-font-family);
    white-space: nowrap;
    overflow: hidden;
    box-sizing: border-box;
}
.publication-status-main,
.publication-share-details,
.publication-metrics {
    display: flex;
    align-items: center;
    min-width: 0;
    gap: 8px;
}
.publication-status-main {
    flex: 1 1 auto;
    overflow: hidden;
}
.publication-share-details {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 6px;
}
.publication-state {
    flex: 0 0 auto;
    padding: 3px 8px;
    border-radius: 999px;
    background: var(--status-muted-bg);
    color: var(--status-muted-text);
    font-weight: 700;
}
.publication-state.is-published {
    background: var(--status-success-bg);
    color: var(--status-success-text);
}
.publication-label,
#publication-share-url {
    display: none !important;
}
.publication-share-page-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 24px;
    width: 24px;
    min-width: 24px;
    min-height: 24px;
    padding: 0;
    border: 1px solid var(--status-border);
    border-radius: 6px;
    background: var(--status-control-bg);
    color: var(--status-link, var(--toolbar-accent));
    cursor: pointer;
    text-decoration: none;
    line-height: 1;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
}
.publication-share-page-btn:hover {
    background: var(--status-control-bg-hover, var(--status-muted-bg));
    color: var(--status-link, var(--toolbar-accent));
}
.publication-share-page-btn:active {
    transform: scale(0.92);
}
.publication-share-page-btn:focus-visible {
    outline: 2px solid var(--status-link);
    outline-offset: 2px;
}
.publication-share-page-btn .svg-icon {
    width: 13px;
    height: 13px;
    margin: 0;
}
@media (prefers-reduced-motion: reduce) {
    .publication-share-page-btn {
        animation: none !important;
    }
}
.publication-icon-button,
.publication-index-button,
.publication-present-btn,
.publication-book-btn {
    min-height: 24px;
    border: 1px solid var(--status-border);
    border-radius: 6px;
    background: var(--status-control-bg);
    color: var(--status-strong);
    cursor: pointer;
    font: inherit;
}
.publication-present-btn {
    height: 24px;
    padding: 0 8px;
    font-size: 11px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    line-height: 1;
    font-weight: 600;
}
.publication-present-btn:hover {
    background: var(--status-control-bg-hover, var(--status-muted-bg));
    color: var(--status-link, var(--toolbar-accent));
}
.publication-present-btn .svg-icon {
    width: 12px;
    height: 12px;
}
.publication-icon-button {
    width: 24px;
    height: 24px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
    transition: all 0.15s ease;
}
.publication-icon-button:hover {
    background: var(--status-control-bg-hover, var(--status-muted-bg));
    color: var(--status-link, var(--toolbar-accent));
}
.publication-icon-button:active {
    transform: scale(0.92);
}
.publication-icon-button .svg-icon {
    width: 13px;
    height: 13px;
    margin: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
.publication-index-button { padding: 3px 8px; }
.publication-index-button.is-indexed {
    border-color: var(--status-success-border);
    background: var(--status-success-bg);
    color: var(--status-success-text);
}
.publication-icon-button:focus-visible,
.publication-index-button:focus-visible,
#publication-share-url:focus-visible {
    outline: 2px solid var(--status-link);
    outline-offset: 2px;
}
.publication-metrics {
    flex: 0 0 auto;
    color: var(--status-muted);
}
.publication-metrics span + span {
    padding-left: 8px;
    border-left: 1px solid var(--status-border);
}
.publication-metrics strong,
.publication-metrics time {
    color: var(--status-strong);
    font-weight: 700;
}
.publication-metrics .note-history-trigger {
    cursor: pointer;
    transition: color 0.15s ease;
}
.publication-metrics .note-history-trigger:hover strong {
    text-decoration: underline;
}
.publication-pending-hint {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
[hidden] { display: none !important; }

.reading-progress-host { position: relative; }
.reading-progress {
    position: absolute;
    top: 18px;
    left: 8px;
    z-index: 15;
    display: grid;
    justify-items: center;
    gap: 5px;
    color: rgba(87, 96, 106, 0.82);
    opacity: 0.72;
    transition: opacity 0.16s ease;
}
.reading-progress:hover,
.reading-progress:focus-within,
.reading-progress.is-drawer-open,
.reading-progress.is-pinned { opacity: 1; }
.reading-progress.is-hidden { display: none; }
.reading-progress.has-drawer::after {
    content: '';
    position: absolute;
    left: 100%;
    top: -24px;
    bottom: -24px;
    width: 16px;
    pointer-events: auto;
}
.reading-progress-toggle-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    align-self: center;
    width: 22px;
    height: 22px;
    padding: 0;
    margin-bottom: 3px;
    border: none;
    border-radius: 5px;
    background: transparent;
    color: inherit;
    opacity: 0.75;
    cursor: pointer;
    transition: opacity 0.15s ease, background 0.15s ease, color 0.15s ease;
}
.reading-progress-toggle-btn:hover {
    opacity: 1;
    background: rgba(140, 149, 159, 0.2);
    color: var(--accent-color, #2563eb);
}
.reading-progress.is-drawer-open .reading-progress-toggle-btn,
.reading-progress.is-pinned .reading-progress-toggle-btn {
    opacity: 1;
    color: var(--accent-color, #2563eb);
    background: rgba(140, 149, 159, 0.2);
}
.reading-progress-toggle-btn .svg-icon {
    width: 15px;
    height: 15px;
}
.reading-progress-track {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    align-self: center;
    width: 32px;
    min-height: 180px;
    max-height: min(76vh, 680px);
    padding: 6px 0;
    background: transparent;
    border: none;
    box-shadow: none;
    cursor: default;
    overflow-y: auto;
    overflow-x: visible;
    scrollbar-width: none;
}
.reading-progress-track::-webkit-scrollbar {
    display: none;
}
.reading-progress-track:focus-visible { outline: 2px solid var(--theme-accent, #0969da); outline-offset: 2px; }

/* In Notion-style outline, sliding indicator is hidden */
.reading-progress-indicator {
    display: none !important;
}

.reading-progress-markers {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(7px, 1.8vh, 14px);
    width: 100%;
    padding: 2px 0;
    pointer-events: auto;
    flex-shrink: 0;
}

/* Notion-style Hierarchical Milestone Dots (層級圓點) */
.reading-progress-marker {
    position: relative;
    display: block;
    border-radius: 50%;
    background: var(--progress-marker-color, rgba(55, 53, 47, 0.22));
    border: none;
    padding: 0;
    margin: 0;
    cursor: pointer;
    flex-shrink: 0;
    transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    transform-origin: center center;
    -webkit-appearance: none;
    appearance: none;
    outline: none;
}

/* Invisible hit box expansion for comfortable clicking and hovering (kissing without overlap) */
.reading-progress-marker::before {
    content: "";
    position: absolute;
    top: -3.5px;
    bottom: -3.5px;
    left: -10px;
    right: -10px;
}

/* Hierarchical dot sizes per heading level */
.reading-progress-marker.is-level-1 {
    width: 7px;
    height: 7px;
    border-radius: 50%;
}
.reading-progress-marker.is-level-2 {
    width: 5.5px;
    height: 5.5px;
    border-radius: 50%;
}
.reading-progress-marker.is-level-3 {
    width: 4px;
    height: 4px;
    border-radius: 50%;
}
.reading-progress-marker.is-level-4 {
    width: 3.5px;
    height: 3.5px;
    border-radius: 50%;
}
.reading-progress-marker.is-level-5,
.reading-progress-marker.is-level-6 {
    width: 3px;
    height: 3px;
    border-radius: 50%;
}

/* Major and minor fallbacks */
.reading-progress-marker.is-heading-major:not([class*="is-level-"]) {
    width: 6px;
    height: 6px;
    border-radius: 50%;
}
.reading-progress-marker.is-heading-minor:not([class*="is-level-"]) {
    width: 4px;
    height: 4px;
    border-radius: 50%;
}

/* Dark mode inactive milestone dots */
[data-ui-theme="dark"] .reading-progress-marker {
    background: var(--progress-marker-color, rgba(245, 235, 212, 0.25));
}

/* Hover and Focus-visible states */
.reading-progress-marker:hover {
    transform: scale(1.3);
    background: var(--theme-accent, #111111);
}
.reading-progress-marker:focus-visible {
    transform: scale(1.3);
    background: var(--theme-accent, #111111);
    box-shadow: 0 0 0 2px var(--progress-control-bg, #fff9e8), 0 0 0 4px var(--theme-accent, #111111);
}
[data-ui-theme="dark"] .reading-progress-marker:hover {
    transform: scale(1.3);
    background: var(--theme-accent, #ffb010);
}
[data-ui-theme="dark"] .reading-progress-marker:focus-visible {
    transform: scale(1.3);
    background: var(--theme-accent, #ffb010);
    box-shadow: 0 0 0 2px var(--progress-control-bg, #1a2430), 0 0 0 4px var(--theme-accent, #ffb010);
}

/* Active reading section */
.reading-progress-marker.is-active {
    background: var(--theme-accent, #111111);
    opacity: 1;
    transform: scale(1.4);
    box-shadow: 0 0 0 2.5px color-mix(in srgb, var(--theme-accent, #111111) 25%, transparent), 0 0 8px var(--theme-accent, #111111);
}
[data-ui-theme="dark"] .reading-progress-marker.is-active {
    background: var(--theme-accent, #ffb010);
    box-shadow: 0 0 0 2.5px color-mix(in srgb, var(--theme-accent, #ffb010) 35%, transparent), 0 0 8px rgba(255, 176, 16, 0.45);
}

/* Notion-style Floating Title Tooltip */
.reading-progress-tooltip {
    position: absolute;
    left: calc(100% + 10px);
    top: 50%;
    transform: translateY(-50%) translateX(-4px);
    padding: 4px 9px;
    border-radius: 6px;
    background: var(--footer-bg, #fff9e8);
    color: var(--footer-text, #2b251a);
    border: 1px solid var(--footer-border, #ddc58b);
    font: 500 11.5px/1.3 var(--editor-font-family);
    white-space: nowrap;
    max-width: 280px;
    overflow: hidden;
    text-overflow: ellipsis;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2), 0 1px 3px rgba(0, 0, 0, 0.1);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
    transition: opacity 0.14s cubic-bezier(0.16, 1, 0.3, 1),
                transform 0.14s cubic-bezier(0.16, 1, 0.3, 1),
                visibility 0.14s ease;
    z-index: 70;
}
[data-ui-theme="dark"] .reading-progress-tooltip {
    background: #1a2430;
    border-color: #2e3d4e;
    color: #f5ebd4;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
}
.reading-progress-tooltip::before {
    content: "";
    position: absolute;
    right: 100%;
    top: 50%;
    transform: translateY(-50%);
    border-width: 4px;
    border-style: solid;
    border-color: transparent var(--footer-bg, #fff9e8) transparent transparent;
}
[data-ui-theme="dark"] .reading-progress-tooltip::before {
    border-color: transparent #1a2430 transparent transparent;
}
.reading-progress-marker:hover .reading-progress-tooltip,
.reading-progress-marker:focus-visible .reading-progress-tooltip,
.reading-progress-tooltip.is-visible {
    opacity: 1;
    visibility: visible;
    transform: translateY(-50%) translateX(0);
}

/* Remove ugly bottom 1%..100% and 7/7 numbers */
.reading-progress-value {
    display: none !important;
}

body.share-view .reading-progress {
    position: fixed;
    top: 50%;
    transform: translateY(-50%);
    left: 8px;
    z-index: 45;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    transition: opacity 0.2s ease, left 0.2s ease;
    opacity: 0.94;
}
body.share-view .reading-progress:hover,
body.share-view .reading-progress:focus-within,
body.share-view .reading-progress.is-drawer-open,
body.share-view .reading-progress.is-pinned {
    opacity: 1;
}
body.share-view .reading-progress-track {
    width: 32px;
}

body.share-view .reading-progress-toggle-btn {
    align-self: center;
    width: 24px;
    height: 24px;
    margin-bottom: 2px;
    border-radius: 6px;
    background: var(--progress-control-bg, #fff9e8);
    border: 1px solid var(--progress-control-border, #ddc58b);
    color: var(--footer-text, #2b251a);
    box-shadow: var(--progress-control-shadow, 0 1px 3px rgba(0, 0, 0, 0.08));
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s ease;
}
[data-ui-theme="dark"] body.share-view .reading-progress-toggle-btn {
    background: var(--footer-bg, #131b24);
    border-color: var(--footer-border, #2e3d4e);
    color: var(--footer-text, #f5ebd4);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}
body.share-view .reading-progress-toggle-btn:hover {
    background: var(--footer-bg-hover, #fff0cc);
    color: var(--theme-accent, #0969da);
}
[data-ui-theme="dark"] body.share-view .reading-progress-toggle-btn:hover {
    background: #1c2532;
    color: var(--theme-accent, #ffb010);
}
body.share-view .reading-progress-toggle-btn .svg-icon {
    width: 15px;
    height: 15px;
}
body.share-view .reading-progress-value {
    display: none !important;
}
@media (prefers-color-scheme: dark) {
    html[data-ui-theme="auto"] body.share-view .reading-progress-toggle-btn,
    html:not([data-ui-theme]) body.share-view .reading-progress-toggle-btn {
        background: var(--footer-bg, #131b24);
        border-color: var(--footer-border, #2e3d4e);
        color: var(--footer-text, #f5ebd4);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    }
    html[data-ui-theme="auto"] .reading-progress-marker,
    html:not([data-ui-theme]) .reading-progress-marker {
        background: var(--progress-marker-color, rgba(245, 235, 212, 0.25));
    }
    html[data-ui-theme="auto"] .reading-progress-marker:hover,
    html[data-ui-theme="auto"] .reading-progress-marker:focus-visible,
    html:not([data-ui-theme]) .reading-progress-marker:hover,
    html:not([data-ui-theme]) .reading-progress-marker:focus-visible {
        transform: scale(1.3);
        background: var(--theme-accent, #ffb010);
    }
    html[data-ui-theme="auto"] .reading-progress-marker.is-active,
    html:not([data-ui-theme]) .reading-progress-marker.is-active {
        background: var(--theme-accent, #ffb010);
        box-shadow: 0 0 0 2.5px color-mix(in srgb, var(--theme-accent, #ffb010) 35%, transparent), 0 0 8px rgba(255, 176, 16, 0.45);
    }
    html[data-ui-theme="auto"] .reading-progress-tooltip,
    html:not([data-ui-theme]) .reading-progress-tooltip {
        background: #1a2430;
        border-color: #2e3d4e;
        color: #f5ebd4;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
    }
    html[data-ui-theme="auto"] .reading-progress-tooltip::before,
    html:not([data-ui-theme]) .reading-progress-tooltip::before {
        border-color: transparent #1a2430 transparent transparent;
    }
}
body:not(.share-view) .preview-pane .reading-progress {
    top: 50%;
    transform: translateY(-50%);
}
.reading-toc-drawer {
    position: absolute;
    left: calc(100% + 8px);
    top: 50%;
    transform: translateY(-50%) translateX(-8px);
    width: 260px;
    max-height: min(540px, calc(100vh - 120px));
    display: flex;
    flex-direction: column;
    border-radius: 12px;
    border: 1px solid var(--footer-border, #ddc58b);
    background: var(--footer-bg, #fff9e8);
    color: var(--footer-text, #2b251a);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.14), 0 2px 6px rgba(0, 0, 0, 0.06);
    opacity: 0;
    pointer-events: none;
    visibility: hidden;
    transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1),
                transform 0.22s cubic-bezier(0.16, 1, 0.3, 1),
                visibility 0.22s ease;
    z-index: 60;
    text-align: left;
    overflow: hidden;
}
.reading-progress.is-drawer-open .reading-toc-drawer {
    opacity: 1;
    pointer-events: auto;
    visibility: visible;
    transform: translateY(-50%) translateX(0);
}
@media (min-width: 1024px) {
    /* When pinned on desktop, seamlessly transform into full-height sidebar and hide the floating rail */
    body.share-view.is-toc-pinned .reading-progress {
        top: 0 !important;
        bottom: 0 !important;
        left: 0 !important;
        transform: none !important;
        pointer-events: none;
    }

    body.share-view.is-toc-pinned .reading-progress-track,
    body.share-view.is-toc-pinned .reading-progress-toggle-btn,
    body.share-view.is-toc-pinned .reading-progress-value {
        opacity: 0 !important;
        pointer-events: none !important;
        visibility: hidden !important;
    }

    body.share-view.is-toc-pinned .reading-toc-drawer {
        position: fixed;
        top: 0;
        bottom: 48px;
        left: 0;
        width: 280px;
        height: auto;
        max-height: none;
        transform: none !important;
        opacity: 1 !important;
        pointer-events: auto !important;
        visibility: visible !important;
        border-radius: 0;
        border-top: none;
        border-bottom: none;
        border-left: none;
        border-right: 1px solid var(--footer-border, #ddc58b);
        box-shadow: 2px 0 16px rgba(0, 0, 0, 0.04);
        background: var(--footer-bg, #fff9e8);
        color: var(--footer-text, #2b251a);
        z-index: 50;
    }
    [data-ui-theme="dark"] body.share-view.is-toc-pinned .reading-toc-drawer {
        background: var(--footer-bg, #131b24);
        border-right-color: var(--footer-border, #2e3d4e);
        color: var(--footer-text, #f5ebd4);
        box-shadow: 2px 0 16px rgba(0, 0, 0, 0.35);
    }
    body.share-view.is-toc-pinned .reading-toc-header {
        padding: 12px 14px;
        height: 48px;
        box-sizing: border-box;
    }
    body.share-view.is-toc-pinned .reading-toc-body {
        max-height: none;
        flex: 1 1 auto;
        overflow-y: auto;
    }
}
[data-ui-theme="dark"] .reading-toc-drawer {
    background: var(--footer-bg, #131b24);
    border-color: var(--footer-border, #2e3d4e);
    color: var(--footer-text, #f5ebd4);
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.35);
}
.reading-toc-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-bottom: 1px solid var(--footer-border, #ddc58b);
    font-size: 13px;
    font-weight: 600;
    color: var(--footer-text, #2b251a);
    user-select: none;
    gap: 8px;
}
[data-ui-theme="dark"] .reading-toc-header {
    border-bottom-color: var(--footer-border, #2e3d4e);
    color: var(--footer-text, #f5ebd4);
}
.reading-toc-header-title {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
}
.reading-toc-header-icon {
    display: inline-flex;
    align-items: center;
    color: var(--toolbar-muted, #655a43);
}
[data-ui-theme="dark"] .reading-toc-header-icon {
    color: var(--toolbar-muted, #ad9f88);
}
.reading-toc-header-icon .svg-icon {
    width: 15px;
    height: 15px;
}
.reading-toc-heading-text {
    font-weight: 600;
    white-space: nowrap;
}
.reading-toc-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 1px 7px;
    font-size: 11px;
    font-weight: 600;
    border-radius: 999px;
    background: var(--toolbar-bg-hover, rgba(140, 149, 159, 0.16));
    color: var(--footer-text, #2b251a);
    border: 1px solid var(--footer-border, #ddc58b);
}
[data-ui-theme="dark"] .reading-toc-badge {
    background: var(--toolbar-bg-hover, #1c2532);
    color: var(--footer-text, #f5ebd4);
    border-color: var(--footer-border, #2e3d4e);
}
.reading-toc-header-actions {
    display: flex;
    align-items: center;
    gap: 3px;
    flex-shrink: 0;
}
.reading-toc-action-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 0;
    border: 1px solid transparent;
    border-radius: 5px;
    background: transparent;
    color: var(--toolbar-muted, #655a43);
    cursor: pointer;
    transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}
.reading-toc-action-btn:hover {
    background: var(--toolbar-bg-hover, rgba(140, 149, 159, 0.18));
    color: var(--footer-text, #2b251a);
    border-color: var(--footer-border, #ddc58b);
}
.reading-toc-action-btn.is-active {
    color: var(--toolbar-accent, #a9471d);
    background: var(--toolbar-bg-active, rgba(255, 176, 16, 0.24));
    border-color: var(--toolbar-active-border, var(--toolbar-accent, #a9471d));
}
[data-ui-theme="dark"] .reading-toc-action-btn {
    color: var(--toolbar-muted, #ad9f88);
}
[data-ui-theme="dark"] .reading-toc-action-btn:hover {
    background: var(--toolbar-bg-hover, #1c2532);
    color: var(--footer-text, #f5ebd4);
    border-color: var(--footer-border, #2e3d4e);
}
[data-ui-theme="dark"] .reading-toc-action-btn.is-active {
    color: var(--toolbar-accent, #ffb010);
    background: var(--toolbar-bg-active, rgba(255, 176, 16, 0.24));
    border-color: var(--toolbar-active-border, #ffb010);
}
.reading-toc-action-btn .svg-icon {
    width: 14px;
    height: 14px;
}
.reading-toc-body {
    flex: 1;
    overflow-y: auto;
    padding: 8px 6px;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--footer-border, #ddc58b) transparent;
}
.reading-toc-body::-webkit-scrollbar {
    width: 5px;
}
.reading-toc-body::-webkit-scrollbar-thumb {
    background: var(--footer-border, #ddc58b);
    border-radius: 4px;
}
[data-ui-theme="dark"] .reading-toc-body::-webkit-scrollbar-thumb {
    background: var(--footer-border, #2e3d4e);
}
.reading-toc-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
}
.reading-toc-item {
    display: flex;
    align-items: center;
    padding: 6px 10px;
    border-radius: 6px;
    color: var(--footer-text, #2b251a);
    text-decoration: none;
    font-size: 13px;
    line-height: 1.45;
    transition: background 0.12s ease, color 0.12s ease;
    cursor: pointer;
}
[data-ui-theme="dark"] .reading-toc-item {
    color: var(--footer-text, #f5ebd4);
}
.reading-toc-item:hover {
    background: var(--toolbar-bg-hover, rgba(140, 149, 159, 0.14));
    color: var(--footer-text, #2b251a);
}
[data-ui-theme="dark"] .reading-toc-item:hover {
    background: var(--toolbar-bg-hover, #1c2532);
    color: var(--footer-text, #f5ebd4);
}
.reading-toc-item.is-active {
    background: var(--toolbar-bg-active, rgba(255, 176, 16, 0.24));
    color: var(--toolbar-active-text, #17324d);
    font-weight: 600;
}
[data-ui-theme="dark"] .reading-toc-item.is-active {
    background: var(--toolbar-bg-active, rgba(255, 176, 16, 0.24));
    color: var(--toolbar-accent, #ffb010);
    font-weight: 600;
}
.reading-toc-item[data-level="1"] {
    font-weight: 600;
    font-size: 13.5px;
    padding-left: 10px;
}
.reading-toc-item[data-level="2"] {
    font-weight: 500;
    font-size: 13px;
    padding-left: 20px;
}
.reading-toc-item[data-level="3"] {
    font-size: 12.5px;
    padding-left: 30px;
    color: var(--toolbar-muted, #75635d);
}
[data-ui-theme="dark"] .reading-toc-item[data-level="3"] {
    color: var(--toolbar-muted, #b8aaa3);
}
.reading-toc-item[data-level="4"] {
    font-size: 12px;
    padding-left: 40px;
    color: var(--toolbar-muted, #75635d);
}
[data-ui-theme="dark"] .reading-toc-item[data-level="4"] {
    color: var(--toolbar-muted, #b8aaa3);
}
.reading-toc-item[data-level="5"],
.reading-toc-item[data-level="6"] {
    font-size: 11.5px;
    padding-left: 50px;
    color: var(--toolbar-muted, #75635d);
}
[data-ui-theme="dark"] .reading-toc-item[data-level="5"],
[data-ui-theme="dark"] .reading-toc-item[data-level="6"] {
    color: var(--toolbar-muted, #b8aaa3);
}
.reading-toc-item-text {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
@media (max-width: 768px) {
    body.share-view .reading-progress {
        display: none !important;
    }
}

@media (max-width: 640px) {
    .reading-progress { top: 10px; left: 4px; }
    .reading-progress-track { height: 72px; }
    .editor-publication-status {
        height: auto;
        min-height: 38px;
        align-items: center;
        padding: 5px 8px;
        gap: 6px;
    }
    .publication-status-main {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 6px;
    }
    .publication-share-details {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 6px;
    }
    .publication-share-page-btn {
        height: 30px;
        width: 30px;
        min-width: 30px;
        flex: 0 0 30px;
    }
    .publication-share-page-btn .svg-icon {
        width: 15px;
        height: 15px;
    }
    .publication-present-btn {
        height: 30px;
        padding: 0 8px;
        font-size: 12px;
        gap: 4px;
    }
    .publication-present-btn .svg-icon {
        width: 14px;
        height: 14px;
    }
    .publication-book-btn {
        height: 30px;
        padding: 0 8px;
        font-size: 12px;
        gap: 4px;
    }
    .publication-book-btn .svg-icon {
        width: 14px;
        height: 14px;
    }
    .publication-icon-button {
        width: 30px;
        height: 30px;
        flex: 0 0 30px;
    }
    .publication-icon-button .svg-icon {
        width: 15px;
        height: 15px;
    }
    .publication-index-button {
        min-height: 30px;
        padding: 0 10px;
        font-size: 12px;
    }
    .publication-label,
    .publication-metrics,
    #publication-share-url { display: none !important; }
    .publication-pending-hint { font-size: 11px; }

    /* Touch-friendly modal close button */
    .close-btn {
        width: 36px !important;
        height: 36px !important;
        font-size: 22px !important;
    }

    /* Touch-friendly dropdown items */
    .dropdown-item {
        min-height: 38px;
        padding: 8px 12px;
        font-size: 13px;
        gap: 8px;
    }
    .dropdown-item .svg-icon {
        width: 18px;
        height: 18px;
    }

    /* Touch-friendly floating back to top */
    .share-back-to-top {
        width: 44px;
        height: 44px;
        font-size: 22px;
    }

    /* Touch-friendly diagram action buttons */
    .diagram-btn {
        min-height: 28px;
        padding: 4px 8px;
        font-size: 12px;
    }
    .diagram-btn svg {
        width: 14px;
        height: 14px;
    }

    body.preview-device-mobile:not(.share-view) .preview-welcome {
        bottom: calc(16px + 38px);
        padding: 30px 16px 20px;
    }
}

@media (min-width: 961px) {
    body.preview-split-vertical:not(.share-view) .layer_3 {
        flex-direction: column;
    }
    body.preview-split-vertical:not(.share-view) .divide-line {
        width: 100%;
        height: 8px;
        min-height: 8px;
        cursor: row-resize;
        border-left: 0;
        border-right: 0;
        border-top: 1px solid #e1e4e8;
        border-bottom: 1px solid #e1e4e8;
    }
    body.preview-split-vertical:not(.share-view) textarea.contents,
    body.preview-split-vertical:not(.share-view) .preview-pane {
        width: 100%;
        height: 50%;
        min-height: 0;
    }
}

body.preview-device-mobile:not(.share-view) .preview-pane {
    align-items: center;
    justify-content: flex-start;
    padding: 16px;
    background: #161b22;
}

body.preview-device-mobile:not(.share-view) .editor-publication-status {
    align-self: stretch;
    width: 100%;
}

body.preview-device-mobile:not(.share-view) #preview-md.contents,
body.preview-device-mobile:not(.share-view) #preview-plain.contents {
    flex: 1 1 auto;
    width: min(390px, calc(100% - 32px));
    max-width: 390px;
    height: auto;
    min-height: 0;
    margin: 0;
    padding: 34px 18px 24px;
    border: 10px solid #24292f;
    border-radius: 34px;
    box-shadow: 0 16px 40px rgba(31, 35, 40, 0.28);
    overflow-y: auto;
}

body.preview-device-mobile:not(.share-view) .preview-welcome {
    position: absolute;
    top: 16px;
    bottom: calc(16px + 32px);
    left: 0;
    right: 0;
    margin: 0 auto;
    width: min(390px, calc(100% - 32px));
    max-width: 390px;
    height: auto;
    padding: 34px 20px 24px;
    border-radius: 34px;
    box-sizing: border-box;
    display: grid;
    place-content: center;
    overflow-y: auto;
    overflow-x: hidden;
    pointer-events: none;
    z-index: 2;
}

body.preview-device-mobile:not(.share-view) .preview-welcome .editor-welcome__section {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    margin: 0 auto;
    padding: 0;
}

body.preview-device-mobile:not(.share-view) .preview-welcome .editor-welcome__copy {
    font-size: 14px;
    line-height: 1.65;
    overflow-wrap: break-word;
    word-break: break-word;
}

body.preview-device-mobile:not(.share-view) .preview-welcome .editor-welcome__label {
    font-size: 15px;
    margin-bottom: 8px;
}

body.preview-device-mobile:not(.share-view) #preview-md.contents::before,
body.preview-device-mobile:not(.share-view) #preview-plain.contents::before {
    content: "";
    position: sticky;
    top: -24px;
    display: block;
    width: 72px;
    height: 8px;
    margin: -18px auto 16px;
    border-radius: 999px;
    background: #24292f;
}

body.preview-device-mobile:not(.share-view) #preview-md.markdown-body,
body.preview-device-mobile:not(.share-view) #preview-plain.markdown-body {
    font-size: 15px;
    line-height: 1.72;
}

body.preview-device-mobile:not(.share-view) #preview-md.markdown-body h1,
body.preview-device-mobile:not(.share-view) #preview-plain.markdown-body h1 {
    font-size: 1.8em;
}

body.preview-device-mobile:not(.share-view) #preview-md.markdown-body table,
body.preview-device-mobile:not(.share-view) #preview-plain.markdown-body table {
    display: block !important;
    width: 100% !important;
    min-width: 0 !important;
    max-width: 100% !important;
    overflow-x: auto !important;
    -webkit-overflow-scrolling: touch;
    margin-left: 0 !important;
    margin-right: 0 !important;
    box-sizing: border-box !important;
    font-size: 13px !important;
}

body.preview-device-mobile:not(.share-view) #preview-md.markdown-body th,
body.preview-device-mobile:not(.share-view) #preview-md.markdown-body td,
body.preview-device-mobile:not(.share-view) #preview-plain.markdown-body th,
body.preview-device-mobile:not(.share-view) #preview-plain.markdown-body td {
    min-width: 0 !important;
    padding: 6px 6px !important;
    white-space: normal !important;
    overflow-wrap: anywhere !important;
    word-break: break-word !important;
    box-sizing: border-box !important;
}

body.preview-device-mobile:not(.share-view) #preview-md.markdown-body td code,
body.preview-device-mobile:not(.share-view) #preview-md.markdown-body th code,
body.preview-device-mobile:not(.share-view) #preview-plain.markdown-body td code,
body.preview-device-mobile:not(.share-view) #preview-plain.markdown-body th code {
    white-space: normal !important;
    overflow-wrap: anywhere !important;
    word-break: break-word !important;
}

body.preview-device-mobile:not(.share-view) #preview-md.markdown-body > pre,
body.preview-device-mobile:not(.share-view) #preview-md.markdown-body > .media-preview {
    margin-left: -18px !important;
    margin-right: -18px !important;
    border-radius: 0 !important;
    width: calc(100% + 36px) !important;
    max-width: calc(100% + 36px) !important;
}

body.preview-device-mobile:not(.share-view) #preview-md.markdown-body > table {
    margin-left: 0 !important;
    margin-right: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
}

.mobile-ascii-diagram {
    width: 100%;
    overflow: hidden;
}

.mobile-ascii-diagram-inner {
    display: inline-block;
    transform-origin: top left;
    will-change: transform;
}

.mobile-ascii-diagram.is-scaled pre {
    overflow: visible !important;
}

/* Diagram Source - Hidden */
.diagram-source { display: none !important; }

/* Diagram Block Wrapper & Actions Toolbar */
.diagram-block-wrapper {
    position: relative;
    margin: 1.2em 0;
    padding: 16px 12px;
    border-radius: 8px;
    border: 1px solid rgba(0, 0, 0, 0.08);
    background: rgba(0, 0, 0, 0.015);
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
[data-ui-theme="dark"] .diagram-block-wrapper {
    border-color: rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.02);
}
.diagram-block-wrapper:hover {
    border-color: rgba(0, 0, 0, 0.16);
}
[data-ui-theme="dark"] .diagram-block-wrapper:hover {
    border-color: rgba(255, 255, 255, 0.16);
}
.diagram-toolbar {
    position: absolute;
    top: 8px;
    right: 8px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 4px;
    background: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border: 1px solid rgba(0, 0, 0, 0.12);
    border-radius: 6px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
    opacity: 0;
    pointer-events: none;
    transform: translateY(-2px);
    transition: opacity 0.2s ease, transform 0.2s ease;
    z-index: 10;
}
[data-ui-theme="dark"] .diagram-toolbar {
    background: rgba(26, 31, 44, 0.88);
    border-color: rgba(255, 255, 255, 0.15);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
}
.diagram-block-wrapper:hover .diagram-toolbar,
.diagram-block-wrapper:focus-within .diagram-toolbar,
.diagram-toolbar:focus-within,
.diagram-toolbar.is-active {
    opacity: 1;
    pointer-events: auto;
    transform: translateY(0);
}
@media (hover: none) {
    .diagram-toolbar {
        opacity: 0.88;
        pointer-events: auto;
        transform: translateY(0);
    }
}
.diagram-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 3px 7px;
    font-size: 11px;
    font-weight: 500;
    font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
    color: #4b5563;
    background: transparent;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.15s ease;
    line-height: 1.2;
}
[data-ui-theme="dark"] .diagram-btn {
    color: #9ca3af;
}
.diagram-btn:hover {
    background: rgba(0, 0, 0, 0.08);
    color: #111827;
}
[data-ui-theme="dark"] .diagram-btn:hover {
    background: rgba(255, 255, 255, 0.12);
    color: #f3f4f6;
}
.diagram-btn.is-copied {
    color: #16a34a !important;
    background: rgba(22, 163, 74, 0.12) !important;
}
.diagram-btn svg {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 12px;
    height: 12px;
    flex-shrink: 0;
}

/* Mermaid & Pele Renderer Specific Fixes */
.diagram-mermaid-render {
    line-height: normal;
    font-size: 14px;
    overflow-x: auto;
    overflow-y: visible;
    --pele-bg: transparent;
    --pele-fg: currentColor;
    --pele-line: currentColor;
    --pele-muted: color-mix(in srgb, currentColor 78%, transparent);
    --pele-surface: color-mix(in srgb, currentColor 8%, transparent);
    --pele-surface-alt: color-mix(in srgb, currentColor 9%, transparent);
    --pele-border: color-mix(in srgb, currentColor 45%, transparent);
    --pele-accent: var(--accent, #5b7bd5);
    --pele-critical: #e45756;
    --pele-error: #e45756;
    --pele-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "PingFang SC", "Hiragino Sans GB", "Microsoft JhengHei", "Microsoft YaHei", "Noto Sans CJK TC", "Noto Sans CJK SC", "Source Han Sans TC", "Source Han Sans SC", Helvetica, Arial, sans-serif;
    --pele-font-mono: "JetBrains Mono", "Maple Mono", "SF Mono", Consolas, monospace;
    --pele-radius: 6px;
}
.diagram-mermaid-render svg,
.diagram-mermaid-render svg.pele {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
}
.diagram-mermaid-render text,
.diagram-mermaid-render tspan,
.diagram-mermaid-render .label,
.diagram-mermaid-render .pele-label {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "PingFang SC", "Hiragino Sans GB", "Microsoft JhengHei", "Microsoft YaHei", "Noto Sans CJK TC", "Noto Sans CJK SC", "Source Han Sans TC", "Source Han Sans SC", Helvetica, Arial, sans-serif;
}

/* Presentation Mode Overlay */
#presentation-container {
    --presentation-safe-inline: 76px;
    --presentation-safe-top: 64px;
    --presentation-safe-bottom: 72px;
    position: fixed;
    inset: 0;
    z-index: 10000;
    width: 100vw;
    height: 100dvh;
    background: #070b12;
    display: none;
}
#presentation-container.active {
    display: block;
}
#presentation-motion-canvas {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
    opacity: 0;
    transition: opacity 0.45s ease;
}
#presentation-motion-canvas.active {
    opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
    #presentation-container:not(.motion-user-override) #presentation-motion-canvas {
        display: none !important;
    }
    #presentation-container.transition-user-override .reveal:not(.none) .slides section,
    #presentation-container.has-motion-loop .reveal:not(.none) .slides section {
        transition-duration: 0.65s !important;
        transition-timing-function: cubic-bezier(0.26, 0.86, 0.44, 0.985) !important;
    }
    #presentation-container.transition-user-override .reveal:not(.none) .fragment {
        transition-duration: 0.25s !important;
    }
    #presentation-container.transition-user-override .reveal .slides section[class*="ptb-preview-"],
    #presentation-container .reveal .slides section[class*="ptb-preview-"] {
        animation-duration: 0.55s !important;
        animation-iteration-count: 1 !important;
    }
}
@keyframes ptbPreviewFade {
    0% { opacity: 0.25; }
    100% { opacity: 1; }
}
@keyframes ptbPreviewSlide {
    0% { opacity: 0.4; transform: translateX(48px); }
    100% { opacity: 1; transform: translateX(0); }
}
@keyframes ptbPreviewConvex {
    0% { opacity: 0.4; transform: perspective(900px) rotateY(16deg) scale(0.95); }
    100% { opacity: 1; transform: perspective(900px) rotateY(0deg) scale(1); }
}
@keyframes ptbPreviewZoom {
    0% { opacity: 0.35; transform: scale(0.9); }
    100% { opacity: 1; transform: scale(1); }
}
#presentation-container .reveal .slides section.ptb-preview-fade {
    animation: ptbPreviewFade 0.52s ease;
}
#presentation-container .reveal .slides section.ptb-preview-slide {
    animation: ptbPreviewSlide 0.55s cubic-bezier(0.26, 0.86, 0.44, 0.985);
}
#presentation-container .reveal .slides section.ptb-preview-convex {
    animation: ptbPreviewConvex 0.6s cubic-bezier(0.26, 0.86, 0.44, 0.985);
}
#presentation-container .reveal .slides section.ptb-preview-zoom {
    animation: ptbPreviewZoom 0.52s ease-out;
}
#presentation-container .reveal.convex .slides,
#presentation-container .reveal.zoom .slides {
    overflow: visible;
}
#presentation-close-btn {
    position: fixed;
    top: max(14px, env(safe-area-inset-top));
    right: max(14px, env(safe-area-inset-right));
    z-index: 10001;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 40px;
    background: rgba(7, 11, 18, 0.78);
    color: white;
    border: 1px solid rgba(226, 232, 240, 0.38);
    padding: 8px 14px;
    border-radius: 999px;
    cursor: pointer;
    font-size: 14px;
    backdrop-filter: blur(10px);
    transition: all 0.2s;
}
#presentation-close-btn:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(1.05);
}
#presentation-container .reveal {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    font-size: 30px;
    color: #e2e8f0;
}

/* Slidev-Lite Theme Extensions */
#presentation-container.active {
    font-family: var(--cjk-font-family, "888wiki Gothic TW"), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    background:
        radial-gradient(circle at 50% 42%, rgba(30, 41, 59, 0.7) 0%, rgba(7, 11, 18, 0) 58%),
        #070b12;
}

#presentation-container .reveal .slides {
    box-sizing: border-box;
    overflow: hidden;
    border: 1px solid rgba(148, 163, 184, 0.34);
    border-radius: 12px;
    background: linear-gradient(145deg, #172236 0%, #111a2c 100%);
    box-shadow:
        0 28px 70px rgba(0, 0, 0, 0.38),
        0 0 0 1px rgba(255, 255, 255, 0.025) inset;
    transition: background 0.35s ease;
}

#presentation-container .reveal .slides section {
    width: 100%;
    height: 100%;
    text-align: left;
    font-family: var(--cjk-font-family, "888wiki Gothic TW"), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color: #e2e8f0;
    line-height: 1.45;
    box-sizing: border-box;
    padding:
        var(--presentation-safe-top)
        var(--presentation-safe-inline)
        var(--presentation-safe-bottom) !important;
    overflow: hidden;
    scrollbar-width: thin;
    scrollbar-color: rgba(103, 232, 249, 0.6) transparent;
}

#presentation-container .reveal .slides section.presentation-slide-overflow {
    overflow-x: hidden;
    overflow-y: auto;
    padding-bottom: calc(var(--presentation-safe-bottom) + 36px) !important;
}

#presentation-container.presentation-authoring .reveal .slides section.presentation-slide-overflow::after {
    content: attr(data-overflow-label);
    position: sticky;
    left: 0;
    bottom: -24px;
    display: table;
    margin: 18px 0 0 auto;
    padding: 6px 10px;
    border: 1px solid rgba(251, 191, 36, 0.55);
    border-radius: 999px;
    background: rgba(120, 53, 15, 0.9);
    color: #fef3c7;
    font-size: 14px;
    line-height: 1.2;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
}

#presentation-container .reveal .slides section p,
#presentation-container .reveal .slides section li,
#presentation-container .reveal .slides section a,
#presentation-container .reveal .slides section code,
#presentation-container .reveal .slides section th,
#presentation-container .reveal .slides section td {
    overflow-wrap: anywhere;
    word-break: break-word;
}

#presentation-container .reveal blockquote {
    width: auto;
    margin: 0.6em 0 0.85em;
    padding: 0.7em 0.9em;
    border-left: 4px solid #67e8f9;
    border-radius: 0 8px 8px 0;
    background: rgba(148, 163, 184, 0.09);
    color: #dbe4f3;
    font-size: 0.78em;
    font-style: normal;
    line-height: 1.45;
}

#presentation-container .reveal blockquote p {
    margin: 0 0 0.35em;
}

#presentation-container .reveal blockquote p:last-child {
    margin-bottom: 0;
}

/* Custom Scrollbar for Code Blocks */
.reveal pre::-webkit-scrollbar {
    width: 8px;
    height: 8px;
}
.reveal pre::-webkit-scrollbar-track {
    background: #0f172a;
}
.reveal pre::-webkit-scrollbar-thumb {
    background: #334155;
    border-radius: 4px;
}
.reveal pre::-webkit-scrollbar-thumb:hover {
    background: #475569;
}

#presentation-container .reveal h1,
#presentation-container .reveal h2,
#presentation-container .reveal h3 {
    color: #fff;
    text-transform: none;
    font-weight: 700;
    letter-spacing: 0;
    line-height: 1.18;
    overflow-wrap: anywhere;
}

#presentation-container .reveal h1 {
    margin: 0 0 0.55em;
    font-size: 1.65em;
}

#presentation-container .reveal h2 {
    margin: 0.75em 0 0.45em;
    font-size: 1.35em;
}

#presentation-container .reveal h3 {
    margin: 0.65em 0 0.4em;
    font-size: 1.12em;
}

#presentation-container .reveal pre {
    max-width: 100%;
    max-height: 330px;
    overflow: auto;
    white-space: pre-wrap;
    background: #0f172a;
    border: 1px solid #334155;
    border-radius: 8px;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    padding: 1em;
}

#presentation-container .reveal code {
    font-family: "JetBrains Mono", "Maple Mono", monospace;
    font-size: 0.85em;
    color: #94a3b8;
}

#presentation-container .reveal section img,
#presentation-container .reveal section video,
#presentation-container .reveal section iframe,
#presentation-container .reveal section svg:not(.controls-arrow) {
    display: block;
    max-width: 100%;
    max-height: 380px;
    margin-inline: auto;
    object-fit: contain;
}

#presentation-container .reveal table {
    width: max-content;
    max-width: none;
    border-collapse: collapse;
    font-size: 0.72em;
    line-height: 1.22;
}

#presentation-container .reveal table th,
#presentation-container .reveal table td {
    padding: 0.32em 0.5em;
    white-space: normal;
}

.presentation-table-fit {
    display: block;
    max-width: 100%;
    overflow: visible;
    transform-origin: top left;
}

.presentation-table-fit.presentation-table-overflow {
    overflow-x: auto;
    overflow-y: hidden;
}

.presentation-table-fit table {
    margin: 0;
    transform-origin: top left;
}

/* Diagram and ECharts Fitting in Presentation */
.presentation-diagram-fit {
    display: flex;
    justify-content: center;
    align-items: center;
    max-width: 100%;
    max-height: 380px;
    margin: 0.6em auto;
    overflow: hidden;
    --pele-bg: transparent;
    --pele-fg: currentColor;
    --pele-line: currentColor;
    --pele-muted: color-mix(in srgb, currentColor 78%, transparent);
    --pele-surface: color-mix(in srgb, currentColor 8%, transparent);
    --pele-surface-alt: color-mix(in srgb, currentColor 14%, transparent);
    --pele-border: color-mix(in srgb, currentColor 45%, transparent);
    --pele-accent: var(--accent, #5b7bd5);
}
.presentation-diagram-fit svg {
    max-width: 100% !important;
    max-height: 380px !important;
    height: auto !important;
}
.presentation-echarts-chart {
    width: 100%;
    height: 360px;
    margin: 0.6em auto;
}

/* Theme Adaptations for Presentation */
#presentation-container[data-presentation-theme="retro"] .reveal .slides {
    background: #fbf7ee;
    border-color: #d6ccb8;
    box-shadow: 0 28px 70px rgba(78, 62, 42, 0.22);
}
#presentation-container[data-presentation-theme="retro"] .reveal .slides section {
    color: #2b251f;
}
#presentation-container[data-presentation-theme="retro"] .reveal h1,
#presentation-container[data-presentation-theme="retro"] .reveal h2,
#presentation-container[data-presentation-theme="retro"] .reveal h3 {
    color: #8b3a2b;
}
#presentation-container[data-presentation-theme="retro"] .reveal blockquote {
    border-left-color: #8b3a2b;
    background: rgba(139, 58, 43, 0.08);
    color: #4a3c31;
}

#presentation-container[data-presentation-theme="notion-clean"] .reveal .slides,
#presentation-container[data-presentation-theme="ayu-light"] .reveal .slides,
#presentation-container[data-presentation-theme="newsprint"] .reveal .slides {
    background: #ffffff;
    border-color: #e2e8f0;
    box-shadow: 0 28px 70px rgba(0, 0, 0, 0.12);
}
#presentation-container[data-presentation-theme="notion-clean"] .reveal .slides section,
#presentation-container[data-presentation-theme="ayu-light"] .reveal .slides section,
#presentation-container[data-presentation-theme="newsprint"] .reveal .slides section {
    color: #1e293b;
}
#presentation-container[data-presentation-theme="notion-clean"] .reveal h1,
#presentation-container[data-presentation-theme="notion-clean"] .reveal h2,
#presentation-container[data-presentation-theme="notion-clean"] .reveal h3 {
    color: #0f172a;
}

#presentation-container[data-presentation-theme="green-simple"] .reveal .slides {
    background: #f4fbf7;
    border-color: #c2e8d4;
}
#presentation-container[data-presentation-theme="green-simple"] .reveal .slides section {
    color: #1a3328;
}
#presentation-container[data-presentation-theme="green-simple"] .reveal h1,
#presentation-container[data-presentation-theme="green-simple"] .reveal h2,
#presentation-container[data-presentation-theme="green-simple"] .reveal h3 {
    color: #1b6848;
}

#presentation-container[data-presentation-theme="tokyo-night"] .reveal .slides {
    background: #1a1b26;
    border-color: #2f354f;
}
#presentation-container[data-presentation-theme="tokyo-night"] .reveal .slides section {
    color: #a9b1d6;
}
#presentation-container[data-presentation-theme="tokyo-night"] .reveal h1,
#presentation-container[data-presentation-theme="tokyo-night"] .reveal h2,
#presentation-container[data-presentation-theme="tokyo-night"] .reveal h3 {
    color: #7aa2f7;
}

/* Motion Loop Backdrop Glassmorphism (placed after theme overrides so theme rules don't obscure canvas) */
#presentation-container.has-motion-loop .reveal,
#presentation-container.has-motion-loop .reveal .slides section {
    background: transparent !important;
}
#presentation-container.has-motion-loop[data-presentation-theme="notion-clean"],
#presentation-container.has-motion-loop[data-presentation-theme="ayu-light"],
#presentation-container.has-motion-loop[data-presentation-theme="newsprint"] {
    background: linear-gradient(145deg, #edf3fc 0%, #e1ecf9 100%);
}
#presentation-container.has-motion-loop[data-presentation-theme="retro"] {
    background: linear-gradient(145deg, #f6f0e4 0%, #ebe1ce 100%);
}
#presentation-container.has-motion-loop[data-presentation-theme="green-simple"] {
    background: linear-gradient(145deg, #ebf7f0 0%, #ddf1e6 100%);
}
#presentation-container.has-motion-loop .reveal .slides {
    background: linear-gradient(145deg, rgba(23, 34, 54, 0.64) 0%, rgba(17, 26, 44, 0.70) 100%);
}
#presentation-container.has-motion-loop[data-presentation-theme="tokyo-night"] .reveal .slides {
    background: rgba(26, 27, 38, 0.66);
}
#presentation-container.has-motion-loop[data-presentation-theme="retro"] .reveal .slides {
    background: rgba(251, 247, 238, 0.68);
}
#presentation-container.has-motion-loop[data-presentation-theme="notion-clean"] .reveal .slides,
#presentation-container.has-motion-loop[data-presentation-theme="ayu-light"] .reveal .slides,
#presentation-container.has-motion-loop[data-presentation-theme="newsprint"] .reveal .slides {
    background: rgba(255, 255, 255, 0.68);
}
#presentation-container.has-motion-loop[data-presentation-theme="green-simple"] .reveal .slides {
    background: rgba(244, 251, 247, 0.68);
}

/* Layouts: Two Columns, Three Columns, and Cover */
.slidev-layout-two-cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2em;
    align-items: start;
    width: 100%;
}
.col-left, .col-right {
    min-width: 0;
    width: 100%;
}

.slidev-layout-three-cols {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 1.5em;
    align-items: start;
    width: 100%;
}
.slidev-layout-three-cols .col-left,
.slidev-layout-three-cols .col-center,
.slidev-layout-three-cols .col-right {
    min-width: 0;
    width: 100%;
}

.slidev-layout-cover {
    display: flex !important;
    flex-direction: column !important;
    justify-content: center !important;
    align-items: center !important;
    text-align: center !important;
    padding: 60px 80px !important;
}
.slidev-layout-cover h1 {
    font-size: 2.2em !important;
    margin-bottom: 0.3em !important;
    text-align: center !important;
}
.slidev-layout-cover h2,
.slidev-layout-cover h3 {
    font-weight: 400 !important;
    opacity: 0.88;
    text-align: center !important;
}
.slidev-layout-cover p {
    text-align: center !important;
}

/* Laser Pointer */
#presentation-laser-dot {
    position: fixed;
    width: 12px;
    height: 12px;
    background: #ef4444;
    border-radius: 50%;
    box-shadow: 0 0 10px #ef4444, 0 0 20px #f87171, 0 0 3px #fff;
    pointer-events: none;
    z-index: 10002;
    transform: translate(-50%, -50%);
    display: none;
    transition: opacity 80ms ease;
}
#presentation-container.laser-active {
    cursor: none !important;
}
#presentation-container.laser-active #presentation-laser-dot {
    display: block;
}

/* Presentation Bottom Floating Toolbar */
.presentation-toolbar {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 10001;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 5px 8px;
    background: rgba(15, 23, 42, 0.88);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 999px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4), 0 2px 8px rgba(0, 0, 0, 0.2);
    transition: opacity 300ms ease, transform 300ms ease;
    user-select: none;
}
.presentation-toolbar.toolbar-hidden {
    opacity: 0;
    pointer-events: none;
    transform: translateX(-50%) translateY(12px);
}
.presentation-toolbar:hover,
.presentation-toolbar:focus-within {
    opacity: 1 !important;
    pointer-events: auto !important;
    transform: translateX(-50%) translateY(0) !important;
}
.presentation-toolbar-group {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    position: relative;
}
.presentation-toolbar-divider {
    width: 1px;
    height: 18px;
    background: rgba(255, 255, 255, 0.18);
    margin: 0 4px;
}
.presentation-tb-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 32px;
    padding: 0 10px;
    background: transparent;
    color: #e2e8f0;
    border: 0;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 120ms ease;
    white-space: nowrap;
}
.presentation-tb-btn:hover {
    background: rgba(255, 255, 255, 0.16);
    color: #ffffff;
}
.presentation-tb-btn.active {
    background: rgba(239, 68, 68, 0.25);
    color: #fca5a5;
    box-shadow: 0 0 8px rgba(239, 68, 68, 0.3);
}
.presentation-tb-btn.presentation-tb-exit {
    color: #fca5a5;
}
.presentation-tb-btn.presentation-tb-exit:hover {
    background: rgba(239, 68, 68, 0.22);
    color: #fff;
}
.presentation-tb-page {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 30px;
    padding: 0 8px;
    color: #94a3b8;
    font-size: 13px;
    font-family: monospace;
    cursor: pointer;
    border-radius: 6px;
}
.presentation-tb-page:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #e2e8f0;
}
.presentation-export-menu {
    position: absolute;
    bottom: calc(100% + 8px);
    right: 0;
    min-width: 190px;
    background: rgba(20, 26, 40, 0.95);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 12px;
    padding: 6px;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
    display: flex;
    flex-direction: column;
    gap: 3px;
    z-index: 10005;
}
.presentation-export-item {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 8px 12px;
    background: transparent;
    border: 0;
    border-radius: 8px;
    color: #e2e8f0;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    text-align: left;
    transition: all 120ms ease;
}
.presentation-export-item:hover {
    background: rgba(255, 255, 255, 0.14);
    color: #fff;
}

.presentation-orientation-hint {
    display: none;
}

.reveal .fragment.v-click {
    visibility: hidden;
}
.reveal .fragment.v-click.visible {
    visibility: visible;
}

@media (orientation: portrait) and (max-width: 720px) {
    #presentation-container .reveal {
        opacity: 0.08;
        pointer-events: none;
    }

    #presentation-container .presentation-orientation-hint {
        position: fixed;
        inset: 0;
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 72px 28px;
        color: #f8fafc;
        font-size: 18px;
        line-height: 1.55;
        text-align: center;
    }
}

/* Tablets and smaller screens text labels hiding */
@media (max-width: 1024px) {
    .btn-label {
        display: none !important;
    }
    .opt-button .svg-icon,
    .toolbar-icon-button .svg-icon {
        margin-right: 0 !important;
    }
}

@media (max-width: 960px) {
    .desktop-split-control {
        display: none !important;
    }
    /* Show mobile more button and dropdown */
    .more-dropdown {
        display: inline-flex !important;
    }
    .mobile-more-btn {
        display: inline-flex !important;
    }
    body.keyboard-open:not(.share-view) .footer {
        display: none !important;
        pointer-events: none;
    }

    /* Mobile edit: stack editor + preview vertically */
    body:not(.share-view) .layer_3 {
        flex-direction: column !important;
    }
    body:not(.share-view) .divide-line {
        width: 100% !important;
        height: 8px !important;
        min-height: 8px !important;
        cursor: row-resize !important;
        border-left: 0 !important;
        border-right: 0 !important;
        border-top: 1px solid var(--divider-border, #e2d7bd) !important;
        border-bottom: 1px solid var(--divider-border, #e2d7bd) !important;
    }
    body:not(.share-view) .preview-pane {
        height: 50% !important;
        min-height: 0 !important;
    }

    /* Polaris Bleed-inspired full-width code blocks & media on mobile */
    body.share-view #preview-md.markdown-body > pre,
    body.share-view #preview-md.markdown-body > .media-preview,
    body:not(.share-view) #preview-md.markdown-body > pre,
    body:not(.share-view) #preview-md.markdown-body > .media-preview {
        margin-left: -30px !important;
        margin-right: -30px !important;
        border-radius: 0 !important;
        width: calc(100% + 60px) !important;
        max-width: calc(100% + 60px) !important;
    }

    body.share-view #preview-md.markdown-body > table,
    body:not(.share-view) #preview-md.markdown-body > table {
        margin-left: 0 !important;
        margin-right: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
    }

    .footer {
        --toolbar-height: 40px;
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 120;
        min-height: 56px !important;
        max-height: none !important;
        height: auto !important;
        border-top: 1px solid var(--toolbar-border) !important;
        border-left: 0 !important;
        border-right: 0 !important;
        border-bottom: 0 !important;
        border-radius: 0 !important;
        box-shadow: 0 -4px 20px rgba(108, 106, 100, 0.08) !important;
        background: var(--toolbar-bg, rgba(250, 249, 245, 0.95)) !important;
        backdrop-filter: blur(8px) !important;
        -webkit-backdrop-filter: blur(8px) !important;
        padding: 8px 12px calc(8px + env(safe-area-inset-bottom)) !important;
        overflow-x: auto !important;
        scrollbar-width: none !important;
        display: block !important;
        transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.24s ease;
    }
    .ide-cursor-status,
    .ide-kbd {
        display: none !important;
    }

    .footer .svg-icon {
        width: 18px !important;
        height: 18px !important;
    }

    .footer .lock-combo-icon {
        width: 20px !important;
        height: 20px !important;
    }

    .footer .opt-button,
    .footer .toolbar-icon-button {
        font-size: 13px !important;
    }

    .footer .new-note-plus {
        width: 16px;
        height: 16px;
        font-size: 16px;
    }

    .footer::-webkit-scrollbar {
        display: none !important;
    }

    .footer.footer-hidden {
        opacity: 0;
        pointer-events: none;
        transform: translateY(100%);
    }

    .footer-sections {
        width: max-content !important;
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: nowrap !important;
        gap: 10px !important;
        align-items: center !important;
        min-height: 0 !important;
        padding: 0 !important;
    }

    .footer-section {
        border-right: 1px solid var(--footer-border, #e6dfd8) !important;
        border-bottom: 0 !important;
        padding: 4px 10px 4px 0 !important;
        margin: 0 !important;
        width: auto !important;
        display: flex !important;
        align-items: center !important;
        background: transparent !important;
    }
    .footer-section:last-child {
        border-right: 0 !important;
    }

    .footer-section-create,
    .footer-section-edit,
    .footer-section-appearance {
        flex: 0 0 auto !important;
        width: auto !important;
        display: flex !important;
    }

    .footer-section-info {
        display: none !important;
    }

    .more-dropdown {
        display: inline-flex !important;
    }
    .mobile-more-btn {
        display: inline-flex !important;
    }

    .footer-section-create .toolbar-button-label {
        display: none !important;
    }
    .new-note-menu-trigger {
        width: var(--toolbar-height) !important;
        padding: 0 !important;
        justify-content: center;
    }
    .split-action-group .split-action-main {
        min-width: 40px !important;
        padding: 0 10px !important;
    }
    .split-action-group .split-action-main .svg-icon,
    .split-action-group .split-action-main .lock-combo-icon {
        width: 20px !important;
        height: 20px !important;
    }
    .split-action-group .split-action-dropdown {
        width: auto !important;
        min-width: 36px !important;
        padding: 0 8px !important;
    }
    .split-action-group .split-action-dropdown .new-note-plus {
        font-size: 16px !important;
    }

    .footer-section-edit .footer-section-body,
    .footer-section-appearance .footer-section-body {
        display: flex !important;
        flex-wrap: nowrap !important;
        gap: 8px !important;
        justify-content: flex-start !important;
        align-items: center !important;
        width: auto !important;
    }

    body:not(.share-view) .footer-section-edit {
        min-width: 0 !important;
    }
    body:not(.share-view) .footer-section-edit .footer-section-body {
        flex-wrap: nowrap !important;
        justify-content: flex-start !important;
        gap: 6px !important;
        overflow: visible !important;
    }
    body:not(.share-view) .footer-section-edit .footer-section-body > * {
        display: inline-flex !important;
        flex: 0 0 auto !important;
    }
    body:not(.share-view) .footer-section-edit .footer-section-body > input.visually-hidden-file-input {
        display: none !important;
    }
    body:not(.share-view) .footer-section-edit .save-control-group:not(.save-capsule-group) {
        gap: 4px !important;
        padding: 2px 4px !important;
    }
    body:not(.share-view) .footer-section-edit .save-control-group.save-capsule-group {
        gap: 0 !important;
        padding: 0 !important;
    }

    /* Padding for note container on mobile share/edit views */
    body.share-view #preview-md,
    body.share-view #preview-plain,
    .preview-pane,
    textarea.contents {
        padding-bottom: 72px !important;
        transition: padding-bottom 0.2s ease;
    }

    body.share-view .footer-select {
        max-width: none;
        flex: 1;
    }

    body.share-view .share-history-content,
    .share-history-content,
    .note-history-content {
        left: 8px;
        right: 8px;
        bottom: 64px;
        width: auto;
        max-height: 55dvh;
    }

    body.share-view .share-back-to-top {
        right: 14px;
        bottom: 64px;
        width: 36px;
        height: 36px;
        font-size: 18px;
    }

    body.share-view .markdown-body table {
        display: block !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch;
        margin-left: 0 !important;
        margin-right: 0 !important;
        box-sizing: border-box !important;
        font-size: 13px !important;
    }

    body.share-view .markdown-body th,
    body.share-view .markdown-body td {
        min-width: 0 !important;
        padding: 6px 5px !important;
        white-space: normal !important;
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
    }

    body.share-view .markdown-body th code,
    body.share-view .markdown-body td code {
        white-space: normal !important;
        overflow-wrap: anywhere !important;
        word-break: break-word !important;
    }

    body.share-view .mobile-ascii-diagram {
        margin-bottom: 16px;
    }
}

/* Scroll Indicator Arrow */
.scroll-indicator-arrow {
    width: 26px;
    height: 26px;
    padding: 0;
    border-radius: 50%;
    border: 1px solid var(--footer-border, #ddc58b);
    background: color-mix(in srgb, var(--footer-bg, #fff9e8) 92%, transparent);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    color: var(--toolbar-accent, #cc785c);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.2s ease, background-color 0.15s ease, border-color 0.15s ease, transform 0.15s ease;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.16);
}

.scroll-indicator-arrow.show {
    opacity: 0.96;
    pointer-events: auto;
}

.scroll-indicator-arrow.show:hover {
    opacity: 1;
    background: var(--toolbar-bg-hover, #f4ebd4);
    border-color: var(--toolbar-accent, #cc785c);
}

.scroll-indicator-arrow-icon {
    display: flex;
    align-items: center;
    justify-content: center;
}

.scroll-indicator-arrow-next.show:not(.user-scrolled) .scroll-indicator-arrow-icon {
    animation: wiggle-right-icon 1.6s ease-in-out infinite;
}

.pwa-install-prompt {
    align-items: center;
    background: #0f172a;
    border: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 999px;
    bottom: calc(16px + env(safe-area-inset-bottom));
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.28);
    color: #fff;
    display: flex;
    gap: 8px;
    left: 50%;
    max-width: calc(100vw - 32px);
    padding: 8px 10px 8px 14px;
    position: fixed;
    transform: translateX(-50%);
    z-index: 1200;
}

.pwa-install-prompt[hidden],
.pwa-install-manual-btn[hidden] {
    display: none !important;
}

.pwa-install-title {
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
}

.pwa-install-button,
.pwa-install-dismiss {
    border: 0;
    cursor: pointer;
    font: inherit;
}

.pwa-install-button {
    background: #fff;
    border-radius: 999px;
    color: #0f172a;
    font-size: 13px;
    font-weight: 800;
    padding: 7px 11px;
}

.pwa-install-button:disabled { opacity: 0.65; cursor: wait; }

.pwa-install-dismiss {
    background: transparent;
    color: #cbd5e1;
    font-size: 20px;
    line-height: 1;
    min-height: 32px;
    min-width: 32px;
    padding: 2px 3px;
    touch-action: manipulation;
}

.pwa-install-button:focus-visible,
.pwa-install-dismiss:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 2px;
}

@media (display-mode: standalone) {
    .pwa-install-prompt {
        display: none !important;
    }
}

@keyframes wiggle-right-icon {
    0%, 100% { transform: translate3d(0, 0, 0); }
    50% { transform: translate3d(4px, 0, 0); }
}

@media screen {
    .print-export-content {
        position: fixed;
        left: -99999px;
        top: 0;
        width: 840px;
        opacity: 0;
        pointer-events: none;
        z-index: -1;
    }
}

@media print {
    @page {
        margin: 12mm 15mm;
        size: A4;
        @top-left {
            content: "David888 Wiki";
            font-size: 8.5pt;
            color: #6b7280;
        }
        @bottom-right {
            content: counter(page) " / " counter(pages);
            font-size: 8.5pt;
            color: #6b7280;
        }
    }

    body.print-export-active #preview-md,
    body.print-export-active #preview-plain {
        display: none !important;
    }

    /* Hide non-printable elements */
    .footer,
    .share-footer,
    .share-meta-bar,
    .divide-line,
    textarea#contents,
    #loading,
    .pwa-install-prompt,
    .tips,
    .modal,
    .publish-nudge-modal,
    .publish-nudge-content,
    .editor-publication-status,
    #presentation-close-btn,
    #presentation-container,
    .editor-pane,
    .editor-code-shell,
    .editor-line-numbers,
    .editor-welcome,
    .editor-status,
    .toolbar-container,
    .toolbar,
    #toolbar,
    .markdown-editor-toolbar-wrap,
    .markdown-editor-toolbar,
    .bottom-sheet,
    #mobile-bottom-sheet,
    .bottom-sheet-backdrop,
    .bottom-sheet-content,
    .reader-controls,
    #reader-controls,
    .floating-tooltip,
    .share-back-to-top,
    #share-back-to-top,
    #toast-container,
    .dropdown-menu,
    .share-menu-dropdown,
    .reading-progress-container,
    .reading-progress-host,
    .reading-progress,
    #reading-progress-bar,
    .scroll-indicator-arrow,
    .annotation-rail-button,
    .annotation-selection-button,
    .annotation-sidebar,
    .annotation-popover,
    .annotation-card,
    .share-annotations-layer,
    #share-annotations-root,
    #share-annotation-root,
    .share-annotations-trigger,
    .share-annotations-popover,
    .footnote-popover,
    #footnote-popover,
    .tiptap-block-handle,
    .david888-drag-handle,
    .tiptap-add-block,
    .tiptap-editor-toolbar,
    .tiptap-slash-menu,
    .tiptap-block-menu,
    .tiptap-bubble-menu,
    .david-blocknote-view .bn-side-menu,
    .david-blocknote-view .bn-toolbar,
    .david-blocknote-ai-dock,
    #md-ai-dock,
    webtalk-widget,
    web-talk-333,
    [data-webtalk-room-id],
    [class*="webtalk"],
    [id*="webtalk"],
    [class*="web-talk"],
    [id*="web-talk"] {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
    }

    /* Reset layouts for page flow */
    html, body {
        height: auto !important;
        min-height: 100% !important;
        overflow: visible !important;
        background: #fff !important;
        color: #000 !important;
        margin: 0 !important;
        padding: 0 !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }

    .note-container,
    .stack,
    .layer_1,
    .layer_2,
    .layer_3,
    .preview-pane,
    .tiptap-editor-shell,
    .david-blocknote-view,
    .print-export-content {
        height: auto !important;
        min-height: 0 !important;
        overflow: visible !important;
        display: block !important;
        float: none !important;
        position: static !important;
        left: auto !important;
        top: auto !important;
        opacity: 1 !important;
        visibility: visible !important;
        pointer-events: auto !important;
        z-index: auto !important;
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
        margin: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
    }

    /* Print content page formatting */
    #preview-md,
    #preview-plain,
    .markdown-body,
    .print-export-content {
        height: auto !important;
        overflow: visible !important;
        padding: 0 !important;
        margin: 0 auto !important;
        background: transparent !important;
        color: #000 !important;
        max-width: 100% !important;
        width: 100% !important;
        font-size: 11pt !important;
        line-height: 1.5 !important;
    }

    .markdown-body {
        background-color: transparent !important;
        color: #000 !important;
    }

    .markdown-body img,
    .print-export-content img,
    #book-print-container img {
        max-width: 100% !important;
        height: auto !important;
        visibility: visible !important;
        opacity: 1 !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
    }

    /* High specificity reset to override body.share-view #preview-md.markdown-body > table negative margins */
    body #preview-md.markdown-body > pre,
    body #preview-md.markdown-body > table,
    body #preview-md.markdown-body > .media-preview,
    body.share-view #preview-md.markdown-body > pre,
    body.share-view #preview-md.markdown-body > table,
    body.share-view #preview-md.markdown-body > .media-preview,
    body.preview-device-mobile #preview-md.markdown-body > pre,
    body.preview-device-mobile #preview-md.markdown-body > table,
    body.preview-device-mobile #preview-md.markdown-body > .media-preview,
    .markdown-body > pre,
    .markdown-body > table,
    .markdown-body > .media-preview,
    .markdown-body table {
        margin-left: 0 !important;
        margin-right: 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
    }

    .markdown-body table {
        display: table !important;
        table-layout: auto !important;
        border-collapse: collapse !important;
        word-break: break-word !important;
        overflow-wrap: anywhere !important;
        overflow: visible !important;
        box-shadow: none !important;
    }

    .markdown-body table th,
    .markdown-body table td {
        padding: 6px 8px !important;
        font-size: 10pt !important;
        line-height: 1.4 !important;
        word-break: break-word !important;
        overflow-wrap: anywhere !important;
        white-space: normal !important;
        box-sizing: border-box !important;
        max-width: none !important;
    }

    /* Keep page breaks clean */
    h1, h2, h3, h4, h5, h6 {
        page-break-after: avoid !important;
        break-after: avoid !important;
        page-break-inside: avoid !important;
        break-inside: avoid !important;
    }
    
    pre, blockquote, tr, img, figure, .markdown-alert, .github-alert, .column-layout, .diagram-block-wrapper {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
    }

    p, li {
        orphans: 3 !important;
        widows: 3 !important;
    }

    .page-break {
        display: block !important;
        height: 0 !important;
        margin: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        page-break-before: always !important;
        break-before: page !important;
    }
    
    a {
        color: #000 !important;
        text-decoration: underline !important;
    }
}

/* Command Palette & Quick Tools Modal */
.command-palette-content {
    position: fixed;
    top: clamp(32px, 8vh, 88px);
    left: 50%;
    transform: translateX(-50%);
    z-index: 1001;
    width: min(640px, calc(100vw - 24px));
    max-height: min(78dvh, 640px);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid var(--modal-border, #ddc58b);
    border-radius: 14px;
    background: var(--modal-bg, #fff9e8);
    color: var(--modal-text, #2b251a);
    box-shadow: 0 22px 54px rgba(0, 0, 0, 0.28);
}
.command-palette-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-bottom: 1px solid var(--modal-border, #ddc58b);
    background: var(--modal-surface, #fff0cc);
}
.command-palette-search-icon {
    display: inline-flex;
    color: var(--modal-muted, #655a43);
    flex-shrink: 0;
}
.command-palette-search {
    flex: 1 1 auto;
    min-width: 0;
    border: 0;
    background: transparent;
    color: var(--modal-text, #2b251a);
    font-size: 15px;
    font-weight: 500;
    outline: none;
}
.command-palette-search::placeholder {
    color: var(--modal-muted, #655a43);
}
.command-palette-esc {
    padding: 2px 7px;
    border-radius: 4px;
    border: 1px solid var(--modal-border, #ddc58b);
    color: var(--modal-muted, #655a43);
    font-size: 11px;
    font-weight: 700;
}
.command-palette-close {
    position: static !important;
    width: 28px;
    height: 28px;
    flex-shrink: 0;
}
.command-palette-quick-settings {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 16px;
    padding: 12px 14px;
    border-bottom: 1px solid var(--modal-border, #ddc58b);
    background: color-mix(in srgb, var(--modal-surface, #fff0cc) 45%, var(--modal-bg, #fff9e8));
    flex-shrink: 0;
}
.cp-quick-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-width: 0;
}
.cp-quick-label {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--modal-muted, #655a43);
    white-space: nowrap;
}
.cp-segmented-group {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px;
    border: 1px solid var(--modal-border, #ddc58b);
    border-radius: 7px;
    background: var(--modal-bg, #fff9e8);
    overflow: hidden;
}
.cp-seg-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 30px;
    padding: 0 9px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: var(--modal-muted, #655a43);
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.14s ease, color 0.14s ease;
}
.cp-seg-btn .svg-icon {
    width: 13px;
    height: 13px;
}
.cp-seg-btn:hover:not(:disabled) {
    background: var(--modal-surface-hover, #fbf0d8);
    color: var(--modal-text, #2b251a);
}
.cp-seg-btn.is-active {
    background: var(--toolbar-active-bg);
    color: var(--toolbar-active-text);
    font-weight: 700;
}
.cp-seg-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}
.cp-seg-btn:focus-visible,
.cp-item:focus-visible {
    outline: 2px solid var(--toolbar-accent, #a9471d);
    outline-offset: -2px;
}
.command-palette-list {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    padding: 12px 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    text-align: left;
}
.cp-group {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
    text-align: left;
}
.cp-group-label {
    padding: 2px 8px;
    font-size: 12.5px;
    font-weight: 700;
    color: var(--modal-muted, #655a43);
    text-align: left;
}
.cp-theme-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
}
.cp-item {
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    gap: 12px;
    width: 100%;
    padding: 10px 12px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: transparent;
    color: var(--modal-text, #2b251a);
    text-align: left !important;
    text-decoration: none;
    cursor: pointer;
    font: inherit;
    transition: background-color 0.12s ease, border-color 0.12s ease;
}
.cp-item .svg-icon {
    width: 18px;
    height: 18px;
    margin: 0;
    flex-shrink: 0;
    color: var(--modal-muted, #655a43);
}
.cp-item-copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    flex: 1 1 auto;
    gap: 3px;
    min-width: 0;
    text-align: left;
}
.cp-item-copy strong {
    font-size: 14px;
    font-weight: 600;
    line-height: 1.35;
    text-align: left;
}
.cp-item-copy small {
    font-size: 12.5px;
    font-weight: 400;
    color: var(--modal-muted, #655a43);
    line-height: 1.45;
    text-align: left;
}
.cp-item:hover,
.cp-item.is-selected {
    background: var(--modal-surface-hover, #fbf0d8);
    border-color: var(--modal-border, #ddc58b);
}
.cp-item.is-active {
    background: var(--toolbar-active-bg);
    color: var(--toolbar-active-text);
    border-color: color-mix(in srgb, var(--toolbar-active-border) 45%, transparent);
}
.cp-item .theme-item-name {
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1.35;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
.cp-item .theme-item-check {
    margin-left: auto;
    font-weight: 700;
}
.command-palette-empty {
    padding: 28px 16px;
    text-align: center;
    font-size: 14px;
    color: var(--modal-muted, #655a43);
}
@media (max-width: 640px) {
    .command-palette-quick-settings,
    .cp-theme-grid {
        grid-template-columns: 1fr;
    }
    .cp-quick-row {
        flex-wrap: wrap;
    }
}
`
