---
pageType: task
---

# AI 辅助集成：给编程助手任务与验证要求

<a id="使用ai完成集成"></a>

[English](../../en/development/ai-integration.md)

用AI辅助集成FinShield时，先把操作系统、FinShield与Agent版本、目标应用和已有配置交给编程助手，让它阅读对应的公开指南后再给出步骤。可复制下方提示；执行后，用文件读写这类真实操作核对配置是否生效。

## 交给AI的文档

先给[中文文档索引](https://finshield.finogeeks.club/zh-CN/llms.txt)，再按任务读单页。给工具的链接用完整的站点URL，这样链接还带着所在页面的上下文

| 入口 | 用途 |
| --- | --- |
| [语言入口](https://finshield.finogeeks.club/llms.txt) | 用它选择中文或英文 |
| [开发主题索引](https://finshield.finogeeks.club/zh-CN/development/llms.txt) | 用它按集成任务挑选文档 |
| [中文全文](https://finshield.finogeeks.club/zh-CN/llms-full.txt) | 离线阅读或批量处理时读取它 |
| [机器可读目录](https://finshield.finogeeks.club/docs.json) | 用它为工具选择文档URL |

这些入口跟着对应的网站版本一起发布。某个入口打不开时，改用打得开的索引或单页Markdown，并记下缺了哪一份。长任务按需要读取，不要把无关平台的全文一起交给AI

全文包里是当前文档的正文。历史快照只列出来源链接。图片和外链仍然要有网络才能打开

机器目录写明语言、页面摘要、内容类别、规范网页和对应的Markdown。独立图解没有Markdown时，这个字段是`null`

## 先确认平台、版本和支持状态

**1 把环境写清楚**

写上操作系统、架构、FinShield版本和Agent版本。写上形态是CLI、桌面还是插件。再写上要做的任务，以及现有的配置入口

**2 让AI先读兼容范围**

让它先读[兼容范围的Markdown](https://finshield.finogeeks.club/zh-CN/agents/compatibility.md)，分清已发布、测试版、测评验证和仅有示例

**3 先确认配置，再套用Windows CLI的结果**

Windows CLI的结果不会自动用到桌面版、IDE或Linux、macOS。Windows CLI示例还要有一份已经准备好的有效配置。不知道配置路径时，先看[Windows CLI接入示例](integration-cli-example.md#准备并启动)

当前公开指南没有一套能用于每一次安装的配置查询或新建流程。配置路径还不知道时，不要让AI用猜出来的路径把步骤补上

## 把任务提示交给AI

把方括号里的内容换成你的环境后再用。这条提示先给出可以检查的方案。后面真的执行时，仍要遵守你已经给出的权限，以及产品正常的授权流程

```text
请帮助我接入 FinShield。
环境：[操作系统/架构]；FinShield：[版本]；Agent/应用：[名称、版本、形态]。
目标：[具体任务]。配置目标：[已有受支持配置入口；不含密钥；未知时写“未取得”]。

先读取：
https://finshield.finogeeks.club/zh-CN/llms.txt
https://finshield.finogeeks.club/zh-CN/agents/compatibility.md
https://finshield.finogeeks.club/zh-CN/development/integration-guide.md
https://finshield.finogeeks.club/zh-CN/reference/cli-configuration.md

按文档选择匹配入口，列出前置条件、版本范围及证据来源。
给出最小步骤、需替换的路径、允许/拒绝测试和收尾方法。
配置尚未取得时，列出缺少的信息与求助入口，不把占位路径当成可执行配置。
将未执行步骤、实际结果和缺少的条件分别记录。
不要猜测接口、扩大权限或绕过正常授权；需要权限时说明操作和范围。
```

## 核对AI给出的结果

- 按[Windows CLI接入示例](integration-cli-example.md)核对真实的EXE、选定的配置和执行进程
- 使用已经准备好的有效配置。配置文件在，或查询的退出码是0，都还要看`prepare check`的`result`是不是`same`
- 在专用测试目录里核对三件事：允许的写入成功，只读目录里的修改被拒绝，禁止读取被拒绝
- 保存原始错误，并单独查看文件现在的状态
- 模型口头说不能做、路径不存在或启动失败，都不算拦住了。要看工具返回和文件内容
- 文件核对只说明文件权限。要确认Inspector或PII，另读[Inspector的Markdown](https://finshield.finogeeks.club/zh-CN/architecture/inspector.md)，并核对真实请求有没有走那条路径

## 哪些材料适合交给AI

使用合成文本和脱敏后的诊断。不要把真实客户数据、密钥或敏感对话放进提示。公开技术资料讲的是受支持的接入

企业部署、管理接口和授权操作按项目交付。需要这些能力时，通过[企业方案](https://finshield.finogeeks.club/zh-CN/enterprise/)联系并确认范围。升级之后，重新核对适用版本，并重做和这次接入有关的验证

AI引用了文档之后，你仍要确认它生成的命令已经跑成功
