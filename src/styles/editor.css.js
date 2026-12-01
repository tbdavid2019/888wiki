/**
 * src/styles/editor.css.js
 * Editor-specific styles: textarea, preview areas, contents layout
 */
export const getEditorCss = () => `
/* Editor & Preview Areas */
.editor-pane {
    flex: 1;
    min-width: 0;
    min-height: 0;
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.editor-code-shell {
    flex: 1;
    min-width: 0;
    min-height: 0;
    display: flex;
    position: relative;
    overflow: hidden;
    background: var(--editor-bg, #fdfbf6);
    --editor-font-size: 16px;
    --editor-line-height: 1.6;
    --editor-row-height: calc(var(--editor-font-size, 16px) * var(--editor-line-height, 1.6));
    --editor-gutter-digits: 2;
    --editor-gutter-width: clamp(26px, calc(var(--editor-gutter-digits, 2) * 8.5px + 12px), 72px);
}

.editor-code-shell > textarea.contents {
    width: 100%;
    min-height: 0;
    padding: 8px 24px 20px 14px;
}

.editor-welcome {
    position: absolute;
    inset: 0 0 0 var(--editor-gutter-width, 28px);
    z-index: 1;
    display: grid;
    place-content: center;
    width: auto;
    padding: clamp(28px, 8vh, 88px) clamp(32px, 8vw, 120px);
    color: var(--editor-muted, #7a705b);
    font-family: var(--editor-font-family);
    pointer-events: none;
    text-align: center;
}

.editor-welcome__section {
    width: min(100%, 44rem);
    max-width: 100%;
    box-sizing: border-box;
}

.editor-welcome__section--tip {
    margin-top: 24px;
    padding-top: 22px;
    border-top: 1px solid color-mix(in srgb, var(--editor-text, #24211b) 14%, transparent);
}

.editor-welcome__label {
    margin: 0 0 10px;
    color: var(--editor-text, #24211b);
    font-size: 15px;
    font-weight: 700;
    letter-spacing: .01em;
    line-height: 1.45;
}

.editor-welcome__copy {
    font-size: 15px;
    line-height: 1.82;
    overflow-wrap: break-word;
    word-break: break-word;
}

.editor-welcome__copy p {
    margin: 0;
}

.editor-welcome__copy p.is-typing::after {
    content: '▋';
    display: inline-block;
    margin-left: 2px;
    font-size: 0.85em;
    color: #38bdf8;
    animation: welcomeCaret 0.7s infinite;
}

@keyframes welcomeCaret {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
}

.preview-welcome {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: grid;
    place-content: center;
    width: 100%;
    height: 100%;
    padding: clamp(28px, 8vh, 88px) clamp(32px, 8vw, 120px);
    color: var(--preview-muted, #64748b);
    font-family: var(--font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif);
    pointer-events: none;
    text-align: center;
    box-sizing: border-box;
}

.preview-welcome .editor-welcome__section--tip {
    margin-top: 0;
    padding-top: 0;
    border-top: none;
}

.preview-welcome .editor-welcome__label {
    color: var(--text-color, #1e293b);
}

.preview-welcome .editor-welcome__copy {
    color: var(--preview-muted, #64748b);
}

.preview-welcome .editor-welcome__copy p.is-typing::after {
    color: var(--theme-accent, #0969da);
}

@media (max-width: 640px) {
    .editor-welcome {
        inset: 0 0 0 var(--editor-gutter-width, 22px);
        padding: 28px 20px 72px;
    }

    .preview-welcome {
        padding: 24px 16px 48px;
    }

    .editor-welcome__section--tip {
        margin-top: 20px;
        padding-top: 18px;
    }

    .editor-welcome__label,
    .editor-welcome__copy {
        font-size: 14px;
    }
}

.david-blocknote-audio-wrap {
    width: 100%;
    max-width: 520px;
    padding: 10px 14px;
    border-radius: 8px;
    background: var(--editor-surface-muted, rgba(125, 125, 125, 0.08));
    border: 1px solid var(--toolbar-border, #e2e8f0);
}

.david-blocknote-audio-wrap audio {
    width: 100%;
    display: block;
}

.block-editor-pane {
    overflow: hidden;
    background: var(--editor-surface, #fff);
}

.block-editor {
    width: min(900px, 100%);
    height: 100%;
    margin: 0 auto;
    padding: 18px 22px 42px;
    overflow: auto;
    color: var(--text-color, #24292f);
}

.block-editor-toolbar,
.block-card-controls,
.block-body,
.block-field {
    display: flex;
    align-items: center;
    gap: 8px;
}

.block-editor-toolbar {
    position: sticky;
    top: -18px;
    z-index: 2;
    justify-content: space-between;
    margin: -18px -22px 16px;
    padding: 12px 22px;
    border-bottom: 1px solid var(--toolbar-border, #e2dacd);
    background: color-mix(in srgb, var(--editor-surface, #fff) 94%, transparent);
    backdrop-filter: blur(8px);
}

.block-add-select,
.block-type-select,
.block-heading-level,
.block-field-input,
.block-source-input,
.block-action {
    border: 1px solid var(--toolbar-border, #d0d7de);
    border-radius: 6px;
    background: var(--status-control-bg, #fff);
    color: inherit;
    font: inherit;
}

.block-add-select,
.block-type-select,
.block-heading-level,
.block-field-input {
    min-height: 32px;
    padding: 4px 8px;
}

.block-list { display: grid; gap: 10px; }

.block-card {
    padding: 10px 12px 12px;
    border: 1px solid transparent;
    border-radius: 8px;
}

.block-card:hover,
.block-card:focus-within {
    border-color: var(--toolbar-border, #d0d7de);
    background: color-mix(in srgb, var(--status-control-bg, #fff) 94%, #d0d7de);
}

.block-card-controls { justify-content: flex-end; min-height: 28px; }
.block-type-select { margin-right: auto; font-size: 13px; }
.block-action { width: 28px; height: 28px; cursor: pointer; }
.block-action:disabled { opacity: .35; cursor: default; }
.block-action-danger { color: #b42318; }

.block-body { align-items: flex-start; flex-wrap: wrap; }
.block-text-input {
    flex: 1 1 360px;
    min-height: 36px;
    padding: 6px 4px;
    outline: none;
    font-size: 17px;
    line-height: 1.65;
    white-space: pre-wrap;
}
.block-text-input:empty::before { content: attr(placeholder); color: #8c959f; pointer-events: none; }
.block-body-heading .block-text-input { font-size: 26px; font-weight: 700; }
.block-body-quote .block-text-input { padding-left: 14px; border-left: 3px solid var(--toolbar-accent, #c8654b); }
.block-body-bulletList .block-text-input::before { content: '• '; color: var(--toolbar-muted, #6e7781); }

.block-field { flex: 1 1 190px; flex-direction: column; align-items: stretch; font-size: 12px; color: var(--toolbar-muted, #57606a); }
.block-field-input { width: 100%; color: var(--text-color, #24292f); }
.block-source-field { flex-basis: 100%; }
.block-source-input { width: 100%; min-height: 110px; padding: 9px; resize: vertical; font: 13px/1.5 var(--editor-font-family); }
.block-static-help { margin: 4px 0; color: var(--toolbar-muted, #57606a); font-size: 13px; }
.block-upload-button { position: relative; overflow: hidden; display: inline-flex; align-items: center; min-height: 32px; padding: 4px 10px; border: 1px solid var(--toolbar-border, #d0d7de); border-radius: 6px; cursor: pointer; font-size: 13px; }
.block-file-picker { position: absolute; inset: 0; opacity: 0; cursor: pointer; }

@media (max-width: 640px) {
    .block-editor { padding: 12px 12px 32px; }
    .block-editor-toolbar { top: -12px; margin: -12px -12px 12px; padding: 10px 12px; }
    .block-card { padding: 8px; }
    .block-card-controls { gap: 5px; }
    .block-type-select { max-width: 150px; }
}

/* BlockNote Block Editor (with Light/Dark + 20-Theme Palette Support) */
html[data-ui-theme="light"] .block-editor-pane,
html:not([data-ui-theme="dark"]) .block-editor-pane { background: var(--block-theme-bg, var(--editor-surface, #fdfbf6)); }
html[data-ui-theme="dark"] .block-editor-pane { background: var(--block-theme-bg, var(--editor-surface, #161d26)); }
.block-editor { width: 100%; max-width: none; padding: 0; }
.block-editor-pane .block-editor { overflow: auto; }
.david-blocknote-app { min-height: 100%; }
.david-blocknote-view.bn-mantine {
    min-height: 100%;
    padding: 34px clamp(20px, 6vw, 76px) 80px;
    --bn-colors-editor-background: var(--block-theme-bg, var(--editor-surface, #fdfbf6));
    --bn-colors-editor-text: var(--block-theme-text, var(--editor-text, #24211b));
    --bn-colors-menu-background: var(--modal-bg, #fff9e8);
    --bn-colors-menu-text: var(--modal-text, #2b251a);
    --bn-colors-tooltip-background: var(--modal-bg, #fff9e8);
    --bn-colors-tooltip-text: var(--modal-text, #2b251a);
    --bn-colors-hovered-background: var(--modal-surface-hover, #f5ebd2);
    --bn-colors-selected-background: var(--toolbar-active-bg, rgba(255, 176, 16, 0.24));
    --bn-colors-selected-text: var(--toolbar-active-text, #17324d);
    --bn-colors-border: var(--modal-border, #ddc58b);
    background: var(--bn-colors-editor-background);
    color: var(--bn-colors-editor-text);
}
.david-blocknote-view .bn-editor {
    min-height: calc(100vh - 230px);
    width: 100%;
    max-width: var(--preview-max-width, 100%);
    margin: 0 auto;
    padding: 0;
    font-family: var(--editor-font-family);
    font-size: 17px;
    line-height: 1.8;
    background: transparent !important;
    color: var(--bn-colors-editor-text);
}
.david-blocknote-view .bn-editor :is(h1, h2, h3) { color: var(--block-theme-accent, inherit); }
.david-blocknote-view .bn-editor a { color: var(--block-theme-accent, var(--toolbar-accent, #a9471d)); }
.david-blocknote-view .bn-editor blockquote { border-left-color: var(--block-theme-accent, var(--toolbar-accent, #a9471d)); }

/* Light Preview Themes mapped onto Block Editor */
html:not([data-ui-theme="dark"])[data-preview-theme="ayu-light"] { --block-theme-bg: #fcfcfc; --block-theme-text: #5c6166; --block-theme-accent: #a05600; }
html:not([data-ui-theme="dark"])[data-preview-theme="claude-canvas"] { --block-theme-bg: #faf8f5; --block-theme-text: #2c2a29; --block-theme-accent: #c8654b; }
html:not([data-ui-theme="dark"])[data-preview-theme="catppuccin-latte"] { --block-theme-bg: #eff1f5; --block-theme-text: #4c4f69; --block-theme-accent: #1e66f5; }
html:not([data-ui-theme="dark"])[data-preview-theme="botanical"] { --block-theme-bg: #f4f6f0; --block-theme-text: #2d382c; --block-theme-accent: #4c7246; }
html:not([data-ui-theme="dark"])[data-preview-theme="shopify-mint"] { --block-theme-bg: #f3faf6; --block-theme-text: #1c352d; --block-theme-accent: #008060; }
html:not([data-ui-theme="dark"])[data-preview-theme="newsprint"] { --block-theme-bg: #f7f4eb; --block-theme-text: #1e1e1e; --block-theme-accent: #8b2635; }
html:not([data-ui-theme="dark"])[data-preview-theme="notion-clean"] { --block-theme-bg: #ffffff; --block-theme-text: #37352f; --block-theme-accent: #2383e2; }
html:not([data-ui-theme="dark"])[data-preview-theme="retro"] { --block-theme-bg: #f4efe0; --block-theme-text: #1f2430; --block-theme-accent: #000080; }
html:not([data-ui-theme="dark"])[data-preview-theme="organic"] { --block-theme-bg: #faf5ef; --block-theme-text: #3d312a; --block-theme-accent: #b85d3b; }
html:not([data-ui-theme="dark"])[data-preview-theme="green-simple"] { --block-theme-bg: #f6faf7; --block-theme-text: #243629; --block-theme-accent: #236b3e; }
html:not([data-ui-theme="dark"])[data-preview-theme="professional"] { --block-theme-bg: #f8fafc; --block-theme-text: #1e293b; --block-theme-accent: #1d4ed8; }
html:not([data-ui-theme="dark"])[data-preview-theme="bauhaus"] { --block-theme-bg: #fbf8f1; --block-theme-text: #1b1b18; --block-theme-accent: #c93b2b; }
html:not([data-ui-theme="dark"])[data-preview-theme="neo-brutalism"] { --block-theme-bg: #fffdf5; --block-theme-text: #111111; --block-theme-accent: #d9480f; }
html:not([data-ui-theme="dark"])[data-preview-theme="playful-geometric"] { --block-theme-bg: #fdf8fc; --block-theme-text: #2f243a; --block-theme-accent: #9d174d; }
html:not([data-ui-theme="dark"])[data-preview-theme="sketch"] { --block-theme-bg: #fdfcf7; --block-theme-text: #2b2b2b; --block-theme-accent: #495057; }

/* Dark Preview Themes mapped onto Block Editor */
html[data-ui-theme="dark"][data-preview-theme="tokyo-night"] { --block-theme-bg: #1a1b26; --block-theme-text: #a9b1d6; --block-theme-accent: #7aa2f7; }
html[data-ui-theme="dark"][data-preview-theme="catppuccin-macchiato"] { --block-theme-bg: #24273a; --block-theme-text: #cad3f5; --block-theme-accent: #8aadf4; }
html[data-ui-theme="dark"][data-preview-theme="terminal"] { --block-theme-bg: #0d1117; --block-theme-text: #c9d1d9; --block-theme-accent: #58a6ff; }
html[data-ui-theme="dark"][data-preview-theme="kanagawa"] { --block-theme-bg: #1f1f28; --block-theme-text: #dcd7ba; --block-theme-accent: #7e9cd8; }
html[data-ui-theme="dark"][data-preview-theme="x-ai"] { --block-theme-bg: #0a0b0e; --block-theme-text: #e6e8ec; --block-theme-accent: #a0c3ec; }
.david-blocknote-view .bn-side-menu { z-index: 12; }
.david-blocknote-view .bn-suggestion-menu { max-height: min(420px, calc(100dvh - 28px)); }
.david-blocknote-view .bn-formatting-toolbar { border-radius: 9px; box-shadow: 0 10px 28px rgba(15, 23, 42, .16); }
.david-blocknote-embed { width: 100%; margin: 10px 0; overflow: hidden; border: 1px solid var(--toolbar-border, #d0d7de); border-radius: 10px; background: color-mix(in srgb, var(--status-control-bg, #fff) 96%, #d0d7de); box-sizing: border-box; }
.david-blocknote-embed header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 7px 10px; border-bottom: 1px solid color-mix(in srgb, var(--toolbar-border, #d0d7de) 75%, transparent); color: var(--toolbar-muted, #57606a); font-size: 12px; }
.david-blocknote-embed header button { min-height: 30px; padding: 0 9px; border: 0; border-radius: 6px; background: transparent; color: var(--toolbar-accent, #c8654b); cursor: pointer; font: inherit; }
.david-blocknote-embed header button:hover, .david-blocknote-embed header button:focus-visible { background: var(--toolbar-bg-hover, #f0f2f4); outline: none; }
.david-blocknote-embed-preview { display: grid; min-height: 54px; place-items: start; padding: 12px; color: var(--toolbar-muted, #57606a); font-size: 13px; }
.david-blocknote-embed-preview img { display: block; max-width: 100%; max-height: 360px; border-radius: 5px; }
.david-blocknote-view .bn-block-content[data-content-type="checkListItem"] { display: flex; align-items: baseline; gap: 8px; }
.david-blocknote-view .bn-block-content[data-content-type="checkListItem"][data-check-list-item-checked="true"] .bn-inline-content,
.david-blocknote-view .bn-block-content[data-content-type="checkListItem"][data-checked="true"] .bn-inline-content,
.david-blocknote-view .bn-block-content[data-content-type="checkListItem"]:has(input:checked) .bn-inline-content { text-decoration: line-through; opacity: 0.55; color: var(--toolbar-muted, #6e7781); transition: all 0.2s ease; }
.david-blocknote-view .bn-block-content[data-content-type="checkListItem"] input[type="checkbox"] { cursor: pointer; border-radius: 4px; accent-color: var(--toolbar-accent, #0969da); transition: transform 0.12s ease; }
.david-blocknote-view .bn-block-content[data-content-type="checkListItem"] input[type="checkbox"]:hover { transform: scale(1.1); }
.david-blocknote-menu-icon { display: inline-grid; width: 20px; place-items: center; color: var(--toolbar-accent, #c8654b); font-size: 12px; }
.david-blocknote-dialog { position: fixed; inset: 0; z-index: 1300; display: grid; place-items: center; padding: 16px; }
.david-blocknote-dialog-backdrop { position: absolute; inset: 0; background: rgba(15, 23, 42, .48); backdrop-filter: blur(3px); }
.david-blocknote-dialog-card { position: relative; z-index: 1; display: grid; gap: 14px; width: min(560px, 100%); max-height: min(720px, calc(100dvh - 32px)); overflow: auto; padding: 20px; box-sizing: border-box; border: 1px solid var(--toolbar-border, #d0d7de); border-radius: 14px; background: var(--editor-surface, #fff); color: var(--text-color, #24292f); box-shadow: 0 24px 70px rgba(15, 23, 42, .3); }
.david-blocknote-dialog-card header, .david-blocknote-dialog-card footer { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.david-blocknote-dialog-card h2 { margin: 0; font-size: 18px; }
.david-blocknote-dialog-card label { display: grid; gap: 6px; font-size: 14px; font-weight: 650; }
.david-blocknote-dialog-card :is(input, textarea) { width: 100%; box-sizing: border-box; padding: 9px 10px; border: 1px solid var(--toolbar-border, #d0d7de); border-radius: 7px; background: var(--editor-surface, #fff); color: inherit; font: 400 14px/1.55 var(--editor-font-family); }
.david-blocknote-dialog-card textarea { min-height: 160px; resize: vertical; }
.david-blocknote-dialog-card button { min-height: 36px; padding: 0 14px; border: 1px solid var(--toolbar-border, #d0d7de); border-radius: 7px; background: var(--toolbar-bg, #fff); color: inherit; cursor: pointer; font: inherit; }
.david-blocknote-dialog-card footer button[type="submit"] { border-color: var(--toolbar-accent, #c8654b); background: var(--toolbar-accent, #c8654b); color: #fff; }
.david-blocknote-dialog-card :is(button, input, textarea):focus-visible { outline: 2px solid var(--toolbar-accent, #c8654b); outline-offset: 2px; }
.david-blocknote-dialog-error { min-height: 1.3em; margin: -4px 0 0; color: #b42318; font-size: 13px; }
/* Google Docs-style Floating AI Collaborator for BlockNote */
.david-blocknote-app { position: relative; }
.david-blocknote-ai-dock {
    position: sticky;
    bottom: 18px;
    z-index: 25;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    width: min(760px, calc(100% - 32px));
    margin: 12px auto 0;
    pointer-events: none;
}
.david-blocknote-ai-dock.is-collapsed {
    align-items: flex-end;
    width: min(var(--preview-max-width, 920px), calc(100% - 32px));
}
.david-blocknote-ai-dock.is-overlay {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 14px;
    margin: 0 auto;
    z-index: 30;
}
.david-blocknote-ai-dock.is-overlay.is-canvas-dock {
    bottom: 84px;
}
.david-blocknote-ai-dock.is-overlay.is-whiteboard-dock {
    bottom: 72px;
}
.david-blocknote-ai-dock.is-markdown-dock .david-blocknote-ai-preview {
    max-height: min(210px, 32dvh);
}
.david-blocknote-ai-dock > * { pointer-events: auto; }
.david-blocknote-ai-trigger {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    height: 36px;
    padding: 0 14px;
    border: 1px solid var(--toolbar-border, #d0d7de);
    border-radius: 999px;
    background: color-mix(in srgb, var(--editor-surface, #fff) 92%, transparent);
    color: var(--block-theme-text, var(--text-color, #24292f));
    font: 600 12.5px/1 var(--editor-font-family);
    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.12);
    backdrop-filter: blur(12px);
    cursor: pointer;
    transition: transform 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
}
.david-blocknote-ai-trigger:hover,
.david-blocknote-ai-trigger:focus-visible {
    transform: translateY(-1px);
    border-color: var(--block-theme-accent, var(--toolbar-accent, #c8654b));
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.16);
    outline: none;
}
.david-blocknote-ai-trigger kbd {
    padding: 2px 5px;
    border-radius: 5px;
    border: 1px solid color-mix(in srgb, var(--toolbar-border, #d0d7de) 80%, transparent);
    font: 500 10.5px/1 var(--editor-font-family);
    opacity: 0.72;
}
.david-blocknote-ai-sparkle { color: var(--block-theme-accent, var(--toolbar-accent, #c8654b)); font-size: 13px; }
.david-blocknote-ai-chips {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    max-width: 100%;
}
.david-blocknote-ai-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 34px;
    padding: 0 13px;
    border: 1px solid color-mix(in srgb, var(--toolbar-border, #d0d7de) 85%, transparent);
    border-radius: 999px;
    background: color-mix(in srgb, var(--editor-surface, #fff) 94%, var(--block-theme-accent, #c8654b) 4%);
    color: var(--block-theme-text, var(--text-color, #24292f));
    font: 500 13px/1 var(--editor-font-family);
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
    backdrop-filter: blur(10px);
    cursor: pointer;
    transition: background 0.14s ease, border-color 0.14s ease, transform 0.12s ease;
}
.david-blocknote-ai-chip:hover:not(:disabled),
.david-blocknote-ai-chip.is-active {
    border-color: var(--block-theme-accent, var(--toolbar-accent, #c8654b));
    background: color-mix(in srgb, var(--editor-surface, #fff) 86%, var(--block-theme-accent, #c8654b) 14%);
    transform: translateY(-1px);
}
.david-blocknote-ai-chip:disabled { opacity: 0.55; cursor: not-allowed; }
.david-blocknote-ai-more-wrap { position: relative; }
.david-blocknote-ai-more-menu {
    position: absolute;
    bottom: calc(100% + 8px);
    right: 0;
    min-width: 180px;
    display: grid;
    gap: 2px;
    padding: 6px;
    border: 1px solid var(--toolbar-border, #d0d7de);
    border-radius: 12px;
    background: var(--modal-bg, var(--editor-surface, #fff));
    box-shadow: 0 14px 32px rgba(15, 23, 42, 0.18);
    z-index: 30;
}
.david-blocknote-ai-more-menu button {
    padding: 8px 10px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--modal-text, var(--block-theme-text, #24292f));
    font: 500 13px/1.3 var(--editor-font-family);
    text-align: left;
    cursor: pointer;
}
.david-blocknote-ai-more-menu button:hover {
    background: var(--modal-surface-hover, var(--toolbar-bg-hover, #f0f2f4));
}
.david-blocknote-ai-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    padding: 6px 8px 6px 10px;
    box-sizing: border-box;
    border: 1px solid color-mix(in srgb, var(--block-theme-accent, #c8654b) 35%, var(--toolbar-border, #d0d7de));
    border-radius: 999px;
    background: color-mix(in srgb, var(--editor-surface, #fff) 96%, transparent);
    color: var(--block-theme-text, var(--text-color, #24292f));
    box-shadow: 0 8px 28px rgba(15, 23, 42, 0.12), 0 0 0 3px color-mix(in srgb, var(--block-theme-accent, #3b82f6) 10%, transparent);
    backdrop-filter: blur(14px);
}
.david-blocknote-ai-pill:focus-within {
    border-color: var(--block-theme-accent, var(--toolbar-accent, #c8654b));
    box-shadow: 0 10px 32px rgba(15, 23, 42, 0.16), 0 0 0 4px color-mix(in srgb, var(--block-theme-accent, #3b82f6) 18%, transparent);
}
.david-blocknote-ai-scope-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex: 0 0 auto;
    height: 30px;
    padding: 0 10px;
    border: 1px solid color-mix(in srgb, var(--toolbar-border, #d0d7de) 80%, transparent);
    border-radius: 999px;
    background: color-mix(in srgb, var(--editor-surface, #fff) 88%, var(--block-theme-accent, #c8654b) 10%);
    color: inherit;
    font: 600 11.5px/1 var(--editor-font-family);
    cursor: pointer;
    white-space: nowrap;
}
.david-blocknote-ai-scope-btn.is-static { opacity: 0.8; cursor: default; }
.david-blocknote-ai-icon-btn {
    display: inline-grid;
    place-items: center;
    flex: 0 0 auto;
    width: 30px;
    height: 30px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--toolbar-muted, #57606a);
    font-size: 16px;
    cursor: pointer;
}
.david-blocknote-ai-icon-btn:hover,
.david-blocknote-ai-icon-btn.is-active {
    background: var(--toolbar-bg-hover, rgba(128, 128, 128, 0.14));
    color: var(--block-theme-accent, var(--toolbar-accent, #c8654b));
}
.david-blocknote-ai-input {
    flex: 1 1 auto;
    min-width: 0;
    height: 34px;
    padding: 0 6px;
    border: 0;
    background: transparent;
    color: inherit;
    font: 400 14.5px/1.4 var(--editor-font-family);
    outline: none;
}
.david-blocknote-ai-input::placeholder { color: var(--toolbar-muted, #6e7781); opacity: 0.85; }
.david-blocknote-ai-send {
    display: inline-grid;
    place-items: center;
    flex: 0 0 auto;
    width: 34px;
    height: 34px;
    border: 0;
    border-radius: 999px;
    background: var(--block-theme-accent, var(--toolbar-accent, #c8654b));
    color: #fff;
    font: 700 16px/1 var(--editor-font-family);
    cursor: pointer;
    transition: opacity 0.14s ease, transform 0.12s ease;
}
.david-blocknote-ai-send:disabled {
    background: color-mix(in srgb, var(--toolbar-border, #d0d7de) 80%, transparent);
    color: var(--toolbar-muted, #6e7781);
    cursor: not-allowed;
}
.david-blocknote-ai-send:not(:disabled):hover { transform: scale(1.04); }
.david-blocknote-ai-subbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    width: 100%;
    padding: 8px 12px;
    box-sizing: border-box;
    border: 1px solid var(--toolbar-border, #d0d7de);
    border-radius: 14px;
    background: color-mix(in srgb, var(--editor-surface, #fff) 96%, transparent);
    color: var(--block-theme-text, var(--text-color, #24292f));
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.1);
    backdrop-filter: blur(12px);
    font-size: 12.5px;
}
.david-blocknote-ai-subbar-label { font-weight: 600; color: var(--toolbar-muted, #57606a); }
.david-blocknote-ai-subchip {
    height: 26px;
    padding: 0 10px;
    border: 1px solid var(--toolbar-border, #d0d7de);
    border-radius: 999px;
    background: transparent;
    color: inherit;
    font: 500 12px/1 var(--editor-font-family);
    cursor: pointer;
}
.david-blocknote-ai-subchip.is-active {
    border-color: var(--block-theme-accent, var(--toolbar-accent, #c8654b));
    background: color-mix(in srgb, var(--block-theme-accent, #c8654b) 14%, transparent);
    color: var(--block-theme-accent, var(--toolbar-accent, #c8654b));
}
.david-blocknote-ai-lang-input {
    width: 110px;
    height: 26px;
    padding: 0 8px;
    border: 1px solid var(--toolbar-border, #d0d7de);
    border-radius: 8px;
    background: transparent;
    color: inherit;
    font: 400 12px/1 var(--editor-font-family);
}
.david-blocknote-ai-bilingual { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; cursor: pointer; }
.david-blocknote-ai-card {
    width: 100%;
    box-sizing: border-box;
    padding: 12px 14px;
    border: 1px solid var(--toolbar-border, #d0d7de);
    border-radius: 16px;
    background: color-mix(in srgb, var(--editor-surface, #fff) 97%, transparent);
    color: var(--block-theme-text, var(--text-color, #24292f));
    box-shadow: 0 14px 36px rgba(15, 23, 42, 0.16);
    backdrop-filter: blur(14px);
    display: grid;
    gap: 10px;
}
.david-blocknote-ai-card-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.david-blocknote-ai-card-title { font-size: 13px; font-weight: 700; color: var(--block-theme-accent, var(--toolbar-accent, #c8654b)); }
.david-blocknote-ai-embed-note { font-weight: 500; color: var(--toolbar-muted, #57606a); margin-left: 4px; }
.david-blocknote-ai-card-close {
    width: 26px; height: 26px; border: 0; border-radius: 999px;
    background: transparent; color: var(--toolbar-muted, #57606a); font-size: 18px; cursor: pointer;
}
.david-blocknote-ai-status { font-size: 12.5px; color: var(--toolbar-muted, #57606a); }
.david-blocknote-ai-error { font-size: 12.5px; color: #dc2626; font-weight: 500; }
.david-blocknote-ai-question p { margin: 0 0 8px; font-size: 13.5px; font-weight: 500; }
.david-blocknote-ai-question-options { display: flex; flex-wrap: wrap; gap: 6px; }
.david-blocknote-ai-preview {
    max-height: min(260px, 38dvh);
    overflow-y: auto;
    padding: 10px 12px;
    border: 1px solid color-mix(in srgb, var(--toolbar-border, #d0d7de) 75%, transparent);
    border-radius: 10px;
    background: color-mix(in srgb, var(--editor-surface, #fff) 90%, #64748b 6%);
    font-size: 14px;
    line-height: 1.65;
}
.david-blocknote-ai-preview pre { margin: 0; white-space: pre-wrap; font-size: 12.5px; }
.david-blocknote-ai-card-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}
.david-blocknote-ai-card-hint { font-size: 11.5px; color: var(--toolbar-muted, #57606a); }
.david-blocknote-ai-card-btns { display: flex; align-items: center; gap: 8px; margin-left: auto; }
.david-blocknote-ai-btn {
    height: 30px;
    padding: 0 12px;
    border: 1px solid var(--toolbar-border, #d0d7de);
    border-radius: 8px;
    background: transparent;
    color: inherit;
    font: 600 12.5px/1 var(--editor-font-family);
    cursor: pointer;
}
.david-blocknote-ai-btn.is-primary {
    border-color: var(--block-theme-accent, var(--toolbar-accent, #c8654b));
    background: var(--block-theme-accent, var(--toolbar-accent, #c8654b));
    color: #fff;
}
html[data-ui-theme="dark"] .david-blocknote-ai-pill,
html[data-ui-theme="dark"] .david-blocknote-ai-card,
html[data-ui-theme="dark"] .david-blocknote-ai-subbar,
html[data-ui-theme="dark"] .david-blocknote-ai-trigger,
html[data-ui-theme="dark"] .david-blocknote-ai-chip {
    background: color-mix(in srgb, var(--block-theme-bg, #1a1b26) 92%, #0f172a);
    border-color: color-mix(in srgb, var(--modal-border, #334155) 85%, transparent);
}
.tiptap-editor-shell { position: relative; width: min(920px, 100%); min-height: 100%; margin: 0 auto; padding: 38px 28px 72px; }
.tiptap-editor-toolbar {
    position: absolute; top: 10px; right: 28px; z-index: 5; display: flex; align-items: center; gap: 2px;
    padding: 3px; border: 1px solid color-mix(in srgb, var(--toolbar-border, #d0d7de) 85%, transparent); border-radius: 9px;
    background: color-mix(in srgb, var(--editor-surface, #fff) 94%, transparent); box-shadow: 0 3px 14px rgba(15, 23, 42, .08);
    backdrop-filter: blur(14px); scrollbar-width: none;
}
.tiptap-editor-toolbar::-webkit-scrollbar { display: none; }
.tiptap-toolbar-button, .tiptap-insert-menu {
    flex: 0 0 auto; min-width: 36px; height: 36px; padding: 0 8px; border: 1px solid transparent; border-radius: 7px;
    background: transparent; color: var(--text-color, #24292f); font: 600 13px/1 var(--editor-font-family); cursor: pointer;
}
.tiptap-toolbar-button:hover, .tiptap-toolbar-button:focus-visible, .tiptap-toolbar-button.is-active,
.tiptap-insert-menu:hover, .tiptap-insert-menu:focus-visible { border-color: var(--toolbar-border, #d0d7de); background: var(--toolbar-bg-hover, #f0f2f4); color: var(--toolbar-accent, #c8654b); }
.tiptap-toolbar-button:focus-visible, .tiptap-insert-menu:focus-visible { outline: 2px solid var(--toolbar-accent, #c8654b); outline-offset: 1px; }
.tiptap-editor-toolbar [data-command="openBlockMenu"] { width: auto; min-width: 36px; padding: 0 10px; font-size: 20px; font-weight: 400; }
.tiptap-insert-menu { width: auto; min-width: 72px; font-weight: 500; }
.tiptap-editor-canvas { min-height: calc(100vh - 220px); cursor: text; }
.tiptap-editor-canvas .ProseMirror { min-height: inherit; outline: none; color: var(--text-color, #24292f); font: 17px/1.8 var(--editor-font-family); }
.tiptap-editor-canvas .ProseMirror > :first-child { margin-top: 0; }
.tiptap-editor-canvas .ProseMirror :is(h1, h2, h3) { margin: 1.25em 0 .48em; line-height: 1.28; letter-spacing: -.025em; }
.tiptap-editor-canvas .ProseMirror h1 { font-size: 2.15em; }
.tiptap-editor-canvas .ProseMirror h2 { font-size: 1.65em; }
.tiptap-editor-canvas .ProseMirror h3 { font-size: 1.34em; }
.tiptap-editor-canvas .ProseMirror p { margin: .62em 0; }
.tiptap-editor-canvas .ProseMirror :is(ul, ol) { padding-left: 1.55em; }

.tiptap-dialog {
    position: fixed;
    inset: 0;
    z-index: 1300;
    display: grid;
    place-items: center;
    padding: 16px;
}
.tiptap-dialog[hidden] { display: none; }
.tiptap-dialog-backdrop { position: absolute; inset: 0; background: rgba(15, 23, 42, .48); backdrop-filter: blur(3px); }
.tiptap-dialog-content {
    position: relative;
    z-index: 1;
    width: min(560px, 100%);
    max-height: min(720px, calc(100dvh - 32px));
    overflow: auto;
    display: grid;
    gap: 14px;
    padding: 20px;
    box-sizing: border-box;
    border: 1px solid var(--toolbar-border, #d0d7de);
    border-radius: 14px;
    background: var(--editor-surface, #fff);
    color: var(--text-color, #24292f);
    box-shadow: 0 24px 70px rgba(15, 23, 42, .3);
}
.tiptap-dialog-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.tiptap-dialog-header h2 { margin: 0; font-size: 18px; }
.tiptap-dialog-close, .tiptap-dialog-cancel, .tiptap-dialog-submit {
    min-height: 36px;
    border: 1px solid var(--toolbar-border, #d0d7de);
    border-radius: 7px;
    background: var(--toolbar-bg, #fff);
    color: inherit;
    font: inherit;
    cursor: pointer;
}
.tiptap-dialog-close { width: 36px; font-size: 22px; line-height: 1; }
.tiptap-dialog-submit { border-color: var(--toolbar-accent, #c8654b); background: var(--toolbar-accent, #c8654b); color: #fff; padding: 0 14px; }
.tiptap-dialog-cancel { padding: 0 14px; }
.tiptap-dialog :is(button, input, textarea):focus-visible { outline: 2px solid var(--toolbar-accent, #c8654b); outline-offset: 2px; }
.tiptap-dialog-help { margin: -4px 0 0; color: var(--toolbar-muted, #57606a); font-size: 13px; line-height: 1.55; }
.tiptap-dialog-field { display: grid; gap: 6px; font-size: 14px; font-weight: 650; }
.tiptap-dialog-field input, .tiptap-dialog-field textarea {
    width: 100%; box-sizing: border-box; border: 1px solid var(--toolbar-border, #d0d7de); border-radius: 7px;
    padding: 9px 10px; background: var(--editor-surface, #fff); color: inherit; font: 400 14px/1.55 var(--editor-font-family, inherit);
}
.tiptap-dialog-field textarea { resize: vertical; min-height: 150px; }
.tiptap-dialog-error { min-height: 1.3em; margin: -4px 0 0; color: #b42318; font-size: 13px; }
.tiptap-dialog-actions { display: flex; justify-content: flex-end; gap: 8px; }
.tiptap-embed-edit { margin-left: auto; }
.tiptap-embed-card-header .tiptap-toolbar-button { min-width: 32px; height: 32px; }
.tiptap-editor-canvas .ProseMirror li p { margin: .25em 0; }
.tiptap-editor-canvas .ProseMirror blockquote { margin: 1em 0; padding-left: 1em; border-left: 3px solid var(--toolbar-accent, #c8654b); color: var(--toolbar-muted, #57606a); }
.tiptap-editor-canvas .ProseMirror pre { margin: 1em 0; padding: 14px 16px; overflow-x: auto; border-radius: 8px; background: #20212b; color: #eef0f3; font: 13px/1.65 var(--editor-font-family); }
.tiptap-editor-canvas .ProseMirror code { padding: .12em .28em; border-radius: 4px; background: color-mix(in srgb, var(--toolbar-border, #d0d7de) 35%, transparent); font: .88em var(--editor-font-family); }
.tiptap-editor-canvas .ProseMirror pre code { padding: 0; background: transparent; font-size: inherit; }
.tiptap-editor-canvas .ProseMirror hr { margin: 1.6em 0; border: 0; border-top: 1px solid var(--toolbar-border, #d0d7de); }
.tiptap-editor-canvas .ProseMirror .is-editor-empty:first-child::before { content: attr(data-placeholder); float: left; height: 0; color: #9aa1a9; pointer-events: none; }
.tiptap-embed-card { margin: 1.1em 0; overflow: hidden; border: 1px solid var(--toolbar-border, #d0d7de); border-radius: 10px; background: color-mix(in srgb, var(--status-control-bg, #fff) 97%, #d0d7de); box-shadow: 0 1px 2px rgba(0, 0, 0, .04); }
.tiptap-embed-card.ProseMirror-selectednode { outline: 2px solid var(--toolbar-accent, #c8654b); outline-offset: 2px; }
.tiptap-embed-card-header { display: flex; align-items: center; justify-content: space-between; padding: 7px 10px; border-bottom: 1px solid color-mix(in srgb, var(--toolbar-border, #d0d7de) 75%, transparent); font-size: 12px; color: var(--toolbar-muted, #57606a); }
.tiptap-embed-delete { width: 24px; height: 24px; border: 0; border-radius: 5px; background: transparent; color: #b42318; cursor: pointer; font-size: 17px; }
.tiptap-embed-delete:hover { background: #fff0ef; }
.tiptap-embed-preview { display: grid; min-height: 52px; place-items: start; padding: 12px; color: var(--toolbar-muted, #57606a); font-size: 13px; }
.tiptap-embed-preview img { display: block; max-width: 100%; max-height: 360px; border-radius: 5px; }
.tiptap-embed-preview pre { width: 100%; margin: 0; white-space: pre-wrap; font: 12px/1.5 var(--editor-font-family); }
.tiptap-slash-menu, .tiptap-block-menu { position: fixed; z-index: 20; display: grid; width: min(340px, calc(100vw - 24px)); max-height: min(360px, calc(100dvh - 24px)); padding: 6px; overflow-y: auto; border: 1px solid var(--toolbar-border, #d0d7de); border-radius: 10px; background: var(--status-control-bg, #fff); box-shadow: 0 14px 35px rgba(0, 0, 0, .16); }
.tiptap-slash-menu[hidden], .tiptap-block-menu[hidden] { display: none; }
.tiptap-slash-item { display: grid; gap: 2px; padding: 9px 10px; border: 0; border-radius: 7px; background: transparent; color: inherit; text-align: left; cursor: pointer; }
.tiptap-slash-item:hover, .tiptap-slash-item:focus-visible { background: var(--toolbar-bg-hover, #f0f2f4); outline: none; }
.tiptap-slash-item small { color: var(--toolbar-muted, #57606a); }
.tiptap-bubble-menu { display: flex; width: max-content; max-width: calc(100vw - 24px); gap: 3px; padding: 5px; border: 1px solid var(--toolbar-border, #d0d7de); border-radius: 8px; background: var(--status-control-bg, #fff); box-shadow: 0 8px 20px rgba(0, 0, 0, .15); white-space: nowrap; }
.tiptap-block-handle { display: flex; align-items: center; gap: 1px; padding: 2px; border-radius: 7px; background: var(--editor-surface, #fff); box-shadow: 0 2px 9px rgba(15, 23, 42, .12); }
.tiptap-add-block, .david888-drag-handle { display: grid; width: 26px; height: 28px; place-items: center; border: 0; border-radius: 5px; background: transparent; color: var(--toolbar-muted, #57606a); font-size: 19px; line-height: 1; }
.tiptap-add-block { cursor: pointer; font-size: 22px; font-weight: 300; }
.david888-drag-handle { cursor: grab; }
.tiptap-add-block:hover, .tiptap-add-block:focus-visible, .david888-drag-handle:hover { background: var(--toolbar-bg-hover, #f0f2f4); color: var(--toolbar-accent, #c8654b); outline: none; }
.david888-drag-handle:active { cursor: grabbing; }

@media (max-width: 640px) {
    .tiptap-toolbar-button, .tiptap-insert-menu { min-width: 40px; height: 40px; }
    .tiptap-dialog { padding: 12px; align-items: end; }
    .tiptap-dialog-content { width: 100%; max-height: min(82dvh, calc(100dvh - 24px)); border-radius: 16px; padding: 18px; }
    .tiptap-dialog-close, .tiptap-dialog-cancel, .tiptap-dialog-submit { min-height: 44px; }
    .tiptap-editor-shell { padding: 46px 16px 48px; }
    .tiptap-editor-toolbar { top: 8px; right: 16px; }
    .tiptap-editor-canvas .ProseMirror { font-size: 16px; }
    .tiptap-editor-canvas .ProseMirror h1 { font-size: 1.9em; }
    .tiptap-slash-menu, .tiptap-block-menu { right: 12px; left: 12px !important; width: auto; }
    .tiptap-block-handle { display: none !important; }
    .tiptap-bubble-menu { max-width: calc(100vw - 24px); overflow-x: auto; }
    .david-blocknote-view.bn-mantine { padding: 22px 16px 54px; }
    .david-blocknote-view .bn-editor { min-height: calc(100vh - 190px); font-size: 16px; }
    .david-blocknote-dialog { align-items: end; padding: 12px; }
    .david-blocknote-dialog-card { max-height: min(82dvh, calc(100dvh - 24px)); padding: 18px; border-radius: 16px; }
    .david-blocknote-dialog-card button { min-height: 44px; }
    .david-blocknote-ai-dock { width: calc(100% - 20px); bottom: 12px; }
    .david-blocknote-ai-dock.is-overlay.is-canvas-dock { bottom: 68px; }
    .david-blocknote-ai-dock.is-overlay.is-canvas-dock.has-selection-toolbar { bottom: 120px; }
    .david-blocknote-ai-dock.is-overlay.is-whiteboard-dock { bottom: 64px; }
    .david-blocknote-ai-chips { justify-content: flex-start; flex-wrap: nowrap; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
    .david-blocknote-ai-chips::-webkit-scrollbar { display: none; }
    .david-blocknote-ai-chip { flex: 0 0 auto; }
    .david-blocknote-ai-trigger kbd { display: none; }
    .david-blocknote-ai-pill { border-radius: 22px; }
    .david-blocknote-ai-scope-btn span:last-child { max-width: 72px; overflow: hidden; text-overflow: ellipsis; }
}

.editor-status {
    flex: 0 0 auto;
    min-height: 24px;
    padding: 4px 10px;
    overflow: hidden;
    border-top: 1px solid var(--editor-status-border, #e2d7bd);
    background: var(--editor-status-bg, #f4efe3);
    color: var(--editor-status-text, #5c5340);
    font-family: var(--editor-font-family);
    font-size: 11px;
    line-height: 16px;
    white-space: nowrap;
}

.editor-line-numbers {
    flex: 0 0 var(--editor-gutter-width, 28px);
    min-width: var(--editor-gutter-width, 28px);
    width: var(--editor-gutter-width, 28px);
    box-sizing: border-box;
    padding: 8px 6px 20px 4px;
    overflow: hidden;
    border-right: 1px solid color-mix(in srgb, var(--editor-text, #24211b) 10%, transparent);
    background: var(--editor-gutter-bg, #f7f2e7);
    color: var(--editor-gutter-text, #8c8168);
    font-family: var(--editor-font-family);
    font-size: 13px;
    line-height: var(--editor-row-height, 25.6px);
    text-align: right;
    user-select: none;
    pointer-events: none;
    transition: width 0.12s ease, min-width 0.12s ease, flex-basis 0.12s ease;
}

.editor-line-number {
    display: block;
    box-sizing: border-box;
    min-height: var(--editor-row-height, 25.6px);
    line-height: var(--editor-row-height, 25.6px);
    text-align: right;
    overflow: hidden;
    white-space: nowrap;
}

.editor-line-mirror {
    position: absolute;
    top: 0;
    left: 0;
    visibility: hidden;
    pointer-events: none;
    z-index: -9999;
    white-space: pre-wrap;
    word-break: normal;
    overflow-wrap: break-word;
    box-sizing: border-box;
    padding: 0;
    margin: 0;
    border: none;
}

.editor-line-mirror-row {
    display: block;
    box-sizing: border-box;
    padding: 0;
    margin: 0;
    border: none;
    min-height: var(--editor-row-height, 25.6px);
    line-height: var(--editor-line-height, 1.6);
    word-break: normal;
    overflow-wrap: break-word;
    white-space: pre-wrap;
}

.markdown-editor-toolbar-wrap {
    flex: 0 0 auto;
    width: 100%;
    position: relative;
    z-index: 100;
}

.markdown-editor-toolbar {
    width: 100%;
    box-sizing: border-box;
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    gap: 3px;
    min-height: 36px;
    padding: 4px 10px;
    position: relative;
    z-index: 100;
    overflow-x: auto;
    overflow-y: hidden;
    border-bottom: 1px solid var(--toolbar-border, #e2dacd);
    background: var(--toolbar-bg, #f4f0e8);
    color: var(--toolbar-text, #2c2a29);
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.markdown-editor-toolbar::-webkit-scrollbar {
    display: none;
}

.markdown-embed-popover {
    position: fixed;
    inset: auto;
    margin: 0;
    width: min(300px, calc(100vw - 16px));
    padding: 12px;
    overflow: auto;
    border: 1px solid var(--modal-border);
    border-radius: 10px;
    background: var(--modal-bg);
    color: var(--modal-text);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.24);
    font: 14px/1.4 system-ui, sans-serif;
}
.markdown-embed-popover h2 {
    margin: 0 0 8px;
    font-size: 15px;
}
.markdown-embed-providers:not([hidden]) {
    display: grid;
    gap: 4px;
}
.markdown-embed-providers .opt-button {
    justify-content: flex-start;
    min-height: 36px;
    border-color: transparent;
    background: transparent;
}
.markdown-embed-providers .opt-button:hover,
.markdown-embed-providers .opt-button:focus-visible { background: var(--modal-surface-hover); }
.markdown-embed-form label {
    display: block;
    margin-bottom: 4px;
    color: var(--modal-text);
}
.markdown-embed-form input {
    width: 100%;
    padding: 8px;
    border: 1px solid var(--modal-border);
    border-radius: 6px;
    background: var(--modal-surface);
    color: var(--modal-text);
    font-size: 16px;
}
.markdown-embed-form input::placeholder { color: var(--modal-muted); }
.markdown-embed-form input:focus-visible { outline: 2px solid var(--modal-accent); }
.markdown-embed-form [role="alert"] {
    margin: 6px 0 0;
    color: var(--modal-text);
}
.markdown-embed-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 10px;
}

.markdown-toolbar-button {
    flex: 0 0 28px;
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid transparent;
    border-radius: 5px;
    background: transparent;
    color: inherit;
    cursor: pointer;
    font: inherit;
    padding: 0;
    transition: background 0.12s ease, border-color 0.12s ease, color 0.12s ease, transform 0.08s ease;
}

.markdown-toolbar-button:active {
    transform: scale(0.92);
}

.markdown-toolbar-button:hover,
.markdown-toolbar-button:focus-visible {
    border-color: var(--toolbar-border, #e2dacd);
    background: var(--toolbar-bg-hover, #eae3d5);
    color: var(--toolbar-accent, #c8654b);
}

.markdown-toolbar-button.is-active {
    border-color: var(--toolbar-border, #e2dacd);
    background: var(--toolbar-bg-active, #f0e6d8);
    color: var(--toolbar-accent, #c8654b);
}

.markdown-toolbar-button.is-recording {
    color: #ef4444 !important;
    border-color: rgba(239, 68, 68, 0.5) !important;
    background: rgba(239, 68, 68, 0.12) !important;
    animation: toolbar-recording-pulse 1.2s ease-in-out infinite;
}

.markdown-toolbar-button.is-dictating {
    color: #06b6d4 !important;
    border-color: rgba(6, 182, 212, 0.5) !important;
    background: rgba(6, 182, 212, 0.12) !important;
    animation: toolbar-recording-pulse 1.2s ease-in-out infinite;
}

.markdown-toolbar-button[data-command="recordPause"].is-paused {
    color: #f59e0b !important;
    border-color: rgba(245, 158, 11, 0.5) !important;
    background: rgba(245, 158, 11, 0.15) !important;
}

@keyframes toolbar-recording-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.55; transform: scale(0.96); }
}

/* --- Floating Live Dictation HUD (Cyan / Electric Blue Glow) --- */
.editor-dictation-hud {
    position: fixed;
    top: 22px;
    left: 50%;
    transform: translateX(-50%) translateY(0);
    z-index: 10000;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 4px 6px 4px 14px;
    background: color-mix(in srgb, var(--editor-surface, #1e1e2e) 88%, #000000);
    color: var(--editor-text, #f8f8f2);
    border: 1px solid rgba(6, 182, 212, 0.45);
    border-radius: 9999px;
    box-shadow: 0 12px 36px -4px rgba(0, 0, 0, 0.45), 0 0 20px rgba(6, 182, 212, 0.25);
    backdrop-filter: blur(20px) saturate(180%);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 13px;
    user-select: none;
    pointer-events: auto;
    animation: recording-hud-appear 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    transition: border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
}

.editor-dictation-hud.is-leaving {
    animation: recording-hud-leave 0.2s ease forwards;
    pointer-events: none;
}

.dictation-hud-live-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
}

.dictation-hud-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #06b6d4;
    box-shadow: 0 0 10px #06b6d4;
    animation: recording-dot-pulse 1.2s ease-in-out infinite;
}

.dictation-hud-waves {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    height: 12px;
}

.dictation-hud-waves span {
    display: inline-block;
    width: 2px;
    height: 12px;
    background: #06b6d4;
    border-radius: 2px;
    animation: recording-wave-anim 0.8s ease-in-out infinite alternate;
}

.dictation-hud-waves span:nth-child(1) { height: 4px; animation-delay: 0.05s; }
.dictation-hud-waves span:nth-child(2) { height: 12px; animation-delay: 0.2s; }
.dictation-hud-waves span:nth-child(3) { height: 7px; animation-delay: 0.1s; }
.dictation-hud-waves span:nth-child(4) { height: 10px; animation-delay: 0.3s; }
.dictation-hud-waves span:nth-child(5) { height: 5px; animation-delay: 0.15s; }

.dictation-hud-status {
    font-size: 12px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.92);
    letter-spacing: 0.3px;
}

.dictation-hud-actions {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-left: 4px;
    padding-left: 8px;
    border-left: 1px solid rgba(255, 255, 255, 0.15);
}

.dictation-hud-pill-btn.hud-btn-stop {
    height: 28px;
    padding: 0 12px 0 10px;
    gap: 5px;
    border-radius: 9999px;
    background: linear-gradient(135deg, #06b6d4, #0284c7);
    color: #ffffff;
    font-size: 12px;
    font-weight: 600;
    border-color: rgba(255, 255, 255, 0.2);
    box-shadow: 0 2px 10px rgba(6, 182, 212, 0.4);
}

.dictation-hud-pill-btn.hud-btn-stop:hover {
    background: linear-gradient(135deg, #22d3ee, #0284c7);
    box-shadow: 0 3px 14px rgba(6, 182, 212, 0.6);
    transform: scale(1.02);
}

/* --- Floating Recording HUD (Dynamic Island Glassmorphism) --- */
.editor-recording-hud {
    position: fixed;
    top: 22px;
    left: 50%;
    transform: translateX(-50%) translateY(0);
    z-index: 10000;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 4px 6px 4px 14px;
    background: color-mix(in srgb, var(--editor-surface, #1e1e2e) 88%, #000000);
    color: var(--editor-text, #f8f8f2);
    border: 1px solid rgba(239, 68, 68, 0.4);
    border-radius: 9999px;
    box-shadow: 0 12px 36px -4px rgba(0, 0, 0, 0.45), 0 0 20px rgba(239, 68, 68, 0.25);
    backdrop-filter: blur(20px) saturate(180%);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 13px;
    user-select: none;
    pointer-events: auto;
    animation: recording-hud-appear 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    transition: border-color 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
}

.editor-recording-hud.is-paused {
    border-color: rgba(245, 158, 11, 0.45);
    box-shadow: 0 12px 36px -4px rgba(0, 0, 0, 0.45), 0 0 20px rgba(245, 158, 11, 0.2);
}

.editor-recording-hud.is-leaving {
    animation: recording-hud-leave 0.2s ease forwards;
    pointer-events: none;
}

@keyframes recording-hud-appear {
    from { opacity: 0; transform: translateX(-50%) translateY(-20px) scale(0.92); }
    to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
}

@keyframes recording-hud-leave {
    from { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
    to { opacity: 0; transform: translateX(-50%) translateY(-14px) scale(0.92); }
}

.recording-hud-live-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
}

.recording-hud-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #ef4444;
    box-shadow: 0 0 10px #ef4444;
    animation: recording-dot-pulse 1.2s ease-in-out infinite;
}

.editor-recording-hud.is-paused .recording-hud-dot {
    background: #f59e0b;
    box-shadow: 0 0 8px #f59e0b;
    animation: none;
}

@keyframes recording-dot-pulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.3); opacity: 0.4; }
}

.recording-hud-waves {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    height: 12px;
}

.recording-hud-waves span {
    display: inline-block;
    width: 2px;
    height: 12px;
    background: #ef4444;
    border-radius: 2px;
    animation: recording-wave-anim 0.9s ease-in-out infinite alternate;
}

.recording-hud-waves span:nth-child(1) { height: 5px; animation-delay: 0.1s; }
.recording-hud-waves span:nth-child(2) { height: 12px; animation-delay: 0.3s; }
.recording-hud-waves span:nth-child(3) { height: 8px; animation-delay: 0.2s; }
.recording-hud-waves span:nth-child(4) { height: 6px; animation-delay: 0.4s; }

.editor-recording-hud.is-paused .recording-hud-waves span {
    animation-play-state: paused;
    background: #f59e0b;
    height: 3px !important;
}

@keyframes recording-wave-anim {
    0% { transform: scaleY(0.25); }
    100% { transform: scaleY(1); }
}

.recording-hud-status {
    font-size: 12px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.88);
    letter-spacing: 0.3px;
}

.recording-hud-timer {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 12.5px;
    font-weight: 700;
    color: #ef4444;
    min-width: 40px;
    font-variant-numeric: tabular-nums;
}

.editor-recording-hud.is-paused .recording-hud-timer {
    color: #f59e0b;
}

.recording-hud-actions {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin-left: 4px;
    padding-left: 8px;
    border-left: 1px solid rgba(255, 255, 255, 0.15);
}

.recording-hud-icon-btn,
.recording-hud-pill-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid transparent;
    cursor: pointer;
    transition: all 0.14s ease;
    user-select: none;
    line-height: 1;
    color: inherit;
    background: transparent;
}

.recording-hud-icon-btn {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    padding: 0;
    background: rgba(255, 255, 255, 0.08);
    border-color: rgba(255, 255, 255, 0.12);
}

.recording-hud-icon-btn:hover {
    background: rgba(255, 255, 255, 0.18);
    border-color: rgba(255, 255, 255, 0.25);
    transform: scale(1.05);
}

.recording-hud-icon-btn:active,
.recording-hud-pill-btn:active {
    transform: scale(0.92);
}

.recording-hud-icon-btn.hud-btn-cancel {
    color: rgba(255, 255, 255, 0.6);
    background: transparent;
    border-color: transparent;
}

.recording-hud-icon-btn.hud-btn-cancel:hover {
    background: rgba(239, 68, 68, 0.18);
    color: #ef4444;
    border-color: rgba(239, 68, 68, 0.3);
}

.editor-recording-hud.is-paused .recording-hud-icon-btn.hud-btn-pause {
    background: rgba(245, 158, 11, 0.2);
    border-color: rgba(245, 158, 11, 0.4);
    color: #f59e0b;
}

.recording-hud-pill-btn.hud-btn-stop {
    height: 28px;
    padding: 0 12px 0 10px;
    gap: 5px;
    border-radius: 9999px;
    background: #b91c1c;
    color: #ffffff;
    font-size: 12px;
    font-weight: 600;
    border-color: #991b1b;
    box-shadow: 0 2px 10px rgba(185, 28, 28, 0.35);
}

.recording-hud-pill-btn.hud-btn-stop:hover {
    background: #991b1b;
    box-shadow: 0 3px 14px rgba(185, 28, 28, 0.5);
    transform: scale(1.02);
}

.hud-svg {
    display: block;
    width: 14px;
    height: 14px;
    flex-shrink: 0;
}

.markdown-toolbar-button:focus-visible {
    outline: 2px solid var(--toolbar-accent, #c8654b);
    outline-offset: 1px;
}

.markdown-toolbar-button:disabled {
    opacity: 0.38;
    cursor: default;
}

.markdown-toolbar-button {
    position: relative;
}

.markdown-toolbar-button .svg-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto;
    flex: 0 0 16px;
    width: 16px;
    height: 16px;
    stroke-width: 2.2;
}

.markdown-toolbar-glyph {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 16px;
    min-height: 16px;
    font-size: 13px;
    line-height: 1;
    white-space: nowrap;
}

.markdown-toolbar-glyph.is-bold { font-weight: 800; }
.markdown-toolbar-glyph.is-italic { font-style: italic; font-family: Georgia, serif; }
.markdown-toolbar-glyph.is-strike { text-decoration: line-through; }
.markdown-toolbar-glyph.is-code { font-family: var(--editor-font-family); font-size: 11px; }
.markdown-toolbar-glyph.is-table,
.markdown-toolbar-glyph.is-image,
.markdown-toolbar-glyph.is-ai { font-size: 16px; }

.markdown-toolbar-separator {
    flex: 0 0 1px;
    width: 1px;
    height: 16px;
    margin: 0 1px;
    background: var(--toolbar-border, #e2dacd);
}

.editor-pane:fullscreen,
.editor-pane.toolbar-fullscreen {
    width: 100%;
    height: 100%;
    background: var(--editor-surface, #282a36);
}

.contents {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 20px 30px;
    border: none;
    outline: none;
    overflow-y: auto;
    font-size: 16px;
    line-height: 1.8;
    font-family: var(--editor-font-family);
}

/* Editor Surface (follows UI theme polarity via CSS tokens) */
textarea#contents {
    flex: 1;
    background-color: var(--editor-bg, #fdfbf6);
    color: var(--editor-text, #24211b);
    caret-color: var(--editor-caret, #a9471d);
    resize: none;
    line-height: 1.6;
}
textarea#contents::selection {
    background: var(--editor-selection, rgba(169, 71, 29, 0.16));
}
textarea#contents::placeholder {
    color: var(--editor-muted, #7a705b);
}

@media (min-width: 961px) {
    body.preview-split-vertical:not(.share-view) .editor-pane {
        width: 100%;
        height: 50%;
    }
}

@media (max-width: 960px) {
    body:not(.share-view) .editor-pane {
        width: 100%;
        height: 50%;
        min-height: 0;
    }

    .markdown-editor-toolbar {
        min-height: 34px;
        padding: 3px 5px;
    }
}

@media (max-width: 640px) {
    .markdown-editor-toolbar {
        flex-wrap: nowrap !important;
        overflow-x: auto !important;
        justify-content: flex-start !important;
        gap: 4px !important;
        padding: 4px 6px !important;
        min-height: 42px !important;
        scrollbar-width: none; /* Firefox */
        -webkit-overflow-scrolling: touch;
    }
    .markdown-editor-toolbar::-webkit-scrollbar {
        display: none; /* Safari and Chrome */
    }
    .markdown-toolbar-button {
        flex: 0 0 38px !important;
        width: 38px !important;
        height: 38px !important;
        border-radius: 6px !important;
    }
    .markdown-toolbar-button .svg-icon {
        width: 18px !important;
        height: 18px !important;
        flex: 0 0 18px !important;
    }
    .markdown-toolbar-separator {
        display: none;
    }
    .editor-line-numbers {
        flex-basis: var(--editor-gutter-width, 22px);
        min-width: var(--editor-gutter-width, 22px);
        width: var(--editor-gutter-width, 22px);
        padding: 8px 4px 20px 2px;
        font-size: 12px;
        line-height: var(--editor-row-height, 25.6px);
    }
}

/* Editor Search & Replace Bar */
.editor-search-bar {
    container-type: inline-size;
    position: relative;
    z-index: 100;
    margin: 0 0 6px 0;
    padding: 8px 10px;
    background: var(--toolbar-bg, #ffffff);
    border: 1px solid var(--toolbar-border, rgba(0, 0, 0, 0.12));
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    transition: opacity 0.15s ease, transform 0.15s ease;
}
.editor-search-bar.hide {
    display: none !important;
}
.editor-search-row,
.editor-replace-row {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
}
.editor-search-row { flex-wrap: wrap; }
.editor-search-input-wrap {
    flex: 1 1 12rem;
    min-width: 0;
    position: relative;
    display: flex;
    align-items: center;
}
.editor-search-input-wrap .search-icon {
    position: absolute;
    left: 8px;
    display: flex;
    align-items: center;
    color: var(--toolbar-muted, #888);
    pointer-events: none;
}
.editor-search-input-wrap .search-icon svg {
    width: 14px;
    height: 14px;
}
.editor-search-field {
    min-width: 0;
    width: 100%;
    min-height: 36px;
    padding: 5px 60px 5px 28px;
    border: 1px solid var(--toolbar-border, #ddc58b);
    border-radius: 6px;
    background: var(--input-bg, #ffffff);
    color: var(--toolbar-text, #2b251a);
    font-family: inherit;
    font-size: 13px;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
}
.editor-search-field:focus {
    border-color: var(--toolbar-accent, #2563eb);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--toolbar-accent, #2563eb) 20%, transparent);
}
.editor-search-count {
    position: absolute;
    right: 8px;
    font-size: 11.5px;
    color: var(--toolbar-muted, #777);
    font-family: var(--font-mono, monospace);
    pointer-events: none;
}
.editor-search-options,
.editor-search-nav,
.editor-replace-actions {
    display: flex;
    align-items: center;
    gap: 3px;
}
.editor-replace-actions { flex-shrink: 0; }
.editor-replace-row .editor-search-field { padding-inline: 8px; }
@container (max-width: 32rem) {
    .editor-search-input-wrap { flex-basis: 100%; }
    .editor-search-nav { margin-inline-start: auto; }
}
.search-opt-btn,
.search-nav-btn,
.search-close-btn,
.search-action-btn {
    border: 1px solid transparent;
    border-radius: 4px;
    background: transparent;
    color: var(--toolbar-text, #2b251a);
    font-size: 12px;
    padding: 4px 7px;
    cursor: pointer;
    line-height: 1.2;
    transition: background-color 0.12s, border-color 0.12s;
}
.search-opt-btn,
.search-nav-btn,
.search-close-btn {
    display: inline-grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
}
.search-opt-btn { width: 36px; font-size: 14px; }
.search-nav-btn .svg-icon,
.search-close-btn .svg-icon {
    display: block;
    width: 22px;
    height: 22px;
}
#editor-search-prev .svg-icon { transform: rotate(180deg); }
.search-opt-btn:hover,
.search-nav-btn:hover,
.search-close-btn:hover,
.search-action-btn:hover {
    background: var(--toolbar-bg-hover, rgba(0, 0, 0, 0.08));
}
.search-opt-btn:focus-visible,
.search-nav-btn:focus-visible,
.search-close-btn:focus-visible,
.search-action-btn:focus-visible {
    outline: 2px solid var(--toolbar-accent, #a9471d);
    outline-offset: 1px;
}
.search-opt-btn.is-active,
.search-nav-btn[aria-expanded="true"] {
    border-color: var(--toolbar-accent, #a9471d);
    background: var(--toolbar-bg-hover, rgba(0, 0, 0, 0.08));
    font-weight: 600;
}
.search-action-btn {
    border: 1px solid var(--toolbar-border, #ddc58b);
    background: var(--modal-surface, rgba(0, 0, 0, 0.04));
    font-weight: 500;
}

/* Alert Autocomplete Dropdown */
.editor-alert-autocomplete {
    position: absolute;
    z-index: 1000;
    background: var(--toolbar-bg, #ffffff);
    border: 1px solid var(--border-color, rgba(0, 0, 0, 0.15));
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    padding: 4px;
    min-width: 240px;
    max-width: 320px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 12.5px;
}
.editor-alert-autocomplete.hide {
    display: none !important;
}
.alert-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 10px;
    border-radius: 5px;
    cursor: pointer;
    transition: background-color 0.12s;
}
.alert-option:hover,
.alert-option.is-selected {
    background-color: var(--toolbar-bg-hover, rgba(0, 0, 0, 0.08));
}
.alert-badge {
    font-weight: 600;
    font-size: 11.5px;
    display: flex;
    align-items: center;
    gap: 4px;
}
.alert-desc {
    font-size: 11px;
    color: var(--toolbar-muted, #777);
}

/* Preview Specific - background/color controlled by themes */
#preview-md, #preview-plain {
}

/* Infinite Canvas Mode (React Flow) */
.layer_2:has(.canvas-editor-pane) #editor-toolbar {
    display: none !important;
}

.canvas-editor-pane {
    flex: 1 1 auto;
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 0;
    overflow: hidden;
    background: var(--canvas-workspace, #f8fafc);
}

.canvas-editor {
    width: 100%;
    height: 100%;
    position: absolute;
    inset: 0;
}

/* Whiteboard Mode (Excalidraw) */
.layer_2:has(.whiteboard-editor-pane) #editor-toolbar {
    display: none !important;
}

.whiteboard-editor-pane {
    flex: 1 1 auto;
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 0;
    overflow: hidden;
    background: var(--body-bg, #ffffff);
}

.whiteboard-editor {
    width: 100%;
    height: 100%;
    position: absolute;
    inset: 0;
}
`
