# Bounded fixture for docs/en/protection/resource-limits.md.
# At most three children; each exits after five seconds if cleanup is interrupted.
$children = [Collections.Generic.List[Diagnostics.Process]]::new()
try {
    for ($i = 1; $i -le 3; $i++) {
        try {
            $s = [Diagnostics.ProcessStartInfo]::new()
            $s.FileName = 'C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe'
            $s.Arguments = '-NoLogo -NoProfile -NonInteractive -Command [Threading.Thread]::Sleep(5000)'
            $s.UseShellExecute = $false
            $s.CreateNoWindow = $true
            $p = [Diagnostics.Process]::Start($s)
            $children.Add($p)
            [Console]::WriteLine(('child_started={0}' -f $p.Id))
        } catch {
            [Console]::WriteLine(('spawn_failed={0}' -f $_.Exception.Message))
            break
        }
    }
    [Threading.Thread]::Sleep(300)
} finally {
    foreach ($p in $children) {
        if (-not $p.HasExited) { $p.Kill() }
        $p.WaitForExit()
        [Console]::WriteLine(('child_reaped={0}' -f $p.Id))
    }
}
