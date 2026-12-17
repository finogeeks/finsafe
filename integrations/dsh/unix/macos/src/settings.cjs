'use strict';
const path = require('node:path');
const os = require('node:os');
const {version: pluginVersion} = require('../../../package.json');

function resolveSettings({home = os.homedir(), version = pluginVersion, arch = process.arch, executable} = {}) {
  if (!path.isAbsolute(home)) throw Error('FinShield home must be an absolute path');
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('A stable FinShield version is required');
  if (arch !== 'arm64') throw Error('FinShield DSH macOS currently supports arm64 only');
  if (executable !== undefined && (typeof executable !== 'string' || !path.isAbsolute(executable))) {
    throw Error('FinShield executable must be an explicit absolute path');
  }
  const installation = path.join(home, '.local/share/finshield/dsh/runtime', version);
  return {
    version, installation, managed: executable === undefined,
    executable: executable ?? path.join(installation, 'finsafe'),
    downloadRoot: path.join(home, 'Library/Caches/FinShield/dsh/downloads'),
    archiveName: `finshield-${version}-macos-arm64.tar.zst`,
    archiveRoot: `finsafe-v${version}-aarch64-apple-darwin`,
  };
}

module.exports = {resolveSettings};
