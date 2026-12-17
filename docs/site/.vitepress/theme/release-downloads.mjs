const repository = 'https://github.com/finogeeks/finsafe'

// Intel archives use the CLI target name rather than the product name.
export function releaseDownloads(release) {
  if (!release || release.draft || release.prerelease || !/^v\d+\.\d+\.\d+$/.test(release.tag_name)) return {}
  const version = release.tag_name.slice(1)
  const names = {
    windows: `finshield-${version}-x64-setup.exe`,
    'macos-arm64': `finshield-${version}-macos-arm64.tar.zst`,
    'macos-intel': `finsafe-v${version}-x86_64-apple-darwin.tar.zst`,
    linux: `finshield-${version}-linux-x64.tar.zst`,
  }
  const result = {}
  for (const [platform, name] of Object.entries(names)) {
    const expected = `${repository}/releases/download/${release.tag_name}/${name}`
    if (release.assets?.some(asset => asset.name === name && asset.browser_download_url === expected && asset.state === 'uploaded')) {
      result[platform] = expected
    }
  }
  return result
}

let pending
export function latestDownloads() {
  return pending ??= (async () => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    try {
      const response = await fetch('https://api.github.com/repos/finogeeks/finsafe/releases/latest', {
        signal: controller.signal,
        headers: { Accept: 'application/vnd.github+json' },
      })
      return response.ok ? releaseDownloads(await response.json()) : {}
    } catch {
      // Static links remain usable without JavaScript or when the API is unavailable.
      return {}
    } finally {
      clearTimeout(timeout)
    }
  })()
}
