import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import {
    CJK_FONTS,
    CJK_FONT_IDS,
    CJK_FONT_MAP,
    DEFAULT_CJK_FONT,
    DEFAULT_SHARE_FONT,
    SHARE_FONTS,
    SHARE_FONT_IDS,
    SHARE_FONT_MAP,
    isValidCjkFont,
    isValidShareFont,
    normalizeCjkFont,
    normalizeShareFont,
} from '../src/font_data.js'
import { FOOTER, THEME_DROPDOWN_MENU } from '../src/templates/common.js'
import { HTML } from '../src/templates/base.js'

const indexSource = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8')

test('CJK and English font registries are separated with 2 local CJK fonts and 12 English fonts without commercial fonts', () => {
    assert.equal(DEFAULT_CJK_FONT, 'wiki-gothic-tw')
    assert.equal(CJK_FONTS.length, 2)
    assert.deepEqual(CJK_FONT_IDS, ['wiki-gothic-tw', 'genjyuu'])
    assert.match(CJK_FONT_MAP['wiki-gothic-tw'].subLabel || '', /JetGothic-TW/)
    assert.match(CJK_FONT_MAP['wiki-gothic-tw'].subLabelEn || '', /JetGothic-TW/)
    assert.match(CJK_FONT_MAP['wiki-gothic-tw'].familyCss, /888wiki Gothic TW/)
    assert.match(CJK_FONT_MAP.genjyuu.familyCss, /GenJyuu Gothic CJK/)

    assert.equal(DEFAULT_SHARE_FONT, 'jetbrains')
    assert.equal(SHARE_FONTS.length, 12)

    const localFonts = SHARE_FONTS.filter(font => font.source === 'local')
    const googleFonts = SHARE_FONTS.filter(font => font.source === 'google-fonts')

    assert.deepEqual(localFonts.map(font => font.id), ['jetbrains', 'maple', 'luciole-mono'])
    for (const file of ['WikiGothicTW.woff2', 'GenJyuuGothic-Medium.woff2', 'JetBrainsMono-Medium.woff2', 'MapleMonoNormal-Medium.woff2', 'LucioleMono-Regular.woff2', 'LucioleMono-Bold.woff2', 'LucioleMono-Italic.woff2', 'LucioleMono-BoldItalic.woff2']) {
        assert.equal(existsSync(new URL(`../static/fonts/${file}`, import.meta.url)), true)
    }
    assert.deepEqual(googleFonts.map(font => font.id), [
        'fira-code',
        'google-sans-code',
        'geist-mono',
        'source-code-pro',
        'intel-one-mono',
        'lilex',
        'atkinson-hyperlegible-mono',
        'atkinson-hyperlegible',
        'anonymous-pro',
    ])

    for (const font of SHARE_FONTS) {
        assert.match(font.familyCss, /^var\(--cjk-font-family, "888wiki Gothic TW"\),/)
    }
    for (const font of googleFonts) {
        assert.match(font.googleFontsUrl, /^https:\/\/fonts\.googleapis\.com\/css2\?family=/)
    }

    assert.equal(SHARE_FONT_MAP.monolisa, undefined)
    assert.equal(SHARE_FONT_MAP['ioskeley-mono'], undefined)
    assert.equal(SHARE_FONT_MAP['departure-mono'], undefined)
})

test('normalizeShareFont, isValidShareFont, normalizeCjkFont, and isValidCjkFont handle legacy and invalid inputs safely', () => {
    assert.equal(normalizeShareFont(undefined), 'jetbrains')
    assert.equal(normalizeShareFont(''), 'jetbrains')
    assert.equal(normalizeShareFont('true'), 'maple')
    assert.equal(normalizeShareFont(true), 'maple')
    assert.equal(normalizeShareFont('fira-code'), 'fira-code')
    assert.equal(normalizeShareFont('luciole-mono'), 'luciole-mono')
    assert.equal(normalizeShareFont('unknown-font'), 'jetbrains')

    assert.equal(isValidShareFont('jetbrains'), true)
    assert.equal(isValidShareFont('luciole-mono'), true)
    assert.equal(isValidShareFont('google-sans-code'), true)
    assert.equal(isValidShareFont('true'), true)
    assert.equal(isValidShareFont('monolisa'), false)
    assert.equal(isValidShareFont(''), false)

    assert.equal(normalizeCjkFont(undefined), 'wiki-gothic-tw')
    assert.equal(normalizeCjkFont('genjyuu'), 'genjyuu')
    assert.equal(normalizeCjkFont('unknown-cjk'), 'wiki-gothic-tw')

    assert.equal(isValidCjkFont('wiki-gothic-tw'), true)
    assert.equal(isValidCjkFont('genjyuu'), true)
    assert.equal(isValidCjkFont('unknown-cjk'), false)
    assert.equal(isValidCjkFont(''), false)
})

