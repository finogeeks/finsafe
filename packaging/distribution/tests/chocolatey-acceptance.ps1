param(
    [Parameter(Mandatory)][ValidateSet('install', 'upgrade', 'community')][string]$Scenario
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
# This changes machine-wide installation state. Run only on a disposable hosted runner.
if ($env:GITHUB_ACTIONS -ne 'true' -or $env:RUNNER_ENVIRONMENT -ne 'github-hosted' -or $env:RUNNER_OS -ne 'Windows') {
    throw 'This acceptance test requires a disposable GitHub-hosted Windows runner.'
}
$principal = [Security.Principal.WindowsPrincipal]::new([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    throw 'Package lifecycle acceptance requires administrator access.'
}
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '../../..')).Path
$packageRoot = Join-Path $repoRoot 'packaging/distribution/chocolatey'
$outputRoot = Join-Path $repoRoot 'target/chocolatey'
$packages = Join-Path $outputRoot 'packages'
New-Item -ItemType Directory -Path $packages -Force | Out-Null
$report = [ordered]@{
    commit = $env:GITHUB_SHA
    scenario = $Scenario
    os = [Environment]::OSVersion.VersionString
    result = 'running'
    commands = [Collections.Generic.List[object]]::new()
}

function Invoke-Choco([string]$Label, [string[]]$Arguments) {
    $timer = [Diagnostics.Stopwatch]::StartNew()
    & choco @Arguments 2>&1 | Tee-Object -FilePath (Join-Path $outputRoot "$Label.log") | Write-Host
    $code = $LASTEXITCODE
    $report.commands.Add(@{ label = $Label; arguments = $Arguments; exitCode = $code; seconds = $timer.Elapsed.TotalSeconds })
    if ($code -notin @(0, 3010)) { throw "Chocolatey $Label failed with exit code $code" }
}

function Get-FinShieldInstallation {
    foreach ($root in @('HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall',
                        'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall')) {
        Get-ChildItem -LiteralPath $root -ErrorAction SilentlyContinue |
            Where-Object { $_.PSChildName -match '^FinSAFE($|\.)' } |
            Get-ItemProperty
    }
}

