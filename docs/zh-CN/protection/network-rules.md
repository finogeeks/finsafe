---
pageType: task
---

<a id="网站与请求规则"></a>

# Agent 请求过滤：网站与上传规则

[English](../../en/protection/network-rules.md)

FinShield 的 Agent 请求过滤在受支持的路径上限制 HTTP 方法与正文大小。目标访问权限要单独配置，再用自有接收端对照允许的请求与应被拒绝的提交。允许的请求仍可能携带数据。

各入口现在能限制哪些目标，见[先选择平台与入口](network-pii.md#先选择平台与入口)

## 哪些网站会被阻止 {#哪些网站会被阻止}

| 当前设置 | 访问结果 |
| --- | --- |
| 插件默认`mode: host` | 没有FinShield的网站拒绝清单。主机防火墙、企业网络或网站自己仍可能拒绝 |
| 支持的代理配置限制了目标 | 按允许的目标检查。范围外的目的地，在实际验证里会被拒绝 |
| PII示例的`endpoints: ["*.*"]` | 范围很宽，不是只允许模型服务 |
| 目标已经允许 | 只是目的地许可。上传和模型请求的内容还要另查 |
| 搜索页、重定向、下载、API或CDN换了主机名 | 每个实际目的地都要核对。允许一个网页地址，后面的请求还要再看 |

没有按危险网站、网盘、社交网站分好的拦截清单，公开说明也没有写全`endpoints`对裸域名、子域名、IP、端口、路径的匹配。先核对这个版本，再测实际目的地

**1 列出必须能连的地址**

写下模型、代码仓库和API的主机名。已有的范围更窄时保留它，不要换成`"*.*"`

**2 用这个产品支持的入口写入**

Linux和macOS旧版CLI策略是另一种格式，不要直接贴进Windows Candidate

**3 各测一次**

允许的目标要能到达。范围外的目标要被拒绝。在macOS和Linux上，可以先确认网络开关本身有效，见[在macOS或Linux检查网络开关](network-check-unix.md)

## 写入HTTP请求规则

`network.request_rules`已在策略编译器和HTTP、HTTPS请求路径里实现。它限制HTTP方法和正文大小，与PII分开。不写这个对象时，流量和TLS保持原样，不会自动改成只许GET和HEAD，也不会自动解密TLS

2026年12月7日核对的交付情况：

- **Windows 0.11.87：** 用于公开发布的源码已经包含这项实现。源码里有，不等于安装后的路由和完整的Agent任务已经验收
- **Linux x64和macOS arm64：** 公开的v0.11.87压缩包里仍是**0.11.48**的程序，没有这项实现

每个压缩包里是哪个版本，看[发布页](https://github.com/finogeeks/finsafe/releases/tag/v0.11.87)和[制品清单](https://github.com/finogeeks/finsafe/releases/download/v0.11.87/release.json)里的`artifact_version`和`reused_from`，只看发布标签看不出来。已有的Windows、Linux代理回归和原生macOS启动器回归，都是源码构建上的检查。只在支持这项能力的交付里填写这些字段

下面是一段Windows的YAML。它默认只允许不带正文的GET和HEAD，另外让一个精确的API目标可以用所有受支持的HTTP方法，请求正文最多1 MiB。把示例域名换成你的，再走现有的配置和授权流程

```yaml
network:
  mode: proxy
  tls_terminate: true
  endpoints: ["docs.example.com", "api.example.com"]
  denied_hosts: ["blocked.example.com"]
  denied_ip_cidrs: ["10.0.0.0/8"]
  request_rules:
    protocols: [http, https]
    default:
      methods: [GET, HEAD]
      max_body_bytes: 0
    targets:
      - target: https://api.example.com:443
        methods: all
        max_body_bytes: 1048576
```

目标规则只替换默认的方法和正文上限，不会绕过目标黑名单、已有的拒绝、内容控制和资源上限。把目标写进规则，不会自动把它加进`endpoints`。模型服务也用同一套规则，没有哪个服务会自动放行

写规则时注意：

- 目标按协议、规范化后的主机和端口精确匹配。省略端口时，HTTP用80，HTTPS用443
- 目标里不能写通配符或URL路径。重复写等价的目标会报配置错误
- 删掉目标规则，就回到默认规则。方法或协议列表留空，会禁止对应的范围
- 正文上限按去掉传输分块之后、内容解码之前的字节算。`0`表示禁止正文。上限不能超过16 MiB，也不能高过已有的保护上限
- 明文HTTP不需要解密。HTTPS检查用现有的TLS Inspector和证书信任。TLS或HTTP处理失败时，请求不会改成直接放行
- `all`只指受支持的HTTP方法，不包括CONNECT隧道、Upgrade、WebSocket、SSH、UDP和HTTP/3

Linux和macOS的高层策略YAML也把同一个对象放在`network`下，和`allowlist`、`denied_hosts`、`denied_ip_cidrs`并列。上面的Windows片段不能用在底层的wrapper策略里。Unix上目前只覆盖HTTP正向代理和经过检查的HTTPS CONNECT，SOCKS和透明转接入口会拒绝这些规则。规则打开后，经过检查的Unix HTTPS请求要用`/api`这样的路径。内层请求写成`https://api.example.com/api`这样的绝对URI时，会在提交前返回HTTP 400。原生macOS启动器的回归说明不了端到端的代理路由。Windows本地回环中继的覆盖范围没有变

打开请求规则，不会同时打开PII、DLP检测或原文留存，文件和内容控制仍按各自的配置处理。允许的URL、查询参数、请求头和提交的内容里仍可能带着数据。限制了方法，不等于所有远端服务都变成只读，也拦不住所有的数据外发

> **限制**
>
> - 方法限制不会让所有远端服务变成只读。允许的 URL、查询参数、请求头或正文仍可能携带数据。
> - 不写`request_rules`，就不会自动改成只许GET和HEAD，也不会自动解密TLS
> - 公开Linux、macOS的v0.11.87压缩包仍是0.11.48，没有这份规则
