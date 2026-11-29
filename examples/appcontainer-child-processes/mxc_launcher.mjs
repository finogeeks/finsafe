// Public SDK adapter. SDK installations and all paths belong to the owned lab.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { once } from 'node:events';

const argv = process.argv.slice(2);
function option(name) {
  const index = argv.indexOf(name);
  if (index < 0) throw new Error(`Missing ${name}`);
  return argv[index + 1];
}
const sdkRoot = path.resolve(option('--sdk'));
const lab = path.resolve(option('--lab'));
const sdk = await import(pathToFileURL(path.join(sdkRoot, 'dist/v1/index.js')).href);
const version = JSON.parse(fs.readFileSync(path.join(sdkRoot, 'package.json'), 'utf8')).version;
const index = argv.indexOf('--');
const command = index < 0 ? [] : argv.slice(index + 1);
const timeoutIndex = argv.indexOf('--timeout-ms');
const timeoutMs = timeoutIndex < 0 ? 45000 : Number(argv[timeoutIndex + 1]);
if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0) throw new Error('Invalid --timeout-ms');
function quote(value) {
  return '"' + value.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/g, '$1$1') + '"';
}
const environment = { ...process.env, TEMP: path.join(lab, 'temp'), TMP: path.join(lab, 'temp') };
// Tool probes need no provider credentials, tokens or inherited authentication.
for (const key of Object.keys(environment)) {
  if (/(?:TOKEN|SECRET|PASSWORD|API_KEY|AUTHORIZATION|COOKIE)/i.test(key)) delete environment[key];
}
const request = {
  command: command.length ? command.map(quote).join(' ') : 'cmd.exe /d /c echo AC_PROBE_OK',
  workingDirectory: path.join(lab, 'probes'),
  environment,
  inheritDefaultEnvironment: false,
  timeoutMs,
  containment: { type: 'processcontainer' },
  filesystem: {
    readonlyPaths: [path.join(lab, 'runtime'), path.join(lab, 'probes'),
      path.join(lab, 'tools'), path.join(lab, 'agents-python'),
      path.join(lab, 'hermes-python'), path.join(lab, 'sources')],
    readwritePaths: [path.join(lab, 'workspace'), path.join(lab, 'temp'), path.join(lab, 'homes')],
    clearPolicyOnExit: true,
  },
  network: { egress: { default: 'allow' }, ingress: argv.includes('--allow-host-loopback')
    ? { default: 'allow', hostLoopback: 'allow' } : { default: 'deny' } },
  ui: { disable: false, clipboard: 'none', allowInputInjection: false },
};
if (argv.includes('--probe-only')) {
  let probe;
  try { probe = sdk.probe(request); } catch (error) { probe = { error: error.message }; }
  console.log(JSON.stringify({ sdkVersion: version, platform: sdk.getPlatformSupport(), probe }, null, 2));
} else {
  let child;
  try {
    child = await sdk.spawn(request);
    if (child.id > 0) console.log(JSON.stringify({ probe: 'ac-child-process', event: 'process',
      role: 'sandbox-root', pid: child.id }));
    const drains = [];
    for (const [source, destination] of [[child.standardOutput, process.stdout], [child.standardError, process.stderr]]) {
      if (source) {
        source.pipe(destination, { end: false });
        drains.push(once(source, 'end'));
      }
    }
    child.standardInput?.end();
    const result = await child.wait();
    await Promise.all(drains);
    console.error(JSON.stringify({ mxc_sdk_version: version, result, warnings: child.warnings }));
    process.exitCode = result.exitCode === 0 ? 0 : 1;
  } catch (error) {
    console.error(JSON.stringify({ mxc_sdk_version: version, launch_error: error.message, code: error.code }));
    process.exitCode = 3;
  } finally {
    child?.dispose();
  }
}
