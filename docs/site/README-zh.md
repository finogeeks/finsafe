# 维护 FinShield 文档网站

[English](README.md)

网站、独立用户指南、其他插件使用说明、仓库首页、贡献指南和`AGENTS.md`由本公开仓库维护。直接在这里修改、审阅和合并；网站工作不需要私有仓库或产品发布。DSH包README按[发布维护规则](../../AGENTS.md#dsh-package-readme-ownership)处理。

## 源文件与检查

在 `docs/en/` 和 `docs/zh-CN/` 修改对应语言的正式文档，保持翻译、防护边界和版本范围一致。`docs/site/content.json` 只引用本公开仓库中的文件。DSH 和 OpenCode 的完整中英文教程及公开架构说明在 `docs/site/guides/` 维护。架构页说明当前组件、生命周期和证据边界；原有 `integrations/*/windows/DESIGN.md` 记录单独保留，不能用它覆盖网站说明。插件 README 只保留简要安装步骤和文档入口，精简 README 不能删减网站教程。清单中的 `linkSource` 保留原文档的相对链接上下文，不是第二个内容来源。`.generated/` 是可重新生成的构建产物，不在其中修改内容。

使用 Node.js 22 或更新版本，在 `docs/site/` 执行：

```sh
npm ci
npm run check
npm run dev
```

`npm run check` 运行内容准备与 PR 分类测试，构建网站，检查所有本地链接和资源，并验证 canonical、双向语言关联、sitemap 和抓取入口。站点验收还检查语言导航、防护页面、公开架构范围、客户端元信息及损坏产物的拒绝行为。公开仓库的 Pages 工作流执行这些检查。PR 构建没有部署权限，`main` 构建通过后部署。

`npm run check`的最后一步是`node readability.mjs`。它统计两种语言的正式文档、网站独立维护的指南，以及`content.json`导入的所有Markdown文档的正文字数和限定性短语。每个来源只计一次，导入页按发布路径确定语言。所有来源都要声明有效类型；缺少类型、使用未知类型或超过类型上限都会导致检查失败。页面类型和上限见`skills/finsafe-write-docs/SKILL.md`。运行`npm run readability`可以列出所有页面

导入文档可以在清单条目中声明`pageType`。构建会将该字段加入生成的Markdown和公开导出，原文件保持不变，适用于随产品发布的许可声明等共用文档。清单中的类型必须有效；来源已有类型时，两者必须一致。网站单独改写的正文放在`docs/site/guides/`，用`linkSource`保留原文档的相对链接上下文

独立的 `*-diagram.html` 是完整 HTML，没有 VitePress 页面模块。Markdown 渲染器统一给它们的链接添加 `target="_self"`，使用同标签页原生导航；产物检查拒绝缺少此类导航声明的链接，也检查手写 HTML 链接。HTTP 直连成功不能代替客户端跳转验证。发布前从文档点击中英文共六个图解入口，检查带锚点的图解链接及返回文档；部署后在正式域名重复这些操作，并检查 sitemap 地址和资源。

导航 Logo 与 favicon 复用现有 FinShield 桌面品牌素材，原图保存在 `public/finshield-logo.webp`，不使用通用盾牌替代。防护指南分别说明机制、实际默认值、兼容性例外及证据边界；修改保护结论时保持两种语言一致。

中英文个人版下载页（`getting-started/download`）使用无侧栏的宽版首页布局，同时保留共享侧栏、首页和语言导航中的入口。顶部“下载”进入同语言的下载页。四个下载按钮在浏览器中解析 GitHub 最新正式版的已发布文件。macOS 分别提供 Apple 芯片和 Intel 入口；Intel 对应 `finsafe-v<version>-x86_64-apple-darwin.tar.zst`。API 不可用或缺少对应文件时，按钮保留静态发行页链接。

Kilo 沿用其他 Agent 的指南结构：产品介绍、官网与个人版下载入口放在 `agents/kilo` 和公开插件 README 中，不另建产品落地页。Kilo 安装命令使用不带版本号的 npm 包名。下载页按平台说明文件名后缀。固定版本留在发行及测试记录中，不写入这些入口页或安装命令。产品负责人验收与文档安装检查分别记录在 `reference/kilo-integration-records`。

普通读者无法打开私有研发仓库。内容准备保留引用标签作为文字，不把私有地址的 404 当成源引用不存在。渲染器修正两处已确认的第三方 GitHub 文件点击地址，保留引用的许可原文；产物检查拒绝这些不可访问地址。外站 403、临时服务错误和超时需单独核实，不当成已确认的 404，也不为消除检查告警而删除必要许可材料。

```mermaid
flowchart LR
    A[审阅公开文档 PR] --> B[运行网站检查]
    B --> C[合并到公开 main]
    C --> D[部署 GitHub Pages]
```

`AgentLinks.vue` 将首页 Agent 标识渲染为独立链接，使用已审阅的浅色和深色图稿作为 CSS 精灵图；更换图稿时保持坐标对应。两个图片路径由 Markdown 传入，确保内容准备步骤复制已批准的资源。有专页的卡片进入 Agent 指南，其余进入通用接入页。AgentScope 和 DeerFlow 使用 `public/agent-logos/` 中未经修改的上游标识，来源与哈希记录在 `docs/assets/agent-logos/sources.json`，AgentScope 卡片链接到框架接入指南，DeerFlow 卡片链接到专属 Agent 指南。`ProductArchitecture.vue` 嵌入 `ArchitectureDiagram.vue` 的完整 SVG 拓扑，提供请求流动光点、暂停与继续、放大视图和文字说明，并遵循减少动态效果的偏好。首页首屏用紧凑图替换文件对照卡，左侧放产品介绍，右侧留出更宽的空间放图；窄屏先显示介绍，再显示图。文档中心和放大视图保留完整图。图中用 FinShield 策略范围框包含进程防护、文件检查和网络／请求管控。本地 MCP 位于受保护执行区；远程 MCP、模型和 API 服务通过网络／请求管控层连接。根目录中英文 README 使用同一组件导出的独立 SVG 动图。网站构建后运行 `npm run export:architecture` 更新导出，`npm run check` 核对导出是否一致。README 的独立 Agent 标识存放于 `docs/assets/agent-logos/individual/`，保留 `sources.json` 记录的哈希。配置分支由详细指南说明，平台机制和远端执行权限须与指南一致。

每种语言有四个栏目，由 `.vitepress/config.mts` 的 `sections()` 定义：为什么用 FinShield、使用指南、技术博客、技术参考。顶部导航显示这四个栏目和下载。每个页面只属于一个栏目。侧边栏在每个页面上都一样：显示四个栏目，当前页面所在的栏目展开，分组可以折叠。语言首页是落地页：有顶部导航，没有侧边栏，使用宽版布局（`pageClass: fs-home`，样式在 `.vitepress/theme/custom.css`）。首页卡片把 Markdown 写在 HTML 块之间，链接仍是 Markdown 链接，在 GitHub 上也能正常阅读。历史技术白皮书与发行记录快照不再作为站点页面发布。证据引用链接到 GitHub 固定提交，当前发行版与贡献指南在 GitHub 打开；DSH 兼容资源保留在插件包中，不再生成站点副本。

“为什么用 FinShield”包含产品概览、动手体验、选型指南、企业方案和正式白皮书。“使用指南”包含安装、各 Agent 接入页、防护设置、日常使用、CLI 参考和开发集成。“技术博客”包含博客首页和每篇文章。“技术参考”包含安全原理、平台说明、测试记录，以及 GitHub 发行版和贡献指南的链接。一个栏目可以包含其他栏目目录下的单个页面，例如“使用指南”里的 `reference/faq`；这类页面写在 `config.mts` 里该栏目的 `activeMatch` 和 `acceptance.mjs` 里该栏目的 `owns` 规则中。新增页面时，在 `config.mts` 里给它指定栏目和侧边栏条目。页面不属于任何栏目、同时属于两个栏目或没有条目时，站点验收会失败。

博客目录与正文在 `docs/<locale>/blog/` 维护。目录与“技术博客”侧栏只设三个分类：技术解读（Technical insights）收录原理与设计，开发实践（Development practice）收录兼容性、性能、配置与交付，安全前哨（Security Watch）收录安全案例、防护测评与评述。每篇文章只归入一类，中英文目录与侧栏保持一致。调整分类时保留文章 URL 和已有目录锚点。中英文首页在目标选择后、安全机制前推荐子进程文章。兼容性卡片、页面和发现摘要标明实测文章状态，保留固定到公开提交的 AgentScope、Hermes、DSH、OpenCode 案例，以及版本、配置差异与验收边界。PII 交付、文件与内容、网站限制文章标明公开源码分析及已有记录，没有新增产品试验；保留 D03/D09 更正后的 `indeterminate` / `unresolved` 限制。“技术博客”侧栏与目录页均链接到每篇已批准文章；其他选题在用户要求后再添加。新增文章路由须进入 `acceptance.mjs`，覆盖博客发现、对应翻译链接和证据状态检查。原草稿路径链接到正式中英文目录，避免维护第二份正文。卡片使用显式带语言前缀的 HTML 路由，因为手写 HTML 链接不经过 Markdown 链接渲染。保持精选链接、摘要及翻译路由一致，区分机制分析、待验证设计和已有证据；不能把执行入口测试写成完整 Agent 任务验收。博客有独立的 `blog/llms.txt` 专题。首页和博客目录隐藏右侧大纲，单篇保留章节导航。

Linux低延迟文章以网页图表展示12月8日报告中的CLI实测，保留直接执行基准、延迟与资源结果及测试构建范围。同步维护博客目录、侧栏、合集入口、摘要与验收路由。

插件覆盖、worktree 与内置沙箱文章基于公开资料和已有证据，不是新增试验。将六个双语路由保留在站点验收中，保留 AppContainer、Git Bash 与 PII 文章链接，接入步骤继续由规范 Agent 指南维护。#130 仅静态核对生成 HTML、图表源码块、元数据及双向语言链接；浏览器交互和产品执行不在授权检查范围内。

#132 的阻止证据、任务完成与企业准入文章使用已有记录及明确未执行的合成示例解释决定。将六个双语路由、双向链接、发现摘要及证据限制保留在验收中。正式流程继续由自检、证据索引及企业表单维护，通用评估以公开 Arena 协议为准。静态检查生成 HTML 与概念图关系；浏览器、原生提示及产品试验不属于此次文档检查。

## 合集归属与审阅

双语[合集清单](../zh-CN/reference/collection.md)／[collection inventory](../en/reference/collection.md)将 #122 的 50 项任务对应到规范页面、公开原始来源、证据限制与更新条件。归属、来源、译文或结果变化时同步维护两版。[12 月 7 日审阅记录](../zh-CN/reference/collection.md#review)记录 #133 衔接审计及未验证范围。首页保留一张精选实验卡片与少量文字入口；博客目录维护完整合集及问题到指南、记录的阅读路径。

#133 静态检查构建 HTML、导航结构、双向语言链接、摘要与机器导出。产品、Agent、沙箱、浏览器和界面测试不在授权审阅范围内；静态检查不能证明客户端交互、已部署站点行为或产品验收。

## 产品发布时的维护边界

私有研发文档与公开用户文档分开维护。产品发布更新实现代码、运行配置、脚本、二进制、版本元数据及必要的许可声明，保留公开的Markdown和HTML指南，包括其他插件和PII开发套件的README。发布行为变化时，审阅并修改这些公开指南，不从私有快照恢复或覆盖。不能为修复链接而引入私有Core、Windows或桌面核心架构。

DSH包README是限定例外：PR #227提供一次公有初稿，之后`integrations/dsh/README.md`和`README-zh.md`随上游DSH实现维护，发布时将同版内容同步到公有Git和npm。旧Windows README路径保留自动生成的根目录入口。`docs/site/guides/dsh/`及`docs/en/`、`docs/zh-CN/`下的独立网站指南仍在本仓库维护。

## 域名与搜索平台

`redirects.mjs`将中英文旧产品介绍页转到产品概览，将开始使用目录入口转到安装指南，将资源目录入口转到白皮书介绍页。准备步骤生成独立HTML，包含零秒meta refresh、指向目标页的canonical和可点击的备用链接。GitHub Pages发布这些静态页面，不返回HTTP 301或308；Google将即时meta refresh视为永久跳转。跳转地址不进入sitemap或机器目录，站内链接直接使用当前页面。检查会拒绝目标缺失、多次跳转和仍指向旧地址的链接。没有等价替代内容的退役参考页继续返回404。见[Google跳转说明](https://developers.google.com/search/docs/crawling-indexing/301-redirects#metarefresh)。

### 访问统计入口

“访问统计设置”位于页尾，随页面正常排版，不悬浮遮挡文章。访问者可以重新打开设置，允许或拒绝统计。

### 页面摘要与机器可读来源

`page-descriptions.json` 为每个公开 HTML 路由维护一条经过审核的独立摘要，覆盖语言入口和独立图解页。键必须与生成路由清单完全一致。新增页面时为已发布的语言补齐摘要；实际存在译文后才添加语言关联。标题来自正文可见标题；导入页的标题覆盖由 `content.json` 维护。摘要说明该页的具体任务、平台和限制，不使用重复泛述或关键词堆叠。

准备步骤生成 `metadata.json`，供逐页 description、Open Graph、摘要分享卡片及 `WebPage`/`WebSite` JSON-LD 使用。客户端换页更新同一份元数据，独立 HTML 在准备阶段接收经过转义的标签。结构化数据不虚构作者、日期、评分、客户或产品保证。404 保持 `noindex`，Google 验证文件保持不变。

博客文章使用 `og:type=article`，并将 `BlogPosting` 关联到规范网页。构建时核对文章标题、摘要、语言和正文链接到的同语言参考页。只有实验日期时，不推断文章发布日期。博客目录仍按普通网页处理。

| 资源 | 内容范围 |
| --- | --- |
| `/llms.txt` | 语言选择与机器入口 |
| `/<locale>/llms.txt` | 按主题组织的标题与摘要，历史参考单列 |
| `/<locale>/<topic>/llms.txt` | 专题选页，如 `development`、`architecture` |
| `/<locale>/llms-full.txt` | 当前 Markdown 正文、绝对链接与来源；历史快照只列链接 |
| `/docs.json` | 各页路由、标题、摘要、语言、内容类别、规范网页与 Markdown URL |

这些资源只使用公开网站输入。代码示例保持原文；图片和外部资源保留链接，不承诺离线可用。语言入口及独立图解没有 Markdown 时对应字段为 `null`。不将内部运维材料加入索引或全文包。关键答案直接放在可见正文中，证据链接注明平台和版本范围。[使用 AI 完成集成](../zh-CN/development/ai-integration.md)提供可复用的任务提示。

`npm run check` 还会拒绝缺失或重复摘要、不一致的分享元数据或 JSON-LD、损坏的机器目录及不可用的 AI 资源链接。它验证生成产物，不验证搜索排名或外站账户状态。

### 白皮书出版物

治理白皮书在 `docs/<locale>/resources/` 下提供专题页与连续全文页。中文 PDF 是用户提供的原版，原样保存在 `public/whitepapers/`；英文译本保留原版 37 页、矢量图形、图像位置、配色和链接，只替换文字，在审阅过的区域内安排英文换行。出版物不代替当前安装与集成指南，页面保留出版版本及平台、测试范围。

`whitepapers.json` 记录各版 PDF 的版本、出版机构、字节数、页数、SHA-256、封面与页面路由。准备步骤将同一出版范围写入 `docs.json`、`resources/llms.txt` 主题和全文包。各网页使用自己的 canonical，实际存在译文才建立语言关联。保留 PDF 的抓取权限，不把 PDF 的 canonical 指向内容不等价的专题摘要页。

更新时保留原有版本化 PDF，审阅新原稿与译文，再更新对应网页、封面和清单。产物检查核对源 PDF 与发布文件的字节，验证可见预览、直接打开、下载、全文和引用入口。提 PR 前检查 PDF 版式与手机、浏览器行为；HTTP 成功不能证明浏览器支持内嵌 PDF。

`whitepapers/english-layout.json` 保存经过审校的译文、原文坐标和英文文字区域；译文应与英文 Markdown 一致。在 Python 环境安装 `pymupdf==2.2`、`fonttools` 和 `pypdf`，然后从本目录执行以下命令，生成英文 PDF、封面和 HTML 使用的 26 幅图：

```sh
python3 whitepapers/render-english.py \
  public/whitepapers/agent-security-governance-2026-11.pdf \
  public/whitepapers/agent-security-governance-2026-11-en.pdf \
  --assets-dir public/whitepapers/agent-security-governance-2026-11-en \
  --audit /tmp/finshield-english-layout-audit.json
```

脚本核对原版哈希，从原嵌入字体恢复 Unicode 映射，透明删除旧文字，并使用原字体替换英文。它拒绝小于 7pt 的字号、缺字、漏字、残留中文、原图形变化、图像位置变化和链接动作变化，同时翻译原目录书签。仍须渲染并逐页检查全部 37 页，确认无文字碰撞且清晰可读；坐标与文字检查不能代替视觉检查。核对网页的 26 幅英文图，必要时更新其尺寸，最后更新 `whitepapers.json`。中文原版保持不变。旧修订保留在 Git 历史中，公开 URL 标识 11 月版本。

### 部署后检查

`.vitepress/site.mjs` 定义正式地址 `https://finshield.finogeeks.club` 和根路径 `/`。Pages 自定义域名和 DNS 应与此地址一致，`public/CNAME` 记录域名。更换地址时，一起更新页面元信息、原始 Markdown、图解页、LLM 索引、sitemap 和 robots 抓取入口。

`public/googlea9662cdfe1496029.html` 是 Google 原始所有权验证文件。保持内容不变，在站点根路径发布，验证成功后也要保留。它不属于文档页面，也不进入 sitemap。部署后先确认文件可访问，再在 Search Console 验证网址前缀资源 `https://finshield.finogeeks.club/`，并提交 `https://finshield.finogeeks.club/sitemap.xml`。网站发布成功不代表账号验证或收录完成，见 [Google 所有权验证说明](https://support.google.com/webmasters/answer/9008080)。

构建还会从同一份路由清单生成 `/sitemap.txt`，每行一个绝对规范网址，包含独立图解页。两种格式都在 `robots.txt` 中列出，并与构建页面核对。搜索平台无法处理 XML 时，可提交文本版，再检查读取状态和发现网址数。实际抓取成功或收到提交回执，不代表 sitemap 处理或网页收录已完成。见 [Google 支持的 sitemap 格式](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap#text)。

Git 历史能够确定页面输入的日期时，XML sitemap 会输出 `lastmod`。`search-freshness.mjs` 核对实际来源文件、该页的摘要及导入／出版物条目、引用的媒体和自定义 Vue 组件。修改一条摘要不会刷新其他摘要的日期；重复构建同一份内容也不会刷新日期。根目录语言跳转页没有独立的正文来源，因此省略日期。输入未提交、未跟踪或 Git 历史过浅时，也省略日期，不使用构建时间代替；CI 会检出完整历史。这些日期只描述来源变更，不代表新增产品实测或出版版本。见 [Google 的 lastmod 说明](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap#additional-notes-about-xml-sitemaps)。

`/search-index.json` 只发布上线提交、规范网址、内容指纹和可确定的日期，不含正文或私有输入。构建检查其网址覆盖范围和 sitemap 日期。它属于控制资源，不进入 sitemap。

### IndexNow 通知

`search-config.json` 复用已有的 `public/b7e4c91a2f6083d5.txt` 验证文件，文件内容须与配置中的 key 一致。`notify-search` 任务只在 `main` 部署成功后运行，PR 和本地构建不发送通知。向 [IndexNow 接口](https://www.indexnow.org/documentation)提交之前，脚本会核对线上清单是否对应本次上线，以及线上验证文件是否与配置一致。

首次提交包含当前页面清单，以及 `retiredRoutes` 中十个已删除的双语参考网址。后续对比最后一次已确认提交的内容指纹，提交新增、修改和删除的网址。新登记的退役网址也会单独通知一次，即使它在检查点记录前就已删除；内容不变时不提交。通知成功后，在主分支 Actions 缓存中保存检查点。缓存被清理时，会重新进行一次首次提交，不代表内容有新变化。今后删除其他页面时，把其旧规范路由加入 `retiredRoutes`，确保缓存失效后仍能通知删除。删除不再需要通知后，才移除对应的退役条目。

HTTP 200 只表示服务收到通知，不代表已经收录；202 表示验证 key 尚待确认。验证待确认、请求被拒绝或网络失败时，检查点不前移。临时服务器错误与限流最多尝试三次，并遵守有上限的退避等待。任务摘要和保留 30 天的尝试产物记录提交网址及 HTTP 回执。部署后的通知失败时，网站已经发布；先核对结果，再重新运行失败的通知任务。下一次成功部署也会重试最后检查点之后的变化。

本地构建后，用 `npm run indexnow -- --dry-run` 检查队列。它输出新增／修改／删除网址的数量，并写入 `.search-indexnow/attempt/urls.json`，不发送请求。自动提交使用 `--submit`，只允许主分支推送或手动工作流运行。IndexNow 通知 Bing 等参与引擎，不会通过 Google 受限的 Indexing API 提交普通文档。Google 仍需在 Search Console 确认 sitemap 处理成功，并为少量重点页面请求重新抓取；重复请求同一网址不会更快。见 [Google 重新抓取说明](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)。

Bing 使用平台签发的验证方式，或导入已验证的 Search Console 资源。不添加占位验证令牌或统计 ID。比较相同时长的完整统计周期，按语言、查询和落地页查看曝光、点击、CTR、排名和已收录页面。AI 回答及引用检查单独记录，`llms.txt` 不保证平台收录或回答准确。

部署后在搜索平台中检查产品、安装、WFP、Inspector、集成与企业入口，核对抓取权限、选定 canonical、语言对应、摘要和结构化数据。浏览器连续切换主题与语言，确认元数据没有停留在上一页。记录站点版本及收录错误，提交当前 sitemap，不提交废弃副本。

AI 可见性使用一组有记录的实际问题，覆盖 Agent 安装、Windows 网络／桌面限制、PII 集成和企业联系。记录引擎、日期、原始问题、回答、引用 URL，以及回答是否保留文档边界。未引用与事实错误分别处理，重复提问不等于排名趋势。站点构建不执行搜索或 AI 账户操作。

参考：[Google 摘要说明](https://developers.google.com/search/docs/appearance/snippet)、[Google AI 搜索指南](https://developers.google.com/search/docs/appearance/ai-features)、[结构化数据政策](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)及 [Cloudflare AI 文档实践](https://developers.cloudflare.com/style-guide/how-we-docs/ai-consumability/)。Google 没有额外的 AI 专用 schema 或文本文件准入要求；机器导出用于直接读取文档，不保证发现或引用。
