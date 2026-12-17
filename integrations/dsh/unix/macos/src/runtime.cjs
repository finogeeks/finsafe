'use strict';
const fs = require('node:fs/promises');
const {existsSync} = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {execFile} = require('node:child_process');
const {promisify} = require('node:util');
const {resolveSettings} = require('./settings.cjs');

// Explicit management operation. Protected startup never downloads or installs.
async function installRuntime(settings, {fetch, signal, cdnBaseUrl = require('./download-source.json').cdnBaseUrl,
  run = promisify(execFile), confined = false, localArchive, sha256} = {}) {
  if (confined) throw Error('Protected Host cannot install native FinShield');
  if (!settings.managed) throw Error('Cannot install over an explicit executable selection');
  signal?.throwIfAborted();
  try {
    await fs.lstat(settings.installation);
    throw Error(`FinShield version already installed: ${settings.installation}`);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  // A checkout uses its source owner; an independent package uses its delivered copy.
  const sourceOwner = path.resolve(__dirname, '../../../../common/release-download.mjs');
  const {downloadRelease, verifyPayload} = await import(existsSync(sourceOwner)
    ? pathToFileURL(sourceOwner).href : '../../../shared/release-download.js');
  let bytes;
  if (localArchive !== undefined) {
    if (typeof localArchive !== 'string' || !path.isAbsolute(localArchive) || !/^[a-f0-9]{64}$/i.test(sha256 ?? '')) {
      throw Error('A local package requires an absolute archive path and SHA256');
    }
    bytes = await fs.readFile(localArchive, {signal});
    verifyPayload(bytes, `${sha256}  ${settings.archiveName}`, settings.archiveName, 'macOS payload');
  } else bytes = await downloadRelease(settings.version, cdnBaseUrl,
    {name: settings.archiveName, kind: 'cli', extension: '.tar.zst',
      description: 'macOS archive', checksumLabel: 'macOS payload'}, {fetch, signal});
  signal?.throwIfAborted();
  await fs.mkdir(settings.downloadRoot, {recursive: true});
  const downloadDirectory = await fs.mkdtemp(path.join(settings.downloadRoot, settings.version + '-'));
  const archive = path.join(downloadDirectory, settings.archiveName);
  await fs.writeFile(archive, bytes, {mode: 0o600});
  const parent = path.dirname(settings.installation);
  await fs.mkdir(parent, {recursive: true});
  const staging = await fs.mkdtemp(path.join(parent, '.install-'));
  try {
    const {stdout} = await run('/usr/bin/tar', ['-tf', archive], {signal});
    const entries = stdout.trim().split(/\r?\n/);
    if (!entries.length || entries.some(entry => {
      const parts = entry.split('/');
      return path.posix.isAbsolute(entry) || parts.includes('..') || parts[0] !== settings.archiveRoot;
    })) throw Error(`Invalid FinShield archive path for v${settings.version}; expected ${settings.archiveRoot}`);
    const listing = await run('/usr/bin/tar', ['-tvf', archive], {signal});
    if (listing.stdout.trim().split(/\r?\n/).some(line => !/^[-d]/.test(line))) {
      throw Error('FinShield archive must contain only regular files and directories');
    }
    await run('/usr/bin/tar', ['-xf', archive, '--no-same-owner', '--no-same-permissions', '--strip-components', '1', '-C', staging], {signal});
    const binary = path.join(staging, 'finsafe');
    if (!(await fs.lstat(binary)).isFile()) throw Error('FinShield archive contains no regular finsafe executable');
    await fs.chmod(binary, 0o755);
    const versionResult = await run(binary, ['--version'], {signal});
    const reported = /^finsafe\s+(\S+)/.exec(versionResult.stdout.trim())?.[1];
    if (reported !== settings.version) {
      throw Error(`FinShield executable version mismatch: expected ${settings.version}, got ${reported ?? versionResult.stdout.trim()}`);
    }
    signal?.throwIfAborted();
    await fs.rename(staging, settings.installation);
    return {version: settings.version, executable: settings.executable, archive};
  } finally {
    await fs.rm(staging, {recursive: true, force: true});
  }
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const local = args.length === 6 && args[2] === '--archive' && args[4] === '--sha256';
  if (process.platform !== 'darwin' || (args.length !== 2 && !local) || args[0] !== '--version') {
    console.error('Usage on macOS: node runtime.cjs --version <version> [--archive <absolute-path> --sha256 <hash>]');
    process.exitCode = 1;
  } else Promise.resolve().then(() => installRuntime(resolveSettings({version: args[1]}),
    local ? {localArchive: args[3], sha256: args[5]} : {}))
    .then(result => console.log(JSON.stringify(result)), error => { console.error(error.message); process.exitCode = 1; });
}

module.exports = {installRuntime};
