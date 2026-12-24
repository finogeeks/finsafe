---
pageType: capability
---

<a id="windows-桌面交互与-job-ui"></a>

# Agent 剪贴板限制：Windows Job UI 与桌面交互

<a id="windows桌面交互与job-ui"></a>

[English](../../en/architecture/windows-job-ui.md)

FinShield用Windows Job UI分别控制Agent的剪贴板读取和写入，文件权限另由文件规则管理。在AppContainer中，Agent可以获准写入报表，却没有权限读取剪贴板或修改鼠标设置。带分组UI选项的`run`和`self-confine`入口支持这些设置，具体选项见本机版本的命令帮助。

<a id="job-object-与-ui-限制的关系"></a>

## 哪些进程使用同一组限制

Windows 的 Job Object 用来给进程分组，并可施加生命周期、资源和 UI 限制。查看进程属于哪个 Job 后，还要核对这个 Job 实际启用了哪些 UI 限制。桌面插件可能为了输入法或窗口共享显式传入兼容选项，实际权限以插件的配置为准。

<a id="每类限制分别解决什么问题"></a>

## 每组限制管哪些操作

| 类别 | 对进程有什么影响 |
| --- | --- |
| 剪贴板 | 读取剪贴板和向剪贴板写入内容分别控制。它们按进程限制，不会在用户每次点击时询问 |
| 外部USER句柄 | 限制使用Job外进程拥有的USER对象，影响有关窗口消息和钩子。文件、进程和管道使用不同的句柄 |
| 全局原子表 | 限制通过Windows全局原子表交换信息。其他进程间通信需要分别检查 |
| 桌面与会话 | 限制相应的桌面创建、切换和退出会话操作。进程的初始桌面另有启动选项 |
| 系统参数与显示设置 | 限制修改相应系统参数和显示配置。访问其他设置、注册表或设备接口取决于各自的权限 |
| 输入法与注入 | 在支持的Windows构建上限制对应操作。键盘读取、模拟输入和注入还有不同路径 |

单个API能否成功，还取决于AppContainer、目标对象的访问控制列表（ACL）和Windows完整性边界。见[Microsoft的Job UI说明](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_basic_ui_restrictions)

<a id="默认值与兼容性怎样配合"></a>

## 怎样给GUI程序开放所需操作

上述CLI入口在省略UI选项时启用主机支持的限制。只调整有需要的一组。`--windows-desktop`单独选择初始桌面，默认值为`isolated`

| 选项 | 启动后有什么变化 |
| --- | --- |
| `--windows-ui-clipboard read` | 移除剪贴板读限制，保留写限制 |
| `--windows-ui-isolation desktop` | 允许相应的USER对象与原子表共享，不会改变初始桌面 |
| `--windows-desktop inherit` | 让进程继承初始桌面，其他UI限制仍按原配置执行 |
| 一组设为`allow` | 只移除这组Job UI限制。AppContainer、UIPI或对象ACL拒绝的访问仍会被拒绝 |

需要窗口共享、复制粘贴或输入法时，接入方要明确传入所需选项，并说明放开的操作。完整取值见[CLI如何表达UI权限](../protection/windows-security.md#cli-如何表达-ui-权限)

<a id="windows-版本会怎样影响结果"></a>

## Windows构建如何影响启动

FinShield从Windows构建`22621`开始启用输入法相关限制，从`26100`开始启用注入相关限制。在不支持的主机上显式请求对应的`deny`会得到启动错误。请保留原始错误，别把限制改弱后当成原配置启动成功

```mermaid
flowchart LR
    A[接收启动选项] --> B[解析各组默认值]
    B --> C[检查 Windows 支持]
    C --> D[应用有效 Job UI 限制]
    D --> E[启动受保护进程]
```

UI选项在创建新Job时生效。已经进入外层受保护运行的嵌套调用沿用外层配置，即使内层指定更严格的限制也不会重新配置外层Job。对比两台机器时，记录Windows构建、请求的选项和实际有效的限制；单看数字掩码容易遗漏主机差异

<a id="如何验证实际交互"></a>

## 怎样验证剪贴板和外部窗口

使用可丢弃的测试程序和自己的测试窗口，记录FinShield、测试程序和Windows版本、构建及执行入口。如果输出包含`windows_job_ui_limits`，把它和选项、实际操作结果一起保存

| 操作 | 在哪里看结果 |
| --- | --- |
| 读取剪贴板 | 从宿主写入独特的合成文本，在受保护进程中读取，保存API返回值和读到的内容 |
| 写入剪贴板 | 从受保护进程写入另一段文本，再由独立宿主读取。这样能分别判断读和写是否获准 |
| 操作外部窗口 | 对自建的宿主窗口执行具体操作，记录API返回值，并在宿主窗口观察实际效果 |
| 检查Agent兼容性 | 在最终使用的Agent版本中测试输入、复制粘贴、正常任务和退出，记下Agent版本。独立程序只测到它执行的操作 |

没有可见变化时，先核对程序是否运行、输入是否正确、依赖是否齐全。文件拒绝日志不会完整记录Job UI操作，要保留程序的实际返回结果。见[权限验证](../protection/verify.md#验证授权范围)和[兼容矩阵](../agents/compatibility.md)

<a id="哪些结论仍需单独证明"></a>

## 屏幕读取还受什么限制

> **限制**
>
> 现有Job UI掩码不会阻止同一桌面上的`GetDC(NULL)`屏幕读取。启动时使用私有桌面，也不能据此断定所有桌面访问、线程、输入或进程间通信都已隔离。各项操作的条件见[Windows系统与桌面防护](../protection/windows-security.md)和[平台记录](../reference/platform-records.md)
