import { defineConfig } from 'vitepress'
import { siteBase, siteOrigin, siteUrl, canonicalPath, pageHead, contentHead, configurePublicLinks, analyticsHead } from './site.mjs'
import routes from '../routes.json'
import metadata from '../metadata.json'

const repo = 'https://github.com/finogeeks/finsafe'

// Each page is in one section. The top bar opens a section and highlights the section of the page.
// The sidebar is the same on each page: it shows the four sections, and the section of the page is open.
function sections(language: 'en' | 'zh-CN') {
  const zh = language === 'zh-CN'
  const prefix = `/${language}/`
  const item = (en: string, cn: string, path: string) => ({ text: zh ? cn : en, link: prefix + path })
  const group = (en: string, cn: string, items: object[], collapsed = false) => ({ text: zh ? cn : en, collapsed, items })
  return [
    { ...item('Why FinShield', '为什么用FinShield', 'overview/'),
      activeMatch: `^${prefix}(?:$|overview/(?:$|selection-guide$)|enterprise/|resources/)`,
      items: [
        group('The product', '了解产品', [
          item('Why use FinShield', '为什么用FinShield', 'overview/'),
          item('Compare with built-in sandboxes, Docker and model gateways', '和内置沙箱、Docker、模型网关怎么选', 'overview/selection-guide'),
        ]),
        group('Enterprise', '企业方案', [
          item('Solutions & pilots', '方案介绍与试点', 'enterprise/'),
          item('Pilot acceptance worksheet', '试点验收表', 'enterprise/acceptance'),
          item('Authorization & policy governance', '授权与策略治理', 'enterprise/governance'),
          item('Contact us', '联系我们', `enterprise/#${zh ? '联系我们' : 'contact-us'}`),
        ]),
        group('Whitepaper', '白皮书', [
          item('Overview & PDF', '白皮书介绍与PDF下载', 'resources/agent-security-governance'),
          item('Read online', '在线阅读全文（HTML）', 'resources/agent-security-governance-full'),
        ]),
      ] },
    { ...item('Guides', '使用指南', 'getting-started/install'),
      activeMatch: `^${prefix}(?:getting-started/(?:download|install|demos|troubleshoot)$|agents/|protection/|development/|reference/(?:faq|cli-configuration)$)`,
      items: [
        group('Get started', '开始使用', [
          item('Download Personal Edition', '下载个人版', 'getting-started/download'),
          item('Install & verify', '安装与验证', 'getting-started/install'),
          item('See the results', '先看效果', 'getting-started/demos'),
          item('Troubleshoot first use', '首次使用排错', 'getting-started/troubleshoot'),
        ]),
        group('Your Agent', '接入你的Agent', [
          item('Agent integration', 'Agent接入', 'agents/'),
          item('Compatibility', '兼容范围', 'agents/compatibility'),
          group('Agent pages', '各Agent接入页', [
            item('Codex CLI', 'Codex CLI', 'agents/codex'),
            item('Claude Code', 'Claude Code', 'agents/claude'),
            item('WorkBuddy', 'WorkBuddy', 'agents/workbuddy'),
            item('DSH Desktop', 'DSH桌面版', 'agents/dsh'),
            item('DSH plugin reference', 'DSH插件安装与权限', 'agents/dsh-plugin'),
            item('DSH operations (Windows)', 'DSH运行说明（Windows）', 'agents/dsh-operations'),
            item('OpenCode Desktop', 'OpenCode Desktop', 'agents/opencode'),
            item('OpenCode plugin setup', 'OpenCode插件安装', 'agents/opencode-plugin'),
            item('Hermes Desktop', 'Hermes Desktop', 'agents/hermes'),
            item('Kilo CLI', 'Kilo CLI', 'agents/kilo'),
            item('DeerFlow', 'DeerFlow', 'agents/deerflow'),
          ], true),
        ]),
        group('Settings', '防护设置', [
          item('What FinShield protects', 'FinShield防护什么', 'protection/'),
          item('Plugin defaults', '插件默认防护', 'protection/defaults'),
          item('Change and apply settings', '修改设置并生效', 'protection/configuration'),
          group('Steps and fields', '步骤与字段', [
            item('Windows', 'Windows', 'protection/configuration-windows'),
            item('macOS and Linux', 'macOS和Linux', 'protection/configuration-macos-linux'),
            item('Configuration fields and activation tables', '配置字段与生效对照', 'protection/configuration-fields'),
          ], true),
          item('File permissions', '文件权限', 'protection/file-access'),
          group('File checks', '文件检查', [
            item('Windows', 'Windows', 'protection/file-access-windows'),
            item('macOS', 'macOS', 'protection/file-access-macos'),
            item('Linux', 'Linux', 'protection/file-access-linux'),
          ], true),
          item('Network, outbound data and PII', '网络、外发数据与PII', 'protection/network-pii'),
          item('Website and request rules', '网站与请求规则', 'protection/network-rules'),
          item('Sensitive text (PII)', '敏感文本（PII）', 'protection/pii'),
          item('Network check on macOS and Linux', 'macOS和Linux网络检查', 'protection/network-check-unix'),
          item('Time and resource limits', '运行时限与资源限制', 'protection/resource-limits'),
          item('Windows resource check', 'Windows资源限制检查', 'protection/resource-limits-windows'),
          item('Windows system and desktop protection', 'Windows系统与桌面防护', 'protection/windows-security'),
        ]),
        group('Daily use', '日常使用', [
          item('Check that protection works', '检查防护是否生效', 'protection/verify'),
          item('Evaluation and evidence', '评测与证据规范', 'protection/evaluation'),
          item('Records and diagnostics', '记录与诊断', 'protection/records'),
          item('Collect a Windows record', '在Windows采集一次记录', 'protection/records-collect-windows'),
          item('Collect a macOS or Linux record', '在macOS或Linux采集一次记录', 'protection/records-collect-unix'),
          item('Retention and sharing of records', '记录的留存与分享', 'protection/records-retention'),
          item('Stop, update and uninstall', '停止、升级与卸载', 'protection/lifecycle'),
          item('End a task', '结束任务并检查子进程', 'protection/lifecycle-stop'),
          item('Parallel tasks and Git worktrees', '并行任务与Git worktree', 'protection/lifecycle-parallel'),
          item('Common questions', '常见问题', 'reference/faq'),
          item('Get help', '获取帮助', `getting-started/troubleshoot#${zh ? '获取帮助' : 'get-help'}`),
        ]),
        group('Look up', '查阅', [
          item('CLI and configuration reference', 'CLI与配置参考', 'reference/cli-configuration'),
        ]),
        group('Developers', '开发与集成', [
          item('Integration overview', '集成概览', 'development/'),
          item('Integration routes & CLI example', '接入方式与CLI示例', 'development/integration-guide'),
          item('Windows CLI example', 'Windows CLI示例', 'development/integration-cli-example'),
          item('Integrate with AI', '使用AI完成集成', 'development/ai-integration'),
          group('PII plugin development', 'PII插件开发', [
            item('PII developer kit', '开发包', 'development/pii'),
            item('PII protocol', '插件协议', 'development/pii-protocol'),
            item('PII integration', '产品接入', 'development/pii-integration'),
            item('PII receiver and test fixtures', 'PII接收端与测试样例', 'development/pii-test-fixtures'),
            item('Debugging', '调试指南', 'development/pii-debugging'),
            item('Redactor example', '脱敏插件示例', 'development/pii-redactor'),
          ], true),
        ]),
      ] },
    { ...item('Technical blog', '技术博客', 'blog/'),
      activeMatch: `^${prefix}blog/`,
      items: [
        item('All articles', '全部文章', 'blog/'),
        group('Technical insights', '技术解读', [
          item('How should Agent permissions be designed?', '应该如何设计 Agent 权限', 'blog/agent-permissions-design'),
          item('Agent script approvals', 'Agent 脚本审批权限', 'blog/script-approval'),
          item('Agent API keys and credentials', 'Agent API Key 与凭据保管', 'blog/agent-credential-custody'),
          item('DSH / OpenCode plugin coverage', 'DSH / OpenCode 插件保护范围', 'blog/plugin-operation-coverage'),
          item('Worktrees and the main repository', '独立worktree能保护主仓库吗', 'blog/worktree-protection-boundaries'),
          item('Read-only files and PII', '只读文件与 PII 脱敏', 'blog/file-permissions-and-content-inspection'),
          item('Website restrictions and disclosure', '限制网站访问能防泄露吗', 'blog/website-restrictions-and-disclosure'),
        ]),
        group('Development practice', '开发实践', [
          item('Linux sandbox latency', 'Linux沙箱延迟实测', 'blog/linux-sandbox-performance'),
          item('Agent tool chains in AppContainer', 'AppContainer里的Agent工具链', 'blog/appcontainer-child-processes'),
          item('Git Bash in AppContainer', 'Git Bash与AppContainer', 'blog/msys-git-bash-compatibility'),
          item('Network permissions by task stage', '依赖准备和任务执行的网络权限', 'blog/task-stage-network-permissions'),
          item('Is the task really complete?', '怎样核实“任务已完成”', 'blog/agent-task-completion'),
          item('Is the protection ready for use?', '企业怎样判断防护可以投入使用', 'blog/enterprise-protection-readiness'),
        ]),
        group('Security Watch', '安全前哨', [
          item('Why developers avoid Agent sandboxes', 'AI 编程助手需要沙箱吗', 'blog/why-people-avoid-sandboxes'),
          item('Encrypted—So Why Is Information Still Leaking?', '加了密，为什么还会泄密？', 'blog/ai-crypto-code-audit'),
          item('WorkBuddy Memory data leakage', 'WorkBuddy 记忆泄露实测', 'blog/cases/workbuddy-memory-heist'),
          item('Codex prompt injection and MCP file access', 'Codex 提示注入与 MCP 文件权限', 'blog/cases/codex-loan-attachment'),
          item('DSH tutorial prompt injection', 'DSH 教程提示注入外泄', 'blog/cases/dsh-tutorial-exfiltration'),
          item('Claude Code sandbox boundaries', 'Claude Code 内置沙箱保护范围', 'blog/built-in-sandbox-boundaries'),
          item('Did the sandbox block the operation?', '怎样判断沙箱真的阻止了操作', 'blog/sandbox-block-evidence'),
          item('PII detection and delivery', 'PII命中就等于没发出去吗', 'blog/pii-detection-and-delivery'),
        ]),
      ] },
    { ...item('Technical reference', '技术参考', 'architecture/'),
      activeMatch: `^${prefix}(?:architecture/|overview/(?:windows|linux-macos)$|reference/(?!(?:faq|cli-configuration)$))`,
      items: [
        group('How it works', '工作原理', [
          item('Security mechanisms', '安全原理', 'architecture/'),
          item('Windows: integration and controls', 'Windows：接入与防护', 'overview/windows'),
          item('Windows network isolation and WFP', 'Windows网络隔离与WFP', 'architecture/windows-network'),
          item('Windows desktop interaction and Job UI', 'Windows桌面交互与Job UI', 'architecture/windows-job-ui'),
          item('Linux and macOS', 'Linux与macOS', 'overview/linux-macos'),
          item('Inspector', 'Inspector', 'architecture/inspector'),
          item('Background questions', '背景问答', 'reference/background-questions'),
          group('Plugin architecture', '插件架构', [
            item('DSH Desktop', 'DSH Desktop', 'architecture/dsh'),
            item('DSH integration records', 'DSH集成记录', 'reference/dsh-integration-records'),
            item('OpenCode Desktop', 'OpenCode Desktop', 'architecture/opencode'),
          ], true),
        ]),
        group('Test records', '测试记录', [
          item('Cryptographic code audit record', '密码学代码审计实验记录', 'reference/ai-crypto-audit-record'),
          item('Kilo integration acceptance', 'Kilo接入验收', 'reference/kilo-integration-records'),
          item('DeerFlow package release record', 'DeerFlow 包发布记录', 'reference/deerflow-integration-records'),
          item('Codex loan attachment record', 'Codex贷款附件实验记录', 'reference/codex-loan-attachment-record'),
          item('DSH tutorial exfiltration record', 'DSH教程外传实验记录', 'reference/dsh-tutorial-exfiltration-record'),
          item('WorkBuddy memory experiment record', 'WorkBuddy 记忆实验记录', 'reference/workbuddy-memory-heist-record'),
          item('Verification evidence', '验证与性能证据', 'reference/verification'),
          item('Records by platform', '各平台的记录', 'reference/platform-records'),
          item('Claim-to-record map', '声明到记录索引', 'reference/verification#claim-record-map'),
          item('Earlier whitepapers and experiments', '历史白皮书与实验记录', 'reference/history'),
          group('All records', '全部记录', [
            item('Chocolatey installation verification', 'Chocolatey 安装验证', 'reference/chocolatey-verification-2026-12-17'),
            item('Windows verification (2026-12-03)', 'Windows验证（2026-12-03）', 'reference/windows-verification-2026-12-03'),
            item('macOS verification (2026-12-03)', 'macOS验证（2026-12-03）', 'reference/macos-verification-2026-12-03'),
            item('Linux verification (2026-12-03)', 'Linux验证（2026-12-03）', 'reference/linux-verification-2026-12-03'),
            item('PII delivery and approval evidence', 'PII交付与审批证据', 'reference/pii-delivery-2026-12-07'),
            item('Tool boundaries and activation review', '工具边界与生效审阅', 'reference/execution-boundaries-2026-12-07'),
            item('AppContainer child-process experiments', 'AppContainer子进程实验记录', 'reference/appcontainer-child-process-experiments'),
            item('Git Bash and AppContainer experiments', 'Git Bash与AppContainer实验记录', 'reference/msys-git-bash-experiments'),
            item('Technical archive', '产品机制与测评资料（历史）', 'reference/whitepaper'),
          ], true),
        ]),
        group('Releases and project', '版本与项目', [
          item('Release history', '版本记录', 'reference/changelog'),
          item('Reference', '参考资料', 'reference/'),
          item('Collection & public sources', '合集与公开来源', 'reference/collection'),
          item('Contributing', '参与贡献', 'reference/contributing'),
          { text: zh ? '问题反馈' : 'Report a problem', link: `${repo}/issues/new/choose` },
          group('Third-party notices', '第三方声明', [
            item('DSH plugin notices', 'DSH插件第三方声明', 'reference/dsh-notices'),
            item('DSH native components', 'DSH原生组件更新兼容性', 'reference/dsh-native-components'),
            item('OpenCode plugin notices', 'OpenCode插件第三方声明', 'reference/opencode-notices'),
          ], true),
        ]),
      ] },
  ]
}

