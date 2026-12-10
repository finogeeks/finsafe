<a id="kilo-cli"></a>

# Kilo CLI

[中文](../../zh-CN/agents/kilo.md)

The Windows x64 integration covers Kilo CLI **7.8.27**, local interactive TUI. The documented test package is **`0.11.1-debug.6`**, with native FinShield **0.11.1**. It is a test delivery, separate from a stable marketplace release. It does not cover `kilo run`, remote attach, daemon workspaces, mini mode, Kilo Desktop, the VS Code extension, Linux, or macOS.

Save your work and close Kilo before installing the test version:

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo@0.11.1-debug.6 --global --force
```

Reopen Kilo in your project. The plugin prepares its dedicated native installation and policy, requests Windows authorization when needed, and offers a protected restart. Choose **Later** to keep the current ordinary session. Open **FinShield** in Kilo's command palette to check preparation and actual current-process protection. When preparation is already ready, activation can restart Kilo automatically.

After an update, close and reopen Kilo to load the new plugin; disabling and enabling the plugin alone can retain an older callback. Use the same installation scope when updating. Disabling the plugin does not remove confinement from an existing process, and plugin removal is separate from native FinShield uninstall. Current-session restoration and exit acceptance remain incomplete; verify your workflow before relying on them.
