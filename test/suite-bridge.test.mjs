import test from 'node:test'
import assert from 'node:assert/strict'
import {
    SUITE_APPS,
    SUITE_SERVICES,
    TOOLS_QUICK_LIST,
    encodeHandoffPayload,
    decodeHandoffPayload,
    formatHandoffMarkdown,
    buildCloudSshSnippetUrl,
    isAllowedToolsOrigin,
} from '../static/js/suite-bridge.mjs'

test('encodeHandoffPayload and decodeHandoffPayload round-trip UTF-8 CJK notes safely', () => {
    const hash = encodeHandoffPayload({
        source: '888keep',
        title: '伺服器維運筆記',
        content: '- 檢查 Nginx 憑證\n- 重啟 worker',
        tags: ['infra', '#ops'],
        format: 'md',
    })
    assert.ok(hash.startsWith('#888handoff='))
    const decoded = decodeHandoffPayload(hash)
    assert.deepEqual(decoded, {
        source: '888keep',
        title: '伺服器維運筆記',
        content: '- 檢查 Nginx 憑證\n- 重啟 worker',
        tags: ['infra', '#ops'],
        format: 'md',
    })
})

test('decodeHandoffPayload rejects invalid or non-matching hashes', () => {
    assert.equal(decodeHandoffPayload('#other=123'), null)
    assert.equal(decodeHandoffPayload('#888handoff=!!!not-base64!!!'), null)
})

test('formatHandoffMarkdown composes heading, body, and deduplicated hashtags', () => {
    const md = formatHandoffMarkdown({
        title: 'Weekly Review',
        content: 'Completed upgrades.',
        tags: ['wiki', '#ops'],
    })
    assert.equal(md, '# Weekly Review\n\nCompleted upgrades.\n\n#wiki #ops')
})

test('buildCloudSshSnippetUrl produces valid 888CloudSSH snippet handoff URL', () => {
    const url = buildCloudSshSnippetUrl('docker ps -a', { name: 'List containers' })
    assert.ok(url.startsWith('https://ssh.david888.com/#888snippet='))
    const encoded = url.split('#888snippet=')[1]
    const json = JSON.parse(Buffer.from(encoded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'))
    assert.equal(json.source, '888wiki')
    assert.equal(json.name, 'List containers')
    assert.equal(json.command, 'docker ps -a')
})

test('isAllowedToolsOrigin enforces strict origin allowlist', () => {
    assert.equal(isAllowedToolsOrigin('https://tool.david888.com'), true)
    assert.equal(isAllowedToolsOrigin('https://evil.example.com'), false)
    assert.equal(SUITE_APPS.length, 7)
    assert.equal(SUITE_SERVICES.length, 11)
    assert.ok(TOOLS_QUICK_LIST.length >= 6)
})
