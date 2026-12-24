---
pageType: task
---

<a id="在macos或linux检查网络开关"></a>

# Agent 断网测试：macOS 与 Linux 对照

[English](../../en/protection/network-check-unix.md)

用 FinShield 的 macOS 或 Linux 个人 CLI 和自有接收端做 Agent 断网测试：`network: host` 时请求到达，`network: none` 时请求不应到达。这里检查 CLI 的网络模式；Agent 实际请求路径要另行核对。

这条检查只看网络能不能到达，不看HTTPS、PII，也不按目标过滤。它不需要模型、凭据或敏感数据。网站限制和请求规则见[网站与请求规则](network-rules.md)

## 开始前

- 普通宿主上要有Python 3，受保护的环境里要有`/usr/bin/curl`
- 准备一份已经能正常运行的wrapper，例如[文件访问shell策略](file-access-macos.md)
- Linux上还要有匹配的helper、supervisor和shim，并满足这个入口的bubblewrap、namespace和cgroup前提
- 这些步骤不安装软件，也不改系统信任
- 选一个没被占用的回环端口。把`18767`换成别的端口时，所有URL一起改

## 步骤 {#在-macos-或-linux-检查自有接收端}

**1 启动接收端**

在普通的宿主终端里，建一个只放合成响应的目录，让服务在前台运行

```sh
receiverRoot=$(mktemp -d) || exit 1
printf '%s\n' FINSHIELD-NETWORK-CHECK > "$receiverRoot/ordinary.txt"
printf '%s\n' "$receiverRoot"
python3 -m http.server 18767 --bind 127.0.0.1 --directory "$receiverRoot"
```

**2 确认接收端可达**

在第二个普通终端里执行。响应里要有`FINSHIELD-NETWORK-CHECK`

```sh
/usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=baseline'
```

**3 用host和none各请求一次**

把那份能运行的wrapper复制两份，保持`degrade.allow_fallback: false`和其他控制不变。`host.yaml`用顶层的`network: host`，`none.yaml`用`network: none`。把下面两处策略路径换成实际路径，从这份wrapper的可写工作目录启动

```sh
finsafe --policy /ABSOLUTE/host.yaml run -- /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=host'
finsafe --policy /ABSOLUTE/none.yaml run -- /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=none'
```

**4 再确认一次接收端还在**

none那次做完后，在普通的宿主终端里直接请求，不经过FinShield

```sh
/usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=after-none'
```

**5 对照程序输出和接收端的日志**

| 请求 | 应该看到 |
| --- | --- |
| baseline、host、after-none | 都返回`FINSHIELD-NETWORK-CHECK`，接收端日志里各有一行 |
| none | 受保护的curl确实运行了，并报告连接失败。接收端日志里没有`trial=none` |

下面几种情况都不算none生效：after-none失败（接收端可能已经停了）、baseline失败、策略解析错误、程序没有启动，或者只看到wrapper的退出码

**6 清理**

用Ctrl+C停掉接收端。先留下结果和报错，再删除`ordinary.txt`和第1步打印出路径的那个空目录，别的不要删

## 已有的结果

这组步骤按0.11.48个人CLI的`run`记录写成。2026年12月4日，包含after-none的同一组步骤在macOS 26.6.1 arm64和特权Docker Desktop linuxkit（Ubuntu 24.04.5，模拟amd64）上重跑过：baseline、host和after-none都返回了标记，接收端日志有对应的行，none那次内部的curl返回7，日志里没有`trial=none`

当天Linux上第一次尝试时，cgroup创建返回`Device or resource busy`，`run`没有启动。那一组的结果是INCONCLUSIVE，不算none通过

> **限制**
>
> - 这里切换的是整个程序的网络模式，不是按目标过滤。没有通用的`endpoints`配方
> - 要检查目标白名单，在同一个网络模式和同一种内容检查下，对比一个允许的目标和一个被排除的目标
