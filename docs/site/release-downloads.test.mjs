import test from 'node:test'
import assert from 'node:assert/strict'
import { releaseDownloads } from './.vitepress/theme/release-downloads.mjs'

const intel = 'finsafe-v1.2.3-x86_64-apple-darwin.tar.zst'
const url = `https://github.com/finogeeks/finsafe/releases/download/v1.2.3/${intel}`
const release = (assets) => ({ tag_name: 'v1.2.3', draft: false, prerelease: false, assets })
const asset = { name: intel, browser_download_url: url, state: 'uploaded' }

test('Intel uses the existing CLI asset, including releases with reused builds', () => {
  assert.deepEqual(releaseDownloads(release([asset])), { 'macos-intel': url })
})

test('missing assets keep their static release-page fallback', () => {
  assert.deepEqual(releaseDownloads(release([])), {})
  assert.deepEqual(releaseDownloads(null), {})
})

test('a matching name cannot redirect downloads to another host or release', () => {
  for (const browser_download_url of ['https://example.com/' + intel, url.replace('v1.2.3/', 'v1.2.2/')]) {
    assert.deepEqual(releaseDownloads(release([{ ...asset, browser_download_url }])), {})
  }
})

test('draft, preview and incomplete uploads are not download targets', () => {
  assert.deepEqual(releaseDownloads({ ...release([asset]), draft: true }), {})
  assert.deepEqual(releaseDownloads({ ...release([asset]), prerelease: true }), {})
  assert.deepEqual(releaseDownloads(release([{ ...asset, state: 'new' }])), {})
})
