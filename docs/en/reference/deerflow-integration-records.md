---
pageType: record
---

# DeerFlow integration record

[简体中文](../../zh-CN/reference/deerflow-integration-records.md)

## Source preview

The initial `finshield-deerflow` source version is `0.1.0a1`. It targets
Python 3.12 or later and the DeerFlow 2.3 development API. The inspected
official DeerFlow baseline is `324c90a578429c51a684521891d6a7b2ddd2f7f0`.

The package carries Windows, macOS and Linux workers and retained
installed-package, provider and native acceptance probes. Its release
workflow builds wheel and sdist from the public source checkout.

## Release acceptance

PyPI publication and installation of a public package release are pending.
A public source preview does not mark a Python release as installed and tested.
Native FinShield must be installed and authorized separately.
The [package metadata](https://github.com/finogeeks/finsafe/blob/main/integrations/deerflow/pyproject.toml)
defines its dependencies; native and Python-package versions are independent.

[Provider overview](https://finshield.finogeeks.club/en/agents/deerflow.html)
