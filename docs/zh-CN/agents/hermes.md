<a id="hermes-desktop"></a>

# Hermes 桌面接入（Windows）

[English](../../en/agents/hermes.md)

开始使用 Hermes 前，先完成 [Windows 安装与权限准备](../getting-started/install.md#windows)。

Windows x64 用户先单独安装 Hermes Desktop，再按上文安装并准备独立 FinShield。辅助控制台与悬浮控件可发现已注册的 MSIX 和源码安装的 Hermes Desktop。确认所选程序与原生配置后，通过 FinShield 的安全启动入口运行；后续可用“打开”返回已有桌面实例。

FinShield 将执行 Host 放入 AppContainer，普通桌面连接该 Host；桌面界面本身仍在 AppContainer 外。直接启动 Hermes 是另一条入口，不能据此认定已受保护。该桌面启动方式无需安装实验性的 Hermes FinShield 插件。按[验证授权范围](../protection/verify.md#验证授权范围)检查允许与拒绝两种文件操作。

macOS／Linux 的 Hermes CLI 请使用当前发行版的命令行帮助和策略示例，勿套用 Windows 桌面步骤。
