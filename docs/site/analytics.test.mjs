import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import vm from 'node:vm'
import { analyticsHead } from './.vitepress/site.mjs'

const path = new URL('./public/analytics.js', import.meta.url)
const source = existsSync(path) ? readFileSync(path, 'utf8') : ''

test('static and VitePress pages share a local consent controller without loading Google directly', () => {
  const head = analyticsHead('G-TEST123456')
  const script = head.find(([tag]) => tag === 'script')
  assert.equal(script[1].src, '/analytics.js')
  assert.equal(script[1]['data-measurement-id'], 'G-TEST123456')
  assert.equal(script[1]['data-host'], 'finshield.finogeeks.club')
  assert.ok(!JSON.stringify(head).includes('googletagmanager.com'))
  assert.ok(head.some(([tag, attrs]) => tag === 'link' && attrs.href === '/analytics.css'))
  assert.throws(() => analyticsHead('invalid'), /measurement ID/)
})

function browser({ host = 'finshield.finogeeks.club', choice, dnt, gpc, blockedStorage = false } = {}) {
  const elements = [], listeners = {}, store = new Map(choice ? [['site-analytics-consent', choice]] : [])
  function element(tag) {
    const node = { tagName: tag, children: [], dataset: {}, attrs: {}, hidden: false,
      append(...nodes) { this.children.push(...nodes) },
      setAttribute(key, value) { this.attrs[key] = value },
      addEventListener(type, listener) { this[type] = listener }, focus() {},
      remove() { this.removed = true } }
    elements.push(node)
    return node
  }
  const document = { currentScript: { dataset: { measurementId: 'G-TEST123456', host: 'finshield.finogeeks.club' } },
    documentElement: { lang: 'en' }, title: 'Installation', referrer: 'https://chatgpt.com/?secret=private', cookie: '',
    createElement: element, head: element('head'), body: element('body') }
  const window = { location: new URL(`https://${host}/en/install.html?utm_source=chatgpt.com&token=private#part`),
    navigator: { doNotTrack: dnt, globalPrivacyControl: gpc },
    localStorage: { getItem(key) { if (blockedStorage) throw Error('blocked'); return store.get(key) ?? null },
      setItem(key, value) { if (blockedStorage) throw Error('blocked'); store.set(key, value) } },
    addEventListener(type, listener) { listeners[type] = listener } }
  window.window = window
  vm.runInNewContext(source, { window, document, navigator: window.navigator, location: window.location,
    localStorage: window.localStorage, URL, Date, Event: class {}, setTimeout: (fn) => fn() })
  return { window, document, elements, store,
    button(action) { return elements.find(node => node.dataset.analyticsAction === action) },
    tags() { return document.head.children.filter(node => node.tagName === 'script') },
    commands() { return (window.dataLayer ?? []).map(item => Array.from(item)) },
    navigate(path) { window.location.href = `https://${host}${path}`; document.title = 'Next page'; listeners['site:page-view']?.() } }
}

test('makes no Google request before an explicit choice and rejects without loading tags', () => {
  const page = browser()
  assert.ok(page.button('accept'), 'Visitors must have an explicit analytics choice')
  assert.equal(page.tags().length, 0)
  page.button('reject').click()
  assert.equal(page.tags().length, 0)
  assert.equal(page.store.get('site-analytics-consent'), 'denied')
})

test('acceptance loads one Google tag and sends one sanitized page view', () => {
  const page = browser()
  assert.ok(page.button('accept'), 'Analytics choice missing')
  page.button('accept').click()
  page.button('accept').click()
  assert.equal(page.tags().length, 1)
  assert.match(page.tags()[0].src, /^https:\/\/www.googletagmanager.com\/gtag\/js\?id=G-TEST123456$/)
  const config = page.commands().find(row => row[0] === 'config')
  assert.equal(config[2].send_page_view, false)
  assert.equal(config[2].allow_google_signals, false)
  assert.equal(config[2].allow_ad_personalization_signals, false)
  assert.equal(config[2].page_location, 'https://finshield.finogeeks.club/en/install.html?utm_source=chatgpt.com')
  const consent = page.commands().find(row => row[0] === 'consent')
  assert.equal(consent[2].ad_storage, 'denied')
  assert.equal(consent[2].ad_personalization, 'denied')
  const views = page.commands().filter(row => row[1] === 'page_view')
  assert.equal(views.length, 1)
  assert.equal(views[0][2].page_location, 'https://finshield.finogeeks.club/en/install.html?utm_source=chatgpt.com')
  assert.equal(views[0][2].page_referrer, 'https://chatgpt.com/')
})

test('tracks client navigation once and uses the previous page as referrer', () => {
  const page = browser({ choice: 'granted' })
  page.navigate('/zh-CN/agents/codex.html')
  page.navigate('/zh-CN/agents/codex.html#example')
  const views = page.commands().filter(row => row[1] === 'page_view')
  assert.equal(views.length, 2)
  assert.equal(views[1][2].page_title, 'Next page')
  assert.equal(views[1][2].page_referrer, views[0][2].page_location)
})

test('stored refusal, Do Not Track, and preview hosts never load Google tags', () => {
  for (const options of [{ choice: 'denied' }, { choice: 'granted', dnt: '1' }, { choice: 'granted', gpc: true },
    { choice: 'granted', host: 'localhost' }, { choice: 'granted', host: 'preview.example' }]) {
    assert.equal(browser(options).tags().length, 0)
  }
})

test('withdrawing consent stops later page views', () => {
  const page = browser({ choice: 'granted' })
  assert.ok(page.button('reject'), 'Visitors must be able to withdraw consent')
  page.button('reject').click()
  page.navigate('/en/agents/codex.html')
  assert.equal(page.commands().filter(row => row[1] === 'page_view').length, 1)
  assert.equal(page.window['ga-disable-G-TEST123456'], true)
})

test('blocked browser storage does not prevent a choice or break the page', () => {
  const page = browser({ blockedStorage: true })
  assert.ok(page.button('accept'), 'Consent remains available when storage is blocked')
  page.button('accept').click()
  assert.equal(page.tags().length, 1)
})
