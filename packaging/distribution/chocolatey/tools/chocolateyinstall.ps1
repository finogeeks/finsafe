$ErrorActionPreference = 'Stop'
if (Get-OSArchitectureWidth -Compare 64) {
    Install-ChocolateyPackage -PackageName 'finshield' -FileType 'exe' -SilentArgs '/S' -Url64bit 'https://github.com/finogeeks/finsafe/releases/download/v0.12.3/finshield-0.12.3-x64-setup.exe' -Checksum64 '64cee2c51cc355fd553a58101f2bd95ada926e2f2fe1055a71898f4dfa3bb801' -ChecksumType64 'sha256' -ValidExitCodes @(0, 3010)
} else {
    throw 'FinShield requires Windows x64.'
}
