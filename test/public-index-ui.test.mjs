import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const indexSource = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8')
const commonTemplateSource = readFileSync(new URL('../src/templates/common.js', import.meta.url), 'utf8')
const baseTemplateSource = readFileSync(new URL('../src/templates/base.js', import.meta.url), 'utf8')
const pagesTemplateSource = readFileSync(new URL('../src/templates/pages.js', import.meta.url), 'utf8')
const constantSource = readFileSync(new URL('../src/constant.js', import.meta.url), 'utf8')
const ogCardSource = readFileSync(new URL('../static/og-card.svg', import.meta.url), 'utf8')
const xAiThemeSource = readFileSync(new URL('../theme/x-ai.css', import.meta.url), 'utf8')
const baseCssSource = readFileSync(new URL('../src/styles/base.css.js', import.meta.url), 'utf8')

test('x-ai theme keeps every heading level visible on the dark preview canvas', () => {
    assert.match(xAiThemeSource, /#bm-md h1,[\s\S]*#bm-md h6 \{\s*color: #e8eaed;\s*-webkit-text-fill-color: currentColor;/s)
    assert.match(xAiThemeSource, /#bm-md h1 \{[\s\S]*background: #151515;[\s\S]*color: #ffffff;/)
    assert.match(xAiThemeSource, /#bm-md h2 \{[\s\S]*color: #ffffff;/)
    assert.match(xAiThemeSource, /#bm-md h3 \{[\s\S]*color: #ff7a17;/)
    assert.match(xAiThemeSource, /#bm-md h6 a \{[\s\S]*color: inherit;/)
})

test('setting route persists publicIndex metadata and clears it on unpublish', () => {
    assert.match(indexSource, /const\s*\{\s*[\s\S]*?share,\s*theme,\s*(?:title,\s*)?width,\s*shareFont,\s*publicIndex,\s*content,\s*autosave,\s*annotationsEnabled[\s\S]*?\}\s*=\s*(?:body|await request\.json\(\))/)
    assert.match(indexSource, /publicIndex !== undefined && \{ publicIndex: publicIndex === true \}/)
    assert.match(indexSource, /if \(share === false\) \{\s*nextMetadata\.publicIndex = false/s)
})

test('published footer exposes public index control and removes published label prefix', () => {
    assert.match(commonTemplateSource, /id="public-index-btn"/)
    assert.match(commonTemplateSource, /id="share-open-link"/)
    assert.match(commonTemplateSource, /t\.publicIndexOn : t\.publicIndexOff/)
    assert.doesNotMatch(commonTemplateSource, /publish-status/)
})

test('share pages expose the requested Open Graph site name', () => {
    assert.match(indexSource, /siteName: 'DAVID888 WIKI'/)
})

test('homepage exposes stable DAVID888 WIKI Open Graph metadata and the editor choice flow', () => {
    assert.match(indexSource, /const homePage = request =>/)
    assert.match(indexSource, /router\.get\('\/', homePage\)/)
    assert.match(pagesTemplateSource, /<meta property="og:site_name" content="DAVID888 WIKI" \/>/)
    assert.match(pagesTemplateSource, /EDITOR_PREFERENCE_MODAL\(lang, \{ autoOpen: true, accountEnabled \}\)/)
    assert.match(pagesTemplateSource, /src="\/js\/editor-preference\.mjs(?:\?[^" ]*)?"/)
    assert.match(pagesTemplateSource, /<link rel="canonical" href=/)
    assert.match(pagesTemplateSource, /property="og:image:width" content="1200"/)
})

test('Open Graph images declare dimensions and use DAVID888 WIKI branding', () => {
    assert.match(baseTemplateSource, /og:image:type.*image\/png/)
    assert.match(baseTemplateSource, /og:image:width.*1200/)
    assert.match(baseTemplateSource, /og:image:height.*630/)
    assert.match(baseTemplateSource, /og:image:alt/)
    assert.match(baseTemplateSource, /meta name="theme-color"/)
    assert.match(baseTemplateSource, /application\/ld\+json/)
    assert.match(baseTemplateSource, /<html lang="\$\{htmlLang\}">/)
    assert.match(indexSource, /twitterCard: 'summary_large_image'/)
    assert.match(indexSource, /OG_IMAGE_VERSION = '2026-07-14-david888-wiki'/)
    assert.match(indexSource, /getOgImageUrl\(origin\)/)
    assert.match(ogCardSource, /aria-label="DAVID888 WIKI social card"/)
    assert.match(ogCardSource, />DAVID888 WIKI<\/text>/)
    assert.doesNotMatch(ogCardSource, />Notepad 888<\/text>/)
})

test('share state uses a working toggle and does not interrupt preview rendering', () => {
    assert.match(commonTemplateSource, /id="share-dropdown"/)
    assert.match(commonTemplateSource, /id="share-menu-btn"/)
    assert.match(commonTemplateSource, /share-publish-menu-btn/)
    assert.match(baseTemplateSource, /function syncShareStateUI\(\)/)
    assert.match(baseTemplateSource, /syncShareStateUI\(\)[\s\S]*triggerRender\(\$previewMd/)
    assert.match(baseTemplateSource, /openPublishOptions/)
    assert.match(baseCssSource, /\.share-menu-trigger/)
})

test('footer uses flat segmented rails for two-state controls and restores labels in Option A IDE bar', () => {
    assert.match(commonTemplateSource, /checkedText: lang === 'zh-TW' \? '預覽' : 'Preview'/)
    assert.match(commonTemplateSource, /uncheckedText: lang === 'zh-TW' \? '純文字' : 'Plain'/)
    assert.match(commonTemplateSource, /checkedText: lang === 'zh-TW' \? '左右' : 'Side'/)
    assert.match(commonTemplateSource, /uncheckedText: lang === 'zh-TW' \? '上下' : 'Stack'/)
    assert.match(commonTemplateSource, /checkedText: '中 \/ EN'/)
    assert.match(commonTemplateSource, /checkedText: t\.desktop/)
    assert.match(baseTemplateSource, /const \$modeBtn = document\.querySelector\('\.opt-mode'\)/)
    assert.match(baseTemplateSource, /function setRailSwitchState\(selector, checked\)/)
    assert.match(baseCssSource, /\.footer\.footer-ide-edit \.toolbar-button-label \{\s*display: inline !important;/)
})

test('publish dialog includes public index in the unified choices', () => {
    assert.match(baseTemplateSource, /class="publish-preference-input" data-publish-preference="publicIndex"/)
    assert.match(baseTemplateSource, /publishPreferencePublicIndex/)
    assert.match(baseTemplateSource, /const setPublicIndex = async enabled =>/)
    assert.doesNotMatch(commonTemplateSource, /share-index-prompt/)
})

test('language strings cover public index actions', () => {
    assert.match(constantSource, /publicIndexEnable: 'Add to sitemap'/)
    assert.match(constantSource, /publishPreferencePublicIndex: 'Public index'/)
    assert.match(constantSource, /publicIndexEnable: '加入 sitemap'/)
    assert.match(constantSource, /publishPreferencePublicIndex: '公開索引'/)
})

test('footer skill link points to the built-in well-known skill endpoint', () => {
    assert.match(commonTemplateSource, /href="\/\.well-known\/agent-skills\/david888-wiki-publisher\/SKILL\.md"/)
    assert.match(commonTemplateSource, /href="\/docs\/api"/)
    assert.match(commonTemplateSource, /id="dev-info-menu-btn"/)
    assert.doesNotMatch(commonTemplateSource, /github\.com\/tbdavid2019\/cf-notepad\/blob\/main\/skills\/SKILL\.md/)
})

test('footer uses the shared, browser-safe GitHub SVG icon', () => {
    assert.match(commonTemplateSource, /github: `<svg class="svg-icon" viewBox="0 0 24 24"/)
    assert.match(commonTemplateSource, /\$\{SVG_ICONS\.github\}/)
    assert.doesNotMatch(commonTemplateSource, /447\.3-447\.3z/)
})

test('footer uses full theme labels and descriptive width options', () => {
    assert.match(commonTemplateSource, /THEME_OPTION_LABELS/)
    assert.match(commonTemplateSource, /'catppuccin-macchiato': \{ 'zh-TW': '柔和暗色', 'en-US': 'Soft dark' \}/)
    assert.match(commonTemplateSource, /getThemeLabel\(themeName\)/)
    assert.match(commonTemplateSource, /WIDTH_DROPDOWN_MENU/)
    assert.match(commonTemplateSource, /value: '100%'/)
    assert.doesNotMatch(commonTemplateSource, /cp-macchiato ☀️|['"]playful-geo['"]|playful-geo ☀️/)
    assert.doesNotMatch(commonTemplateSource, /<span class="footer-control-label">Theme<\/span>/)
    assert.match(baseCssSource, /\.footer-rail-switch \{[\s\S]*border-radius: 6px;/)
})

test('footer exposes markdown import export and PDF tools without reusing existing controls', () => {
    assert.match(commonTemplateSource, /id="dropdown-import-doc-btn"/)
    assert.match(commonTemplateSource, /id="export-md-btn"/)
    assert.match(commonTemplateSource, /id="copy-menu-btn"|id="copy-all-md-btn"/)
    assert.match(commonTemplateSource, /copy-button-icon-success/)
    assert.match(commonTemplateSource, /id="export-pdf-btn"/)
    assert.match(commonTemplateSource, /id="import-md-input"/)
    assert.match(baseTemplateSource, /exportMdBtn\.addEventListener\('click'/)
    assert.match(baseTemplateSource, /const \$copyMdBtn = document\.querySelector\('#copy-md-btn'\)/)
    assert.match(baseTemplateSource, /copyRichClipboard\(getCurrentMarkdownForExport\(\), getCurrentHtmlForCopy\(\)\)/)
    assert.match(commonTemplateSource, /footer-view-settings-group/)
    assert.match(baseTemplateSource, /window\.print\(\)/)
    assert.match(baseTemplateSource, /FileReader\(\)/)
    assert.match(constantSource, /importMarkdown: 'Import Office, PDF, Audio \(Transcript\) or Markdown'/)
    assert.match(constantSource, /convertingDocument: 'Converting document to Markdown\.\.\.'/)
    assert.match(baseTemplateSource, /@firecrawl\/anydoc-wasm/)
    assert.match(commonTemplateSource, /class="modal import-options-modal"/)
    assert.match(commonTemplateSource, /class="opt-button import-action-insert"/)
    assert.match(commonTemplateSource, /class="opt-button opt-button-accent import-action-replace"/)
    assert.match(baseTemplateSource, /const showImportOptionDialog = \(\{ block = false \} = \{\}\) =>/)
    assert.match(baseTemplateSource, /cf-notepad-block-import/)
    assert.match(constantSource, /exportPdf: 'Print or export PDF'/)
})

test('security locks are consolidated in share options dropdown and share link opens in a new tab', () => {
    assert.match(commonTemplateSource, /class="[^"]*opt-pw[^"]*"/)
    assert.match(commonTemplateSource, /class="[^"]*opt-pw-view[^"]*"/)
    assert.doesNotMatch(commonTemplateSource, /class="toolbar-icon-button opt-pw/)
    assert.doesNotMatch(commonTemplateSource, /class="toolbar-icon-button opt-pw-view/)
    assert.match(commonTemplateSource, /id="share-open-link"/)
    assert.match(commonTemplateSource, /target="_blank"/)
    assert.match(baseTemplateSource, /const \$shareOpenLink = document\.querySelector\('#share-open-link'\);/)
    assert.match(baseTemplateSource, /recordShareHistory\('created', getCurrentShareUrl\(\), APP_STATE\.title\);/)
    assert.match(constantSource, /shareLinkTitle: 'Open shared page in a new tab'/)
    assert.match(constantSource, /editLockTitle: 'Edit lock'/)
    assert.match(constantSource, /readLockTitle: 'View lock'/)
    assert.match(commonTemplateSource, /\$\{t\.editLockTitle\}/)
    assert.match(commonTemplateSource, /\$\{t\.readLockTitle\}/)
    assert.match(commonTemplateSource, /lock-combo-icon/)
})

test('footer uses icon-first controls for history and docs', () => {
    assert.match(commonTemplateSource, /id="footer-passkey-dropdown"/)
    assert.match(commonTemplateSource, /id="share-history-btn"[\s\S]*?share-history-trigger/)
    assert.match(commonTemplateSource, /id="note-history-btn"[\s\S]*?note-history-trigger/)
    assert.match(commonTemplateSource, /class="sr-only">\$\{t\.recentSharesTitle\}<\/span>/)
    assert.match(commonTemplateSource, /class="sr-only">\$\{t\.historyTitle\}<\/span>/)
    assert.match(constantSource, /recentSharesTitle: 'Recent shares'/)
    assert.match(constantSource, /historyTitle: 'Version history'/)
})

test('share routes use authoritative resolution and canonical tokens', () => {
    const storageSource = readFileSync(new URL('../src/storage_driver.mjs', import.meta.url), 'utf8')
    assert.match(storageSource, /export function generateShareToken\(\)/)
    assert.match(storageSource, /crypto\.getRandomValues/)
    assert.match(indexSource, /resolveAuthoritativeShare\(shareId/)
    assert.match(indexSource, /router\.get\('\/share\/:shareId'/)
    assert.match(indexSource, /router\.post\('\/share\/:shareId\/auth'/)
})

test('editor exposes one AI editing panel and a separate translation action', () => {
    assert.doesNotMatch(commonTemplateSource, /id="editor-ai-format-btn"/)
    assert.match(commonTemplateSource, /id="editor-ai-edit-btn"[^>]*aria-haspopup="dialog"/)
    assert.match(commonTemplateSource, /id="editor-ai-translate-btn"/)
    assert.doesNotMatch(commonTemplateSource, /id="ai-(format|edit)-btn"/)
    assert.match(commonTemplateSource, /<textarea id="ai-edit-instruction"/)
    assert.match(commonTemplateSource, /data-ai-edit-format/)
    assert.match(commonTemplateSource, /class="ai-edit-preview"[^>]*hidden/)
    assert.match(commonTemplateSource, /data-ai-edit-apply hidden/)
    assert.match(baseTemplateSource, /openAiEdit\?\.\(selectedRange\)/)
    assert.match(baseTemplateSource, /runAiTranslation\(selectedRange\)/)
    assert.match(baseTemplateSource, /const defaultTargetLang = isChinese/)
    assert.match(baseTemplateSource, /\$textarea\.addEventListener\('mouseup', showSelectionAiMenu\)/)
    assert.match(baseTemplateSource, /id="md-ai-dock"/)
    assert.match(baseTemplateSource, /markdown-ai-dock\.mjs/)
    assert.match(indexSource, /router\.post\('\/:path\/ai-format'/)
})

test('@media print hides floating tooltips, mobile bottom sheet, toolbars, and reader controls', () => {
    assert.match(baseCssSource, /@media print \{/)
    assert.match(baseCssSource, /@page \{\s*margin:\s*12mm 15mm;/)
    assert.match(baseCssSource, /\.bottom-sheet,/)
    assert.match(baseCssSource, /#mobile-bottom-sheet,/)
    assert.match(baseCssSource, /\.floating-tooltip,/)
    assert.match(baseCssSource, /\.toolbar,/)
    assert.match(baseCssSource, /#reader-controls,/)
    assert.match(baseCssSource, /\.share-footer,/)
    assert.match(baseCssSource, /\.reading-progress,/)
    assert.match(baseCssSource, /webtalk-widget,/)
    assert.match(baseCssSource, /\.annotation-rail-button,/)
    assert.match(baseCssSource, /\.david888-drag-handle,/)
    assert.match(baseCssSource, /\.tiptap-block-handle,/)
    assert.match(baseCssSource, /body\.share-view #preview-md\.markdown-body > table,/)
    assert.match(baseCssSource, /margin-left:\s*0\s*!important;/)
    assert.match(baseCssSource, /\.markdown-body table td/)
})

test('print preview hides the edit surface instead of printing its dark editor panel', () => {
    const printCss = baseCssSource.slice(baseCssSource.indexOf('@media print'))

    assert.match(printCss, /\.editor-pane,/)
    assert.match(printCss, /\.editor-code-shell,/)
    assert.match(printCss, /\.editor-line-numbers,/)
    assert.match(printCss, /\.print-export-content/)
    assert.match(printCss, /body\.print-export-active #preview-md,[\s\S]*body\.print-export-active #preview-plain\s*\{\s*display:\s*none !important;/)
    assert.match(baseTemplateSource, /className = 'print-export-content markdown-body'/)
    assert.match(baseTemplateSource, /document\.body\.classList\.add\('print-export-active'\)/)
    assert.match(baseTemplateSource, /document\.body\.classList\.remove\('print-export-active'\)/)
})

test('mobile view tables use container-bound width and horizontal scroll without negative margins', () => {
    assert.match(baseCssSource, /body\.share-view \.markdown-body table \{\s*display:\s*block !important;\s*width:\s*100% !important;\s*min-width:\s*0 !important;\s*max-width:\s*100% !important;\s*overflow-x:\s*auto !important;/)
    assert.match(baseCssSource, /body\.share-view #preview-md\.markdown-body > table,\s*body:not\(\.share-view\) #preview-md\.markdown-body > table \{\s*margin-left:\s*0 !important;/)
})
