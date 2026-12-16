import {win32 as path} from 'node:path';
import {readFileSync, existsSync} from 'node:fs';
import {createRequire} from 'node:module';
import {absolutePath} from './options.mjs';

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
export const pluginVersion = manifest.version;
export const release = manifest.finshield.nativeVersion;
export function lifecycleSettings(options = {}, env = process.env) {
  if (!options || typeof options !== 'object' || Array.isArray(options)) throw Error('FinShield options must be an object');
  for (const key of Object.keys(options))
    if (!['nativeVersionRoot', 'configurationVersionRoot', 'stateDirectory', 'visible'].includes(key)) throw Error(`Unknown FinShield option: ${key}`);
  const installed = (name, ...parts) => path.join(absolutePath(env[name], name), ...parts);
  const nativeVersionRoot = options.nativeVersionRoot ?? installed('ProgramFiles', 'FinSAFE', 'kilo-plugin-versions');
  const configurationVersionRoot = options.configurationVersionRoot ?? installed('ProgramData', 'FinSAFE', 'kilo-plugin-versions');
  const stateDirectory = options.stateDirectory ?? installed('LOCALAPPDATA', 'FinSAFE', 'kilo');
  const stored = existsSync(path.join(stateDirectory, 'state.sqlite')) || existsSync(path.join(stateDirectory, 'selected.json'));
  const current = stored ? createRequire(import.meta.url)('@finogeeks2026/finsafe-sdk').readLocalState(stateDirectory, 'selected') ?? {} : {};
  if (!current || typeof current !== 'object' || Array.isArray(current)
      || Object.keys(current).some(key => !['installation', 'configuration'].includes(key))) throw Error('Invalid selected FinShield instance settings');
  const result = {nativeVersionRoot, configurationVersionRoot,
    installation: current.installation ?? path.join(nativeVersionRoot, release), configuration: current.configuration ?? path.join(configurationVersionRoot, release, 'config'),
    stateDirectory,
    downloadRoot: installed('LOCALAPPDATA', 'FinSAFE', 'kilo', 'downloads'),
    runtimeRoot: installed('LOCALAPPDATA', 'FinSAFE', 'kilo-updater'), localAppData: absolutePath(env.LOCALAPPDATA, 'LOCALAPPDATA'),
    visible: options.visible ?? false};
  for (const [key, value] of Object.entries(result)) if (key !== 'visible') absolutePath(value, key);
  if (typeof result.visible !== 'boolean') throw Error('visible must be a boolean');
  return result;
}
