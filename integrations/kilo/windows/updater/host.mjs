import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {nativeAdapter} from './native.js';
import {requestBytes} from './protocol.js';
import {windowsNative} from '../src/native.mjs';
import {replacementArgs} from '../src/arguments.mjs';
import {release, pluginVersion} from '../src/lifecycle-settings.mjs';
import {terminalRequestBytes} from '../src/terminal.mjs';
import {foregroundConnection} from '../src/foreground.mjs';
import {stagePluginPackage} from './common/package.js';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
export function stageUpdater(settings) {
  return stagePluginPackage(packageRoot, settings.runtimeRoot);
}

export function copyClientSupport(settings) {
  if (!settings.clientSupportDirectory) throw Error('Kilo did not provide its writable state directory');
  const support = join(settings.clientSupportDirectory, pluginVersion);
  mkdirSync(join(support, 'bin'), {recursive: true});
  const dll = join(support, 'bin', 'finshield_kilo_native.dll');
  if (!existsSync(dll)) cpSync(join(packageRoot, 'bin', 'finshield_kilo_native.dll'), dll);
  return support;
}
export async function hostConnections(settings, dependencies = {}) {
  const native = dependencies.native ?? windowsNative(), identity = native.currentIdentity();
  let support;
  if (identity.appContainer) {
    support = (dependencies.copyClientSupport ?? copyClientSupport)(settings);
  } else support = await (dependencies.stageUpdater ?? stageUpdater)(settings);
  const stage = support, call = dependencies.call ?? nativeAdapter(support);
  const context = {desktop: process.execPath, home: settings.stateDirectory,
    installation: settings.installation, configuration: settings.configuration, requestedRelease: release,
    nativeVersionRoot: settings.nativeVersionRoot, configurationVersionRoot: settings.configurationVersionRoot,
    pluginRoot: packageRoot, cliRoot: dirname(process.execPath), cwd: process.cwd(), args: replacementArgs(process.argv.slice(2), process.cwd())};
  const foreground = dependencies.foreground ?? foregroundConnection(identity, native);
  if (foreground) {context.desktop = foreground.executable;context.cliRoot = dirname(foreground.executable);}
  const terminal = dependencies.terminal;
  let client, usageContext = false;
  const send = async (operation, fields = {}, options = {}) => {
    if (fields.context && !usageContext) {
      const {agentVersion, ...context} = fields.context;
      fields = {...fields, context};
    }
    const message = {protocol: 1, operation, ...fields};
    (operation.startsWith('terminal') ? terminalRequestBytes : requestBytes)(message);
    const response = await call({action: 'request', request: message, ...options});
    if (!response.ok) throw Error(response.error);
    if (operation === 'hello' && response.value.version !== pluginVersion)
      throw Object.assign(Error(`Kilo updater ${response.value.version} is still active; close Kilo and reopen to activate ${pluginVersion}`), {code: 'updater_release_mismatch'});
    if (operation === 'hello') usageContext = response.value.usageContext === true;
    if (operation === 'bind') client = response.value.client;
    return response.value;
  };
  const request = async (operation, fields = {}, options = {}) => {
    try {
      if (operation === 'restart' && terminal) {
        const selected = await terminal.suspend();
        await send('terminal', {client: fields.client, sessionID: selected.sessionID});
      }
      const value = await send(operation, fields, options);
      if (operation === 'status' && ['failed', 'cancelled'].includes(value.phase)) await terminal?.resume();
      return value;
    } catch (error) {await terminal?.resume();throw error;}
  };
  if (typeof dependencies.agentVersion === 'string') context.agentVersion = dependencies.agentVersion;
  const connection = {request, context};
  const admit = async launch => {
    try {
      const hello = await request('hello', {}, {launch});
      foreground?.register(hello);
      const admissionClient = (await send('bind', {context}, {launch})).client;
      client = undefined;
      let settled = false, decision, failure;
      const admission = send('admit', {context}, {launch}).then(value => {decision = value;settled = true;}, error => {failure = error;settled = true;});
      while (!settled) {
        const state = await send('terminal-state', {client: admissionClient}, {launch});
        if (state.ticket) {
          const selected = await terminal?.suspend({startup: true});
          await send('terminal', {client: admissionClient, ticket: state.ticket, sessionID: selected?.sessionID}, {launch});
        }
        if (!settled) await new Promise(resolve => setTimeout(resolve, 100));
      }
      await admission;
      if (failure) throw failure;
      if (decision.period !== 'wrap') await send('release', {client: admissionClient}, {launch});
      connection.period = decision.period;connection.admitted = true;connection.startupError = decision.error;connection.cancelled = decision.cancelled;
      if (decision.period !== 'wrap') await terminal?.resume();
    } catch (error) {await terminal?.resume();throw error;}
  };
  return {foreground: Boolean(foreground), async existing() {await request('hello');return connection;},
    async uninstall() {if (!client) throw Error('FinShield is not bound');return request('uninstall', {client});},
    async obtain() {
      try {
      mkdirSync(settings.stateDirectory, {recursive: true});
      const old = await call({action: 'open_updater_job'});
      if (old.job) {
        try {await admit();await call({action: 'close_updater_job', job: old.job});return connection;}
        catch (error) {
          if (error.code === 'updater_release_mismatch') {await call({action: 'close_updater_job', job: old.job});throw error;}
          await call({action: 'recover_updater_job', job: old.job});
        }
      }
      {
        const attempt = mkdtempSync(join(settings.stateDirectory, 'startup-'));
        const handoff = JSON.stringify({settings, context, original: identity, logs: attempt, foreground: Boolean(foreground),packageSource:dependencies.packageSource});
        const child = native.launch({executable: process.execPath,
          args: [join(stage, 'updater', 'server.mjs'), handoff], cwd: process.cwd(),
          env: {...process.env, BUN_BE_BUN: '1', KILO_PLUGIN_INSTALL_ROOT: settings.nativeVersionRoot}},
            {visible: settings.visible, inheritConsole: Boolean(foreground)});
        try {await admit({pid: child.pid, created: child.created});}
        catch (error) {
          await child.stop();let detail = error.message;
          const report = join(attempt, 'startup-error.json');
          if (existsSync(report)) {try {detail = JSON.parse(readFileSync(report, 'utf8')).error ?? detail;} catch { /* Keep the actual connection error if diagnostics are unreadable. */ }}
          throw Error(`${detail}\nLogs: ${attempt}`);
        }
        finally {child.close();}
      }
      return connection;
      } catch (error) {await terminal?.resume();throw error;}
    },
  };
}
