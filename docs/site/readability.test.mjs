import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { applyPageType, collect, languageOf, limits, measure, violations } from './readability.mjs'

test('prose is counted without frontmatter, code blocks, link targets or table rules', () => {
  const page = measure([
    '---', 'pageType: quickstart', '---', '',
    '# Run a first check', '',
    'Open [the guide](https://example.com/a/very/long/path) now.', '',
    '```powershell', 'finsafe demo inspector --with many extra words here', '```', '',
    '| Step | Result |', '| --- | --- |', '| Send | Blocked |', '',
  ].join('\n'), 'en')
  assert.equal(page.type, 'quickstart')
  // "Run a first check" (4) + "Open the guide now." (4) + table cells (4).
  assert.equal(page.words, 12)
  assert.equal(page.hedges, 0)
})

test('hedge phrases are counted in both languages', () => {
  const en = measure('A status does not establish coverage. The check alone does not prove it. This is unverified.', 'en')
  assert.equal(en.hedges, 3)
  const zh = measure('保护状态不能证明已覆盖。该组合未验证。', 'zh')
  assert.equal(zh.hedges, 2)
  assert.equal(zh.words, 17)
})

test('language follows the path', () => {
  assert.equal(languageOf('docs/zh-CN/agents/codex.md'), 'zh')
  assert.equal(languageOf('docs\\site\\guides\\dsh\\README-zh.md'), 'zh')
  assert.equal(languageOf('docs/en/agents/codex.md'), 'en')
})

test('missing types and exceeded limits fail while records keep their declared exemption', () => {
  const long = { language: 'en', words: limits.quickstart.en + 1, hedges: limits.quickstart.hedges + 1 }
  assert.equal(violations({ ...long, type: 'quickstart' }).length, 2)
  assert.match(violations({ ...long, type: null })[0], /missing pageType/)
  assert.match(violations({ language: 'en', words: 0, hedges: 0, type: null })[0], /missing pageType/)
  assert.deepEqual(violations({ ...long, type: 'record' }), [])
  assert.match(violations({ ...long, type: 'guide' })[0], /unknown pageType/)
  for (const type of ['constructor', '__proto__', 'toString']) {
    assert.match(violations({ ...long, type })[0], /unknown pageType/)
  }
})

test('manifest types preserve imported bodies and cannot override a source type', () => {
  const body = '# License\r\n\r\nExact notice text.\r\n'
  assert.equal(applyPageType(body, 'record'), `---\r\npageType: record\r\n---\r\n\r\n${body}`)
  const frontmatter = '---\noutline: deep\n---\n\n# Reference\n'
  assert.equal(applyPageType(frontmatter, 'reference'), '---\npageType: reference\noutline: deep\n---\n\n# Reference\n')
  const typed = '---\npageType: task\n---\n\n# Task\n'
  assert.equal(applyPageType(typed, 'task'), typed)
  assert.equal(applyPageType(body, undefined), body)
  assert.throws(() => applyPageType(typed, 'record'), /conflicts with source type/)
  assert.throws(() => applyPageType(body, 'tutorial'), /unknown pageType/)
})

test('readability includes imported Markdown, uses its published language, and counts each source once', async () => {
  const root = await mkdtemp(join(tmpdir(), 'finshield-readability-'))
  try {
    for (const directory of ['docs/en', 'docs/zh-CN', 'docs/site/guides', 'plugin']) {
      await mkdir(join(root, directory), { recursive: true })
    }
    const original = '# Imported\n\n' + 'word '.repeat(901)
    await writeFile(join(root, 'plugin/guide.md'), original)
    await writeFile(join(root, 'plugin/translation.md'), '# 中文\n\n正文')
    await writeFile(join(root, 'docs/site/guides/owned.md'), '# Owned\n')
    await writeFile(join(root, 'docs/en/README.md'), '---\npageType: reference\n---\n# Home\n')
    await writeFile(join(root, 'docs/site/content.json'), JSON.stringify({ documents: [
      { source: 'plugin/guide.md', destination: 'en/guide.md', pageType: 'task' },
      { source: 'plugin/translation.md', destination: 'zh-CN/guide.md', pageType: 'reference' },
      { source: 'docs/site/guides/owned.md', destination: 'en/owned.md', pageType: 'reference' },
      { source: 'diagram.html', destination: 'en/diagram.html', html: true },
    ] }))
    const pages = await collect(root)
    assert.equal(pages.length, 4)
    assert.equal(pages.filter(page => page.path === 'docs/site/guides/owned.md').length, 1)
    const imported = pages.find(page => page.path === 'plugin/guide.md')
    assert.equal(imported.type, 'task')
    assert.match(violations(imported)[0], /902 words, limit 900/)
    const translation = pages.find(page => page.path === 'plugin/translation.md')
    assert.equal(translation.language, 'zh')
    assert.equal(translation.words, 4)
    assert.equal(await readFile(join(root, 'plugin/guide.md'), 'utf8'), original)
  } finally { await rm(root, { recursive: true, force: true }) }
})
