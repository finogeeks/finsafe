// Use the pinned official SDK. No runtime patching or compatibility shim.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { once } from 'node:events';

const split = process.argv.indexOf('--');
if (split < 0) throw new Error('Expected -- before the target command');
const config = JSON.parse(fs.readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, ''));
const argv = process.argv.slice(split + 1);
const sdkRoot = config.paths.mxc_sdk;
const sdk = await import(pathToFileURL(path.join(sdkRoot, 'dist/v1/index.js')).href);
const version = JSON.parse(fs.readFileSync(path.join(sdkRoot, 'package.json'), 'utf8')).version;
const quote = value => '"' + value.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/g, '$1$1') + '"';
let child;
try {
  child = await sdk.spawn({
    command: argv.map(quote).join(' '), workingDirectory: process.cwd(),
    environment: { ...process.env }, inheritDefaultEnvironment: false, timeoutMs: 100000,
    containment: { type: 'processcontainer' },
    filesystem: { readonlyPaths: config.mxc_readonly, readwritePaths: config.mxc_readwrite,
      clearPolicyOnExit: true },
    network: { egress: { default: 'allow' }, ingress: { default: 'deny' } },
    ui: { disable: false, clipboard: 'none', allowInputInjection: false },
  });
  const drains = [];
  for (const [source, destination] of [[child.standardOutput, process.stdout], [child.standardError, process.stderr]]) {
    if (source) { source.pipe(destination, { end: false }); drains.push(once(source, 'end')); }
  }
  child.standardInput?.end();
  const result = await child.wait();
  await Promise.all(drains);
  console.error(JSON.stringify({ mxc_sdk_version: version, result, warnings: child.warnings }));
  process.exitCode = result.exitCode === 0 ? 0 : 1;
} catch (error) {
  console.error(JSON.stringify({ mxc_sdk_version: version, launch_error: error.message, code: error.code }));
  process.exitCode = 3;
} finally { child?.dispose(); }
