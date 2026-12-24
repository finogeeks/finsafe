// Submission is an explicit post-deployment action, never part of npm check.
import assert from 'node:assert/strict'
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'
import { siteOrigin, siteUrl } from './.vitepress/site.mjs'

const endpoint = 'https://api.indexnow.org/indexnow'

export function validateIndex(index) {
  assert.equal(index.schemaVersion, 1, 'Unsupported search-index schema')
  assert.equal(index.site, siteOrigin, 'Unexpected search-index origin')
  assert.match(index.revision, /^[a-f0-9]{40}$/, 'Search-index needs a Git revision')
  assert.ok(Array.isArray(index.pages), 'Missing search-index pages')
  const seen = new Set()
  for (const page of index.pages) {
    const url = new URL(page.url)
    assert.ok(url.origin === siteOrigin && !url.search && !url.hash && siteUrl(url.pathname) === page.url,
      'Search-index URLs must be canonical and on the production origin')
    assert.ok(!seen.has(page.url), 'Duplicate search-index URL')
    seen.add(page.url)
    assert.match(page.hash, /^[a-f0-9]{64}$/, 'Invalid page fingerprint')
    assert.ok(page.lastmod === null || (Number.isFinite(Date.parse(page.lastmod))
      && new Date(page.lastmod).toISOString() === page.lastmod), 'Invalid lastmod')
  }
  assert.ok(seen.size > 0, 'Empty search-index must not remove the site')
  if (index.retiredNotified !== undefined) assert.ok(Array.isArray(index.retiredNotified)
    && index.retiredNotified.every((route) => typeof route === 'string'), 'Invalid retirement checkpoint')
  return index
}

export function changedUrls(current, previous, retiredRoutes = []) {
  validateIndex(current)
  if (previous) validateIndex(previous)
  const before = new Map(previous?.pages.map((page) => [page.url, page.hash]) ?? [])
  const after = new Map(current.pages.map((page) => [page.url, page.hash]))
  const changed = current.pages.filter((page) => before.get(page.url) !== page.hash).map((page) => page.url)
  const removed = [...before.keys()].filter((url) => !after.has(url))
  for (const route of retiredRoutes) {
    assert.match(route, /^(en|zh-CN)\/[a-z0-9/-]+\.html$/, 'Invalid retired route')
    const url = siteUrl(route)
    assert.ok(!after.has(url), 'Retired URL is still published')
    if (!previous?.retiredNotified?.includes(route)) removed.push(url)
  }
  return [...new Set([...changed, ...removed])].sort()
}

export async function notifyIndexNow({ current, previous, config, keyText, fetchImpl = fetch, sleep = delay, onReceipt = () => {} }) {
  const urls = changedUrls(current, previous, config.retiredRoutes)
  assert.match(config.indexNowKey, /^[A-Za-z0-9-]{8,128}$/, 'Invalid IndexNow key')
  assert.equal(keyText.trim(), config.indexNowKey, 'Published key file does not match configuration')
  const keyLocation = `${siteOrigin}/${config.indexNowKey}.txt`
  const get = async (url) => {
    const response = await fetchImpl(url, { redirect: 'error', signal: AbortSignal.timeout(30000) })
    assert.equal(response.status, 200, `Production resource is not ready: ${url}`)
    return response
  }
  // Check this exact release before submitting; do not announce an old checkout
  // after another deployment has superseded it, or while the CDN is stale.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const live = validateIndex(await (await get(`${siteOrigin}/search-index.json?revision=${current.revision}`)).json())
      assert.deepEqual(live, current, 'Production search-index differs from this release; rerun after checking deployment')
      assert.equal((await (await get(`${keyLocation}?revision=${current.revision}`)).text()).trim(), config.indexNowKey,
        'Production IndexNow verification file does not match')
      break
    } catch (error) {
      if (attempt === 2) throw error
      await sleep(attempt === 0 ? 5000 : 15000)
    }
  }
  const receipts = []
  for (let offset = 0; offset < urls.length; offset += 10000) {
    const urlList = urls.slice(offset, offset + 10000)
    const payload = { host: new URL(siteOrigin).hostname, key: config.indexNowKey, keyLocation, urlList }
    let response
    for (let attempt = 0; attempt < 3; attempt++) {
      response = await fetchImpl(endpoint, { method: 'POST', redirect: 'error',
        headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(30000) })
      const receipt = { urls: urlList, status: response.status, attempt: attempt + 1 }
      receipts.push(receipt)
      await onReceipt(receipt)
      if (![429, 500, 502, 503, 504].includes(response.status) || attempt === 2) break
      const header = response.headers.get('Retry-After')
      const retryAfter = header && !/^\d+$/.test(header)
        ? (Date.parse(header) - Date.now()) / 1000 : Number(header)
      // Do not retry earlier than a server's longer backoff instruction.
      if (retryAfter > 30) break
      await sleep(Math.max(Number.isFinite(retryAfter) ? retryAfter * 1000 : 0, 2000 * 2 ** attempt))
    }
    assert.equal(response.status, 200, response.status === 202
      ? 'IndexNow received the URLs; key validation is pending (202). Keep the previous checkpoint and rerun later.'
      : `IndexNow returned ${response.status}; keep the previous checkpoint and rerun the notification job.`)
  }
  return { urls, receipts }
}

