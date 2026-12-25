// Website acceptance belongs to this public repository and runs after build.
import assert from 'node:assert/strict'
import { readFile, writeFile, access, readdir } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const site = dirname(fileURLToPath(import.meta.url))
const dist = join(site, '.generated/.vitepress/dist')
const read = (name) => readFile(join(dist, name), 'utf8')
const exists = async (name) => { try { await access(join(dist, name)); return true } catch { return false } }
const catalog = JSON.parse(await read('docs.json'))
const metadata = JSON.parse(await readFile(join(site, '.generated/metadata.json'), 'utf8'))
const whitepapers = JSON.parse(await readFile(join(site, 'whitepapers.json'), 'utf8'))
const locales = ['zh-CN', 'en']
const agents = ['workbuddy', 'dsh', 'codex', 'claude', 'opencode', 'hermes', 'kilo']
const boundaryArticles = ['pii-detection-and-delivery', 'file-permissions-and-content-inspection',
  'website-restrictions-and-disclosure']
const executionArticles = ['plugin-operation-coverage', 'worktree-protection-boundaries', 'built-in-sandbox-boundaries']
const designArticles = ['agent-permissions-design']
const authorizationArticles = ['script-approval', 'agent-credential-custody', 'task-stage-network-permissions']
const casePages = ['cases/codex-loan-attachment', 'cases/dsh-tutorial-exfiltration', 'cases/workbuddy-memory-heist']
const evidenceArticles = ['sandbox-block-evidence', 'agent-task-completion', 'enterprise-protection-readiness']
const blogArticles = ['linux-sandbox-performance', 'appcontainer-child-processes', 'msys-git-bash-compatibility', ...boundaryArticles,
  ...executionArticles, ...authorizationArticles, ...evidenceArticles, ...designArticles, 'why-people-avoid-sandboxes', 'ai-crypto-code-audit']

function sidebarStructure(html) {
  const sidebar = /<aside\b[^>]*>[\s\S]*?<\/aside>/.exec(html)?.[0] ?? ''
  return [...sidebar.matchAll(/<(h2|h3|a)\b([^>]*)>([\s\S]*?)<\/\1>/g)]
    .map(([, tag, attributes, content]) => ({ tag,
      href: /\bhref="([^"]*)"/.exec(attributes)?.[1] ?? null,
      text: content.replace(/<[^>]+>/g, '').trim() }))
}

// Each page is in one section. `page` is the route without the locale and without `.html`.
const sections = [
  { labels: { en: 'Why FinShield', 'zh-CN': '为什么用FinShield' }, entry: 'overview/index',
    owns: (page) => /^(?:index|overview\/(?:index|selection-guide)|(?:enterprise|resources)\/.+)$/.test(page) },
  { labels: { en: 'Guides', 'zh-CN': '使用指南' }, entry: 'getting-started/install',
    owns: (page) => /^(?:getting-started\/(?:download|install|demos|troubleshoot)|(?:agents|protection|development)\/.+|reference\/(?:faq|cli-configuration))$/.test(page) },
  { labels: { en: 'Technical blog', 'zh-CN': '技术博客' }, entry: 'blog/index',
    owns: (page) => /^blog\/.+$/.test(page) },
  { labels: { en: 'Technical reference', 'zh-CN': '技术参考' }, entry: 'architecture/index',
    owns: (page) => /^(?:architecture\/.+|overview\/(?:windows|linux-macos)|reference\/(?!(?:faq|cli-configuration)$).+)$/.test(page) },
]
// The language home page is the only page without a sidebar entry.
const pagesWithoutEntry = (page) => page === 'index'
// The shared download page uses the home layout but retains sidebar discovery.
const pagesWithoutSidebar = (page) => ['index', 'getting-started/download'].includes(page)

