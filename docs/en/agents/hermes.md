<a id="hermes-desktop"></a>

# Hermes Desktop

[中文](../../zh-CN/agents/hermes.md)

Before starting Hermes, complete [Windows installation and preparation](../getting-started/install.md#windows).

On Windows x64, install Hermes Desktop separately, then install and prepare standalone FinShield as above. The Console and Widget discover both registered MSIX and source-installed Hermes Desktop. Confirm the selected executable and native profile, then start it through FinShield's secure launch entry. Use Open to return to the existing desktop instance.

FinShield starts the execution Host in AppContainer and connects the ordinary desktop to it. The desktop UI itself is outside AppContainer. Starting Hermes directly is a different route and does not establish protection. This desktop launcher does not require the experimental Hermes FinShield plugin. Check allowed and denied file operations with [Verify permission scope](../protection/verify.md#verify-permission-scope).

For Hermes CLI on macOS / Linux, use the current release's CLI help and documented policy examples; the Windows desktop instructions do not apply.
