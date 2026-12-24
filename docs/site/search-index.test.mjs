import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gitHistory, buildSearchIndex } from './search-freshness.mjs'
import { changedUrls, notifyIndexNow, validateIndex } from './indexnow.mjs'
import { siteOrigin, siteUrl } from './.vitepress/site.mjs'

const january = '2025-01-01T12:00:00.000Z'
const february = '2025-02-01T12:00:00.000Z'
const march = '2025-03-01T12:00:00.000Z'
const key = 'test-key-12345678'
const config = { indexNowKey: key, retiredRoutes: ['en/reference/retired.html'] }
const index = (pages) => ({ schemaVersion: 1, site: siteOrigin, revision: '1'.repeat(40),
  pages: pages.map(([route, hash]) => ({ url: siteUrl(route), hash: hash.repeat(64), lastmod: january })) })

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'finshield-search-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  git('init', '-b', 'main')
  git('config', 'user.name', 'Search test')
  git('config', 'user.email', 'search-test@example.invalid')
  const put = async (path, text) => { await mkdir(join(root, path, '..'), { recursive: true }); await writeFile(join(root, path), text) }
  const json = (path, value) => put(path, JSON.stringify(value, null, 2) + '\n')
  const commit = (date) => {
    git('add', '.')
    execFileSync('git', ['-C', root, 'commit', '-m', 'fixture'], {
      env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }, stdio: 'pipe',
    })
  }
  await put('.gitignore', '.generated/\n')
  return { root, git, put, json, commit }
}

test('freshness uses source history and per-entry JSON dates, including dirty and shallow inputs', async (t) => {
  const f = await fixture(t)
  const summaries = { 'en/a.html': 'A', 'en/b.html': 'B {quoted}', 'zh-CN/b.html': '中文 "引号"' }
  const documents = [{ source: 'actual-a.md', destination: 'en/a.md', title: 'Original' },
    { source: 'actual-b.md', destination: 'en/b.md', title: 'B' }]
  await f.put('actual-a.md', '# A\n')
  await f.json('docs/site/page-descriptions.json', summaries)
  await f.json('docs/site/content.json', { documents })
  f.commit(january)
  summaries['en/a.html'] = 'Changed A'
  await f.json('docs/site/page-descriptions.json', summaries)
  f.commit(february)
  documents[0].title = 'New title'
  await f.json('docs/site/content.json', { documents })
  f.commit(march)
  const h = gitHistory(f.root)
  assert.equal(h.fileDate('actual-a.md'), january)
  assert.equal(h.valueDate('docs/site/page-descriptions.json', ['en/a.html'], 'Changed A'), february)
  assert.equal(h.valueDate('docs/site/page-descriptions.json', ['en/b.html'], summaries['en/b.html']), january)
  assert.equal(h.valueDate('docs/site/page-descriptions.json', ['zh-CN/b.html'], summaries['zh-CN/b.html']), january)
  assert.equal(h.valueDate('docs/site/content.json', ['documents', 0], documents[0]), march)
  assert.equal(h.valueDate('docs/site/content.json', ['documents', 1], documents[1]), january)
  await f.put('actual-a.md', '# Uncommitted edit\n')
  summaries['en/a.html'] = 'Uncommitted summary'
  await f.json('docs/site/page-descriptions.json', summaries)
  const dirty = gitHistory(f.root)
  assert.equal(dirty.fileDate('actual-a.md'), null)
  assert.equal(dirty.valueDate('docs/site/page-descriptions.json', ['en/a.html'], summaries['en/a.html']), null)
  assert.equal(dirty.valueDate('docs/site/page-descriptions.json', ['en/b.html'], summaries['en/b.html']), january)
  const shallowRoot = f.root + '-shallow'
  t.after(() => rm(shallowRoot, { recursive: true, force: true }))
  execFileSync('git', ['clone', '--depth=1', 'file://' + f.root, shallowRoot], { stdio: 'pipe' })
  const shallow = gitHistory(shallowRoot)
  assert.equal(shallow.complete, false)
  assert.equal(shallow.fileDate('actual-a.md'), null)
  assert.equal(shallow.valueDate('docs/site/content.json', ['documents', 0], documents[0]), null)
})

