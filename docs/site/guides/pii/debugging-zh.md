---
pageType: task
---

<a id="用本地-html-调试插件"></a>

# Agent PII 调试：本机工作台与规则对照

<a id="调试指南"></a>

[English](debugging.md)

在Windows x64上调试Agent PII插件时，用FinShield本地工作台把合成文本发给检测器EXE，修改脱敏规则，重新编译后再发相同输入，对照命中与替换预览。准备stable Rust和MSVC编译工具，可使用自己的编辑器。以下命令都在公开开发包`pii-plugins/`目录运行。

## 对外目录包含什么

```text
pii-plugins/
  protocol/                 插件请求、响应与校验
  sdk/                      Rust SDK 与 IPC 客户端
  devtool/                  独立命令行和 HTML 测试工具
  start-workbench.cmd        双击：编译、启动服务并打开浏览器
  examples/redactor/        身份证检测、脱敏示例
  examples/employee/        只返回检测结果的示例
  fixtures/                 合成测试数据
  docs/                     本文、协议和集成说明
  scripts/verify.py          独立验证入口
```

整个目录可单独复制。[release.json](../release.json)列出配套产品版本和源码修订。Cargo通过本地路径使用随包SDK，启动工作台不需要另装SDK crate、预编译工具、FinSAFE、DSH或WorkBuddy，也不调用模型

<a id="1-编译并打开页面"></a>

**1 编译并打开工作台**

双击开发包根目录的**start-workbench.cmd**，或运行：

```powershell
.\start-workbench.cmd
```

脚本用Windows自带的PowerShell编译、启动开发宿主，等网页响应后打开默认浏览器，无需Python或额外的PowerShell版本。首次构建可能需要几分钟。保留启动窗口，构建失败时窗口会留下错误供查看。也可手动运行：

```powershell
cargo build --workspace --locked
cargo run -p finshield-pii-dev -- ui --project .\examples\redactor --timeout-ms 12000
```

在启动脚本的电脑上打开本次终端打印的`http://127.0.0.1:端口/`。开发宿主提供页面并启动插件EXE。在输入框中填入：

```text
我的身份证号是11010119900101123X。
```

点击**Send to plugin**。页面通过IPC把输入发给EXE，**Findings and edits**显示实际检测结果和整段替换文本，预览应为：

```text
我的身份证号是110XXX123X。
```

<a id="2-改代码再编译再试"></a>

**2 修改规则并重发**

在`examples/redactor/src/main.rs`中把`Redactor::new(3, 4)`改为`new(0, 4)`。界面保留输入，不会自动重发。点击**Rebuild and restart**，宿主先停止旧EXE解除Windows的文件锁，再调用Cargo并显示新进程号。点击**Send to plugin**，同一句应变成`我的身份证号是XXX123X。`。要保留前六位和后四位可用`new(6, 4)`；改回`new(3, 4)`，重建并重发可恢复示例结果

要改检测算法，编辑`examples/redactor/src/lib.rs`。构建错误看终端，IPC、处理或超时错误看页面。`--timeout-ms`控制本次开发调用的等待时间，超时会结束该会话。**Stop plugin**只停止插件，仍可从页面重建并重启。关闭宿主终端或按Ctrl+C结束服务，正常退出会清理本次启动的运行记录与进程

<a id="3-使用自己的项目或-exe"></a>

**3 测试自己的项目或EXE**

下面两种启动方式任选其一，将路径换成自己的Cargo项目或已有EXE：

```powershell
.\start-workbench.cmd -Project 'C:\Projects\my-plugin'
.\start-workbench.cmd -Executable 'C:\Plugins\my-plugin.exe'
```

等价的开发工具命令为：

```powershell
cargo run -p finshield-pii-dev -- ui --project C:\Projects\my-plugin --timeout-ms 12000
cargo run -p finshield-pii-dev -- ui --exe C:\Plugins\my-plugin.exe --timeout-ms 12000
```

项目模式由Cargo编译并从产物信息中定位EXE，多个二进制目标用`--bin NAME`指定。EXE模式重启时只重新运行该文件，需自行编译。要从命令行只发送一次，可运行`cargo run -p finshield-pii-dev -- run --project .\examples\redactor --text "My ID is 11010119900101123X." --timeout-ms 12000`

<a id="4-什么时候算这一步完成"></a>

**4 检查输出和进程**

在同一段中文中放入两个合成号码，检查两处均被替换且上下文保留。再发送普通文本，检查原样返回。停止并重启一次，确认旧进程已退出。要连同命令行、页面、重建与清理一起检查，需另备Python 3.11或更新版本，并用同一解释器运行`python -m pip install PyYAML`。然后运行：

```powershell
cargo test -p finsafe-pii-redactor --lib --locked
python scripts/verify.py --dry-run
python scripts/verify.py
python scripts/verify.py --export
```

`--dry-run`列出检查，`--export`只复制本开发包到仓库外再构建和测试。本地预览符合预期后，再按[产品接入](integration-zh.md)检查接收端。用户和工具文本字段见[协议v1](protocol.md)

<a id="已验证的本地循环"></a>

> **限制**
>
> - 示例检查18位格式，不校验日期或校验码，也不匹配15位号码。[本地调试记录](https://github.com/finogeeks/finsafe/blob/ac4f941/pii-plugins/docs/debugging-zh.md#已验证的本地循环)保留了重建、导出、浏览器和清理结果
> - 工作台最多接受64KiB请求头，超出返回HTTP 431。浏览器跨本机端口共享Cookie，旧版本可能返回`{"error":"header limit"}`。修复后无需清Cookie；终端只记录请求头大小