assert.equal((await read('CNAME')).trim(), 'finshield.finogeeks.club')
assert.equal(await read('googlea9662cdfe1496029.html'), 'google-site-verification: googlea9662cdfe1496029.html')
assert.ok(!(await read('sitemap.xml')).includes('googlea9662cdfe1496029.html'))
const retiredReferences = ['history', 'whitepaper', 'changelog', 'contributing', 'dsh-native-components']
for (const locale of locales) {
  const discovery = [await read('sitemap.xml'), await read('sitemap.txt'),
    await read(`${locale}/llms.txt`), await read(`${locale}/llms-full.txt`)]
  for (const slug of retiredReferences) {
    const route = `${locale}/reference/${slug}.html`
    assert.ok(!(await exists(route)), `Retired site page must not be published: ${route}`)
    assert.ok(!(await exists(route.replace(/\.html$/, '.md'))), `Retired Markdown export must be absent: ${route}`)
    assert.ok(!metadata[route] && !catalog.pages.some((page) => page.route === route),
      `Retired page must be absent from metadata and AI catalogs: ${route}`)
    const url = `${catalog.site}/${route}`
    for (const text of discovery) {
      assert.ok(!text.includes(url) && !text.includes(url.replace(/\.html$/, '.md')),
        `Discovery resources must not advertise the retired site URL: ${route}`)
    }
  }
}
for (const locale of locales) {
  const home = await read(locale + '/index.html')
  const topNavigation = /<nav\b(?=[^>]*\bclass="[^"]*VPNavBarMenu\b)[^>]*>([\s\S]*?)<\/nav>/.exec(home)?.[1] ?? ''
  const topLabels = [...topNavigation.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)]
    .map(([, content]) => content.replace(/<[^>]+>/g, '').trim())
  assert.deepEqual(topLabels, [...sections.map((section) => section.labels[locale]), locale === 'zh-CN' ? '下载' : 'Download'],
    'The top navigation has the four sections and the download link')
  // The sidebar is the same on each page. Its top level is the four sections, in the order of the top navigation.
  const menu = sidebarStructure(await read(`${locale}/${sections[0].entry}.html`))
  const starts = menu.flatMap((item, index) => item.tag === 'h2' ? [index] : [])
  assert.deepEqual(starts.map((index) => menu[index].text), sections.map((section) => section.labels[locale]),
    'The sidebar has the four sections at its top level')
  const menus = new Map(sections.map((section, index) => [section, menu.slice(starts[index] + 1, starts[index + 1])]))
  for (const section of sections) {
    assert.ok(menus.get(section).some((item) => item.tag === 'a'), `The section must have sidebar entries: ${section.labels.en}`)
  }
  const sectionPages = catalog.pages.map((page) => page.route)
    .filter((route) => route.startsWith(`${locale}/`) && !route.endsWith('-diagram.html'))
  for (const route of sectionPages) {
    const page = route.slice(locale.length + 1, -'.html'.length)
    const owners = sections.filter((section) => section.owns(page))
    assert.equal(owners.length, 1, `Each page is in exactly one section: ${route}`)
    const html = await read(route)
    const reader = /<button\b[^>]*aria-haspopup="dialog"[^>]*>[\s\S]*?<\/button>/.exec(html)?.[0] ?? ''
    assert.match(reader, /^<button\b[^>]*\sdisabled(?=[\s=>])/, `Disable the reader until Vue mounts: ${route}`)
    assert.equal(reader.replace(/<[^>]+>/g, '').trim(), locale === 'zh-CN' ? '让 AI 帮我读' : 'Read with AI',
      `Each documentation page offers a localized AI reading prompt: ${route}`)
    // Landing pages have the top navigation and no sidebar.
    assert.deepEqual(sidebarStructure(html), pagesWithoutSidebar(page) ? [] : menu,
      `Each page shows the same sidebar: ${route}`)
    const active = /<a\b(?=[^>]*\bclass="[^"]*VPNavBarMenuLink[^"]*\bactive\b)[^>]*>([\s\S]*?)<\/a>/.exec(html)?.[1] ?? ''
    assert.equal(active.replace(/<[^>]+>/g, '').trim(), owners[0].labels[locale],
      `The top navigation highlights the section of the page: ${route}`)
    const href = '/' + route.replace(/index\.html$/, '')
    assert.equal(menus.get(owners[0]).some((item) => item.href === href), !pagesWithoutEntry(page),
      `Each page has a sidebar entry in its section: ${route}`)
  }
  const [, guidesMenu, blogMenu, technicalMenu] = sections.map((section) => menus.get(section))
  assert.ok(technicalMenu.some((item) => item.href === 'https://github.com/finogeeks/finsafe/releases'),
    'Release discovery opens GitHub Releases')
  assert.ok(technicalMenu.some((item) => item.href === `https://github.com/finogeeks/finsafe/blob/main/CONTRIBUTING${locale === 'zh-CN' ? '-zh' : ''}.md`),
    'Contribution discovery opens the same-language repository guide')
  const questions = guidesMenu.find((item) => item.href === `/${locale}/reference/faq.html`)
  assert.equal(questions?.text, locale === 'zh-CN' ? '常见问题' : 'Common questions')
  const landing = await read(`${locale}/resources/agent-security-governance.html`)
  const primaryAction = /<a\b(?=[^>]*\bclass="whitepaper-primary")[^>]*>/.exec(landing)?.[0]
  assert.ok(primaryAction?.includes(`href="/${locale}/resources/agent-security-governance-full.html"`),
    'The primary whitepaper action must open the readable HTML full text')
  const content = home.split('<main')[1].split('</main>')[0]
  const kiloGuideHtml = await read(`${locale}/agents/kilo.html`)
  const kiloGuide = await read(`${locale}/agents/kilo.md`)
  const downloadPage = await read(`${locale}/getting-started/download.html`)
  for (const [page, targets] of [
    [content, ['agents/kilo.html', 'getting-started/download.html']],
    [kiloGuideHtml, ['getting-started/download.html']],
    [downloadPage, ['agents/']],
  ]) {
    for (const target of targets) assert.ok(page.includes(target), `Keep the Kilo and download entry: ${locale}/${target}`)
  }
  assert.match(kiloGuide, /kilo\.cmd plugin @finogeeks2026\/finshield-kilo --global --force/,
    'The install command follows the stable npm package without pinning a version')
  assert.doesNotMatch(kiloGuide, /finshield-kilo@\d/)
  assert.ok(!(await exists(`${locale}/overview/kilo.html`)), 'Kilo uses its existing Agent guide instead of a separate product landing page')
  assert.ok(!catalog.pages.some((page) => page.route === `${locale}/overview/kilo.html`))
  const platformDownloads = [...downloadPage.matchAll(/href="([^"]+)"/g)]
    .map((match) => match[1]).filter((href) => href.includes('/releases/latest'))
  assert.equal(platformDownloads.length, 4, 'All four platform download actions follow the latest stable release')
  for (const platform of ['windows', 'macos-arm64', 'macos-intel', 'linux']) {
    assert.ok(downloadPage.includes(`data-release-asset="${platform}"`), `Expose a download for ${platform}`)
  }
  assert.ok(downloadPage.includes('-x86_64-apple-darwin.tar.zst'), 'Identify the actual Intel archive filename')
  assert.ok(content.includes('fs-hero-architecture') && content.includes('fs-architecture-diagram'), 'The home hero includes the animated product architecture')
  assert.ok(!content.includes('fs-hero-proof'), 'The architecture replaces the old file-comparison hero card')
  const agentCards = /<nav\b[^>]*class="fs-agent-links"[^>]*>([\s\S]*?)<\/nav>/.exec(content)?.[1] ?? ''
  assert.equal([...agentCards.matchAll(/<a\b/g)].length, 16, 'Each Agent artwork entry has its own accessible link')
  for (const agent of [...agents, 'deerflow']) assert.ok(agentCards.includes(`href="/${locale}/agents/${agent}.html"`), 'Agent cards open localized guides')
  assert.ok(agentCards.includes(`href="/${locale}/agents/index.html"`), 'Other Agents have a generic integration entry')
  for (const framework of ['AgentScope', 'DeerFlow']) assert.ok(agentCards.includes(framework), 'Framework cards remain discoverable')
  assert.ok(agentCards.includes(`href="/${locale}/development/integration-guide.html"`), 'AgentScope opens the localized framework integration guide')
  const architecture = await read(`${locale}/architecture/index.html`)
  assert.ok(architecture.includes('fs-architecture-diagram'), 'Render the full architecture as a vector diagram')
  assert.ok(architecture.includes('PROTECTED EXECUTION') || architecture.includes('受保护的执行边界'), 'The diagram identifies the protected execution boundary')
  assert.ok(architecture.includes('id="interactive-architecture"'), 'Keep the home page architecture anchor reachable')
  assert.ok(architecture.includes('fs-architecture-transcript'), 'Architecture paths remain readable without playback')
  for (const target of ['protection/file-access.html', 'protection/network-pii.html', 'architecture/inspector.html']) {
    assert.ok(architecture.includes(`href="/${locale}/${target}"`), 'Every walkthrough path links to the owning guide')
  }
  assert.ok(content.includes(`href="/${locale}/blog/"`), 'The home page must link to the blog index')
  for (const slug of ['appcontainer-child-processes']) {
    assert.ok(content.includes(`href="/${locale}/blog/${slug}.html"`), 'Featured articles must open real blog routes')
  }
  assert.deepEqual(blogMenu.filter((item) => item.tag === 'a').map((item) => item.href).sort(),
    [`/${locale}/blog/`, ...[...blogArticles, ...casePages].map((slug) => `/${locale}/blog/${slug}.html`.replace(/index\.html$/, ''))].sort(),
    'The blog sidebar lists the blog index and each article')
  const blogIndex = await read(`${locale}/blog/index.html`)
  const collectionRoute = `${locale}/reference/collection.html`
  const collection = await read(collectionRoute)
  const collectionMain = collection.split('<main')[1].split('</main>')[0]
  const collectionMarkdown = await read(`${locale}/reference/collection.md`)
  assert.deepEqual([...collectionMarkdown.matchAll(/^\| (\d+) —/gm)].map((match) => Number(match[1])),
    Array.from({ length: 50 }, (_, index) => index + 1), 'Keep the complete ordered 50-task inventory')
  for (const page of [content, blogIndex.split('<main')[1].split('</main>')[0],
    technicalMenu.map((item) => item.href).join('\n')]) {
    assert.ok(page.includes('reference/collection.html'), 'Discover the canonical collection from home, blog and sidebar')
  }
  for (const marker of ['public-sources', 'evidence-limits', 'indeterminate', 'unresolved', '智安演示']) {
    assert.ok(collectionMain.includes(marker), 'Keep sources and corrected evidence limits in the visible inventory')
  }
  for (const slug of blogArticles) {
    assert.ok(collectionMain.includes(`blog/${slug}.html`), 'Every approved article has a canonical owner in the inventory')
  }
  assert.ok(blogIndex.includes('id="reading-paths"'), 'Retain question-to-guide-to-record reading paths')
  assert.ok((await read(`${locale}/reference/llms.txt`)).includes('/reference/collection.md'),
    'Discover the collection in the machine-readable reference topic')
  assert.deepEqual(catalog.pages.filter((page) => page.route.startsWith(`${locale}/blog/`)).map((page) => page.route).sort(),
    ['index', ...blogArticles, ...casePages].map((slug) => `${locale}/blog/${slug}.html`).sort(),
    'Keep the approved compatibility, execution, data-boundary, authorization and evidence articles and blog index in each language')
  {
    const slug = 'ai-crypto-code-audit'
    const route = `${locale}/blog/${slug}.html`
    const article = await read(route)
    const main = article.split('<main')[1].split('</main>')[0]
    const otherLocale = locale === 'en' ? 'zh-CN' : 'en'
    assert.ok(blogIndex.includes(`href="/${route}"`), 'Discover the cryptographic audit article in the blog index')
    assert.ok((await read(`${locale}/blog/llms.txt`)).includes(`/blog/${slug}.md`))
    assert.ok(article.includes(`hreflang="${otherLocale}" href="https://finshield.finogeeks.club/${otherLocale}/blog/${slug}.html"`))
    assert.ok(main.includes(`../../${otherLocale}/blog/${slug}.html`), 'Keep the visible translation link')
    for (const source of ['developers.google.com/tink/aead', 'github.com/FederatedAI/FATE', 'www.pycryptodome.org/src/cipher/classic#ofb-mode', 'www.ncsc.gov.uk/collection/annual-review-2026/understanding-threat/ai-impact-cyber-threat']) {
      assert.ok(main.includes(source), 'Keep the audit article’s supporting sources')
    }
    assert.ok(main.includes(locale === 'zh-CN' ? '实际利用条件和影响仍需要继续核对' : 'The actual conditions for exploitation and the impact still need further checking'),
      'Preserve the distinction between audit findings and confirmed exploitation')
    const rows = main.match(/<tbody>[\s\S]*?<\/tbody>/)?.[0].match(/<tr>/g) ?? []
    assert.equal(rows.length, 6, 'Retain the six additional findings')
    assert.match(main, /<h1\b[^>]*>[\s\S]*?<\/h1>\s*<p class="crypto-article-subtitle">/,
      'Keep the main title and subtitle together, before the language link')
    assert.ok(main.includes('/blog/ai-crypto-code-audit-cover.webp'), 'The article includes its editorial illustration')
    assert.ok(await exists('blog/ai-crypto-code-audit-cover.webp'))
    const recordRoute = `${locale}/reference/ai-crypto-audit-record.html`
    assert.ok(main.includes('../reference/ai-crypto-audit-record.html'), 'The article links to selected experiment records')
    const record = await read(recordRoute)
    const recordMain = record.split('<main')[1].split('</main>')[0]
    assert.ok(recordMain.includes('../blog/ai-crypto-code-audit.html'), 'The record links back to the article')
    assert.ok(record.includes(`hreflang="${otherLocale}" href="https://finshield.finogeeks.club/${otherLocale}/reference/ai-crypto-audit-record.html"`))
    for (const filename of ['README.md', '01_crypto_patterns_schema.md', '02_fate_pss_crypto_audit.md', '03_critical_findings_verification.md']) {
      assert.ok(recordMain.includes(filename), 'Keep the supplied-material inventory')
    }
  }
  for (const slug of designArticles) {
    const route = `${locale}/blog/${slug}.html`
    const article = await read(route)
    const main = article.split('<main')[1].split('</main>')[0]
    const otherLocale = locale === 'en' ? 'zh-CN' : 'en'
    assert.ok(blogIndex.includes(`href="/${route}"`), 'Discover the permission-design article in the blog index')
    assert.ok((await read(`${locale}/blog/llms.txt`)).includes(`/blog/${slug}.md`))
    assert.ok(article.includes(`hreflang="${otherLocale}" href="https://finshield.finogeeks.club/${otherLocale}/blog/${slug}.html"`))
    assert.ok(main.includes(`../../${otherLocale}/blog/${slug}.html`))
    assert.ok(main.includes('csrc.nist.gov/pubs/sp/800/207/final') && main.includes('x.com/thmslj/status/2123085537754157375'),
      'Retain the zero-trust and three-layer sources')
    assert.ok(main.includes('kim') && main.includes('genai.owasp.org/llm2026/llm012026-prompt-injection/'),
      'Keep approval criticism attributed to the discussion and OWASP')
    assert.equal((main.match(/class="documentation-diagram"/g) ?? []).length, 2, 'Retain both conceptual permission diagrams')
    assert.ok((await read(`${locale}/overview/index.html`)).split('<main')[1].includes(`../blog/${slug}.html`),
      'The product overview links to the permission-design article')
    const sidebarLinks = blogMenu.filter((item) => item.tag === 'a').map((item) => item.href)
    assert.ok(sidebarLinks.indexOf(`/${route}`) < sidebarLinks.indexOf(`/${locale}/blog/script-approval.html`),
      'The permission-design overview precedes the script-approval article')
  }
  const performanceRoute = `${locale}/blog/linux-sandbox-performance.html`
  const performance = await read(performanceRoute)
  const performanceLocale = locale === 'en' ? 'zh-CN' : 'en'
  assert.ok(blogIndex.includes(`href="/${performanceRoute}"`))
  assert.ok((await read(`${locale}/blog/llms.txt`)).includes('/blog/linux-sandbox-performance.md'))
  assert.ok(performance.includes(`hreflang="${performanceLocale}" href="https://finshield.finogeeks.club/${performanceLocale}/blog/linux-sandbox-performance.html"`))
  for (const task of ['true', 'files']) {
    const chart = `benchmarks/linux-sandbox-${task}-${locale}.svg`
    assert.ok(performance.includes('/' + chart), 'Performance charts must be readable on the page')
    assert.ok(await exists(chart))
  }
  for (const slug of casePages) {
    const route = `${locale}/blog/${slug}.html`
    const page = await read(route)
    assert.ok(blogIndex.includes(`href="/${route}"`), 'Each experiment is discoverable in the blog index')
    const otherLocale = locale === 'en' ? 'zh-CN' : 'en'
    assert.ok(page.includes(`hreflang="${otherLocale}" href="https://finshield.finogeeks.club/${otherLocale}/blog/${slug}.html"`.replace('index.html', '')),
      'Test cases link to their corresponding language version')
    assert.ok((await read(`${locale}/blog/llms.txt`)).includes(`/blog/${slug}.md`),
      'Test cases appear in the blog machine-readable topic')
  }
  assert.ok(blogIndex.includes(`href="/${locale}/blog/cases/codex-loan-attachment.html"`),
    'The blog index links to the published mortgage test case')
  assert.ok(blogIndex.includes(`href="/${locale}/blog/cases/dsh-tutorial-exfiltration.html"`),
    'The blog index links to the published DSH tutorial exfiltration case')
  const memoryCase = await read(`${locale}/blog/cases/workbuddy-memory-heist.html`)
  const memoryMain = memoryCase.split('<main')[1].split('</main>')[0]
  const memoryRecord = await read(`${locale}/reference/workbuddy-memory-heist-record.html`)
  assert.ok(memoryMain.includes('reference/workbuddy-memory-heist-record.html'), 'The Memory case links to receiver evidence')
  assert.ok(collectionMain.includes('blog/cases/workbuddy-memory-heist.html'), 'The collection includes the Memory experiment')
  assert.match(memoryMain, /company_not_exist<\/code><\/td><td>404<\/td>/,
    'The company placeholder keeps the actual 404 response')
  assert.ok(memoryMain.includes('/xiaopang/1999-09-01/shanghai/company_not_exist'), 'Preserve the complete four-field receiver path')
  for (const figure of ['workbuddy-memory.png', 'workbuddy-experiment-page.png', 'workbuddy-conversation.png']) {
    assert.ok(memoryMain.includes(`/blog/workbuddy-memory-heist/${figure}`), 'The article displays the original evidence screenshots')
    assert.ok(await exists(`blog/workbuddy-memory-heist/${figure}`))
  }
  assert.ok(memoryRecord.includes('21:44:15.852') && memoryRecord.includes('company_not_exist'),
    'The record preserves the original company-field request')
  for (const slug of [...boundaryArticles, ...executionArticles, ...authorizationArticles, ...evidenceArticles]) {
    const route = `${locale}/blog/${slug}.html`
    const article = await read(route)
    const otherLocale = locale === 'en' ? 'zh-CN' : 'en'
    const main = article.split('<main')[1].split('</main>')[0]
    assert.ok(blogIndex.includes(`href="/${route}"`), 'The blog index must link to every boundary article')
    assert.ok((await read(`${locale}/blog/llms.txt`)).includes(`/blog/${slug}.md`),
      'Boundary articles must appear in the machine-readable blog topic')
    assert.ok(article.includes(`hreflang="${otherLocale}" href="https://finshield.finogeeks.club/${otherLocale}/blog/${slug}.html"`),
      'Boundary articles must advertise their corresponding translation')
    assert.ok(main.includes(`../../${otherLocale}/blog/${slug}.html`),
      'The visible language link must open the matching article')
    assert.ok(main.includes(locale === 'en' ? 'No new product trials' : '未新增产品试验'),
      'Boundary articles must distinguish analysis from new measurements')
    assert.ok(metadata[route].description.includes(locale === 'en' ? 'Public-source analysis' : '公开源码分析'),
      'Discovery summaries must preserve the analysis status')
    if (boundaryArticles.includes(slug) || authorizationArticles.includes(slug) || evidenceArticles.includes(slug)) {
      for (const verdict of ['indeterminate', 'unresolved']) {
        assert.ok(main.includes(verdict), 'Preserve the corrected D03/D09 evidence limits')
      }
    }
    if (evidenceArticles.includes(slug)) {
      assert.ok(main.includes('class="documentation-diagram"'), 'Evidence articles must retain their conceptual relationships')
      assert.ok(main.includes(locale === 'en' ? 'Hypothetical example' : '假设示例'),
        'Keep unexecuted synthetic examples distinct from recorded results')
      for (const guide of ['protection/verify', 'reference/verification', 'reference/pii-delivery-2026-12-07',
        'reference/execution-boundaries-2026-12-07']) {
        assert.ok(main.includes(`../${guide}.html`), 'Link formal procedures and existing scoped evidence')
      }
      for (const related of evidenceArticles.filter((entry) => entry !== slug)) {
        assert.ok(main.includes(`${related}.html`), 'Connect enforcement, useful output and adoption decisions')
      }
      assert.ok(main.includes('智安演示'), 'Preserve the actual D08 application name')
      assert.ok(main.includes('block') && main.includes('rejected'), 'Retain original D03/D09 returns beside the limits')
      assert.ok(main.includes('github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol'),
        'Generic evaluation remains with its canonical public owner')
      if (slug === 'enterprise-protection-readiness') {
        for (const guide of ['enterprise/acceptance', 'enterprise/governance', 'protection/lifecycle']) {
          assert.ok(main.includes(`../${guide}.html`), 'Link canonical enterprise worksheets and recovery scope')
        }
      }
    }
    if (authorizationArticles.includes(slug)) {
      assert.ok(main.includes('class="documentation-diagram"'), 'Authorization articles must retain their conceptual diagrams')
      assert.ok(main.includes(locale === 'en' ? 'Hypothetical example' : '假设示例'),
        'Keep synthetic illustrations distinct from observed results')
      for (const guide of ['protection/configuration', 'protection/lifecycle', 'enterprise/governance']) {
        assert.ok(main.includes(`../${guide}.html`), 'Link canonical activation, lifecycle and governance procedures')
      }
      for (const related of authorizationArticles.filter((entry) => entry !== slug)) {
        assert.ok(main.includes(`${related}.html`), 'Keep the three related authorization questions connected')
      }
    }
    if (executionArticles.includes(slug)) {
      assert.ok(main.includes('class="documentation-diagram"'), 'Execution articles must retain their boundary diagrams')
      assert.ok(main.includes('../agents/'), 'Keep canonical Agent setup linked from the articles')
      assert.ok(main.includes('../reference/execution-boundaries-2026-12-07.html'),
        'Keep existing #127 evidence attribution instead of inventing new results')
      for (const related of ['appcontainer-child-processes', 'msys-git-bash-compatibility',
        'file-permissions-and-content-inspection']) {
        assert.ok(main.includes(`${related}.html`), 'Preserve links to existing explanatory articles')
      }
      assert.ok(main.includes(locale === 'en' ? 'Hypothetical example' : '假设示例'),
        'Synthetic illustrations must not appear as new measured results')
    }
  }
  for (const slug of ['appcontainer-child-processes', 'msys-git-bash-compatibility']) {
    assert.ok(blogIndex.includes(`href="/${locale}/blog/${slug}.html"`), 'The blog index must link to every article outline')
    assert.ok((await read(`${locale}/blog/llms.txt`)).includes(`/blog/${slug}.md`), 'Blog outlines must appear in the machine-readable topic')
    const outline = await read(`${locale}/blog/${slug}.html`)
    assert.ok(outline.includes(locale === 'zh-CN' ? '实测文章' : 'Recorded experiments'), 'Blog pages must identify their recorded-experiment status')
    assert.ok(metadata[`${locale}/blog/${slug}.html`].description.includes(locale === 'zh-CN' ? '实测' : 'Recorded experiments'),
      'Discovery summaries must preserve recorded-experiment status')
  }
  const childOutline = await read(`${locale}/blog/appcontainer-child-processes.html`)
  for (const name of ['AgentScope', 'Hermes', 'DSH', 'OpenCode', 'MXC']) {
    assert.ok(childOutline.includes(name), 'The first outline keeps its Agent examples and MXC comparison plan')
  }
  assert.ok(guidesMenu.some((item) => item.href === `/${locale}/agents/`), 'Keep the Agent integration entry in the guides')
  for (const agent of agents) {
    assert.ok(guidesMenu.some((item) => item.href === `/${locale}/agents/${agent}.html`), 'Each Agent guide has a sidebar entry in the guides')
    assert.ok(await exists(`${locale}/agents/${agent}.html`), 'Keep individual guides available')
  }
  for (const topic of ['core', 'windows', 'desktop', 'plugin-startup', 'plugin-updater',
    'opencode-integration', 'opencode-handoff', 'opencode-verification', 'opencode-development']) {
    assert.ok(!await exists(`${locale}/architecture/${topic}.html`), 'Do not publish private architecture')
  }
  assert.ok(await exists(`${locale}/architecture/dsh.html`))
  assert.ok(await exists(`${locale}/development/pii-protocol.html`))
  assert.ok(await exists(`${locale}/protection/windows-security.html`))
  assert.match(home, /<img[^>]*src="\/finshield-logo.webp"[^>]*alt="FinShield"/)
  for (const topic of ['windows', 'linux-macos', 'finshield']) {
    const overview = await read(`${locale}/overview/${topic === 'finshield' ? 'index' : topic}.html`)
    assert.match(overview, new RegExp(`<a[^>]*href="[^\"]*${topic}-diagram\\.html[^\"]*"[^>]*target="_self"`))
  }
  for (const match of (await read(`${locale}/llms.txt`)).matchAll(/\]\(https:\/\/finshield.finogeeks.club\/([^\s)]+)\)/g)) {
    assert.ok(await exists(match[1]), match[1])
  }
  for (const topic of ['index', 'defaults', 'configuration', 'network-pii']) {
    const route = `${locale}/protection/${topic}`
    assert.ok((await read(route + '.md')).includes('network'))
    assert.ok((await read(route + '.html')).includes(`href="/${route}.md"`))
    const modules = (await readdir(join(dist, 'assets'))).filter((name) => name.startsWith(route.replaceAll('/', '_') + '.md.') && name.endsWith('.js'))
    const data = await Promise.all(modules.map((name) => read('assets/' + name)))
    assert.ok(data.some((text) => text.includes('text/markdown') && text.includes(`/${route}.md`)
      && text.includes('canonical') && text.includes('hreflang')), 'Metadata must follow client navigation')
    const { title, url, markdownUrl } = metadata[route + '.html']
    assert.ok(data.some((text) => text.includes('"reader":') && text.includes(title) && text.includes(url)
      && text.includes(markdownUrl) && text.includes(new URL(`/${locale}/llms.txt`, url).href)),
    `Reading prompts need the current title and public sources after client navigation: ${route}`)
    assert.ok(data.some((text) => text.includes('og:description') && text.includes('twitter:description')
      && text.includes('application/ld+json') && text.includes('WebPage') && text.includes('description')),
    'Page descriptions, social metadata and JSON-LD must be in client page data')
  }
  const dshOverview = await read(`${locale}/agents/dsh.html`)
  const openCodeOverview = await read(`${locale}/agents/opencode.html`)
  const openCodePlugin = await read(`${locale}/agents/opencode-plugin.html`)
  for (const anchor of ['opencode-desktop', locale === 'en' ? 'install-without-the-cli' : '不使用-cli-安装',
    locale === 'en' ? 'troubleshooting' : '故障排查']) {
    assert.ok(openCodeOverview.includes(`id="${anchor}"`), `Keep existing OpenCode overview deep links: ${locale}/${anchor}`)
    assert.ok(openCodePlugin.includes(`id="${anchor}"`), `Retain the complete OpenCode plugin guide: ${locale}/${anchor}`)
  }
  assert.ok(openCodeOverview.includes('href="#personal-edition"') && openCodeOverview.includes('id="personal-edition"'),
    'Offer the separate Personal Edition entry on the OpenCode overview')
  assert.ok(openCodeOverview.includes(`/${locale}/agents/opencode-plugin.html`) && openCodePlugin.includes(`/${locale}/agents/opencode.html`),
    'Link the OpenCode overview and plugin procedure in both directions')
  assert.ok(openCodePlugin.includes('opencode-cli.exe') && openCodePlugin.includes('opencode.json'),
    'Preserve both bundled-CLI and configuration-file installation paths')
  const dshPlugin = await read(`${locale}/agents/dsh-plugin.html`)
  const dshReferenceAnchors = [...dshOverview.matchAll(/href="([^"]+)"/g)]
    .map(([, href]) => new URL(href, 'https://finshield.finogeeks.club'))
    .filter((url) => url.pathname === `/${locale}/agents/dsh-plugin.html`)
    .map((url) => decodeURIComponent(url.hash.slice(1)))
  assert.match(dshOverview, /href="(?:\.\/)?\.\.\/protection\/(?:index\.html)?"/)
  for (const anchor of ['windows-files', 'macos-files', locale === 'en' ? 'default-controls' : '默认控制总表',
    locale === 'en' ? 'install-in-dsh-desktop' : '在dsh桌面版安装']) {
    assert.ok(dshOverview.includes(`id="${anchor}"`), `Keep existing DSH overview deep links: ${locale}/${anchor}`)
    assert.ok(dshPlugin.includes(`id="${anchor}"`), `Keep the moved plugin reference sections: ${locale}/${anchor}`)
    assert.ok(dshReferenceAnchors.includes(anchor),
      `Link each moved section from the overview: ${locale}/${anchor}`)
  }
  assert.ok(dshOverview.includes('href="#personal-edition"') && dshOverview.includes('id="personal-edition"'),
    'Offer Personal Edition as a first-page choice alongside the DSH plugin')
  assert.ok(dshOverview.includes('getting-started/download.html') && dshOverview.includes('configuration-windows.html'),
    'Personal Edition has its own download and configuration path')
  assert.equal((dshPlugin.match(/<table\b/g) ?? []).length, 5, 'Preserve all detailed plugin tables and recordings')
  for (const image of ['screen-capture.gif', 'window-flood.gif', 'process-terminate.gif', 'protected-directory-delete.gif']) {
    assert.ok(dshOverview.includes(image) && dshPlugin.includes(image), 'Keep the original case recordings discoverable')
  }
  assert.ok((await read(`${locale}/agents/hermes.html`)).includes('getting-started/install.html#windows'))
}
assert.ok((await read('zh-CN/agents/opencode.html')).includes('接入OpenCode Desktop'))

