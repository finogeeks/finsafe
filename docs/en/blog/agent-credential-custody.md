---
pageType: article
---

<a id="where-should-agent-credentials-live"></a>

<a id="where-agent-credentials-live"></a>

# AI Agent API key security: files, environment variables and secret custody

[中文](../../zh-CN/blog/agent-credential-custody.md)

An AI Agent API key or service token gives its holder access to the issuing service. Where the integration supports it, keep reusable secrets outside the task's readable state and grant only the service operations it needs. Environment variables and credential stores can supply the original value to a client, so check what that client and its children receive, who controls remote permissions and who can revoke access.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

For local FinShield file rules, select the [DSH](/en/agents/dsh.html) or [OpenCode](/en/agents/opencode.html) plugin or Personal Edition entry, then use the matching [file configuration](../protection/file-access.md). Check copied keys and inherited environment variables separately. The [network and credential guide](../protection/network-pii.md#credentials-and-service-side-authorization) explains why a permitted destination does not scope a service token.

<a id="choose-who-may-read-a-credential-and-who-may-use-it"></a>

## Who can obtain the original value?

Start with what the client receives. A credential store can protect a secret on disk. Once an authorized client retrieves the original value, the secret enters its memory. An external proxy can keep the secret and send requests on the client’s behalf. That design depends on the proxy operator and its rules.

Check which credential designs your integration supports. Record the issuer, custodian, permitted service actions, expiry, person responsible for revocation and any remaining copies. [Authorization record](../enterprise/governance.md#authorization-record)

| Choice | Who controls the credential or access | What else needs attention |
| --- | --- | --- |
| Project configuration or another file | The file owner controls reads and backups. The issuer controls the token’s scope. | Anyone who can read the value can copy it, even from a read-only file. Git history, archives or output may retain copies. |
| Environment variable supplied at launch | The launcher selects the receiving process and what its children inherit. | Task code can read the value. Children may inherit it, and debug output or context may record it. Removing the launch setting can leave the value in an existing process’s memory. |
| OS credential store or secret manager | The store owner controls retrieval. The client or helper identity determines what it can request. | If the interface returns the original value, the client’s memory and subsequent use also need protection. |
| Short-lived, scoped access | The issuer controls trust, audience, scope and expiry. The operator controls who can obtain access. | Misuse is still possible before expiry. Completed remote actions and copies of output can outlast the token. |
| Trusted proxy | The proxy holds the credential and checks the task identity and operation. The service controls the receiving account’s permissions. | An allowed request can still cause harm or disclose data the task can read. Check other outbound routes, redirects, responses and proxy logs. |

Git’s `store` saves plaintext and `cache` keeps values temporarily in memory. Other helpers use Windows Credential Manager, macOS Keychain or Linux Secret Service. The protection depends on Git and the underlying platform. GitHub Actions offers another example. With a configured trust relationship, a workload can exchange its identity for short-lived access from a cloud provider. These are facilities of the respective products. [Git credential helpers](https://git-scm.com/doc/credential-helpers) · [OIDC in GitHub Actions](https://docs.github.com/en/actions/concepts/security/openid-connect)

<a id="secret-invisibility-does-not-decide-service-authority"></a>

## Who decides what the remote service allows?

In Cloudflare’s published design, an outbound Worker selects a secret by sandbox identity and adds it to the request for its destination. The secret stays with the Worker. The diagram illustrates this external design. Check the terms of the particular FinShield delivery for credential injection or a corresponding identity-aware proxy. Current public records do not confirm either capability. [Cloudflare design](https://blog.cloudflare.com/sandbox-auth/) · [Delivered governance capabilities](../enterprise/governance.md#establish-the-delivered-scope-first)

```mermaid
flowchart LR
    W[Untrusted workload without reusable secret] --> Q[Request with workload identity]
    Q --> P[Trusted proxy checks destination and operation]
    K[Custodian holds service credential] --> P
    P --> S[Receiving service checks account permissions]
    S --> R[Permitted effect and response]
    R --> W
```

**Hypothetical example.** A reporting task reads a synthetic ledger using `GET /reports/demo` at `reports.example.invalid`. A proxy holds the secret and allows access only to that resource. The service account has read-only access to demo data. In this design, a delete request would face two restrictions. The proxy would refuse it, and the service account would lack delete permission. These are expected outcomes in the example.

A proxy that checks only the hostname may accept an unwanted method, path or body at that host. The service decides which records the account may read or change. Even a task that never sees the token may save or forward a response. Token expiry cannot recall that response.

<a id="what-finshields-public-defaults-and-records-establish"></a>

## Which file protections have been observed?

The Windows DSH and OpenCode `0.11.87` Candidate policies list rules for specific credential directories. Their filesystem root rule is `read_write`, and network mode is `host`. Check the effective policy for your launch, any custom credential paths and any supplied environment variables. An authenticated external service uses its own account. Host mode does not activate a credential proxy or content inspection. [DSH policy](https://github.com/finogeeks/finsafe/blob/75667ff/integrations/dsh/windows/policy/candidate.yaml) · [OpenCode policy](https://github.com/finogeeks/finsafe/blob/75667ff/integrations/opencode/windows/policy/candidate.yaml) · [Plugin default protection](../protection/defaults.md)

| Record | Observed result |
| --- | --- |
| [December 3 macOS record](../reference/macos-verification-2026-12-03.md) | On macOS 26.6.1 arm64, the 0.11.48 executable from package v0.11.85 denied access to the selected credential file under an explicit Seatbelt policy. The Codex 0.152.0 host-network task did not test credential visibility. The privacy-guard entry reported the TLS error `UnknownIssuer`. |
| [December 3 Linux record](../reference/linux-verification-2026-12-03.md) | The public x64 0.11.48 executable in privileged Docker linuxkit lacked Landlock and seccomp. It denied a workspace `.env` read, but an undeclared custom credential file remained readable. `self-confine` failed closed. The separate aarch64 environment used 0.9.105. |
| [December 7 Windows PII record](../reference/pii-delivery-2026-12-07.md#data-flow) | Installed 0.11.87 used a local mock model without an Agent or account. A capture file retained synthetic input. For D03 and D09, delivery remains `indeterminate` and conformance `unresolved`. The capture did not measure product retention, credential storage or token injection. |

These checks did not test credential-store isolation or proxy behavior on the three systems. Managed and SaaS deployments also need their own delivery terms. The PII detector handles selected text and cannot change request headers. Check the actual request path to find out what happens to authentication headers. [Execution boundary records](../reference/execution-boundaries-2026-12-07.md) · [PII plugin contract](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/docs/integration.md)

<a id="assign-cleanup-to-the-grants-owner"></a>

## Who withdraws access when the task ends?

Look for copies in files, tool results, prompts, model responses, logs and the workspace. Even when outgoing content is redacted, check separately whether original-content retention was enabled and who can delete those records. [Data flows](../architecture/README.md#data-flows) · [Retention and sharing of records](../protection/records-retention.md)

Assign responsibility for old processes, remaining files, FinShield authorization and third-party tokens. After restarting a process or cleaning up files, have the issuer scope, rotate or revoke the token through its supported controls. Check which operations already took effect at the service. [Change and apply settings](../protection/configuration.md) · [Stop, update and uninstall](../protection/lifecycle.md) · [Check that protection works](../protection/verify.md)

When approving a script, identify the account it uses. When the task changes stage, review its network access as well. [What a script approval covers](script-approval.md) · [Network permissions by task stage](task-stage-network-permissions.md)
