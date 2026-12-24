---
pageType: capability
---

# Agent PII 开发：Windows 检测与脱敏插件

<a id="开发包"></a>

[English](README.md)

<a id="finshield-pii-插件开发包"></a>

在Windows x64上开发Agent PII检测或脱敏插件，可用FinShield PII SDK把检测逻辑写成普通EXE。FinShield选择模型请求中的当前文本，经本地命名管道交给回调。EXE在AppContainer外运行，返回命中位置和可选替换文本；FinShield按策略决定是否转发。

**许可：** FinShield 个人版按其产品条款免费使用。基于本开发包开发的插件，
如用于商业用途，必须事先取得凡泰极客的书面许可。个人版免费使用不代表
获得插件商用授权。完整条款见 [LICENSE](LICENSE)；授权联系：
[contact@finogeeks.com](mailto:contact@finogeeks.com)。

## 在本机看插件返回什么

开发包是独立的Rust workspace，可复制到其他目录。安装stable Rust、MSVC编译工具并允许Cargo下载锁定的依赖。双击**start-workbench.cmd**，也可以在开发包目录运行：

~~~powershell
.\start-workbench.cmd
~~~

脚本用Windows自带的PowerShell编译开发工具和身份证示例，启动本机服务，确认页面能响应后打开浏览器。首次编译可能要几分钟。启动器无需Python、PowerShell 7、FinSAFE、DSH、WorkBuddy或私有源码。测试自己的Cargo项目或已有EXE，用以下参数：

~~~powershell
.\start-workbench.cmd -Project 'C:\Projects\my-plugin'
.\start-workbench.cmd -Executable 'C:\Plugins\my-plugin.exe'
~~~

手动构建和测试时，可运行：

~~~powershell
cargo build --workspace --locked
cargo test --workspace --all-targets --locked
.\target\debug\finshield-pii-dev.exe run --project .\examples\employee --text "Employee ACME-1234"
.\target\debug\finshield-pii-dev.exe ui --project .\examples\redactor
~~~

打开工具打印的回环地址，发送合成文本。页面把一条用户消息包装成插件请求，显示真实EXE返回的检测结果和改写预览。示例按ASCII边界匹配18位身份证格式，不校验日期或校验码，也不支持15位号码。`Redactor::new(3, 4)`把`11010119900101123X`改成`110XXX123X`；`new(0, 4)`只留后4位，`new(6, 4)`保留更长的前缀

## 写回调，区分无命中和失败

复制`examples/employee`做纯检测，或用`examples/redactor`同时返回改写结果。将Cargo.toml中的SDK路径指向开发包的`sdk`目录，在`src/lib.rs`写回调，由`main`调用`serve`。模型或匹配器在此之前加载一次。选已有EXE用`--exe`，用`--project`构建项目时，工具通过Cargo元数据找到实际产物；多个二进制目标用`--bin`指定

`Finding`引用已提供的片段ID、有限长度的ASCII类别（如`acme.employee_id`）、原文UTF-8字节区间`[start, end)`及0至1的置信度，无需由操作者登记类别。`Edit`返回整个片段的替换文本，不返回修改时保留原文。检查成功且无命中或改写时返回`Output::default()`；检查失败返回`Err(())`。panic会结束插件进程。历史消息、请求头、目标与外围JSON由宿主管理。[协议v1](docs/protocol-zh.md)列出当前用户消息、工具结果、参数及复杂Messages的改写限制。宿主提供`--socket`，SDK处理分帧，插件作者无需构造管道名

## 修改后对比输出

改好代码后，在页面选**Rebuild and restart**。工具先停止原EXE，再构建并显示新进程PID。重新发送同一文本比较结果，原请求不会自动重放。关闭终端或按Ctrl+C结束服务及其管理的进程树。编辑器和调试器由开发者自选，逐步操作见[本机调试](docs/debugging-zh.md)

## 把同一个EXE交给产品

个人版包含插件宿主，第三方EXE单独分发，开发工具无需随产品运行。将release EXE、[完整网络YAML](examples/redactor/network-policy.example.yaml)及[应用脚本](examples/redactor/apply_network_policy.py)放在固定目录。脚本需Python和PyYAML。它解析相邻EXE的绝对路径，备份candidate和effective，替换candidate的`policy.network`，调用FinSAFE原有接口生成effective，再刷新Inspector。模板包含代理、TLS检查、允许目标、内容限制和留存设置。脚本遇错停止，不手改effective、重试、回退或授权。原网络权限范围不变时，插件配置本身不改变Windows权限授权摘要；新开TLS检查或扩大范围可能需要授权。见[脱敏插件接入步骤](examples/redactor/README-zh.md)

FinShield只选择`plugins`的第一项，忽略后续项，不为它们启动worker或EXE。`detector: pii`使用内置类别，`detector: external`使用外部EXE。两者按第一项的`on_finding`处理命中：告警允许转发，询问等待界面决定，阻止或拒绝审批则停止转发。外部项还需指定`executable`，可设置`timeout_ms`（默认2000毫秒，范围100至12000毫秒，含启动与IPC）和`allow_rewrite`（默认false）。每个外部进程受单进程、768 MiB及调用和队列上限约束。未配置外部检测器时，不会创建插件EXE或管道

两种检测器都在解压后检查文本；允许改写和转发时才回填有效修改，再按原Content-Encoding编码。原请求为gzip时，即使没有改写也按gzip重压，编码失败返回HTTP错误。内置检测器的既有请求处理方式保留。核对实际发送的字节，见[合成请求与接收端](docs/integration-zh.md)

## 单独验证开发包

验证脚本需要Python 3.11+和PyYAML来读取示例网络配置：

~~~powershell
python -m pip install PyYAML
python scripts/verify.py --dry-run
python scripts/verify.py --export
~~~

`--export`只将开发包复制到仓库外的临时目录，在那里构建、测试并检查依赖、两个EXE、CLI与项目模式、页面请求、重建和进程清理。允许下载注册表依赖，不向仓库或注册表发布。正式发行时，公开仓库同步开发包中纳入Git的文件。`release.json`记录配套产品版本与源码版本，协议版本独立管理

> **限制**　本机页面只显示插件结果及预览。要确认产品是否转发，需核对对应请求的接收端记录；实际Agent还要使用同一条被检查的请求路径。见[带日期的PII交付记录](/zh-CN/reference/pii-delivery-2026-12-07.html#trials)
