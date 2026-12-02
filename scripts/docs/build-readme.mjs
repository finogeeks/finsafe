import {readFile, writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {dirname, join, resolve} from 'node:path'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const editions = [
  ['en', 'English', 'README-en.md', 'Choose language'],
  ['zh-CN', '简体中文', 'README-zh.md', '选择语言'],
  ['es', 'Español', 'README-es.md', 'Elegir idioma'],
  ['ar', 'العربية', 'README-ar.md', 'اختيار اللغة'],
  ['fr', 'Français', 'README-fr.md', 'Choisir la langue'],
  ['pt-BR', 'Português (Brasil)', 'README-pt-BR.md', 'Escolher idioma'],
  ['ja', '日本語', 'README-ja.md', '言語を選択'],
  ['ko', '한국어', 'README-ko.md', '언어 선택'],
]
const check = process.argv.includes('--check')
if (process.argv.slice(2).some(arg => arg !== '--check')) throw new Error('Usage: node scripts/docs/build-readme.mjs [--check]')

const sources = await Promise.all(editions.map(async ([code, label, file, back]) => {
  const text = (await readFile(join(root, file), 'utf8')).replaceAll('\r\n', '\n')
  const lines = text.split('\n')
  if (!lines[0].startsWith('# <img ') || !lines[2].includes('README-')) {
    throw new Error(`${file}: expected compact title and language-source navigation`)
  }
  let body = lines.slice(4).join('\n').trim()
  const anchorCode = code.toLowerCase()
  body = body.replace(/^<a id="install-and-connect-your-agent"><\/a>\s*\n/gm, '')
  // Source READMEs contain local installation links. Scope them to this edition.
  body = body.replace(/\]\(#[^)]+\)/g, `](#user-content-readme-install-${anchorCode})`)
  let section = 0
  body = body.replace(/^## /gm, match => section++ === 3
    ? `<a name="readme-install-${anchorCode}"></a>\n\n${match}` : match)
  if (section !== 7) throw new Error(`${file}: expected all seven body sections`)
  return {code, anchorCode, label, back, body, title: lines[0]}
}))

// GitHub prefixes authored anchor names with user-content-. Fragment navigation
// reveals a hidden details ancestor; the shared name closes the previous language.
const nav = editions.map(([code, label]) => `[${label}](#user-content-readme-language-${code.toLowerCase()})`).join(' · ')
const output = [
  '<!-- Generated from README-en.md and the seven translated source READMEs. Edit those sources, then run node scripts/docs/build-readme.mjs. -->',
  sources[0].title,
  '',
  '<a name="readme-languages"></a>',
  '',
  nav,
  '',
  ...sources.map(({code, anchorCode, label, back, body}) => [
    `<details name="readme-language"${code === 'en' ? ' open' : ''}>`,
    `<summary><strong>${label}</strong></summary>`,
    '',
    `<a name="readme-language-${anchorCode}"></a>`,
    '',
    body,
    '',
    `[${back}](#user-content-readme-languages)`,
    '',
    '</details>',
    '',
  ].join('\n')),
].join('\n').trimEnd() + '\n'
if (Buffer.byteLength(output) >= 500 * 1024) throw new Error('README exceeds the GitHub rendering limit')
const target = join(root, 'README.md')
if (check) {
  const current = (await readFile(target, 'utf8')).replaceAll('\r\n', '\n')
  if (current !== output) throw new Error('README.md is stale. Run node scripts/docs/build-readme.mjs')
  console.log('Eight-language README is synchronized with all translation sources.')
} else {
  await writeFile(target, output, 'utf8')
  console.log(`Built eight-language README (${Buffer.byteLength(output)} bytes).`)
}
