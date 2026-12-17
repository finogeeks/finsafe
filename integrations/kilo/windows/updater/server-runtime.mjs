import {writeLocalState} from '@finogeeks2026/finsafe-sdk';
import {readFileSync, writeFileSync} from 'node:fs';
import {appendFile} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import {createUpdater} from './coordinator.js';
import {nativeAdapter} from './native.js';
import {validateRequest, projectState} from './protocol.js';
import {windowsNative} from '../src/native.mjs';
import {buildLaunch} from '../src/handoff.mjs';
import {readPreparation, prepareRuntime, obtainShell} from '../src/preparation.js';
import {nativeDesktopChild, submitDesktopAuthorization} from '../src/connector.js';
import {stageRuntime, installRuntime} from '../install/runtime.js';
import {terminalRequestBytes, sessionArgs, createTerminalHandoffs} from '../src/terminal.mjs';
import {createPackageUpdates} from './package-update.mjs';


export async function serve(bootstrap, dependencies = {}) {

const logs = bootstrap.logs;
const root = fileURLToPath(new URL('../', import.meta.url)), call = dependencies.call ?? nativeAdapter(root), native = dependencies.native ?? windowsNative();
const version = JSON.parse(readFileSync(join(root, 'package.json'))).version;
const packageUpdates = createPackageUpdates({version,source:bootstrap.packageSource});
const record = event => {
  try {void appendFile(join(logs, 'events.jsonl'), JSON.stringify({at: Date.now(), ...event}) + '\n').catch(() => {});}
  catch { /* Diagnostics do not change native work or its result. */ }
};
let startup;
try {startup = await call({action: 'initialize_session_job', ...bootstrap.original, deadline: bootstrap.deadline});}
catch (error) {try {writeFileSync(join(logs, 'startup-error.json'), JSON.stringify({error: error.message}));} catch {} throw error;}
record({phase: 'coordinator', ...native.currentIdentity()});
const clients = new Map(), roots = new Map();
const terminalSelections = new Map();
const terminalHandoffs = createTerminalHandoffs();
let updater, unwatch, exiting = false, replacement, protectedListener, failureExit = 0;
const bound = (b, action, fields = {}) => {
  const previous = b.queue.pending ?? Promise.resolve();
  const current = previous.catch(() => {}).then(() => call({action, native: b.native, ...fields}));
  b.queue.pending = current;return current;
};
const report = (error, _binding, operation = 'lifecycle') => {record({phase: 'failed', operation, error: error.message});process.stderr.write(`FinShield ${operation}: ${error.message}\n`);};
const settingsFor = c => ({installation: c.installation, configuration: c.configuration,
  executable: join(c.installation, 'finsafe.exe'), yamlPath: join(c.configuration, 'effective.yaml'),
  stateDirectory: bootstrap.settings.stateDirectory, downloads: bootstrap.settings.downloadRoot, localAppData: bootstrap.settings.localAppData});
const ports = {
  backend: b => obtainShell(b.settings),
  bind: async b => b,
  alive: b => bound(b, 'alive'),
  mainAlive: b => b.native ? bound(b, 'main_alive') : call({action: 'startup_main_alive', startup: b.startup}),
  installation: b => bound(b, 'installation', {selected: b.selected === true}),
  async select(b, release) {const target = await bound(b, 'select_target', {release, ...b.roots, downloads: bootstrap.settings.downloadRoot});
    return {...b, ...target, selected: true, settings: {...b.settings, ...target,version:release}};},
  stage: (b, release, signal) => stageRuntime(b.settings.downloads, release, {signal}),
  async install(b, release, staged) {
    const candidate = await bound(b, 'stage_configuration'), previous = await bound(b, 'setup_inputs');
    const setup = await installRuntime(b.settings.downloads, release, {...b.settings, ...candidate, ...previous, staged,
      execute: request => call({action: 'run_setup', request, job_name: previous.jobName})});
    b.retainedWorker = setup.retainedWorker;
    return {phase: setup.rebootRequired ? 'reboot-required' : 'completed', nativeSetup: {code: setup.exitCode}};
  },
  async selected(_b, target) {
    if ((await bound(target, 'target_identity')).changed) throw Error('Changing the FinSAFE security domain is unsupported');
    writeLocalState(bootstrap.settings.stateDirectory, 'selected', {installation: target.installation, configuration: target.configuration});
  },
  async prepare(b) {
    if (dependencies.prepare) {
      return dependencies.prepare(b);
    }
    const acknowledgment = await prepareRuntime({...b.settings, retainedWorker: b.retainedWorker}, {
      run: (executable, args, options) => submitDesktopAuthorization(executable, args, {...options,
        spawnChild: () => nativeDesktopChild({start: () => bound(b, 'authorization_start', {retainedWorker: b.retainedWorker}),
          read: owner => call({action: 'authorization_read', owner})})})});
    b.retainedWorker = undefined;
    return acknowledgment;
  },
  preparation: (_b,connection) => readPreparation(connection),
  progress: (_b,connection,attempt) => readPreparation(connection,{attempt}),
  ready: async () => {}, restore: async () => {},
  async detach(b) {await b.queue?.pending?.catch(() => {});await call(b.native ? {action: 'detach', native: b.native} : {action: 'detach_startup_main', startup: b.startup});},
  async watchMain(b) {
    await unwatch?.();
    unwatch = call.watchMain(b.native ? {native: b.native} : {startup: b.startup}, () => {
      terminalHandoffs.cancel(Error('Kilo exited before terminal handoff'));
      if (!exiting) void updater.observeMainExits().catch(error => {report(error);finish(1);});
    });
  },
  async wrap(b, observeReplacement, onStopped) {
    let mainStopped = false;
    if (replacement) throw Error('Kilo replacement is already active');
    let resolveReplacement;
    const connected = new Promise(resolve => {resolveReplacement = resolve;});
    replacement = {binding: b, connected: resolveReplacement};
    const mainKey = b.mainKey;
    try {
      await (protectedListener ??= listen(true));
      const args = terminalSelections.get(mainKey) ?? await terminalHandoffs.wait(mainKey);
      const launch = buildLaunch({original: bootstrap.original, kilo: b.context.desktop, args,
        agentVersion: b.context.agentVersion, cwd: b.context.cwd, finsafe: b.settings.executable, yamlPath: b.settings.yamlPath}, process.env);
      await bound(b, 'stop_main');mainStopped = true;onStopped?.();record({phase: 'original-exited'});
      process.stdout.write('FinShield: starting protected Kilo and restoring your conversation...\n');
      record({phase: 'self-confine-launch', executable: launch.executable, cwd: launch.cwd});
      const supervisor = native.launch(launch, {inheritConsole: bootstrap.foreground === true, visible: true, breakaway: true});
      record({phase: 'supervisor-started', pid: supervisor.pid, created: supervisor.created});
      const completion = supervisor.wait().finally(() => supervisor.close());completion.catch(() => {});
      const peer = await Promise.race([connected, completion.then(code => {throw Error(`FinSAFE exited before protected Kilo bound (${code})`);})]);
      const retained = await bound(b, 'adopt_replacement', {replacement: peer.native, supervisor: supervisor.pid});
      observeReplacement(retained.mainKey);record({phase: 'protected-bound', mainKey: retained.mainKey});
      // The coordinator follows the exact retained Kilo handle. The supervisor owns confinement.
      completion.then(code => {record({phase: 'supervisor-exited', exitCode: code});if (code) report(Error(`FinSAFE exited (${code})`));}).catch(report);
    } catch (error) {
      if (mainStopped) failureExit = 1;
      report(error, b, 'restart');native.showError(`${error.message}\nLogs: ${logs}`);throw error;
    } finally {terminalSelections.delete(mainKey);replacement = undefined;}
  },
  report,
  async uninstall(b) {
    const {previousInstallation} = await bound(b, 'setup_inputs');
    if (!previousInstallation) throw Error('selected installation missing');
    return call({action: 'run_uninstall', installation: previousInstallation});
  },
  packageCheck: () => packageUpdates.check(),
  cancelPackageChecks: () => packageUpdates.cancelChecks(),
  packageUpdate: (b, target, global) => packageUpdates.install({executable:b.context.desktop,cwd:b.context.cwd},target,global),
};
updater = createUpdater({ports, startup});
await ports.watchMain(startup);
updater.closed.then(() => finish(failureExit));
async function finish(code) {
  if (exiting) return;exiting = true;
  terminalHandoffs.cancel(Error('Kilo coordinator is closing'));
  await unwatch?.();await updater.drain();record({phase: 'coordinator-exited', exitCode: code});
  writeFileSync(join(logs, 'result.json'), JSON.stringify({exitCode: code}));process.exit(code);
}
async function materialize(message, context) {
  // Attribution stays in the application adapter; the native SDK inputs are unchanged.
  const {agentVersion, ...nativeContext} = context;
  const value = await call({action: 'bind', connection: message.connection, context: nativeContext});
  const c = value.context;
  if (typeof agentVersion === 'string') c.agentVersion = agentVersion;
  if (!value.protected) roots.set(value.profile, {nativeVersionRoot: c.nativeVersionRoot, configurationVersionRoot: c.configurationVersionRoot});
  const trusted = roots.get(value.profile);if (!trusted) throw Error('No ordinary-bound version roots for this profile');
  return {...value, ...c, context: c, settings: settingsFor(c), roots: trusted, queue: {}};
}
async function dispatch(message) {
  if (['terminal', 'terminal-state'].includes(message.request.operation)) {
    const request = message.request;terminalRequestBytes(request);
    const client = clients.get(request.client);
    if (!client || client.peer !== message.peer) throw Error('Kilo client binding differs');
    if (request.operation === 'terminal-state') return terminalHandoffs.state(client.binding.mainKey);
    if (!await bound(client.binding, 'main_alive')) throw Error('Kilo Main departed');
    const args = request.ticket && !request.sessionID ? client.binding.context.args : sessionArgs(client.binding.context.args, client.binding.context.cwd, request.sessionID);
    if (request.ticket) terminalHandoffs.acknowledge(client.binding.mainKey, request.ticket, args);
    else terminalSelections.set(client.binding.mainKey, args);
    return {selected: true};
  }
  const request = validateRequest(message.request);
  if (request.operation === 'hello') return {version, protocol: 1, usageContext: true, coordinator: native.currentIdentity(), original: bootstrap.original};
  if (['admit', 'keep', 'bind'].includes(request.operation)) {
    const b = await materialize(message, request.context);
    if (request.operation === 'admit') return updater.admit(b);
    if (request.operation === 'keep') return updater.keep(b);
    if (b.protected && replacement) replacement.connected(b);
    const id = await updater.bind(b), client = randomUUID();clients.set(client, {id, peer: message.peer, binding: b});return {client};
  }
  const client = clients.get(request.client);
  if (!client || client.peer !== message.peer) throw Error('Kilo client binding differs');
  try {const fields=request.operation==='package-update'?{version:request.version,global:request.global}:{};
    const value = await updater.request(client.id, request.operation, fields);return request.operation === 'status' ? projectState(value) : value;}
  finally {if (request.operation === 'release') clients.delete(request.client);}
}
async function listen(container) {
  const server = await call({action: 'server', container});
  void (async () => {for (;;) {
    let message;
    try {message = await call({action: 'receive', server: server.server});}
    catch (error) {report(error);if (error.message.includes('updater listener')) {await finish(1);return;}continue;}
    if (!message) continue;
    void (async () => {
      let response;try {response = {ok: true, value: await dispatch(message)};}
      catch (error) {response = {ok: false, error: error.message.slice(0, 2048)};}
      try {await call({action: 'reply', connection: message.connection, response});}
      catch (error) {
        // Wrap admission resolves only after the retained ordinary Main exits.
        // Its dead client cannot receive this response; replacement owns startup.
        if (message.request.operation === 'admit' && response.ok && response.value?.period === 'wrap')
          record({phase: 'startup-main-replaced', detail: error.message});
        else report(error, undefined, 'reply');
      }
    })();
  }})().catch(error => {report(error);void finish(1);});
}
await listen(false);

}
