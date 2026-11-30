import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
    getMediaPreviewDescriptor,
    getProviderEmbed,
    getYouTubeVideoId,
} from '../static/js/media-preview.mjs'
import { insertProviderEmbed } from '../static/js/markdown-toolbar.mjs'

const baseTemplateSource = readFileSync(new URL('../src/templates/base.js', import.meta.url), 'utf8')
const markdownCssSource = readFileSync(new URL('../src/styles/markdown.css.js', import.meta.url), 'utf8')

test('detects YouTube watch, short, and youtu.be URLs as privacy-enhanced embeds', () => {
    assert.equal(getYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ')
    assert.equal(getYouTubeVideoId('https://youtu.be/dQw4w9WgXcQ?t=42'), 'dQw4w9WgXcQ')
    assert.equal(getYouTubeVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ')

    assert.deepEqual(getMediaPreviewDescriptor('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), {
        kind: 'youtube',
        src: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
    })
})

test('detects PDF, video, and audio assets while retaining query strings', () => {
    assert.deepEqual(getMediaPreviewDescriptor('https://box.david888.com/file/report.PDF?download=0'), {
        kind: 'pdf',
        src: 'https://box.david888.com/file/report.PDF?download=0',
    })
    assert.deepEqual(getMediaPreviewDescriptor('https://box.david888.com/video/demo.mp4?token=abc'), {
        kind: 'video',
        src: 'https://box.david888.com/video/demo.mp4?token=abc',
    })
    assert.deepEqual(getMediaPreviewDescriptor('https://box.david888.com/audio/demo.m4a'), {
        kind: 'audio',
        src: 'https://box.david888.com/audio/demo.m4a',
    })
})

test('recognizes public X posts, CodePen Pens, and Spotify content', () => {
    const embeds = [
        [ 'https://twitter.com/jack/status/20?s=20', 'x', 'https://x.com/jack/status/20', 'https://platform.twitter.com/embed/Tweet.html?id=20&dnt=true' ],
        [ 'https://codepen.io/Mamboleoo/full/XWJPxpZ', 'codepen', 'https://codepen.io/Mamboleoo/pen/XWJPxpZ', 'https://codepen.io/Mamboleoo/embed/XWJPxpZ?default-tab=result' ],
        [ 'https://open.spotify.com/intl-de/embed/track/0Lr4kGOYn9l83EjuK6cZFQ?si=abc', 'spotify', 'https://open.spotify.com/track/0Lr4kGOYn9l83EjuK6cZFQ', 'https://open.spotify.com/embed/track/0Lr4kGOYn9l83EjuK6cZFQ' ],
    ]
    for (const [input, kind, url, src] of embeds) {
        assert.deepEqual(getProviderEmbed(input), { kind, url, src })
        assert.deepEqual(getMediaPreviewDescriptor(input), { kind, src })
    }
    assert.equal(getProviderEmbed('https://x.com.evil.example/jack/status/20'), null)
    assert.equal(getProviderEmbed('https://x.com/jack'), null)
    assert.equal(getProviderEmbed('https://codepen.io/a/pen/%3Cscript%3E'), null)
    assert.equal(getProviderEmbed('https://open.spotify.com:9000/track/0Lr4kGOYn9l83EjuK6cZFQ'), null)
    assert.equal(getProviderEmbed('https://somewhere@x.com/jack/status/20'), null)
})

test('inserts a portable Markdown link on its own line and preserves selected prose', () => {
    const url = 'https://youtu.be/dQw4w9WgXcQ'
    const link = '[YouTube](https://www.youtube.com/watch?v=dQw4w9WgXcQ)'
    const text = 'Intro\nNext'
    const inserted = insertProviderEmbed(text, 0, 5, url, 'youtube')
    assert.equal(inserted.text, 'Intro\n\n' + link + '\n\nNext')
    assert.equal(inserted.text.slice(inserted.cursor).trimStart(), 'Next')
    assert.equal(insertProviderEmbed(url, 0, url.length, url, 'youtube').text, link + '\n\n')
    assert.equal(insertProviderEmbed(text, 0, 0, url, 'spotify'), null)
})

test('rejects unsafe URLs and unrelated links', () => {
    assert.equal(getMediaPreviewDescriptor('javascript:alert(1)'), null)
    assert.equal(getMediaPreviewDescriptor('data:text/html,<h1>bad</h1>'), null)
    assert.equal(getMediaPreviewDescriptor('https://example.com/document.txt'), null)
    assert.equal(getYouTubeVideoId('https://evil.example/watch?v=dQw4w9WgXcQ'), null)
})

test('renderer loads media decoration after sanitizing Markdown HTML', () => {
    assert.match(baseTemplateSource, /import \{ decorateMediaPreviews \} from '\/js\/media-preview\.mjs\?v=[^']+'/)
    assert.match(baseTemplateSource, /node\.innerHTML = clean;[\s\S]*decorateHeadingAnchors\(node\);[\s\S]*node\.dataset\.copyHtml = node\.innerHTML;[\s\S]*decorateMediaPreviews\(node\)/)
    assert.match(baseTemplateSource, /return preview \? preview\.dataset\.copyHtml \|\| preview\.innerHTML \|\| '' : ''/)
    assert.match(markdownCssSource, /\.media-preview/)
    assert.match(markdownCssSource, /\.media-preview-youtube[\s\S]*aspect-ratio: 16 \/ 9[\s\S]*min-height: 0/)
})