test('search inventory tracks actual imported sources, media and Vue dependencies without dating rebuilds', async (t) => {
  const f = await fixture(t)
  const output = join(f.root, '.generated')
  const documents = [{ source: 'docs/site/guide.md', destination: 'en/a.md', linkSource: 'package/wrong-context.md' }]
  const metadata = {
    'index.html': { route: 'index.html', url: siteUrl('index.html'), title: 'Language', description: 'Choose', language: null },
    'en/a.html': { route: 'en/a.html', url: siteUrl('en/a.html'), title: 'A', description: 'A guide', language: 'en' },
    'en/b-diagram.html': { route: 'en/b-diagram.html', url: siteUrl('en/b-diagram.html'), title: 'B', description: 'B diagram', language: 'en' },
  }
  const description = Object.fromEntries(Object.entries(metadata).map(([route, page]) => [route, page.description]))
  await f.json('docs/site/page-descriptions.json', description)
  await f.json('docs/site/content.json', { documents })
  await f.put('docs/site/guide.md', '# A\n![Example](/example.svg)\n<Sample />\n`<NotAComponent />`\n```html\n<img src="/fake.svg">\n```\n')
  await f.put('docs/en/b.html', '<h1>B</h1>')
  await f.put('docs/site/.vitepress/theme/Sample.vue', '<script setup>import Child from "./Child.vue"</script>\n<template><Child /></template>')
  await f.put('docs/site/.vitepress/theme/Child.vue', '<template>Child</template>')
  await f.put('docs/site/public/example.svg', '<svg>original</svg>')
  await f.put('docs/site/public/finshield-logo.webp', 'fixture logo')
  f.commit(january)
  await f.json('.generated/metadata.json', metadata)
  await f.json('.generated/pages.json', [{ source: 'package/wrong-context.md', route: 'en/a.html' }])
  await f.put('.generated/index.md', '# Choose a language\n')
  await f.put('.generated/en/a.md', await readFile(join(f.root, 'docs/site/guide.md'), 'utf8'))
  await f.put('.generated/public/en/b-diagram.html', '<h1>B</h1>')
  const build = () => buildSearchIndex({ repositoryRoot: f.root, output, documents })
  const first = await build()
  assert.equal(first.pages.find((p) => p.url === siteUrl('en/a.html')).lastmod, january)
  assert.equal(first.pages.find((p) => p.url === siteOrigin + '/').lastmod, null)
  assert.deepEqual(await build(), first)
  await f.put('unrelated.md', 'Unrelated change')
  f.commit(february)
  const unrelated = await build()
  assert.notEqual(unrelated.revision, first.revision)
  assert.deepEqual(unrelated.pages, first.pages)
  assert.deepEqual(changedUrls(unrelated, first), [])
  await f.put('docs/site/public/example.svg', '<svg>updated</svg>')
  await f.put('docs/site/.vitepress/theme/Child.vue', '<template>Updated child</template>')
  f.commit(march)
  const updated = await build()
  assert.deepEqual(changedUrls(updated, first), [siteUrl('en/a.html')])
  assert.equal(updated.pages.find((p) => p.url === siteUrl('en/a.html')).lastmod, march)
  assert.equal(updated.pages.find((p) => p.url === siteUrl('en/b-diagram.html')).lastmod, january)
})

test('delta includes added, edited and deleted URLs; bootstrap includes the explicit retirements once', () => {
  const before = index([['en/kept.html', 'a'], ['en/edited.html', 'b'], ['en/removed.html', 'c']])
  const after = index([['en/kept.html', 'a'], ['en/edited.html', 'd'], ['zh-CN/new.html', 'e']])
  assert.deepEqual(changedUrls(after, before), ['en/edited.html', 'en/removed.html', 'zh-CN/new.html'].map(siteUrl).sort())
  const bootstrap = changedUrls(after, null, config.retiredRoutes)
  assert.equal(bootstrap.length, 4)
  assert.ok(bootstrap.includes(siteUrl(config.retiredRoutes[0])))
  assert.deepEqual(changedUrls(after, { ...after, retiredNotified: config.retiredRoutes }, config.retiredRoutes), [])
  assert.deepEqual(changedUrls(after, after, config.retiredRoutes), [siteUrl(config.retiredRoutes[0])],
    'A newly registered retirement is sent even if it predates the cached inventory')
  assert.throws(() => changedUrls(after, null, ['../../private.html']))
  assert.throws(() => validateIndex({ ...after, pages: [] }))
  assert.throws(() => validateIndex({ ...after, pages: [{ ...after.pages[0], url: 'https://other.example/en/a.html' }] }))
  assert.throws(() => validateIndex({ ...after, pages: [after.pages[0], after.pages[0]] }))
})