function Assert-Installed([string]$Version) {
    $entries = @(Get-FinShieldInstallation)
    if ($entries.Count -ne 1) { throw "Expected one installation, found $($entries.Count)" }
    $entry = $entries[0]
    if ($entry.DisplayVersion -ne $Version) { throw "Installed version is $($entry.DisplayVersion), expected $Version" }
    $executable = Join-Path $entry.InstallLocation 'finsafe.exe'
    $versionOutput = & $executable version 2>&1
    if ($LASTEXITCODE -ne 0 -or ($versionOutput -join "`n") -notmatch [regex]::Escape($Version)) {
        throw "CLI version check failed: $versionOutput"
    }
    $signature = Get-AuthenticodeSignature -LiteralPath $executable
    if ($signature.Status -ne 'Valid') { throw "Installed CLI signature is $($signature.Status)" }
    $pathEntries = @([Environment]::GetEnvironmentVariable('Path', 'Machine').Split(';') |
        Where-Object { $_.TrimEnd('\') -ieq $entry.InstallLocation.TrimEnd('\') })
    if ($pathEntries.Count -ne 1) { throw "Expected one machine PATH entry, found $($pathEntries.Count)" }
    [pscustomobject]@{ version = $entry.DisplayVersion; location = $entry.InstallLocation; signature = "$($signature.Status)"; cli = "$versionOutput" }
}

$ownedInstallation = $null
try {
    if (@(Get-FinShieldInstallation).Count -ne 0 -or (Test-Path (Join-Path $env:ProgramFiles 'FinSAFE'))) {
        throw 'The runner already contains FinShield; refusing to change an existing installation.'
    }
    [xml]$manifest = Get-Content (Join-Path $packageRoot 'finshield.nuspec') -Raw
    $version = [string]$manifest.package.metadata.version
    if ($Scenario -ne 'community') {
        Invoke-Choco 'pack' @('pack', (Join-Path $packageRoot 'finshield.nuspec'), "--outputdirectory=$packages")
    }
    $options = @('-y', '--no-progress', '--execution-timeout=180', '--use-package-exit-codes')
    if ($Scenario -eq 'community') {
        $source = 'https://community.chocolatey.org/api/v2/'
        [xml]$package = (Invoke-WebRequest -Uri "${source}Packages(Id='finshield',Version='$version')").Content
        $properties = $package.SelectSingleNode("//*[local-name()='properties']")
        $report.community = [ordered]@{ source = $source; checkedAt = [DateTime]::UtcNow.ToString('o') }
        foreach ($field in @('Version', 'IsApproved', 'PackageStatus', 'PackageTestResultStatus',
                             'PackageValidationResultStatus', 'PackageApprovedDate')) {
            $report.community[$field] = $properties.SelectSingleNode("*[local-name()='$field']").InnerText
        }
        if ($report.community.IsApproved -ne 'true' -or $report.community.PackageStatus -ne 'Approved' -or
            $report.community.PackageTestResultStatus -ne 'Passing' -or $report.community.PackageValidationResultStatus -ne 'Passing') {
            throw 'The community package must be approved and pass automated checks before acceptance.'
        }
        # Exercise the user command against the public feed, without a locally packed package.
        Invoke-Choco 'install-community' @('install', 'finshield', "--source=$source", '-y')
    } elseif ($Scenario -eq 'upgrade') {
        # Test-only predecessor built from the same packaging and a pinned public installer.
        # The predecessor is never included in the publishable artifact directory.
        $previous = '0.12.2'
        $fixture = Join-Path $outputRoot 'upgrade-fixture'
        $fixtureTools = Join-Path $fixture 'tools'
        New-Item -ItemType Directory -Path $fixtureTools -Force | Out-Null
        $oldManifest = (Get-Content (Join-Path $packageRoot 'finshield.nuspec') -Raw).Replace($version, $previous)
        Set-Content (Join-Path $fixture 'finshield.nuspec') $oldManifest -Encoding utf8
        $oldInstall = (Get-Content (Join-Path $packageRoot 'tools/chocolateyinstall.ps1') -Raw).Replace($version, $previous)
        $oldInstall = $oldInstall.Replace('64cee2c51cc355fd553a58101f2bd95ada926e2f2fe1055a71898f4dfa3bb801',
            '221768ae756576606a4e7fba1356375cc78700bc9710c60325f3fad97a9e344b')
        Set-Content (Join-Path $fixtureTools 'chocolateyinstall.ps1') $oldInstall -Encoding utf8
        Invoke-Choco 'pack-predecessor' @('pack', (Join-Path $fixture 'finshield.nuspec'), "--outputdirectory=$fixture")
        Invoke-Choco 'install-predecessor' (@('install', 'finshield', "--version=$previous", "--source=$fixture") + $options)
        $report.predecessor = Assert-Installed $previous
        $ownedInstallation = $report.predecessor.location
        Invoke-Choco 'upgrade' (@('upgrade', 'finshield', "--version=$version", "--source=$packages") + $options)
    } else {
        Invoke-Choco 'install' (@('install', 'finshield', "--version=$version", "--source=$packages") + $options)
    }
    $report.installed = Assert-Installed $version
    if ($ownedInstallation -and $report.installed.location -ne $ownedInstallation) { throw 'Upgrade changed the installation directory.' }
    $ownedInstallation = $report.installed.location
    Invoke-Choco 'uninstall' (@('uninstall', 'finshield') + $options)
    if (@(Get-FinShieldInstallation).Count -ne 0) { throw 'Uninstall left a product registration.' }
    foreach ($file in @('finsafe.exe', 'finsafe-service.exe', 'finsafe-uninstall.exe')) {
        if (Test-Path (Join-Path $ownedInstallation $file)) { throw "Uninstall left $file" }
    }
    if ([Environment]::GetEnvironmentVariable('Path', 'Machine').Split(';').Where({ $_.TrimEnd('\') -ieq $ownedInstallation.TrimEnd('\') }).Count) {
        throw 'Uninstall left the machine PATH entry.'
    }
    $services = @(Get-CimInstance Win32_Service | Where-Object { $_.PathName -like "*$ownedInstallation*" })
    if ($services.Count) { throw 'Uninstall left an installed product service.' }
    $packageState = & choco list --exact finshield --limit-output
    if ($LASTEXITCODE -ne 0 -or $packageState) { throw "Uninstall left Chocolatey package state: $packageState" }
    $report.result = 'passed'
} catch {
    $report.result = 'failed'
    $report.error = $_.Exception.Message
    throw
} finally {
    # The hosted runner is destroyed after the job, including after a failed native uninstall.
    $report.remainingInstallations = @(Get-FinShieldInstallation | Select-Object DisplayName, DisplayVersion, InstallLocation, QuietUninstallString)
    $report | ConvertTo-Json -Depth 8 | Set-Content (Join-Path $outputRoot 'result.json') -Encoding utf8
    $chocoLog = Join-Path $env:ChocolateyInstall 'logs/chocolatey.log'
    if (Test-Path $chocoLog) { Copy-Item -LiteralPath $chocoLog -Destination (Join-Path $outputRoot 'chocolatey.log') }
    # These folders belong to the product on this empty disposable fixture.
    # Preserve diagnostic logs only, never configuration, certificates or keys.
    foreach ($scope in @(@{ name = 'user'; root = $env:LOCALAPPDATA }, @{ name = 'machine'; root = $env:ProgramData })) {
        $logRoot = Join-Path $scope.root 'FinSAFE/logs'
        if (Test-Path $logRoot) {
            Get-ChildItem -LiteralPath $logRoot -File -Recurse -Filter '*.log' | ForEach-Object {
                Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $outputRoot ($scope.name + '-' + $_.Name))
            }
            $installerLog = Join-Path $logRoot 'installer.jsonl'
            if (Test-Path $installerLog) {
                Copy-Item -LiteralPath $installerLog -Destination (Join-Path $outputRoot ($scope.name + '-installer.log'))
            }
        }
    }
}
