import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const SEMVER_RANGE_RE = /^\^?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/

test('block editor is shipped as a locally bundled BlockNote React island', () => {
    const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

    const coreVer = packageJson.dependencies['@blocknote/core']
    const reactVer = packageJson.dependencies['@blocknote/react']
    const mantineVer = packageJson.dependencies['@blocknote/mantine']
    assert.match(coreVer, SEMVER_RANGE_RE)
    assert.equal(reactVer, coreVer)
    assert.equal(mantineVer, coreVer)
    assert.match(packageJson.dependencies.react, /^\^?19\.\d+\.\d+/)
    assert.match(packageJson.devDependencies.esbuild, SEMVER_RANGE_RE)
    assert.equal(packageJson.scripts['build:block-editor'], 'node scripts/build-block-editor.mjs')
    assert.match(packageJson.scripts.pretest, /build:block-editor/)
    assert.match(packageJson.scripts.predeploy, /build:block-editor/)
    assert.equal(existsSync(new URL('../static/js/block-editor.bundle.mjs', import.meta.url)), true)
    assert.equal(existsSync(new URL('../static/js/block-editor.bundle.css', import.meta.url)), true)
})
