import { useData, type Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { h, nextTick } from 'vue'
import MermaidDiagram from './MermaidDiagram.vue'
import ReadWithAI from './ReadWithAI.vue'
import ReleaseDownloads from './ReleaseDownloads.vue'
import GuidePlatforms from './GuidePlatforms.vue'
import AgentLinks from './AgentLinks.vue'
import ProductArchitecture from './ProductArchitecture.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    const { frontmatter } = useData()
    return h(DefaultTheme.Layout, null, {
      'doc-before': () => {
        const source = frontmatter.value.reader
        return source && h(ReadWithAI, { key: source.url, source })
      },
    })
  },
  enhanceApp({ app, router }) {
    app.component('MermaidDiagram', MermaidDiagram)
    app.component('ReleaseDownloads', ReleaseDownloads)
    app.component('GuidePlatforms', GuidePlatforms)
    app.component('AgentLinks', AgentLinks)
    app.component('ProductArchitecture', ProductArchitecture)
    router.onAfterRouteChange = async () => {
      if (typeof window === 'undefined') return
      await nextTick()
      window.dispatchEvent(new Event('site:page-view'))
    }
    router.onBeforeRouteChange = (href) => {
      if (typeof window === 'undefined') return
      const target = new URL(href, window.location.href)
      const locale = (path: string) => path.match(/\/(en|zh-CN)\//)?.[1]
      // A translated page has translated heading IDs. Open the same page at
      // its start instead of carrying an invalid heading from the other locale.
      if (target.hash && locale(target.pathname) !== locale(window.location.pathname)) {
        target.hash = ''
        void router.go(target.href)
        return false
      }
    }
  },
} satisfies Theme
