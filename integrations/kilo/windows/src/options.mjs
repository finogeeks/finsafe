import {win32 as path} from 'node:path';

export function absolutePath(value, name) {
  if (typeof value !== 'string' || value.includes('\0') || !path.isAbsolute(value) || path.parse(value).root.length < 2)
    throw Error(`${name} must be a full absolute Windows path`);
  return value;
}

export function resolveOptions(input = {}, env = process.env) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('FinShield options must be an object');
  for (const key of Object.keys(input))
    if (!['finsafe', 'yamlPath', 'stateDirectory', 'visible'].includes(key)) throw Error(`Unknown FinShield option: ${key}`);
  const installed = (key, ...parts) => path.join(absolutePath(env[key], key), ...parts);
  const result = {
    finsafe: input.finsafe ?? installed('ProgramFiles', 'FinSAFE', 'finsafe.exe'),
    yamlPath: input.yamlPath ?? installed('ProgramData', 'FinSAFE', 'kilo-plugin', 'config', 'effective.yaml'),
    stateDirectory: input.stateDirectory ?? installed('LOCALAPPDATA', 'FinSAFE', 'kilo'),
    visible: input.visible ?? true,
  };
  for (const key of ['finsafe', 'yamlPath', 'stateDirectory']) absolutePath(result[key], key);
  if (typeof result.visible !== 'boolean') throw Error('visible must be a boolean');
  return result;
}
