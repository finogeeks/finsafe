---
pageType: record
---

# Kilo verification: Windows plugin acceptance and installation records

<a id="kilo-integration-record"></a>

[中文](../../zh-CN/reference/kilo-integration-records.md)

Kilo verification covers a December 16, 2026 product-owner confirmation of the Windows x64 local interactive TUI workflow and a separate installation check of FinShield’s plugin. The installation check used Kilo CLI 7.8.40 and plugin 0.12.4 in a temporary project. It did not complete protected-session inspection; first authorization, protected restart, session restoration and exit rely on the owner’s confirmation.

## Product-owner acceptance

On December 16, 2026, the product owner confirmed that they had completed the full released-plugin workflow and that it behaved as expected. The confirmation covered first authorization, protected restart, session restoration and exit. This is product-owner acceptance, not a new independent run of those operations by the documentation author. The confirmation was provided in the documentation-update request; no separate public transcript or recording was supplied.

The public npm package describes a Windows x64, local interactive TUI integration. Its package manifest declares the Kilo and Node.js engine requirements and a `./tui` export. Headless, remote, daemon, mini, Desktop, IDE and non-Windows workflows are outside the integration scope.

## Documentation installation check

On December 16, 2026, the documentation author used the installed Kilo CLI `7.8.40` on Windows and installed npm package `@finogeeks2026/finshield-kilo` `0.12.4` into a separate temporary project. The check left the global Kilo configuration unchanged.

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo --force
```

Relevant output, with the temporary path omitted:

```text
Detected tui target
Plugin config updated
Installed @finogeeks2026/finshield-kilo
Scope: local
Done
```

The command exited with code `0`. Kilo's command help also lists `--global` for global installation and `--force` for replacing an existing plugin version.

An automated terminal startup reached the Kilo interface and then exited before a protected session could be inspected. It supplied no additional authorization, restoration, protection or cleanup result. Those workflows rely on the product-owner acceptance above. The documentation owner subsequently confirmed that the revised documentation was ready. No separate reader-role, timing or question log was supplied.

Sources: [npm package](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo), [public release](https://github.com/finogeeks/finsafe/releases/tag/v0.12.4), [Kilo plugin documentation](https://kilo.ai/docs/automate/extending/plugins).
