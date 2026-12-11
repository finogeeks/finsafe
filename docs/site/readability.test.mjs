import { test } from 'node:test'
import assert from 'node:assert/strict'
import { languageOf, limits, measure, violations } from './readability.mjs'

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
