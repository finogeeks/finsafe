// Build search update signals from committed public inputs, never file mtimes.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import { siteOrigin, siteUrl, pageHead, contentHead } from './.vitepress/site.mjs'

const digest = (value) => createHash('sha256').update(value).digest('hex')
const latest = (dates) => dates.some((date) => !date) ? null : dates.sort().at(-1) ?? null

// Locate JSON values so a change to one summary/import does not date every page.
function jsonSpans(text) {
  JSON.parse(text)
  const spans = new Map()
  let offset = 0
  const space = () => { while (/\s/.test(text[offset] ?? '') && offset < text.length) offset++ }
  const string = () => {
    const start = offset++
    while (text[offset] !== '"') { if (text[offset++] === '\\') offset++ }
    offset++
    return JSON.parse(text.slice(start, offset))
  }
  const value = (path) => {
    space()
    const start = offset
    if (text[offset] === '{' || text[offset] === '[') {
      const object = text[offset++] === '{'
      const close = object ? '}' : ']'
      let index = 0
      space()
      while (text[offset] !== close) {
        let key = index++
        if (object) { key = string(); space(); offset++ }
        value([...path, key])
        space()
        if (text[offset] === ',') { offset++; space() }
      }
      offset++
    } else if (text[offset] === '"') string()
    else while (offset < text.length && !/[\s,}\]]/.test(text[offset])) offset++
    spans.set(JSON.stringify(path), { start, end: offset, value: JSON.parse(text.slice(start, offset)) })
  }
  value([])
  return spans
}

export function gitHistory(repositoryRoot) {
  const git = (...args) => {
    try { return execFileSync('git', ['-C', repositoryRoot, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 16 * 1024 * 1024 }).trimEnd() }
    catch { return null }
  }
  const revision = git('rev-parse', 'HEAD')
  const complete = git('rev-parse', '--is-shallow-repository') === 'false'
  const dates = new Map(), json = new Map()
  const fileDate = (path) => {
    if (!dates.has(path)) {
      const clean = complete && git('status', '--porcelain', '--untracked-files=all', '--', path) === ''
      const date = clean ? git('log', '-1', '--format=%cI', '--', path) : null
      dates.set(path, date && Number.isFinite(Date.parse(date)) ? new Date(date).toISOString() : null)
    }
    return dates.get(path)
  }
  const valueDate = (path, pointer, current) => {
    if (!complete) return null
    if (!json.has(path)) {
      const text = git('show', `HEAD:${path}`)
      const blame = git('blame', '--line-porcelain', 'HEAD', '--', path)
      if (text === null || blame === null) json.set(path, null)
      else {
        let date
        const lines = []
        for (const line of blame.split('\n')) {
          if (line.startsWith('committer-time ')) date = new Date(Number(line.slice(15)) * 1000).toISOString()
          if (line.startsWith('\t')) lines.push(date)
        }
        json.set(path, { text, lines, spans: jsonSpans(text) })
      }
    }
    const data = json.get(path), span = data?.spans.get(JSON.stringify(pointer))
    if (!span || JSON.stringify(span.value) !== JSON.stringify(current)) return null
    const start = data.text.slice(0, span.start).split('\n').length - 1
    const end = data.text.slice(0, span.end).split('\n').length
    return latest(data.lines.slice(start, end))
  }
  return { revision, complete, fileDate, valueDate }
}

