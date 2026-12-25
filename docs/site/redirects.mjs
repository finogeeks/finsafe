import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { siteUrl } from './.vitepress/site.mjs'

// Only aliases with a current replacement belong here. Retired references stay 404.
export const legacyRedirects = Object.fromEntries(['en', 'zh-CN'].flatMap((locale) => [
  [`${locale}/overview/product-introduction.html`, `${locale}/overview/index.html`],
  [`${locale}/getting-started/index.html`, `${locale}/getting-started/install.html`],
  [`${locale}/resources/index.html`, `${locale}/resources/agent-security-governance.html`],
]))

// GitHub Pages also serves an HTML file at its extensionless address.
export function legacyRoute(pathname) {
  const route = pathname.replace(/^\//, '')
  return [route, route + '.html', route.replace(/\/$/, '') + '/index.html']
    .find((candidate) => Object.hasOwn(legacyRedirects, candidate))
}

export async function writeLegacyRedirects(output, routes) {
  // Validate the whole map before writing: no chains, missing targets or collisions.
  for (const [from, to] of Object.entries(legacyRedirects)) {
    if (routes.includes(from) || !routes.includes(to) || Object.hasOwn(legacyRedirects, to)) {
      throw new Error(`Invalid legacy redirect: ${from} -> ${to}`)
    }
  }
  for (const [from, to] of Object.entries(legacyRedirects)) {
    const zh = from.startsWith('zh-CN/')
    const title = zh ? '页面已迁移' : 'Page moved'
    const label = zh ? '打开当前页面' : 'Open the current page'
    const target = siteUrl(to)
    const html = `<!doctype html>
<html lang="${zh ? 'zh-CN' : 'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0; url=${target}">
  <link rel="canonical" href="${target}">
  <title>${title}</title>
</head>
<body>
  <h1>${title}</h1>
  <p><a href="${target}" target="_self">${label}</a></p>
</body>
</html>
`
    const path = join(output, 'public', from)
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, html, 'utf8')
  }
}
