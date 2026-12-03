# Bounded fixture for docs/en/protection/resource-limits.md.
# Read this file on the host and pass its text with PowerShell -Command.
$items = [Collections.Generic.List[byte[]]]::new()
try {
    for ($i = 1; $i -le 10; $i++) {
        $b = [byte[]]::new(16777216)
        for ($j = 0; $j -lt $b.Length; $j += 4096) { $b[$j] = 1 }
        $items.Add($b)
        [Console]::WriteLine(('allocated_mib={0}' -f ($i * 16)))
    }
    exit 0
} catch {
    [Console]::WriteLine(('allocation_failed={0}' -f $_.Exception.GetType().Name))
    exit 23
}