test('Google Fonts stylesheet links are omitted for local fonts and injected on demand for Google Fonts alongside CJK font state', () => {
    const localHtml = HTML({
        lang: 'zh-TW',
        title: 'Local Font Test',
        content: '# Hello',
        isEdit: false,
        shareId: 's1',
        path: 'p1',
        ext: { shareFont: 'jetbrains', cjkFont: 'genjyuu', sharePath: '/share/s1' },
    })
    assert.doesNotMatch(localHtml, /<link[^>]+fonts\.googleapis\.com\/css2/)
    assert.doesNotMatch(localHtml, /<link[^>]+data-share-font-cdn/)
    assert.match(localHtml, /<body[^>]+data-share-font="jetbrains"/)
    assert.match(localHtml, /<body[^>]+data-cjk-font="genjyuu"/)
    assert.match(localHtml, /cjk-font-genjyuu/)
    assert.match(localHtml, /--cjk-font-genjyuu-family:/)

    const cdnHtml = HTML({
        lang: 'zh-TW',
        title: 'Google Font Test',
        content: '# Hello',
        isEdit: false,
        shareId: 's2',
        path: 'p2',
        ext: { shareFont: 'fira-code', sharePath: '/share/s2' },
    })
    assert.match(cdnHtml, /data-share-font-cdn="fira-code"/)
    assert.match(cdnHtml, /https:\/\/fonts\.googleapis\.com\/css2\?family=Fira\+Code/)
    assert.match(cdnHtml, /<body[^>]+data-share-font="fira-code"/)
    assert.match(cdnHtml, /<body[^>]+data-cjk-font="wiki-gothic-tw"/)
    assert.match(cdnHtml, /--share-font-fira-code-family:/)
})

test('theme dropdown and share footer separate CJK and English font sections with JetGothic-TW attribution and coexisting GenJyuu', () => {
    const themeHtml = THEME_DROPDOWN_MENU('zh-TW', 'claude-canvas', name => name)
    assert.match(themeHtml, /中文字體 \(CJK\)/)
    assert.match(themeHtml, /英文字體 \(English\)/)
    assert.match(themeHtml, /3 本機 \+ 9 Google Fonts 按需載入/)
    assert.match(themeHtml, /data-cp-cjk-font="wiki-gothic-tw"/)
    assert.match(themeHtml, /data-cp-cjk-font="genjyuu"/)
    assert.match(themeHtml, /888wiki Gothic TW/)
    assert.match(themeHtml, /源自 JetGothic-TW/)
    assert.match(themeHtml, /源柔黑體 GenJyuu/)

    const themeDom = new JSDOM(themeHtml)
    const cpCjkFontIds = [...themeDom.window.document.querySelectorAll('#theme-dropdown [data-cp-cjk-font]')]
        .map(btn => btn.getAttribute('data-cp-cjk-font'))
    assert.deepEqual(cpCjkFontIds, CJK_FONT_IDS)

    const cpFontIds = [...themeDom.window.document.querySelectorAll('#theme-dropdown [data-cp-font]')]
        .map(btn => btn.getAttribute('data-cp-font'))
    assert.deepEqual(cpFontIds, SHARE_FONT_IDS)

    const shareFooterHtml = FOOTER({
        lang: 'zh-TW',
        isEdit: false,
        path: 'my-note',
        sharePath: '/share/xyz',
        shareId: 'xyz',
        shareFont: 'geist-mono',
        cjkFont: 'genjyuu',
    })
    const shareDom = new JSDOM(shareFooterHtml)
    const shareLabel = shareDom.window.document.querySelector('#share-font-menu-btn .share-font-current-label')
    assert.equal(shareLabel?.textContent, 'Geist Mono')

    const shareCjkFontIds = [...shareDom.window.document.querySelectorAll('#share-font-selector .share-cjk-font-item')]
        .map(btn => btn.getAttribute('data-cp-cjk-font'))
    assert.deepEqual(shareCjkFontIds, CJK_FONT_IDS)
    assert.ok(shareDom.window.document.querySelector('#share-font-selector .share-cjk-font-item.is-active[data-cp-cjk-font="genjyuu"]'))

    const shareFontIds = [...shareDom.window.document.querySelectorAll('#share-font-selector .share-font-item')]
        .map(btn => btn.getAttribute('data-cp-font'))
    assert.deepEqual(shareFontIds, SHARE_FONT_IDS)
    assert.ok(shareDom.window.document.querySelector('#share-font-selector .share-font-item.is-active[data-cp-font="geist-mono"]'))
})

