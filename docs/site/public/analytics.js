/* Basic GA4 measurement starts only after the visitor permits analytics. */
(() => {
  'use strict'
  const settings = document.currentScript?.dataset ?? {}
  const id = settings.measurementId
  if (!/^G-[A-Z0-9]+$/.test(id ?? '') || window.location.hostname !== settings.host) return
  if (window.__siteAnalytics) return
  window.__siteAnalytics = true
  const key = 'site-analytics-consent'
  const protectedVisit = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true
  const copy = {
    en: ['Website analytics', 'Allow Google Analytics to measure visit sources and page views? If you allow it, Google receives page, referrer, device and usage information and uses analytics cookies. You can use this website without accepting.', 'Allow analytics', 'Reject analytics', 'How Google uses data', 'Analytics preferences'],
    zh: ['网站访问统计', '允许使用 Google Analytics 统计访问来源和页面浏览吗？同意后，Google 会接收页面、来源、设备和使用信息，并使用统计 Cookie。拒绝不影响使用网站。', '允许统计', '拒绝统计', 'Google 如何使用数据', '访问统计设置'],
    es: ['Estadísticas del sitio', '¿Permitir que Google Analytics mida las fuentes de visitas y las páginas vistas? Google recibirá información de páginas, referencias, dispositivos y uso, y utilizará cookies de análisis. Puede usar el sitio sin aceptar.', 'Permitir estadísticas', 'Rechazar estadísticas', 'Cómo utiliza Google los datos', 'Preferencias de estadísticas'],
    ar: ['إحصاءات الموقع', 'هل تسمح لـ Google Analytics بقياس مصادر الزيارات ومشاهدات الصفحات؟ ستتلقى Google معلومات عن الصفحات ومصادر الزيارات والأجهزة والاستخدام، وستستخدم ملفات تعريف الارتباط للتحليلات. يمكنك استخدام الموقع دون الموافقة.', 'السماح بالإحصاءات', 'رفض الإحصاءات', 'كيف تستخدم Google البيانات', 'تفضيلات الإحصاءات'],
    fr: ['Statistiques du site', 'Autoriser Google Analytics à mesurer les sources de visites et les pages vues ? Google recevra des informations sur les pages, les sources, les appareils et l’utilisation, et utilisera des cookies de mesure. Vous pouvez utiliser le site sans accepter.', 'Autoriser les statistiques', 'Refuser les statistiques', 'Utilisation des données par Google', 'Préférences statistiques'],
    pt: ['Estatísticas do site', 'Permitir que o Google Analytics meça as origens das visitas e as páginas vistas? O Google receberá informações de páginas, referências, dispositivos e uso, e usará cookies de análise. Você pode usar o site sem aceitar.', 'Permitir estatísticas', 'Recusar estatísticas', 'Como o Google usa os dados', 'Preferências de estatísticas'],
    ja: ['サイトのアクセス解析', 'Google Analytics による流入元とページ閲覧の計測を許可しますか？許可すると、ページ、参照元、端末、利用情報が Google に送信され、解析用 Cookie が使用されます。同意しなくてもサイトを利用できます。', '解析を許可', '解析を拒否', 'Google によるデータの使用', 'アクセス解析の設定'],
    ko: ['사이트 방문 통계', 'Google Analytics가 방문 경로와 페이지 조회를 측정하도록 허용하시겠습니까? 허용하면 Google에 페이지, 유입 경로, 기기 및 이용 정보가 전송되고 분석 쿠키가 사용됩니다. 동의하지 않아도 사이트를 이용할 수 있습니다.', '통계 허용', '통계 거부', 'Google의 데이터 사용 방식', '방문 통계 설정'],
  }
  let choice
  try { choice = localStorage.getItem(key) } catch { /* Choice can remain session-only. */ }
  let started = false
  let previous = ''
  const tag = (...args) => window.gtag(...args)
  function safeUrl(value, campaigns = false) {
    try {
      const url = new URL(value)
      if (!['http:', 'https:'].includes(url.protocol)) return ''
      url.hash = ''
      const kept = new URL(url.origin + url.pathname)
      if (campaigns) for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
        const value = url.searchParams.get(name)
        if (value) kept.searchParams.set(name, value)
      }
      return kept.href
    } catch { return '' }
  }
  function pageView() {
    if (choice !== 'granted' || protectedVisit || !started) return
    const current = safeUrl(window.location.href, true)
    if (!current || current === previous) return
    const page = { page_location: current, page_title: document.title,
      page_referrer: previous || safeUrl(document.referrer) }
    tag('set', page)
    tag('event', 'page_view', { send_to: id, ...page })
    previous = current
  }
  function start() {
    if (choice !== 'granted' || protectedVisit) return
    window['ga-disable-' + id] = false
    if (!started) {
      started = true
      window.dataLayer = window.dataLayer || []
      window.gtag = window.gtag || function () { window.dataLayer.push(arguments) }
      tag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied' })
      tag('js', new Date())
      tag('config', id, { send_page_view: false, allow_google_signals: false,
        allow_ad_personalization_signals: false,
        page_location: safeUrl(window.location.href, true), page_referrer: safeUrl(document.referrer) })
      const script = document.createElement('script')
      script.async = true
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id
      document.head.append(script)
    }
    pageView()
  }
  function removeCookies() {
    const domains = window.location.hostname.split('.')
    for (const name of document.cookie.split(';').map(value => value.trim().split('=')[0])) {
      if (!/^_ga(?:_|$)/.test(name)) continue
      document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax'
      for (let index = 0; index < domains.length - 1; index++) {
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + domains.slice(index).join('.') + '; SameSite=Lax'
      }
    }
  }
  function node(tag, className, text) {
    const result = document.createElement(tag)
    result.className = className
    if (text) result.textContent = text
    return result
  }
  const panel = node('aside', 'site-analytics-panel')
  panel.setAttribute('role', 'region')
  const title = node('strong', 'site-analytics-title')
  const explanation = node('p', 'site-analytics-description')
  const link = node('a', 'site-analytics-info')
  link.href = 'https://policies.google.com/technologies/partner-sites'
  const actions = node('div', 'site-analytics-actions')
  const accept = node('button', 'site-analytics-button')
  const reject = node('button', 'site-analytics-button')
  const preferences = node('button', 'site-analytics-preferences')
  for (const [button, action] of [[accept, 'accept'], [reject, 'reject'], [preferences, 'preferences']]) {
    button.type = 'button'
    button.dataset.analyticsAction = action
  }
  function translate() {
    const words = copy[document.documentElement.lang.toLowerCase().split('-')[0]] || copy.en
    panel.setAttribute('aria-label', words[0])
    title.textContent = words[0]
    explanation.textContent = words[1]
    accept.textContent = words[2]
    reject.textContent = words[3]
    link.textContent = words[4]
    preferences.textContent = words[5]
  }
  function choose(value) {
    choice = value
    try { localStorage.setItem(key, value) } catch { /* Do not infer consent from storage failure. */ }
    panel.hidden = true
    if (value === 'granted') start()
    else {
      window['ga-disable-' + id] = true
      removeCookies()
    }
    preferences.focus({ preventScroll: true })
  }
  accept.addEventListener('click', () => choose('granted'))
  reject.addEventListener('click', () => choose('denied'))
  preferences.addEventListener('click', () => { translate(); panel.hidden = false; reject.focus() })
  actions.append(accept, reject)
  panel.append(title, explanation, link, actions)
  translate()
  // Browser privacy signals remain authoritative even if an older choice allowed analytics.
  accept.disabled = protectedVisit
  panel.hidden = protectedVisit || choice === 'granted' || choice === 'denied'
  document.body.append(panel, preferences)
  window.addEventListener('site:page-view', () => { translate(); pageView() })
  if (choice === 'granted') start()
})()
