---
pageType: record
---

# DeerFlow integration record

[简体中文](../../zh-CN/reference/deerflow-integration-records.md)

## Source and build

The initial `finshield-deerflow` source version is `0.1.0a1`. It targets
Python 3.12 or later and the DeerFlow 2.3 development API. The inspected
official DeerFlow baseline is `324c90a578429c51a684521891d6a7b2ddd2f7f0`.

Stable FinShield releases sync the Windows, macOS and Linux workers, tests
and build files to [the package directory](https://github.com/finogeeks/finsafe/tree/main/integrations/deerflow).
Once the source is there, the public workflow can build a wheel and a source
distribution. The package's `pyproject.toml` lists its dependencies.

## Release acceptance

PyPI publication and installation of a public package release are pending.
The Python package has its own version. Install and authorize native FinShield separately.

[Provider overview](https://finshield.finogeeks.club/en/agents/deerflow.html)
