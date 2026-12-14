$ErrorActionPreference = 'Stop'
if (Get-OSArchitectureWidth -Compare 64) {
    Install-ChocolateyPackage -PackageName 'finshield' -FileType 'exe' -SilentArgs '/S' -Url64bit 'https://github.com/finogeeks/finsafe/releases/download/v0.12.2/finshield-0.12.2-x64-setup.exe' -Checksum64 '221768ae756576606a4e7fba1356375cc78700bc9710c60325f3fad97a9e344b' -ChecksumType64 'sha256' -ValidExitCodes @(0, 3010)
} else {
    throw 'FinShield requires Windows x64.'
}
