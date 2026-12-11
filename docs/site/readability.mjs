// Measures page length and hedge phrases in the Markdown sources.
// A page that declares `pageType` in its frontmatter must meet the limits of
// that type. A page without a type is legacy and is reported only.
import { readFile, readdir } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const siteRoot = dirname(fileURLToPath(import.meta.url))

// Word limits count English words or Chinese characters in prose. Code blocks
// are not counted. The limits are documented in skills/finsafe-write-docs.
export const limits = {
  quickstart: { en: 400, zh: 700, hedges: 2 },
  task: { en: 900, zh: 1500, hedges: 3 },
  capability: { en: 1200, zh: 2000, hedges: 5 },
  article: { en: 1800, zh: 3000, hedges: 6 },
  reference: { hedges: 3 },
  record: {},
}

// Imported pages can declare a type in the site manifest while keeping their
// release-owned source (for example, a license notice) unchanged.
export function applyPageType(source, type) {
  if (type === undefined) return source
  if (!Object.hasOwn(limits, type)) throw new Error(`unknown pageType "${type}"`)
  const existing = measure(source, 'en').type
  if (existing !== null && existing !== type) throw new Error(`pageType "${type}" conflicts with source type "${existing}"`)
  if (existing === type) return source
  const eol = source.includes('\r\n') ? '\r\n' : '\n'
  const field = `pageType: ${type}${eol}`
  return source.startsWith(`---${eol}`)
    ? source.replace(`---${eol}`, `---${eol}${field}`)
    : `---${eol}${field}---${eol}${eol}${source}`
}

// Phrases that qualify a claim without telling the reader what to do. Each
// language uses one expression, so overlapping phrases count once.
const hedgePatterns = {
  en: new RegExp([
    String.raw`\balone (?:does|do|is|are) not\b`,
    String.raw`\b(?:does|do|did) not (?:establish|prove|imply|verify|validate|guarantee)\b`,
    String.raw`\b(?:is|are) not (?:evidence|proof|a guarantee)\b`,
    String.raw`\b(?:unverified|not verified)\b`,
    String.raw`\badds? no new\b`,
    String.raw`\bno new product (?:trial|test)s?\b`,
  ].join('|'), 'gi'),
  zh: /不能证明|不证明|不代表|不等于|不表示|不能说明|未验证|没有新增|未新增|不保证/g,
}

export function languageOf(path) {
  return /(^|[\\/])zh-CN[\\/]/.test(path) || /-zh\.md$/.test(path) ? 'zh' : 'en'
}

export function measure(source, language) {
  const text = source.replaceAll('\r\n', '\n')
  const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(text)
  const type = frontmatter ? /^pageType:\s*["']?([\w-]+)["']?\s*$/m.exec(frontmatter[1])?.[1] ?? null : null
  const prose = text.slice(frontmatter ? frontmatter[0].length : 0)
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, ' ')
  const words = language === 'zh'
    ? (prose.match(/\p{Script=Han}/gu) ?? []).length
    : (prose.match(/[A-Za-z0-9][A-Za-z0-9'’.-]*/g) ?? []).length
  const hedges = (prose.match(hedgePatterns[language]) ?? []).length
  return { type, words, hedges }
}

// Returns the reasons why a typed page fails. A legacy page never fails.
export function violations(page) {
  if (page.type === null) return []
  const limit = limits[page.type]
  if (!limit) return [`unknown pageType "${page.type}"; use one of ${Object.keys(limits).join(', ')}`]
  const reasons = []
  const maxWords = limit[page.language]
  if (maxWords !== undefined && page.words > maxWords) reasons.push(`${page.words} ${page.language === 'zh' ? 'characters' : 'words'}, limit ${maxWords}`)
  if (limit.hedges !== undefined && page.hedges > limit.hedges) reasons.push(`${page.hedges} hedge phrases, limit ${limit.hedges}`)
  return reasons
}

async function* markdownFiles(root) {
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name)
    if (entry.isDirectory()) yield* markdownFiles(path)
    else if (entry.isFile() && entry.name.endsWith('.md')) yield path
  }
}

export async function collect(repositoryRoot, roots = ['docs/en', 'docs/zh-CN', 'docs/site/guides']) {
  const pages = []
  const seen = new Map()
  for (const root of roots) {
    for await (const path of markdownFiles(join(repositoryRoot, root))) {
      const language = languageOf(path)
      const source = relative(repositoryRoot, path).replaceAll('\\', '/')
      const page = { path: source, language, ...measure(await readFile(path, 'utf8'), language) }
      pages.push(page)
      seen.set(source, page)
    }
  }
  const manifestPath = join(repositoryRoot, 'docs/site/content.json')
  let manifest
  try { manifest = JSON.parse(await readFile(manifestPath, 'utf8')) }
  catch (error) { if (error.code !== 'ENOENT') throw error }
  for (const document of manifest?.documents ?? []) {
    if (document.html || !document.source.endsWith('.md')) continue
    const language = languageOf(document.destination)
    const source = await readFile(join(repositoryRoot, document.source), 'utf8')
    const page = { path: document.source, language, ...measure(applyPageType(source, document.pageType), language) }
    const existing = seen.get(document.source)
    if (existing) Object.assign(existing, page)
    else { pages.push(page); seen.set(document.source, page) }
  }
  return pages
}

async function main() {
  const pages = await collect(resolve(siteRoot, '../..'))
  const typed = pages.filter((page) => page.type !== null)
  const legacy = pages.filter((page) => page.type === null).sort((a, b) => b.hedges - a.hedges || b.words - a.words)
  const row = (page) => `  ${String(page.words).padStart(6)} ${String(page.hedges).padStart(6)}  ${(page.type ?? '-').padEnd(10)} ${page.path}`
  const header = '   words hedges  type       page'
  if (typed.length) console.log(['Typed pages:', header, ...typed.map(row)].join('\n'))
  const shown = process.argv.includes('--all') ? legacy : legacy.slice(0, 10)
  if (shown.length) {
    console.log([`Legacy pages, reported only (${shown.length} of ${legacy.length}; use --all for every page):`, header, ...shown.map(row)].join('\n'))
  }
  const failed = typed.map((page) => [page, violations(page)]).filter(([, reasons]) => reasons.length)
  for (const [page, reasons] of failed) console.error(`${page.path}: ${reasons.join('; ')}`)
  console.log(`Readability: ${typed.length} typed pages checked, ${failed.length} over limit; ${legacy.length} legacy pages reported only.`)
  if (failed.length) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main()
