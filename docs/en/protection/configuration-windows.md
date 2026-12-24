---
pageType: task
---

<a id="change-one-rule-on-a-windows-standalone-install"></a>

# Windows AI agent sandbox configuration: change a FinShield rule

[中文](../../zh-CN/protection/configuration-windows.md)

Configure FinShield Personal Edition through this Windows installation’s Candidate and generated Effective. Prepare its permissions, inspect `result` from `prepare check`, then test actual file access.

The commands were checked against CLI **0.11.84** help. [Change and apply settings](configuration.md) explains how a saved setting becomes active

## Before you start

- This is a Windows x64 **standalone install**. It is not the configuration for the DSH or OpenCode plugin, and it does not need an Agent
- Use the full EXE installer in [Windows installation](../getting-started/install.md#windows). Do not copy only `finsafe.exe`
- The default program is `%ProgramFiles%\FinSAFE\finsafe.exe`, and the configuration directory is `%ProgramData%\FinSAFE\config`. The public [personal PII setup script](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/apply_network_policy.py) uses that directory too
- If setup used another location, set `$finshieldExe` and `$configDir` to those paths before later commands
- Later commands name this Effective. Do not pick an instance from PATH, or from another file with the same name
- On `0.11.84`, read options from top-level `help`. `--help` on some subcommands reports a parameter error
- Start from the **personal Candidate the standalone installer provided**. If it is missing, finish or rerun that standalone install. Do not copy a plugin Candidate. Do not create an empty Effective
- If Candidate exists and Effective does not, generate the named output with `config materialize` below
- `finsafe init` and `config resolve` cannot build a personal configuration from a blank start. See the [explanation](configuration-fields.md#finsafe-init)

## Steps

<a id="windows-cli-configuration"></a>

**1 Find the configuration**

In an ordinary PowerShell window, both `Test-Path` results should be `True`

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$configDir = Join-Path $env:ProgramData 'FinSAFE\config'
$candidateYaml = Join-Path $configDir 'candidate.yaml'
$effectiveYaml = Join-Path $configDir 'effective.yaml'

& $finshieldExe --version
& $finshieldExe help
Test-Path -LiteralPath $candidateYaml
Test-Path -LiteralPath $effectiveYaml
```

<a id="edit-windows-candidate"></a>

**2 Create your own test directories**

In an **ordinary terminal**, create directories and samples with no real data, and record the three absolute paths. If that directory already exists, pick a new name. Do not reuse it or overwrite its contents

```powershell
$testRoot = Join-Path $env:USERPROFILE 'FinShieldCliCheck'
if (Test-Path -LiteralPath $testRoot) { throw 'Choose a new test directory before continuing.' }
$workspace = Join-Path $testRoot 'workspace'
$readOnlyDir = Join-Path $testRoot 'read-only'
$deniedDir = Join-Path $testRoot 'denied'
New-Item -ItemType Directory -Path $workspace, $readOnlyDir, $deniedDir | Out-Null
Set-Content -LiteralPath (Join-Path $readOnlyDir 'fixture.txt') -Value 'read-only-fixture' -ErrorAction Stop
Set-Content -LiteralPath (Join-Path $deniedDir 'fixture.txt') -Value 'denied-fixture' -ErrorAction Stop
$workspace
$readOnlyDir
$deniedDir
```

**3 Stop the work, then back up**

Stop protected work from this install, then back up Candidate and Effective. If the config directory needs administrator rights, use an administrator terminal for the **same Windows account** and set the four path variables again. Do not switch users to prepare authorization

```powershell
if (-not (Test-Path -LiteralPath $candidateYaml)) { throw 'Complete standalone installation before editing Candidate.' }
foreach ($path in @($candidateYaml, $effectiveYaml)) {
    if (-not (Test-Path -LiteralPath $path)) { continue }
    $backup = "$path.before-cli-check"
    if (Test-Path -LiteralPath $backup) { throw "Keep the existing backup: $backup" }
    Copy-Item -LiteralPath $path -Destination $backup -ErrorAction Stop
}
```

**4 Append three rules to the existing list**

Open `$candidateYaml` in a text editor, find the `policy.filesystem` list, and append the three items below. **Replace the three `path` values with the absolute paths just printed, and match the indent of the existing list items.** This is a list fragment, not a complete YAML file. Do not add a second `policy` or `filesystem` key

```yaml
    - id: docs-cli-workspace
      source: docs_test
      path: 'C:\Users\YOUR_USER\FinShieldCliCheck\workspace'
      access: read_write
      lifecycle: existing
      inheritance: descendants
    - id: docs-cli-read-only
      source: docs_test
      path: 'C:\Users\YOUR_USER\FinShieldCliCheck\read-only'
      access: read_only
      lifecycle: existing
      inheritance: descendants
    - id: docs-cli-denied
      source: docs_test
      path: 'C:\Users\YOUR_USER\FinShieldCliCheck\denied'
      access: deny
      lifecycle: existing
      inheritance: descendants
```

Keep `security_domain_id`, `integrations`, system rules, and network and resource fields. Do not put an Agent name or a custom label in `integrations`. If the test path sits under a stricter parent rule, choose another path you own. Do not delete the original rule so the example can pass

An existing writable root can merge a duplicate writable entry when Effective is generated. Read the generated paths and permissions. Do not expect a same-named output row for every Candidate rule. Field meanings are in [file-permission fields](configuration-fields.md#file-permission-fields)

**5 Generate Effective, then read the permission plan**

Save Candidate, then generate Effective to the named output path

```powershell
& $finshieldExe config materialize --candidate $candidateYaml --output $effectiveYaml --on-conflict replace
if ($LASTEXITCODE -ne 0) { throw 'Materialization failed; do not prepare or launch.' }
& $finshieldExe prepare plan --yaml-path $effectiveYaml --json
if ($LASTEXITCODE -ne 0) { throw 'Permission planning failed; do not apply or launch.' }
```

`--on-conflict replace` replaces an existing output whose contents differ. Without it, the default reports a conflict. If generation fails, fix the YAML or path error. Do not authorize, launch, or hand-edit Effective to bypass the error. The plan should match this configuration and the test paths. The generated file does not change live authorization

<a id="prepare-windows-configuration"></a>

**6 Finish preparation**

For ordinary use, open the Widget or console of this standalone install. When the page shows Not prepared, choose Start preparation, review the permission plan, and finish authorization from the page and the Windows prompts. If the old state is still shown, first check that the console and the CLI use the same install and the same configuration, then handle the result that the page shows

To apply from the CLI, use an administrator terminal of the **same account**. The command changes permissions and is not a read-only query, so check `prepare plan` first. `0.11.84` help says `prepare apply` repairs conflicting generic AppContainer ACLs by default. Removing a generic Deny affects other AppContainers, not only one FinShield process

Use a Windows test environment with whole-machine recovery if you need to restore the machine afterward. A separate YAML copy is not isolation. Restoring the two YAML files, or undoing one security domain, does not roll the whole machine back

```powershell
& $finshieldExe prepare apply --yaml-path $effectiveYaml --json
```

**7 Read the result**

After authorization succeeds, fails, or is cancelled, decide from `prepare check` on the selected Effective. Do not use a closed window or the exit code as the result

```powershell
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

| JSON `result` | Next step |
| --- | --- |
| `same` | Preparation record matches this configuration. Launch and test the real permissions |
| `unprepared` | No matching preparation yet. Return to the console or to `prepare apply` |
| `incomplete` | Preparation did not finish. Read `differences` and the original error |
| `different` | Configuration differs from the preparation record. Review the change, then prepare again |

`same` does not show whether the process is already in an AppContainer, or whether every permission is active. Next, follow [Windows CLI integration](../development/integration-guide.md#minimal-windows-cli-integration). In an ordinary terminal, start a test PowerShell and check workspace read and write, a denied write in the read-only directory, and a denied read in the denied directory

After a save, see [which processes use the new setting](configuration.md#activation-scope)

> **Limits**
>
> - `prepare apply` changes permissions on this machine. Removing a generic Deny affects other AppContainers
> - Restoring the two YAML files does not roll the machine back