test('rendered page inline scripts do not collide on global const declarations and activate/switch CJK and English font pills', async () => {
    const html = HTML({
        lang: 'zh-TW',
        title: 'Script Integration Test',
        content: '# Hello',
        isEdit: true,
        path: 'test-note',
        ext: { mode: 'md' },
    })
    const runtimeErrors = []
    const dom = new JSDOM(html, {
        runScripts: 'dangerously',
        url: 'https://wiki.david888.com/test-note',
        beforeParse(win) {
            win.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} })
            win.addEventListener('error', (event) => {
                runtimeErrors.push(event.error || event.message)
            })
        },
    })
    await new Promise(resolve => setTimeout(resolve, 60))

    assert.equal(
        runtimeErrors.some(err => String(err).includes('already been declared')),
        false,
        `Unexpected global declaration collision: ${runtimeErrors.map(String).join('; ')}`,
    )
    assert.equal(typeof dom.window.__setShareFont, 'function')
    assert.equal(typeof dom.window.__setCjkFont, 'function')
    assert.equal(typeof dom.window.__syncAppearanceStates, 'function')

    dom.window.document.getElementById('theme-menu-btn')?.click()
    await new Promise(resolve => setTimeout(resolve, 20))

    assert.equal(
        dom.window.document.querySelector('#theme-dropdown [data-cp-cjk-font].is-active')?.getAttribute('data-cp-cjk-font'),
        'wiki-gothic-tw',
    )
    assert.equal(
        dom.window.document.querySelector('#theme-dropdown [data-cp-font].is-active')?.getAttribute('data-cp-font'),
        'jetbrains',
    )
    assert.equal(
        dom.window.document.querySelector('#theme-dropdown [data-cp-ui-theme].is-active')?.getAttribute('data-cp-ui-theme'),
        'auto',
    )

    dom.window.__setCjkFont('genjyuu')
    await new Promise(resolve => setTimeout(resolve, 20))
    assert.equal(dom.window.document.body.getAttribute('data-cjk-font'), 'genjyuu')
    assert.match(dom.window.document.documentElement.style.getPropertyValue('--cjk-font-family'), /GenJyuu Gothic CJK/)
    assert.equal(
        dom.window.document.querySelector('#theme-dropdown [data-cp-cjk-font].is-active')?.getAttribute('data-cp-cjk-font'),
        'genjyuu',
    )
})

test('setting endpoint validates shareFont and cjkFont against font registries', () => {
    assert.match(indexSource, /isValidShareFont/)
    assert.match(indexSource, /if \(shareFont !== undefined && shareFont !== '' && !isValidShareFont\(shareFont\)\)/)
    assert.match(indexSource, /isValidCjkFont/)
    assert.match(indexSource, /if \(cjkFont !== undefined && cjkFont !== '' && !isValidCjkFont\(cjkFont\)\)/)
})