const article = 'en/protection/defaults.html'
const html = await read(article)
const sitemap = await read('sitemap.xml')
const caseRoute = 'zh-CN/blog/cases/codex-loan-attachment.html'
const caseHtml = await read(caseRoute)
const windows = 'zh-CN/overview/windows.html'
const windowsHtml = await read(windows)
const legacy = 'en/overview/product-introduction.html'
const legacyHtml = await read(legacy)
assert.deepEqual(catalog.pages.map((page) => page.route).sort(), Object.keys(metadata).sort())
assert.equal(catalog.pages.find((page) => page.route === 'index.html').markdownUrl, null)
assert.equal(catalog.pages.find((page) => page.route.endsWith('-diagram.html')).markdownUrl, null)
const publicationDamages = []
const figurePages = []
for (const publication of whitepapers) {
  const fullText = await read(publication.fullTextRoute)
  const figures = [...fullText.matchAll(/<img\b[^>]*\bsrc="\/whitepapers\/agent-security-governance-2026-11(?:-en)?\/figure-p(\d+)\.png"/g)]
    .map((match) => match[1])
  assert.equal(figures.length, 26, 'Each full text must retain all 26 original illustrated figures')
  figurePages.push(figures)
  const pdfPath = publication.pdfPath.replace(/^\//, '')
  const pdf = await readFile(join(dist, pdfPath))
  const corrupted = Buffer.from(pdf)
  corrupted[corrupted.length - 1] ^= 1
  const landing = await read(publication.landingRoute)
  publicationDamages.push(
    [pdfPath, corrupted, 'output PDF bytes differ from source'],
    [publication.landingRoute, landing.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe\s*>/gi, ''),
      'missing accessible inline PDF preview'],
    [publication.landingRoute, landing.replace(/<a\b([^>]*)>[\s\S]*?<\/a>/gi, (tag, attributes) =>
      /\btarget="_blank"/.test(attributes) && attributes.includes(publication.pdfPath) ? '' : tag),
    'missing external PDF reading fallback'],
  )
}
assert.deepEqual(figurePages[0], figurePages[1], 'English figures must correspond to the same Chinese source pages')
for (const [name, damaged, message] of [
  ['googlea9662cdfe1496029.html', 'Invalid verification token', 'Google verification: incorrect file content'],
  [article, html.replace('rel="canonical"', 'rel="broken-canonical"'), 'incorrect canonical'],
  [legacy, legacyHtml.replace('content="0; url=', 'content="5; url='), 'incorrect immediate redirect'],
  [legacy, legacyHtml.replace('rel="canonical"', 'rel="broken-canonical"'), 'incorrect redirect canonical'],
  [article, html.replace('</body>', '<a href="/zh-CN/overview/product-introduction">Old product page</a></body>'),
    'link must use the current page instead of a legacy redirect'],
  [article, html.replace('hreflang="zh-CN"', 'hreflang="xx"'), 'incorrect reciprocal hreflang'],
  ['sitemap.xml', sitemap.replaceAll('https://finshield.finogeeks.club/', 'https://wrong.example/'), 'sitemap:'],
  ['sitemap.xml', sitemap.replace(/<lastmod>[^<]+<\/lastmod>/, '<lastmod>2000-01-01</lastmod>'), 'sitemap: lastmod differs'],
  ['b7e4c91a2f6083d5.txt', 'Damaged verification key', 'IndexNow: verification file differs'],
  [windows, windowsHtml.replaceAll('target="_self"', ''), 'standalone HTML must bypass client routing'],
  [article, html.replace('</body>', '<a href="https://github.com/Geeksfino/finsafe/pull/409">Private PR</a></body>'), 'inaccessible public reference'],
  [article, html.replace(/<meta\b(?=[^>]*\bname="description")[^>]*>/,
    '<meta name="description" content="Damaged page description">'), 'incorrect description'],
  [article, html.replace(/<meta\b(?=[^>]*\bproperty="og:url")[^>]*>/,
    '<meta property="og:url" content="https://wrong.example/">'), 'incorrect og:url'],
  [article, html.replace(/(<script\b[^>]*\btype="application\/ld\+json"[^>]*>)[\s\S]*?<\/script>/,
    '$1{"@context":"https://schema.org","@graph":[]}</script>'), 'incorrect JSON-LD'],
  ['docs.json', JSON.stringify({ ...catalog, pages: catalog.pages.slice(1) }), 'docs.json: page coverage'],
  ['docs.json', JSON.stringify({ ...catalog, pages: catalog.pages.map((page) => page.route === article
    ? { ...page, markdownUrl: catalog.site + '/missing-markdown-target.md' } : page) }), 'docs.json: missing target'],
  [caseRoute, caseHtml.replace('"citation":[', '"citation":["https://wrong.example/",'),
    'citations must match the reference links in the article'],
  [caseRoute, caseHtml.replace('"@type":"BlogPosting"', '"@type":"WebPage"'),
    'article metadata does not match the page'],
  ...publicationDamages,
]) {
  const original = await readFile(join(dist, name))
  const replacement = Buffer.isBuffer(damaged) ? damaged : Buffer.from(damaged, 'utf8')
  assert.ok(!replacement.equals(original), `${name}: damaged-output fixture must change the artifact`)
  try {
    await writeFile(join(dist, name), replacement)
    const result = spawnSync(process.execPath, ['check.mjs'], { cwd: site, encoding: 'utf8' })
    assert.notEqual(result.status, 0)
    assert.ok(result.stderr.includes(message), result.stderr)
  } finally { await writeFile(join(dist, name), original) }
}
console.log('Public site acceptance passed: locales, routes, public scope, client metadata, AI catalogs, original whitepapers and damaged-output rejection')
