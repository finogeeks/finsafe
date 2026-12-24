---
pageType: task
---

<a id="website-and-request-rules"></a>

# Agent request filtering: websites and uploads

[中文](../../zh-CN/protection/network-rules.md)

FinShield Agent request filtering limits HTTP methods and body size on a supported route. Set destination permissions separately, then check permitted requests and a denied submission at your receiver. An allowed request can still carry data.

The destinations that each entry can limit now are in [Choose the platform and entry](network-pii.md#choose-the-platform-and-entry)

## Which websites are blocked {#which-websites-are-blocked}

| Setting | Result |
| --- | --- |
| Plugin default `mode: host` | No FinShield deny list. Host, enterprise network or the site can still reject |
| Supported proxy with a destination limit | In-range targets pass. Out-of-range targets are rejected |
| PII example `endpoints: ["*.*"]` | A wide range, not limited to the model service |
| Target already allowed | Destination permission only. Check uploads and the content of model requests separately |
| Another host via search, redirect, download, API or CDN | Check that host too. One page does not allow the later requests |

There is no block list by dangerous site, cloud drive, or social site. Public notes do not fully specify how `endpoints` matches an apex domain, subdomain, IP, port, or path. Check this version, then test the destination

**1 List model, repository and API hosts.** If the range you already have is narrower, keep it. Do not replace it with `"*.*"`

**2 Use an entry this product supports.** Do not paste an old Linux or macOS CLI policy into a Windows Candidate

**3 Test one allowed target and one target outside the range.** The allowed target must be reachable. The other must be rejected. On macOS and Linux, you can first confirm that the network switch itself works: [Check the network switch on macOS or Linux](network-check-unix.md)

## Add HTTP request rules

`network.request_rules` is implemented in the policy compiler and on the HTTP and HTTPS request paths. It limits the HTTP method and the body size, and it is separate from PII. If you omit this object, traffic and TLS stay as they are: nothing limits requests to GET and HEAD, and TLS is not decrypted

Delivery status, checked on 7 December 2026:

- **Windows 0.11.87:** The source for the public release includes the rules. That does not show that installed routing or a full Agent task is accepted
- **Linux x64 and macOS arm64:** The public v0.11.87 archives still contain the **0.11.48** program, without the rules

To find the version in each archive, read `artifact_version` and `reused_from` on the [release page](https://github.com/finogeeks/finsafe/releases/tag/v0.11.87) and in the [manifest](https://github.com/finogeeks/finsafe/releases/download/v0.11.87/release.json). The release tag does not tell you. The Windows and Linux proxy regressions and the native macOS launcher regression are checks on source builds. Set these fields only on a delivery that supports them

The YAML below is a Windows fragment. By default it allows only GET and HEAD without a body. One exact API target can use all supported HTTP methods, with a body of at most 1 MiB. Replace the example hosts, then apply it through the existing configuration and authorization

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

A target rule replaces only the default method and body limit. It does not bypass a destination denylist, an existing denial, content controls, or resource limits. A target in a rule is not added to `endpoints`. A model service uses the same rules, and no service is allowed automatically

When you write rules:

- A target matches the exact scheme, canonical host, and port. Without a port, HTTP uses 80 and HTTPS uses 443
- A target cannot contain a wildcard or a URL path. Two equivalent targets are a configuration error
- If you delete a target rule, the default applies again. An empty method or protocol list denies that scope
- The body limit counts bytes after transfer framing is removed and before content decoding. `0` forbids a body. The limit cannot exceed 16 MiB or an existing protection limit
- Plain HTTP needs no decryption. HTTPS inspection uses the existing TLS Inspector and certificate trust. If TLS or HTTP processing fails, the request is not passed through
- `all` means the supported HTTP methods only. It does not include CONNECT tunnels, Upgrade, WebSocket, SSH, UDP, or HTTP/3

The high-level Linux and macOS policy YAML puts the same object under `network`, beside `allowlist`, `denied_hosts`, and `denied_ip_cidrs`. The Windows fragment above does not apply to a low-level wrapper policy. On Unix, the rules cover the HTTP forward proxy and inspected HTTPS CONNECT. The SOCKS and transparent-handoff entries reject them. With the rules on, an inspected Unix HTTPS request must use a path such as `/api`. An inner request with an absolute URI such as `https://api.example.com/api` gets HTTP 400 before it is sent. The native macOS launcher regression does not show end-to-end proxy routing. The coverage of the Windows loopback relay is unchanged

Request rules do not turn on PII or DLP detection, or retention of original text. File and content controls keep their own settings. An allowed URL, query, header, or body can still carry data. A method limit does not make every remote service read-only, and it does not stop every data transfer

> **Limits**
>
> - A method limit does not make every remote service read-only. An allowed URL, query, header or body can still carry data.
> - If you omit `request_rules`, nothing limits requests to GET and HEAD, and TLS is not decrypted
> - The public Linux and macOS v0.11.87 archives still contain 0.11.48, without these rules
