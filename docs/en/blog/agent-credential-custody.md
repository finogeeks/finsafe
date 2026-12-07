# Where should Agent credentials live?

[中文](../../zh-CN/blog/agent-credential-custody.md) · [Technical blog](README.md)

**Keep reusable credentials under a named custodian outside the workload's readable state when the supported integration permits it. Give the task only the service access it needs, for the time it needs it.** If a client must receive a token, treat that token as available to its code and covered children; a file rule cannot make an already supplied secret disappear.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## Choose who may read a credential and who may use it

“Stored securely” and “unavailable to the Agent workload” are different properties. A store can protect persistence while still returning a token to an authorized client. Once returned, that client can use or copy it. A proxy can instead retain the secret and perform an allowed request, but then its operator and authorization rules become part of the trusted system.

The table gives **design guidance**, not FinShield storage options or a deployment recipe. Record issuer, custodian, permitted service actions, expiry/revocation owner and remaining copies in the [governance record](../enterprise/governance.md#authorization-record).

| Placement or access pattern | Custody and permission scope | Residual risk to account for |
| --- | --- | --- |
| Credential file, including project configuration | File owner controls location, read permissions and backups; issuer controls token scope | Any permitted reader can copy it. Read-only prevents changes, not disclosure. Copies can remain in Git history, archives or output |
| Environment variable supplied at launch | Launcher/operator chooses recipients and child environment; issuer controls token scope | The workload can read the supplied value; children can inherit it. Debug output or context may expose it. Removing the launch setting does not erase old process memory |
| OS credential store or supported secret manager | Store owner controls retrieval; client/helper identity determines who can request a secret | At-rest protection does not establish workload invisibility. If retrieval returns the value to the workload, exposure moves to memory and subsequent uses |
| Short-lived, narrowly scoped access | Identity provider/issuer controls trust, audience, scope and expiry; operator controls which workload can obtain it | Access can be abused before expiry; a completed remote action and copied output can outlive the token |
| Trusted proxy injects a credential outside the workload | Proxy operator holds the secret and checks workload identity plus allowed request; service owner controls the receiving account | A permitted request can still be harmful or disclose allowed data. Bypass routes, redirects, responses and proxy logs need their own controls |

Git's [official helper inventory](https://git-scm.com/doc/credential-helpers) distinguishes plaintext `store`, memory `cache`, Windows Credential Manager, macOS Keychain and Linux Secret Service helpers. These are Git mechanisms, not FinShield integrations or equivalent guarantees across platforms. GitHub's [OIDC documentation](https://docs.github.com/en/actions/concepts/security/openid-connect) describes exchanging workload identity for short-lived cloud access in **GitHub Actions with a configured trust relationship**. It is an example of issuer-controlled access, not a token service supplied by FinShield.

## Secret invisibility does not decide service authority

Cloudflare's [April 13 sandbox authorization article](https://blog.cloudflare.com/sandbox-auth/) shows an outbound Worker selecting a secret by sandbox identity and injecting it for a destination without exposing it to the sandbox. This is an **external reference design**. FinShield credential injection and a corresponding identity-aware proxy interface remain **unverified**, as the [delivery-status inventory](../enterprise/governance.md#establish-the-delivered-scope-first) records.

```mermaid
flowchart LR
    W[Untrusted workload without reusable secret] --> Q[Request with workload identity]
    Q --> P[Trusted proxy checks destination and operation]
    K[Custodian holds service credential] --> P
    P --> S[Receiving service checks account permissions]
    S --> R[Permitted effect and response]
    R --> W
```

This is a conceptual reference architecture, not a FinShield request path. It separates three claims: the workload cannot read the credential; the proxy permits a particular request; the service grants an action to the credential's identity. None implies the other two. A proxy that checks only a hostname can still permit an unwanted method, path or body at that host. The service's own permissions remain decisive for which records can be read or changed.

**Hypothetical example:** a reporting task may read a synthetic ledger through `GET /reports/demo` at `reports.example.invalid`. The secret stays with a trusted proxy; the hypothetical rule permits that resource only, and the service account has read-only demo access. A request to delete records should fail at the proxy and lack service authority. This is a proposed division of responsibility, not an implemented endpoint, delivered rule or observed denial. Even the allowed response may contain data the workload can save or send elsewhere. Short expiry reduces future use; it cannot retract that response.

## What FinShield's public defaults and records establish

The reviewed Windows **0.11.87** [DSH Candidate](https://github.com/finogeeks/finsafe/blob/75667ff/integrations/dsh/windows/policy/candidate.yaml) and [OpenCode Candidate](https://github.com/finogeeks/finsafe/blob/75667ff/integrations/opencode/windows/policy/candidate.yaml) include explicit credential-directory exceptions, a broad `filesystem_coverage.root: read_write` baseline and `network.mode: host`. [Plugin defaults](../protection/defaults.md) lists the paths. Those inputs do not establish the installed Effective policy, deny every custom secret location, remove supplied environment tokens or confine an already authenticated external service. Host mode does not activate a credential proxy or content inspection.

| Existing dated evidence | What it says about custody; limit |
| --- | --- |
| [macOS, December 3](../reference/macos-verification-2026-12-03.md) | macOS 26.6.1 arm64, v0.11.85 archive / executable 0.11.48, explicit Seatbelt wrapper: named credential-file denials were observed. This is file access, not a store/broker test. Codex 0.152.0 host-network task results do not prove secret invisibility; the privacy-guard entry failed TLS (`UnknownIssuer`) |
| [Linux, December 3](../reference/linux-verification-2026-12-03.md) | Public x64 executable 0.11.48 in privileged Docker linuxkit lacked Landlock/seccomp: a workspace `.env` deny held, but an undeclared custom credential file was readable. `self-confine` failed closed. Separate aarch64 0.9.105 results are not acceptance of this package |
| [Windows PII demo, December 7](../reference/pii-delivery-2026-12-07.md#data-flow) | Installed 0.11.87 local mock-model demo, no Agent/account: collector files retained synthetic inputs. This does not measure product retention, a credential store or token injection. D03/D09 delivery stays `indeterminate`, conformance `unresolved` |

The [#127 review](../reference/execution-boundaries-2026-12-07.md) identifies these gaps without new trials. No cited record establishes credential-store isolation or broker behavior on Windows, macOS or Linux; managed/SaaS custody requires its own delivered contract. PII redaction is not proof that arbitrary authentication headers are removed: the public [plugin contract](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/docs/integration.md) supplies selected text and does not let the detector alter request headers.

## Assign cleanup to the grant's owner

The [data-flow guide](../architecture/README.md#data-flows) connects readable files, tool results, model requests and retained records. A token copied into a prompt, log, response or workspace needs its own handling even after the source is removed. Original-content retention, when enabled on the relevant path, is separate from outbound redaction; actual product storage/deletion remains subject to the [record guide's limits](../protection/records.md).

The [#102 activation guidance](../protection/configuration.md) and [#105 lifecycle guidance](../protection/lifecycle.md#stop-disable-revoke-delete-and-uninstall) distinguish restarting a process, removing files, revoking FinShield authorization and revoking a third-party credential. None substitutes for all the others. Use the issuer's supported scope, rotation and revocation controls, with an assigned owner for residual files and service-side effects. A [script approval](script-approval.md) should name the access being used; a [stage transition](task-stage-network-permissions.md) should reconsider both destinations and credentials.
