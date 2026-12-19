# FinShield for DeerFlow

Python 3.12 or later · DeerFlow 2.3 development API · source preview

[简体中文](https://github.com/finogeeks/finsafe/blob/main/integrations/deerflow/README-zh.md)

`finshield-deerflow` is an external DeerFlow sandbox provider. It runs command
and file operations through an installed FinShield runtime on Windows, macOS
and Linux. DeerFlow itself does not need a source patch.

## What it protects

DeerFlow selects `finshield_deerflow.provider:FinShieldSandboxProvider`.
The provider sends each command or file operation to a native worker:
AppContainer on Windows, Seatbelt on macOS, or bubblewrap on Linux.
The DeerFlow client and model connection remain outside those workers.

The provider uses DeerFlow's workspace, upload and output directories.
Your native policy controls access to them. Network access also follows that
policy; the default `network: host` uses the host network.

## Package and configuration

This directory contains the initial alpha source. PyPI publication is pending.
The [public build workflow](https://github.com/finogeeks/finsafe/blob/main/.github/workflows/publish-finshield-deerflow.yml)
builds a wheel and source distribution from this repository. Python-package
versions are independent of native FinShield versions.

Install the normal DeerFlow environment and FinShield separately. The selected
protected Python environment must contain DeerFlow's harness and this package.
Configure the provider with your installation's real paths:

```yaml
sandbox:
  use: finshield_deerflow.provider:FinShieldSandboxProvider
  executable: /absolute/path/to/finsafe
  effective: /absolute/path/to/existing-policy.yaml
  python: /absolute/path/to/protected-venv/bin/python
  shell: /bin/bash
```

On Windows, select the installed `finsafe.exe`, the prepared Effective YAML,
the protected environment's `Scripts/python.exe`, and PowerShell or cmd.exe.
The provider uses the existing authorization; it does not install FinShield
or prepare permissions.

> **Limits**
>
> - This is a source preview. Use the published package version after its release.
> - Install DeerFlow normally first; its development harness is a separate dependency.
>
> See the [integration record](https://finshield.finogeeks.club/en/reference/deerflow-integration-records.html)
> for the API baseline and release status.

The adapter uses the [MIT license](https://github.com/finogeeks/finsafe/blob/main/integrations/deerflow/LICENSE). [NOTICE](https://github.com/finogeeks/finsafe/blob/main/integrations/deerflow/NOTICE) records its source
and attribution. Native FinShield is installed and licensed separately.
