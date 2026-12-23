# FinShield for Hermes Desktop

[简体中文](#简体中文)

FinShield protects the execution Host of Hermes Desktop with Windows AppContainer. The desktop window stays outside AppContainer and connects to that Host.

The plugin supports Windows x64 and requires Hermes `>=0.23.1`. See [plugin.yaml](plugin.yaml) for the plugin version at the selected Git revision. Catalog admission is pending maintainer review.

| Git source field | Value |
| --- | --- |
| Repository | `https://github.com/finogeeks/finsafe.git` |
| Subdirectory | `integrations/hermes/windows` |
| Revision | Select the release version in the [package history](https://github.com/finogeeks/finsafe/commits/main/integrations/hermes/windows) and use its full commit SHA |

The Git package contains the Desktop entry and runtime source. On first startup, it downloads the matching FinShield SDK from the official npm registry and checks the archive against the SHA-256 pinned in the package. Download or verification failures appear as errors. The plugin page shows preparation, authorization and protection status.

### Downloads, permissions and local activity

- SDK downloads use `registry.npmjs.org`. Native installer downloads use the versioned `finogeeks/finsafe` GitHub release and Finogeeks' Tencent COS distribution endpoint (`temp-1251849568.cos.ap-guangzhou.myqcloud.com`). The catalog package fixes the installer version and SHA-256 in its reviewed source. Installer bytes must match that pin and the release checksums.
- The plugin uses Python, the Node.js runtime managed by Hermes and `tar` to start local management and prepare the runtime. Windows can request administrator authorization to install native components and configure isolation.
- It reads the selected Hermes profile settings, installation and update records, process metadata and protection status. It writes runtime caches and diagnostic logs under the user's FinSAFE local application data, and uses the selected FinShield installation and configuration directories.
- Local management runs in a background process. Its Node bridge inherits only declared Windows runtime variables, excluding model API keys and Hermes session tokens. The protected Host can continue running after the desktop window closes. The plugin does not request model API keys, read credential stores, or send telemetry.

Network access control requires [FinShield Personal](https://github.com/finogeeks/finsafe/releases). Configure it in the Personal edition; the plugin does not support it yet.

Hermes Desktop sends startup and status requests to the Host through the public plugin REST API. The ordinary Host must be running to start the background manager. If the request fails, Hermes reports the error and Desktop startup continues.

With the plugin enabled, a normal Hermes launch currently closes and reopens the desktop window once to connect it to the protected Host. Save your work before choosing **Protect this profile**. Removing the plugin retains the native installation, configuration and authorization.

Use Hermes to check for and install plugin updates. The FinShield page cannot currently show whether a plugin update is available.

For standalone use, follow [Connect Hermes Desktop](https://github.com/finogeeks/finsafe/blob/main/docs/en/agents/hermes.md). Native downloads are on the [release page](https://github.com/finogeeks/finsafe/releases).

## 简体中文

FinShield 使用 Windows AppContainer 保护 Hermes Desktop 的执行 Host。桌面窗口在 AppContainer 外运行，并连接到受保护的 Host。

插件支持 Windows x64，要求 Hermes `>=0.23.1`。所选 Git 提交对应的插件版本见 [plugin.yaml](plugin.yaml)。插件目录收录等待维护者审核。

| Git 来源字段 | 值 |
| --- | --- |
| 仓库 | `https://github.com/finogeeks/finsafe.git` |
| 子目录 | `integrations/hermes/windows` |
| 提交 | 在[插件提交记录](https://github.com/finogeeks/finsafe/commits/main/integrations/hermes/windows)中选择对应版本，使用其完整提交 SHA |

Git 插件包包含 Desktop 入口和运行源码。首次启动时，从官方 npm 仓库下载匹配版本的 FinShield SDK，并用插件包中固定的 SHA-256 校验。下载或校验失败会显示错误。插件页面会显示准备、授权和保护状态。

### 下载、权限与本地操作

- SDK 从 `registry.npmjs.org` 下载。原生安装包从 `finogeeks/finsafe` 的对应版本 GitHub Release 和凡泰的腾讯云 COS 分发地址（`temp-1251849568.cos.ap-guangzhou.myqcloud.com`）下载。目录包在已审核的源码中固定安装包版本和 SHA-256；下载内容必须同时符合这个固定值和发行版校验和。
- 插件使用 Python、Hermes 管理的 Node.js 运行环境和 `tar` 启动本地管理组件并准备运行环境。安装原生组件和配置隔离时，Windows 可能请求管理员授权。
- 插件读取所选 Hermes 配置、安装与更新记录、进程信息和防护状态。运行缓存和诊断日志写入用户的 FinSAFE 本地应用数据目录，并使用所选 FinShield 安装和配置目录。
- 本地管理组件在后台进程中运行。其 Node bridge 只继承已声明的 Windows 运行变量，不继承模型 API 密钥和 Hermes 会话令牌。关闭桌面窗口后，受保护的 Host 可以继续运行。插件不索取模型 API 密钥，不读取凭据存储，也不发送遥测数据。

网络访问控制需要下载 [FinShield 个人版](https://github.com/finogeeks/finsafe/releases)，并在个人版中配置使用，插件暂不支持。

Hermes Desktop 通过公开的插件 REST API 向 Host 发送启动请求和状态查询。普通 Host 必须处于运行状态，才能启动后台管理组件。如果请求失败，Hermes 会报告错误，桌面应用会继续启动。

启用插件后，每次普通启动 Hermes 时，桌面窗口目前会关闭并重新打开一次，以连接受保护的 Host。选择**保护当前配置**前请保存工作。移除插件会保留原生安装、配置和授权。

请在 Hermes 中检查并安装插件更新。FinShield 页面目前无法显示是否有可用的插件更新。

需要独立客户端接入时，参阅[接入 Hermes Desktop](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/agents/hermes.md)。原生安装包见[发行版页面](https://github.com/finogeeks/finsafe/releases)。