async function main() {
  const site = dirname(fileURLToPath(import.meta.url))
  const submit = process.argv.includes('--submit')
  assert.ok(process.argv.slice(2).every((arg) => ['--submit', '--dry-run'].includes(arg)), 'Use --dry-run or --submit')
  assert.ok(!(submit && process.argv.includes('--dry-run')), 'Choose --dry-run or --submit, not both')
  const current = validateIndex(JSON.parse(await readFile(join(site, '.generated/public/search-index.json'), 'utf8')))
  const config = JSON.parse(await readFile(join(site, 'search-config.json'), 'utf8'))
  const checkpoint = join(site, '.search-indexnow/acknowledged.json')
  let previous
  try { previous = validateIndex(JSON.parse(await readFile(checkpoint, 'utf8'))) }
  catch (error) { if (error.code !== 'ENOENT') throw error }
  const urls = changedUrls(current, previous, config.retiredRoutes)
  const directory = join(site, '.search-indexnow/attempt')
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'urls.json'), JSON.stringify({ revision: current.revision, bootstrap: !previous, urls }, null, 2) + '\n')
  console.log(`${submit ? 'Submitting' : 'Dry run:'} ${urls.length} changed/new/deleted URLs${previous ? '' : ' (initial submission)'}`)
  if (!submit) return
  assert.equal(process.env.GITHUB_REF, 'refs/heads/main', 'Automatic submission is restricted to main')
  assert.ok(['push', 'workflow_dispatch'].includes(process.env.GITHUB_EVENT_NAME), 'PRs must not submit URLs')
  const receipts = []
  let success = false
  try {
    const keyText = await readFile(join(site, 'public', config.indexNowKey + '.txt'), 'utf8')
    await notifyIndexNow({ current, previous, config, keyText, onReceipt: async (receipt) => {
      receipts.push(receipt)
      await writeFile(join(directory, 'receipts.json'), JSON.stringify(receipts, null, 2) + '\n')
      console.log(`IndexNow HTTP ${receipt.status}: ${receipt.urls.length} URLs (attempt ${receipt.attempt})`)
    } })
    await writeFile(checkpoint, JSON.stringify({ ...current, retiredNotified: config.retiredRoutes }, null, 2) + '\n')
    success = true
  } finally {
    if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY,
      `## IndexNow\n\nRevision: \`${current.revision}\`\n\n${urls.length} changed/new/deleted URLs. `
      + (success ? 'Notification checkpoint saved; this is not proof of indexing.' : 'Notification incomplete; checkpoint not advanced. Rerun the notification job.')
      + '\n\n' + receipts.map((item) => `- HTTP ${item.status}: ${item.urls.length} URLs, attempt ${item.attempt}`).join('\n') + '\n')
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1 })
}