function server(current, statuses = [200], options = {}) {
  const posts = [], calls = []
  const fetchImpl = async (url, init = {}) => {
    calls.push(url)
    if (init.method === 'POST') {
      posts.push(JSON.parse(init.body))
      return new Response('', { status: statuses.shift() ?? 200, headers: options.headers })
    }
    if (url.includes('/search-index.json?')) return Response.json(options.live ?? current)
    return new Response(options.key ?? key)
  }
  return { fetchImpl, posts, calls }
}

test('notification verifies the release and existing key before posting canonical production URLs', async () => {
  const current = index([['en/a.html', 'a'], ['zh-CN/a.html', 'b']])
  const s = server(current)
  const result = await notifyIndexNow({ current, config, keyText: key + '\n', fetchImpl: s.fetchImpl })
  assert.equal(result.urls.length, 3)
  assert.equal(s.calls.length, 3)
  assert.deepEqual(s.posts[0], { host: 'finshield.finogeeks.club', key, keyLocation: siteOrigin + '/' + key + '.txt', urlList: result.urls })
  const noChange = server(current)
  await notifyIndexNow({ current, previous: { ...current, retiredNotified: config.retiredRoutes }, config, keyText: key, fetchImpl: noChange.fetchImpl })
  assert.equal(noChange.posts.length, 0)
})

test('stale deployments and mismatched keys never reach the notification endpoint', async () => {
  const current = index([['en/a.html', 'a']])
  for (const options of [{ live: { ...current, revision: '2'.repeat(40) } }, { key: 'wrong' }]) {
    const s = server(current, [200], options)
    await assert.rejects(notifyIndexNow({ current, config, keyText: key, fetchImpl: s.fetchImpl, sleep: () => {} }))
    assert.equal(s.posts.length, 0)
  }
  const s = server(current), waits = []
  let first = true
  await notifyIndexNow({ current, config, keyText: key, sleep: (ms) => waits.push(ms), fetchImpl: (url, init) => {
    if (first) { first = false; return new Response('', { status: 404 }) }
    return s.fetchImpl(url, init)
  } })
  assert.deepEqual(waits, [5000], 'Allow bounded CDN propagation before submitting')
  assert.equal(s.posts.length, 1)
})

test('pending validation and rejected submissions retain failure status and receipts for retry', async () => {
  const current = index([['en/a.html', 'a']])
  for (const status of [202, 400, 403, 422]) {
    const s = server(current, [status])
    const receipts = []
    await assert.rejects(notifyIndexNow({ current, config, keyText: key, fetchImpl: s.fetchImpl,
      onReceipt: (receipt) => receipts.push(receipt) }), status === 202 ? /validation is pending/ : new RegExp(`returned ${status}`))
    assert.equal(receipts[0].status, status)
    assert.equal(s.posts.length, 1)
  }
  const s = server(current), receipts = []
  await assert.rejects(notifyIndexNow({ current, config, keyText: key, onReceipt: (r) => receipts.push(r),
    fetchImpl: (url, init) => { if (init?.method === 'POST') throw new Error('Network unavailable'); return s.fetchImpl(url, init) } }), /Network unavailable/)
  assert.equal(receipts.length, 0, 'Do not invent a receipt for an interrupted request')
})

test('transient errors retry within bounds and respect a longer server backoff', async () => {
  const current = index([['en/a.html', 'a']])
  const s = server(current, [503, 429, 200], { headers: { 'Retry-After': '3' } })
  const waits = []
  await notifyIndexNow({ current, config, keyText: key, fetchImpl: s.fetchImpl, sleep: (ms) => waits.push(ms) })
  assert.deepEqual(waits, [3000, 4000])
  assert.equal(s.posts.length, 3)
  const long = server(current, [429], { headers: { 'Retry-After': '300' } })
  await assert.rejects(notifyIndexNow({ current, config, keyText: key, fetchImpl: long.fetchImpl,
    sleep: () => assert.fail('Must not retry before the server permits it') }), /returned 429/)
  assert.equal(long.posts.length, 1)
})

test('notifications split at the protocol limit and do not treat a failed later batch as success', async () => {
  const current = index(Array.from({ length: 10001 }, (_, i) => [`en/page-${i}.html`, 'a']))
  const s = server(current, [200, 403])
  await assert.rejects(notifyIndexNow({ current, config: { ...config, retiredRoutes: [] }, keyText: key, fetchImpl: s.fetchImpl }), /returned 403/)
  assert.deepEqual(s.posts.map((body) => body.urlList.length), [10000, 1])
})