function navigation(language: 'en' | 'zh-CN') {
  return [
    ...sections(language).map(({ text, link, activeMatch }) => ({ text, link, activeMatch })),
    { text: language === 'zh-CN' ? '下载' : 'Download', link: `/${language}/getting-started/download` },
  ]
}

function sidebar(language: 'en' | 'zh-CN') {
  // One sidebar for the whole site. VitePress opens the section that contains the current page.
  return sections(language).map(({ text, items }) => ({ text, collapsed: true, items }))
}

export default defineConfig({
  title: 'FinShield Documentation',
  description: 'Zero trust. Zero rewrites. Low latency. Drop-in, OS-enforced sandboxing for your existing AI agents. Integration, protection and verification guides.',
  base: siteBase,
  srcExclude: ['public/**'],
  cleanUrls: false,
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'describedby', type: 'text/markdown', href: '/llms.txt' }],
    ['link', { rel: 'describedby', type: 'application/json', href: '/docs.json' }],
  ],
  transformPageData(pageData) {
    // Frontmatter metadata also updates when the client changes page or locale.
    pageData.frontmatter.head ??= []
    const route = pageData.relativePath.replace(/\.md$/, '.html')
    pageData.frontmatter.head.push(...pageHead(route, routes))
    if (route !== 'index.html' && route !== '404.html') pageData.frontmatter.head.push(...analyticsHead())
    const page = metadata[route as keyof typeof metadata]
    if (page) {
      pageData.description = page.description
      pageData.frontmatter.description = page.description
      pageData.frontmatter.head.push(...contentHead(page))
      if (page.markdownUrl) {
        const { title, url, markdownUrl, language, kind } = page
        pageData.frontmatter.reader = { title, url, markdownUrl, language, kind,
          indexUrl: siteUrl(`${language}/llms.txt`) }
      }
    }
    if (/^(en|zh-CN)\/.+\.md$/.test(pageData.relativePath)) {
      pageData.frontmatter.head.push(['link', { rel: 'alternate', type: 'text/markdown', href: '/' + pageData.relativePath }])
    }
  },
  // VitePress creates its built-in 404 without transformPageData.
  transformHead({ pageData }) {
    return pageData.relativePath === '404.md' ? pageHead('404.html', routes) : []
  },
  sitemap: {
    hostname: siteOrigin,
    transformItems: (items) => [
      ...items.filter((item) => item.url !== '404.html').map((item) => ({ ...item, url: canonicalPath(item.url) })),
      ...routes.filter((route) => route.endsWith('-diagram.html')).map((route) => ({ url: siteUrl(route) })),
    ],
  },
  locales: {
    en: {
      label: 'English', lang: 'en', link: '/en/',
      title: 'FinShield Documentation',
      themeConfig: {
        siteTitle: 'FinShield Documentation',
        nav: navigation('en'),
        sidebar: sidebar('en'),
        outline: { label: 'On this page', level: [2, 3] },
      },
    },
    'zh-CN': {
      label: '中文', lang: 'zh-CN', link: '/zh-CN/',
      title: 'FinShield文档中心',
      description: '零信任 · 零侵入 · 低延迟。为现有智能体接入操作系统级沙箱防护，查看接入方式、防护配置与验证指南。',
      themeConfig: {
        siteTitle: 'FinShield文档中心',
        nav: navigation('zh-CN'),
        sidebar: sidebar('zh-CN'),
        outline: { label: '本页目录', level: [2, 3] },
        docFooter: { prev: '上一页', next: '下一页' },
        sidebarMenuLabel: '目录', returnToTopLabel: '返回顶部',
        darkModeSwitchLabel: '外观', lightModeSwitchTitle: '切换浅色模式', darkModeSwitchTitle: '切换深色模式',
        langMenuLabel: '切换语言', skipToContentLabel: '跳转到正文',
      },
    },
  },
  themeConfig: {
    logo: { src: '/finshield-logo.webp', alt: 'FinShield' },
    siteTitle: 'FinShield Documentation',
    socialLinks: [{ icon: 'github', link: repo }],
    search: {
      provider: 'local',
      options: {
        miniSearch: {
          options: {
            tokenize: (text: string) => Array.from(new Intl.Segmenter('zh', { granularity: 'word' }).segment(text))
              .filter((word) => word.isWordLike).map((word) => word.segment.toLowerCase()),
          },
        },
        locales: {
          'zh-CN': { translations: {
            button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
            modal: { noResultsText: '没有找到结果', resetButtonTitle: '清空搜索', backButtonTitle: '关闭搜索',
              displayDetails: '显示详细结果', footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' } },
          } },
        },
      },
    },
  },
  markdown: {
    lineNumbers: false,
    config(md) {
      configurePublicLinks(md)
      const fence = md.renderer.rules.fence!
      md.renderer.rules.fence = (tokens, index, options, env, self) =>
        tokens[index].info.trim() === 'mermaid'
          ? `<MermaidDiagram code="${encodeURIComponent(tokens[index].content)}" />`
          : fence(tokens, index, options, env, self)
    },
    anchor: {
      // Match the anchors already used by the public Markdown and HTML guides.
      slugify: (heading: string) => heading.toLowerCase()
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-'),
    },
  },
  vite: { build: { chunkSizeWarningLimit: 1500 } },
})
