'use strict';
const fs = require('node:fs/promises');
const {existsSync} = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {execFile, spawn} = require('node:child_process');
const {promisify} = require('node:util');
const {resolveSettings} = require('./settings.cjs');

// Explicit management operation. Protected startup never downloads or installs.
async function installRuntime(settings, {fetch, signal, cdnBaseUrl = require('./download-source.json').cdnBaseUrl,
  run = promisify(execFile), confined = false, localArchive, sha256, onProgress = () => {}} = {}) {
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
  // Progress observes the existing verified download; it cannot select bytes.
  const request = fetch ?? globalThis.fetch;
  // Both sources stream the same archive. Show the furthest observed progress once.
  let highestPercent, verifying = false;
  const progressFetch = async (url, options) => {
    const response = await request(url, options);
    if (!response.ok || !url.endsWith('.tar.zst') || !response.body) return response;
    return {
      ok: response.ok,
      async arrayBuffer() {
        const total = Number(response.headers.get('content-length')) || undefined;
        const chunks = []; let received = 0;
        for await (const chunk of response.body) {
          chunks.push(chunk); received += chunk.length;
          const percent = total ? Math.min(100, Math.floor(received / total * 100)) : undefined;
          if (verifying || (highestPercent !== undefined && (percent ?? 0) <= highestPercent)) continue;
          highestPercent = percent;
          onProgress({phase: 'downloading', stage: 'downloading', received, total, overall_percent: percent});
        }
        if (!verifying) {
          verifying = true;
          onProgress({phase: 'installing', stage: 'verifying'});
        }
        return Buffer.concat(chunks);
      },
    };
  };
  onProgress({phase: 'downloading', stage: 'downloading'});
  let bytes;
  if (localArchive !== undefined) {
    if (typeof localArchive !== 'string' || !path.isAbsolute(localArchive) || !/^[a-f0-9]{64}$/i.test(sha256 ?? '')) {
      throw Error('A local package requires an absolute archive path and SHA256');
    }
    bytes = await fs.readFile(localArchive, {signal});
    verifyPayload(bytes, `${sha256}  ${settings.archiveName}`, settings.archiveName, 'macOS payload');
  } else bytes = await downloadRelease(settings.version, cdnBaseUrl,
    {name: settings.archiveName, kind: 'cli', extension: '.tar.zst',
      description: 'macOS archive', checksumLabel: 'macOS payload'}, {fetch: progressFetch, signal});
  signal?.throwIfAborted();
  onProgress({phase: 'installing', stage: 'installing'});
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

// Fixed management worker. It receives no page-provided command or destination.
function installRuntimeInWorker(settings, {signal, onProgress = () => {}} = {}) {
  signal?.throwIfAborted();
  if (!settings.managed) throw Error('Cannot install over an explicit executable selection');
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [__filename, '--version', settings.version], {
      env: {...process.env, ELECTRON_RUN_AS_NODE: '1'}, stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    });
    let output = '', diagnostic = '';
    child.stdout.on('data', bytes => { output = (output + bytes).slice(-16384); });
    child.stderr.on('data', bytes => { diagnostic = (diagnostic + bytes).slice(-16384); });
    child.on('message', message => { if (message?.type === 'progress') onProgress(message.progress); });
    const cancel = () => { if (child.connected) child.send({type: 'cancel'}, () => {}); };
    signal?.addEventListener('abort', cancel, {once: true});
    child.once('error', reject);
    child.once('close', (code, terminated) => {
      signal?.removeEventListener('abort', cancel);
      if (signal?.aborted) return reject(signal.reason);
      if (code !== 0) return reject(Error(diagnostic.trim() || `FinShield installation failed (${code ?? terminated})`));
      try { resolve(JSON.parse(output)); } catch (error) { reject(error); }
    });
  });
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const local = args.length === 6 && args[2] === '--archive' && args[4] === '--sha256';
  if (process.platform !== 'darwin' || (args.length !== 2 && !local) || args[0] !== '--version') {
    console.error('Usage on macOS: node runtime.cjs --version <version> [--archive <absolute-path> --sha256 <hash>]');
    process.exitCode = 1;
  } else {
    const controller = new AbortController();
    const cancel = () => controller.abort(Error('DSH runtime preparation cancelled'));
    process.on('disconnect', cancel);
    process.on('message', message => { if (message?.type === 'cancel') cancel(); });
    process.on('SIGTERM', cancel);
    Promise.resolve().then(() => installRuntime(resolveSettings({version: args[1]}), {
      ...local ? {localArchive: args[3], sha256: args[5]} : {}, signal: controller.signal,
      onProgress: progress => { if (process.connected) process.send({type: 'progress', progress}, () => {}); },
    })).then(result => console.log(JSON.stringify(result)), error => { console.error(error.message); process.exitCode = 1; })
      .finally(() => { if (process.connected) process.disconnect(); });
  }
}

module.exports = {installRuntime, installRuntimeInWorker};