export async function buildSearchIndex({ repositoryRoot, output, documents = [], publications = [] }) {
  const history = gitHistory(repositoryRoot)
  const metadata = JSON.parse(await readFile(join(output, 'metadata.json'), 'utf8'))
  const sources = JSON.parse(await readFile(join(output, 'pages.json'), 'utf8'))
  const routes = Object.keys(metadata)
  const themeRoot = 'docs/site/.vitepress/theme'
  const components = new Set((await readdir(join(repositoryRoot, themeRoot))).filter((name) => name.endsWith('.vue')))
  const pages = []
  for (const page of Object.values(metadata)) {
    const imported = documents.findIndex((entry) => entry.destination.replace(/\.md$/, '.html') === page.route)
    const entry = documents[imported]
    const source = entry?.source ?? sources.find((item) => item.route === page.route)?.source
      ?? (page.route.endsWith('-diagram.html') ? 'docs/' + page.route.replace(/-diagram\.html$/, '.html') : null)
    const path = page.route.endsWith('-diagram.html') ? 'public/' + page.route : page.route.replace(/\.html$/, '.md')
    const content = await readFile(join(output, path), 'utf8')
    const dates = source ? [history.fileDate(source)] : [null]
    dates.push(history.valueDate('docs/site/page-descriptions.json', [page.route], page.description))
    if (entry) dates.push(history.valueDate('docs/site/content.json', ['documents', imported], entry))
    const publication = publications.findIndex((item) => [item.landingRoute, item.fullTextRoute].includes(page.route))
    if (publication >= 0) dates.push(history.valueDate('docs/site/whitepapers.json', [publication], publications[publication]))

    // Include referenced public media and custom components in both the digest
    // and the date. Their contents can change without a Markdown edit.
    const dependencies = new Map()
    const addDependency = async (path) => {
      const absolute = resolve(repositoryRoot, path)
      const local = relative(repositoryRoot, absolute)
      if (local === '..' || local.startsWith('..' + sep) || isAbsolute(local)) throw new Error(`Invalid search dependency: ${path}`)
      if (dependencies.has(path)) return
      const bytes = await readFile(absolute)
      dependencies.set(path, digest(bytes))
      dates.push(history.fileDate(path))
      if (/\.(?:vue|[cm]?js|ts)$/.test(path)) {
        for (const match of bytes.toString('utf8').matchAll(/(?:from\s+|import\s*)['"](\.\.?\/[^'"]+\.(?:vue|[cm]?js|ts|css))['"]/g)) {
          await addDependency(relative(repositoryRoot, resolve(absolute, '..', match[1])))
        }
      }
    }
    const prose = content.replace(/^```[^\n]*\n[\s\S]*?^```[^\n]*(?:\n|$)|^~~~[^\n]*\n[\s\S]*?^~~~[^\n]*(?:\n|$)/gm, '')
      .replace(/(`+)[^`\n]*?\1/g, '')
    const urls = [...prose.matchAll(/(?:href|src)=["']([^"']+)["']|!?\[[^\]\n]*\]\(<?([^<>\s)]+)/gi)]
      .map((match) => match[1] ?? match[2])
    urls.push(page.publication?.coverPath ?? '/finshield-logo.webp')
    for (const value of urls) {
      const url = new URL(value, page.url)
      if (url.origin !== siteOrigin || !/\.(?:png|jpe?g|webp|svg|gif|pdf|rtf|ya?ml)$/i.test(url.pathname)) continue
      const asset = decodeURIComponent(url.pathname).replace(/^\//, '')
      await addDependency(asset.startsWith('source-assets/') ? asset.slice(14) : 'docs/site/public/' + asset)
    }
    for (const name of new Set([...prose.matchAll(/<([A-Z][A-Za-z0-9]+)(?:\s|\/?>)/g)].map((match) => match[1]))) {
      if (components.has(name + '.vue')) await addDependency(`${themeRoot}/${name}.vue`)
    }
    const head = [...pageHead(page.route, routes), ...contentHead(page)]
    pages.push({ url: page.url, hash: digest(JSON.stringify({ content, page, head, dependencies: [...dependencies].sort() })),
      lastmod: latest(dates) })
  }
  const index = { schemaVersion: 1, site: siteOrigin, revision: history.revision, pages: pages.sort((a, b) => a.url.localeCompare(b.url)) }
  await writeFile(join(output, 'public/search-index.json'), JSON.stringify(index, null, 2) + '\n')
  return index
}
