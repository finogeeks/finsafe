'use strict';
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const { resolveSettings } = require('./settings.cjs');

const contextKey = Symbol.for('finsafe.dsh.confined-launch');

function sampleRunning(ctx) {
  let running = false;
  const cancel = ctx.get('appReady').onReady(() => { running = true; });
  cancel();
  return running;
}

async function activate({ config, running = false, context, runtimeReady = true, invoke }) {
  for (const key of ['executable']) {
    if (typeof config?.[key] !== 'string' || !path.isAbsolute(config[key])) {
      throw Error(`FinShield ${key} must be an explicit absolute path`);
    }
  }
  for (const key of ['policy', 'userDataDir', 'diagnosticFile']) {
    if (config[key] !== undefined && (typeof config[key] !== 'string' || !path.isAbsolute(config[key]))) {
      throw Error(`FinShield ${key} must be an absolute path`);
    }
  }
  for (const key of ['workspaces', 'packagePaths']) {
    if (config[key] !== undefined && (!Array.isArray(config[key]) || config[key].some(value => typeof value !== 'string' || !path.isAbsolute(value)))) {
      throw Error(`FinShield ${key} must be an array of absolute paths`);
    }
  }
  if (context) {
    if ((context.policy ?? null) !== (config.policy ?? null)) throw Error('FinShield was launched with a different policy; reopen with the selected policy');
    const result = await invoke('observe');
    if (result.sandboxed !== true) throw Error('FinShield launch context exists but the current Host is not sandboxed');
    return { protected: true, restartRequired: false };
  }
  if (running || !runtimeReady) return { protected: false, restartRequired: true };
  await invoke('startup');
  throw Error('FinShield ordinary Host survived its startup handoff');
}

function invokeNative(config, mode, log, context) {
  // During a plugin update, observe the launcher that started this Host using its own CLI.
  const active = mode === 'observe' && context?.finsafe;
  const command = active && !context.namedAppLaunch ? ['dsh'] : ['app', 'launch', 'dsh-desktop'];
  const args = [...(config.policy ? ['--policy', config.policy] : []), '--json', ...command, '--app-bundle',
    path.resolve(process.execPath, '../../..'), '--dsh-home', path.resolve(process.cwd(), '../..'),
    '--plugin-configuration', mode === 'observe' ? '--plugin-observe' : '--plugin-startup'];
  if (mode === 'startup') args.push('--plugin-log', config.diagnosticFile || path.join(os.tmpdir(), `finshield-dsh-${process.pid}.log`));
  if (config.userDataDir) args.push('--user-data-dir', config.userDataDir);
  for (const directory of config.workspaces || []) args.push('--workspace', directory);
  for (const directory of config.packagePaths || []) args.push('--package-path', directory);
  const child = spawn(active || config.executable, args, {
    detached: mode === 'startup', stdio: ['ignore', 'pipe', 'pipe'],
  });
  log({ type: 'native-started', pid: child.pid, mode });
  let output = '', diagnostic = '';
  child.stdout.on('data', data => { output = (output + data).slice(-16384); });
  child.stderr.on('data', data => { diagnostic = (diagnostic + data).slice(-16384); log({ type: 'native-diagnostic', message: data.toString() }); });
  if (mode === 'startup') child.unref();
  return new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code, signal) => {
      if (code !== 0) return reject(Error(`FinShield ${mode} failed (${code ?? signal}): ${diagnostic}`));
      if (mode === 'startup') return resolve({});
      try { resolve(JSON.parse(output)); } catch (error) { reject(error); }
    });
  });
}

async function reopen(config, status, invoke = () => invokeNative(config, 'startup', () => {})) {
  if (!status.targetReady || !status.restartRequired || !status.canReopen) {
    throw Error('FinShield is not ready to reopen this DSH session');
  }
  // Reuse the native identity-checked old-Main handoff and protected launch.
  // A confined Host cannot request ordinary process control through this path.
  await invoke();
  throw Error('FinShield ordinary Host survived its reopen handoff');
}

exports.name = 'finshield-macos';
exports.inject = ['appReady', 'appExit'];
exports.apply = async (ctx, config = {}, running = sampleRunning(ctx)) => {
  if (process.platform !== 'darwin') throw Error('FinShield DSH macOS requires macOS');
  const context = globalThis[contextKey];
  let log = () => {};
  try {
    const selected = context?.diagnosticFile ?? config?.diagnosticFile;
    const destination = typeof selected === 'string' ? selected :
      path.join(os.tmpdir(), `finshield-dsh-${process.pid}.log`);
    const stream = fs.createWriteStream(destination, { flags: 'a', mode: 0o600 });
    stream.on('error', () => {});
    ctx.effect(() => () => stream.end());
    log = event => { if (!stream.destroyed && !stream.writableNeedDrain) stream.write(`${JSON.stringify(event)}\n`); };
  } catch {} // Diagnostics cannot change startup or its error handling.
  log({ type: 'plugin-activation', hostPid: process.pid, mainPid: process.ppid, running, context: !!context });
  let result;
  try {
    const settings = resolveSettings({executable: config.executable});
    config = { ...config, executable: settings.executable };
    let runtimeReady = true;
    if (!context && settings.managed) {
      try { await fs.promises.access(settings.executable, fs.constants.X_OK); }
      catch (error) { if (error.code !== 'ENOENT') throw error; runtimeReady = false; }
    }
    result = await activate({ config, running, context, runtimeReady,
      invoke: mode => invokeNative(config, mode, log, context) });
  } catch (error) {
    log({ type: 'plugin-error', error: error.message });
    // DSH only warns about optional plugin failures. End this startup through
    // the native launcher before rethrowing, so it cannot commit ordinary ready.
    // Exit schedules disposal; awaiting it here would wait on this activation.
    if (!running) ctx.get('appExit')(1);
    throw error;
  }
  ctx.logger.info(result.protected ? 'FinShield: Host protected by Seatbelt' : 'FinShield: Host unprotected; quit and reopen to apply protection');
  log({ type: 'plugin-state', ...result });
  return {...result,policy:config.policy,
    ...(context?.finsafe ? {activeExecutable:context.finsafe,currentRelease:context.runtimeVersion} : {})};
};
exports.activate = activate;
exports.sampleRunning = sampleRunning;
exports.reopen = reopen;
