import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
    DEFAULT_INSIGHTFLARE_TRACKER_URL,
    getInsightFlareTrackerUrl,
    getInsightFlareTrackerScript
} from '../src/constant.js'
import { HTML } from '../src/templates/base.js'
import { Home } from '../src/templates/pages.js'
import { Admin } from '../src/templates/admin.js'
import { createOfflinePageResponse } from '../src/offline_page.js'

const baseTemplateSource = readFileSync(new URL('../src/templates/base.js', import.meta.url), 'utf8')
const pagesTemplateSource = readFileSync(new URL('../src/templates/pages.js', import.meta.url), 'utf8')
const adminTemplateSource = readFileSync(new URL('../src/templates/admin.js', import.meta.url), 'utf8')
const offlinePageSource = readFileSync(new URL('../src/offline_page.js', import.meta.url), 'utf8')

test('InsightFlare tracker constants and helpers default to user configured tracking script', () => {
    assert.equal(DEFAULT_INSIGHTFLARE_TRACKER_URL, 'https://insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb')
    assert.equal(getInsightFlareTrackerUrl(), 'https://insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb')
    assert.equal(
        getInsightFlareTrackerScript(),
        '<script defer src="https://insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb"></script>'
    )
})

test('InsightFlare tracker can be disabled or overridden via SCN_INSIGHTFLARE_TRACKER_URL', () => {
    const originalVar = globalThis.SCN_INSIGHTFLARE_TRACKER_URL
    try {
        globalThis.SCN_INSIGHTFLARE_TRACKER_URL = '0'
        assert.equal(getInsightFlareTrackerUrl(), '')
        assert.equal(getInsightFlareTrackerScript(), '')

        globalThis.SCN_INSIGHTFLARE_TRACKER_URL = 'none'
        assert.equal(getInsightFlareTrackerUrl(), '')
        assert.equal(getInsightFlareTrackerScript(), '')

        globalThis.SCN_INSIGHTFLARE_TRACKER_URL = 'https://custom.tracker.com/script.js?siteId=xyz'
        assert.equal(getInsightFlareTrackerUrl(), 'https://custom.tracker.com/script.js?siteId=xyz')
        assert.equal(
            getInsightFlareTrackerScript(),
            '<script defer src="https://custom.tracker.com/script.js?siteId=xyz"></script>'
        )
    } finally {
        if (originalVar !== undefined) {
            globalThis.SCN_INSIGHTFLARE_TRACKER_URL = originalVar
        } else {
            delete globalThis.SCN_INSIGHTFLARE_TRACKER_URL
        }
    }
})

test('HTML base template injects InsightFlare tracker script inside head before closing head tag', () => {
    assert.match(baseTemplateSource, /getInsightFlareTrackerScript/)
    assert.match(baseTemplateSource, /\$\{insightflareTrackerScript\}/)
    assert.match(baseTemplateSource, /<head>/)

    const rendered = HTML({
        title: 'Test Note',
        content: '# Test Note',
        isEdit: true
    })

    assert.ok(rendered.includes('<script defer src="https://insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb"></script>'))
    
    // Ensure it is placed inside <head> ... </head>
    const headSection = rendered.slice(rendered.indexOf('<head>'), rendered.indexOf('</head>'))
    assert.ok(headSection.includes('src="https://insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb"'))

    // Allows ext override
    const customized = HTML({
        title: 'Custom Note',
        content: '# Custom Note',
        ext: { insightflareTrackerScript: '<script defer src="https://override.domain/script.js"></script>' }
    })
    assert.ok(customized.includes('https://override.domain/script.js'))
})

test('Home template injects InsightFlare tracker script inside head', () => {
    assert.match(pagesTemplateSource, /getInsightFlareTrackerScript/)

    const renderedHome = Home({
        lang: 'zh-TW',
        canonicalUrl: 'https://wiki.david888.com',
        ogImageUrl: 'https://wiki.david888.com/icon.png'
    })

    assert.ok(renderedHome.includes('<script defer src="https://insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb"></script>'))
    const headSection = renderedHome.slice(renderedHome.indexOf('<head>'), renderedHome.indexOf('</head>'))
    assert.ok(headSection.includes('insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb'))
})

test('Admin template injects InsightFlare tracker script inside head', () => {
    assert.match(adminTemplateSource, /getInsightFlareTrackerScript/)

    const renderedAdmin = Admin({
        lang: 'zh-TW',
        stats: { total: 10, shared: 5, protected: 2, indexed: 3, views: 100 }
    })

    assert.ok(renderedAdmin.includes('<script defer src="https://insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb"></script>'))
    const headSection = renderedAdmin.slice(renderedAdmin.indexOf('<head>'), renderedAdmin.indexOf('</head>'))
    assert.ok(headSection.includes('insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb'))
})

test('Offline page response injects InsightFlare tracker script inside head', async () => {
    assert.match(offlinePageSource, /getInsightFlareTrackerScript/)

    const response = createOfflinePageResponse()
    const html = await response.text()

    assert.ok(html.includes('<script defer src="https://insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb"></script>'))
    const headSection = html.slice(html.indexOf('<head>'), html.indexOf('</head>'))
    assert.ok(headSection.includes('insightflare.raspy-salad-a4b7.workers.dev/script.js?siteId=5ffb8c8a-8b1a-400e-90d5-b183f249ddbb'))
})
