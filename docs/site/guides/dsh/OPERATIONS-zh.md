---
pageType: reference
---

<a id="finshield-dsh-windows插件运行与开发参考"></a>
<a id="dsh运行说明"></a>

# DSH Agent 运维：Windows 安装、升级与移除

<a id="dsh运行说明windows"></a>

在Windows上运维DSH Agent时，先分清FinShield组件的安装与授权进度、当前Host是否受保护，再按状态处理重启、升级或移除。Windows和macOS的安装入口与默认防护见[DSH桌面版指南](README-zh.md)。

[English](OPERATIONS.md)

Windows x64上的DSH用Host执行Agent任务，Main运行桌面窗口。安装、授权、升级由普通用户权限的更新器处理。**插件 → 已安装 → FinShield**分别显示目标准备进度和当前Host的保护状态。安装入口及文件检查见[DSH桌面版](README-zh.md#在dsh桌面版安装)，进程关系见[DSH Desktop架构](DESIGN.md)

DSH与Node要求见[最新插件元数据](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest)。

## 从安装进度判断下一步 {#安装与授权}

先打开一次DSH创建Desktop profile，然后用DSH的“＋插件”或市场安装。Windows需要能下载匹配的FinSAFE稳定版完整安装器，并取得Windows安装授权。插件日常运行复用DSH选定的Node和公共Node SDK随附的个人版DLL，无需PowerShell

首次激活时，缺少匹配的原生运行时才会下载并校验安装器。激活立即返回，安装与授权在后台进行。更新器调用所选安装目录中的`finsafe desktop authorization`，和桌面控件、控制台共用Desktop授权函数。调用返回就绪或进行中；已受理的原生任务保留执行宿主直至结束。需要Windows确认时按系统提示操作，插件没有额外的授权按钮，也不会打开控制台

| 页面状态或操作 | 接下来会发生什么 |
| --- | --- |
| 安装或授权进行中 | 标题显示当前步骤与原生百分比，展开查看详情。重新启用会接回正在进行的任务 |
| 已就绪，需切换到受保护启动 | 安装、配置和授权都就绪后，选择**重启DSH**或**稍后**。稍后只关闭这条就绪提醒，Host重连不会再次提示 |
| 启动前已经就绪 | 普通启动阶段会执行一次受保护启动，不提示重启。无论从哪个入口启动，都通过Host的原生token判断当前Host是否在AppContainer |
| 安装失败、授权取消或读取状态失败 | 页面保留原始结果。读取失败时当前DSH继续运行。`Keep`放行当前DSH，不会把Main加入更新器的Job。查看页面、轮询、同一Main中的插件再次激活或Host重连都不会重试这次失败。以后启动时再根据原生安装状态决定是否需要安装，历史诊断文件不会阻塞新安装 |
| Host绑定失败 | 页面显示绑定错误。不会继续包裹、自动重试或重建更新器。按错误核对实际连接的Host，日志中的安装结果不能代替Host的token |
| 正在更新或等待Windows重启 | 原生模块处理共享Service维护和必要的组件替换。进行中、失败、取消或等待系统重启时均不提供**重启DSH** |

```mermaid
flowchart LR
    A[首次激活且缺少原生运行时] --> B[运行对应原生安装器]
    B --> C[共享 Desktop 授权流程]
    C --> D[用户确认重启DSH]
    D --> E[Updater 通过 AppSeam 替换 Main]
```

### 安装文件和诊断结果在哪里

| 内容 | 默认位置 |
| --- | --- |
| 完整原生运行时 | `%ProgramFiles%/FinSAFE/dsh-plugin-versions/<release>/` |
| Candidate与Effective配置 | `%ProgramData%/FinSAFE/dsh-plugin-versions/<release>/config/` |
| 下载与原生安装结果 | `%LOCALAPPDATA%/FinSAFE/dsh-plugin/downloads/<release>/` |
| 插件安装诊断 | `<DSH_HOME>/finsafe-windows/` |
| 普通更新器及依赖 | `%LOCALAPPDATA%/FinSAFE/dsh-updater/` |
| AppSeam保存的原始字段 | `%LOCALAPPDATA%/FinSAFE/AppSeam/dsh-originals/` |

路径取自目标版本、Windows已知文件夹和实际启动输入，包括DSH实际使用的home。用户目录移动或路径含空格、中文时，以实际路径为准。原生安装和配置目录没有手动路径设置。安装记录按目标目录保存，不同目录能保留不同版本

插件使用独立的`finshield.dsh`安全域，保留个人版文件、配置和授权。原生配置接口把Candidate解析为Effective，Prepare准备授权。默认策略保留Windows强制文件保护、基础资源设置，选用DSH兼容规则。默认`host`网络不会启用代理、TLS检查、PII检查或出站内容过滤

## 升级、重启与更新器的退出 {#使用与更新}

从DSH更新插件包，版本跟随FinSAFE稳定版。受保护Host可以向已有的普通更新器发送固定请求，准备选定的原生版本，但不能从沙箱内启动普通更新器。更新器复用DSH选定的Node，每个插件版本只暂存一次脚本和依赖，不复制或下载另一个Node，也不会在每次激活时重新计算所有文件的哈希

更新器跨插件版本复用，不按包或协议版本拒绝连接。只有普通启动阶段能恢复不可用的更新器：终止并关闭旧的命名Job后，启动一个替代更新器。运行期间的Host绑定失败会保留实际错误

| 操作 | Main、更新器和任务怎样变化 |
| --- | --- |
| 选择**重启DSH** | 更新器停止旧Main，经AppSeam调用`finsafe app launch dsh-desktop`启动准备好的替代Main。更新器保留原Job，把退出等待切到新Main。这一步不安装、不授权，也不等待新Host绑定。重开后看当前Host的token |
| Main独立退出 | 更新器对Main进程句柄的等待结束，更新器退出并关闭自己的Job。安装随更新器停止；已经受理的原生授权独立继续 |
| 更新器退出或恢复 | DSH始终在更新器Job外，包裹启动也不继承这个Job。更新器退出或恢复不会结束DSH。FinSAFE不重载Host |
| DSH要求先删包再安装 | 移除插件包不会结束更新器的生命周期，也不会调用原生卸载；原生运行时和授权仍保留 |

插件不支持在这个流程中更改FinSAFE ID。轮询只读状态，不发起授权或包裹。查看当前Host的token时，以同一状态页中该Host的结果为准。下载或升级是否就绪另行显示

## 停用与卸载

在DSH中停用或移除插件包。更新器可用时，只恢复AppSeam管理的Desktop sandbox字段；pnpm的storeDir绑定会保留。如果用户后来改了同一字段，或清理时更新器不可用，会返回错误，原覆盖值可能保留。没有自动崩溃恢复

受保护启动前会关闭profile配置热加载（HMR），保存停用状态时继续关闭。移除仍启用的FinShield包时，先启用HMR，再执行DSH移除操作。没有HMR时，保存的插件和配置变更要等重启才会生效。退出并重开DSH会改变后续激活，已运行的Host仍在AppContainer

删除插件包会留下原生文件、下载、日志、备份和授权。要删除原生实例，运行该目录的`finsafe-uninstall.exe`，或在Windows“已安装的应用”中选择对应条目。卸载只处理所选实例拥有的文件和安装记录，保留Effective配置、其他用户文件、DSH账号和会话

原生卸载通过定向unprepare撤销安装目录、配置和原用户对应的FinSAFE ID授权。两个目录使用同一用户和安全域ID时共享授权，撤销对两者都生效；不同ID仍独立。卸载不会清理SYSTEM下的所有ID，也不会把Service转给其他运行时。个人版默认配置、更新配置路径和快捷方式名称保持原样。见[架构中的更新与移除](DESIGN.md#updates-and-removal)

## 开发者如何选择验收入口 {#本地开发与验收}

| 要检查什么 | 入口与观察对象 |
| --- | --- |
| 模块代码 | 在测试profile中用`--patch`和模块绝对路径，或链接本地包目录，检查加载和模块行为。调试不需要本地市场 |
| Desktop集成 | 从准备好的DSH源码环境运行Desktop开发入口，检查开发应用中的Main、Host和Renderer |
| 构建后的包 | 从Desktop插件管理器安装预构建的`.tgz`，检查归档内容、激活和移除 |
| 市场更新 | 在预期分发来源的索引中放入两个不可变的已发布版本，通过Desktop检查发现版本、更新按钮和替换结果 |

```mermaid
flowchart LR
    A[选择验证目标] --> B[源码调试]
    A --> C[插件包生命周期验收]
    A --> D[市场更新验收]
```

### 源码调试

在准备好的DSH源码仓库和单独的测试home/profile中，使用overlay插入小型模块，模块路径写绝对路径

```powershell
pnpm dsh web --patch C:/work/my-plugin/dev.patch.yml
```

Desktop使用保留的`desktop` profile，包操作通过Desktop插件管理器进行。开发入口为

```powershell
pnpm run dev:desktop
```

命令构建Desktop组件，在`apps/desktop/.desktop-build/development/`下使用独立的home、project和Electron浏览器数据目录。改代码后先构建，再选择Reload Page或Restart App and Host；这两个菜单不会构建代码。不要为调试重新打开HMR以跳过FinShield启动要求。Web或CLI里成功加载后，仍要在Desktop检查Host的AppContainer身份

### 插件包验收

先构建客户端、策略和解析器，公共Node SDK的个人版DLL单独构建并随SDK打包。`npm pack`不会生成这些文件。在构建后的包目录执行

```powershell
npm pack --ignore-scripts --pack-destination C:/work/artifacts
```

在**插件 → 添加插件 → 安装第三方插件**填入`.tgz`绝对路径。依次检查安装、激活、重启、停用和移除，记录插件版本及Host原生token。目录链接不能检查压缩包是否缺文件；安装第二个本地包也不会经过市场更新按钮

未发布的插件需要对应版本的原生安装器、有效的下载元数据和校验值。测试下载来源只用于选定的测试profile，写入暂存产物，不能静默换成公开版本。插件依赖`@finogeeks2026/finsafe-sdk`，其中带公共DLL、固定版本的Koffi和Windows x64原生扩展。插件本身不构建Rust或专用DLL，也不依赖DSH安装中的Koffi。更新器暂存整个SDK包，仍使用原来的Node。发布前测试自有SDK归档时，使用测试包管理器的override，不改已发布的依赖声明

**检查插件介绍页**。页面跟随DSH主题和语言。`meta.detail`选择`detail/`里的本地化介绍；发现页在安装前、启用时和卸载后都显示原生Markdown和288×81测评动图。启用的防护页隐藏重复介绍。四项安全内容分两列，授权标题单行，同一字体使用14px和18px两档。说明链接打开[Agent安全测评](https://safety.finaios.ai/agents/dsh/zh-CN)，品牌图打开[FinShield官网](https://finaios.ai/zh-hans/products/finshield/)。直接在产品页查看授权、重启和保护状态，没有单独的检查页

### 市场更新验收

DSH索引通过Git提交和包子目录定位版本。两个版本使用同一仓库和子目录，各自固定完整提交，包含构建后的运行文件。用DSH的索引解析器检查索引。开始前核对包、原生安装器的实际地址和提交：本地索引只提供目录，安装内容仍可能来自远端。内部本地市场验收工具不随公开插件包提供

使用Desktop插件管理器安装发布版A，查看Host保护状态，再点击更新到发布版B。核对插件版本、实际保护和移除结果，分别记录插件与原生组件的版本，并保留两个已安装版本的包来源及元数据。Git传输与原生安装需要各自的实际结果

## 构建、发布与验证

有FinSAFE运行时源码权限的维护者先通过产品入口构建并发布SDK，再构建DSH插件。[英文版的命令](OPERATIONS.md#build-publication-and-verification)需要相应源码检出。公开仓库提供发布产物。策略通过`finsafe config resolve`生成，策略生成与测试环境需要Python和PyYAML

原生安装器使用发布流程指定的公开镜像（COS或CDN）。插件读取所选版本的元数据，安装前校验SHA-256。如果通道不可用，会转到GitHub下载同版本安装器，再次校验；元数据或校验值错误会停止安装。插件包来源另行管理

已发布的Windows产物位于[公开仓库](https://github.com/finogeeks/finsafe/tree/main/integrations/dsh/windows)。产品发布同步已构建的运行文件、配置、版本元数据及必要的许可声明。DSH包根README随上游实现维护，并将同版内容同步到公有Git和npm；旧Windows README路径保留根目录兼容入口。独立网站和用户指南仍在本公有库维护，同步时保留。[自定义DSH索引](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/index.json)为每版固定公开Git提交和包子目录，记录原始FinSAFE源码提交。将该URL添加为自定义插件索引。发布索引与市场上架验收是不同的步骤。

`LICENSE.rtf`和[第三方声明](../THIRD-PARTY-NOTICES.md)随插件交付。原生安装器带运行时声明，AppSeam带pnpm元数据读取器和对应声明，无需解压依赖

> **限制**
>
> 适配器、实例、策略和索引自动检查只覆盖各自的组件。安装、升级和移除、跨账号授权、原会话保留、浏览器布局、远程Git安装，需要在对应环境验收。旧shared安全域原型和Desktop Channel的结果没有测到独立安全域包、Node更新器的新IPC及真实安装生命周期。见[生命周期检查记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md#lifecycle-checks)与[已公开的启动风险](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md#startup-risks)
