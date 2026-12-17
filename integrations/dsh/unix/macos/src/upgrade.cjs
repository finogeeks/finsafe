'use strict';
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {execFile} = require('node:child_process');
const {promisify} = require('node:util');
const {access} = require('node:fs/promises');
const {constants} = require('node:fs');
const {resolveSettings} = require('./settings.cjs');
const {installRuntimeInWorker} = require('./runtime.cjs');
const packageName = '@finogeeks2026/finshield-dsh';
const stateKey = Symbol.for('finshield.dsh.macos.operation');

function operationState(ctx, {running = false, holder = globalThis} = {}) {
  // Running installation can load this plugin after the manager emitted started.
  // Only the user's dismissal survives a new activation in this Host.
  const state = {pending: running, dismissed: holder[stateKey]?.dismissed};
  holder[stateKey] = state;
  ctx.on('plugin-manager/operation', operation => {
    if (![packageName, 'finsafe-windows'].includes(operation.target)) return;
    if (operation.phase === 'started') {
      state.pending = true;
      state.packageError = state.commandError = undefined;
      state.target?.controller?.abort(Error('DSH package selection changed'));
      state.target = undefined;
    }
    if (operation.phase === 'settled') {
      state.pending = false;
      if (!['applied', 'restart-required'].includes(operation.application)) {
        state.packageError = operation.errorCode || operation.application || 'Unknown DSH package result';
        return;
      }
      void state.refresh?.();
    }
  });
  return state;
}

function selectedSettings(config, profile = process.cwd()) {
  const manifest = JSON.parse(readFileSync(path.join(profile, 'node_modules', packageName, 'package.json'), 'utf8'));
  if (manifest.name !== packageName) throw Error('Unexpected FinShield package selection');
  return resolveSettings({version: manifest.version, executable: config.executable});
}

async function nativeVersion(executable) {
  const {stdout} = await promisify(execFile)(executable, ['--version']);
  const version = /^finsafe\s+(\d+\.\d+\.\d+)\s*$/.exec(stdout.trim())?.[1];
  if (!version) throw Error(`Unexpected FinShield version: ${stdout.trim()}`);
  return version;
}

async function prepareTarget(active, settings, state, inspect = nativeVersion, install = installRuntimeInWorker) {
  if (active.activeExecutable === settings.executable || state.target?.executable === settings.executable) return;
  const target = state.target = {executable: settings.executable, pending: true,
    controller: new AbortController(), progress: {phase: 'installing', stage: 'verifying'}};
  try {
    try {target.version = await inspect(settings.executable);}
    catch (error) {
      if (error.code !== 'ENOENT' || active.protected || !settings.managed) throw error;
      const result = await install(settings, {signal: target.controller.signal,
        onProgress: progress => {target.progress = progress;}});
      target.version = result.version;
    }
  }
  catch (error) {target.error = error.message;}
  finally {target.pending = false;}
}

async function readUpgradeStatus(active, settings, state, readAccess = executable => access(executable, constants.X_OK)) {
  const status = {...active, currentProtected: active.protected,
    phase: active.protected ? 'protected' : 'ready'};
  if (active.activeExecutable === settings.executable) {
    return {...status, restartRequired: active.restartRequired ?? false};
  }
  status.restartRequired = true;
  status.reason = active.protected ? 'update' : 'install';
  status.requestedRelease = settings.version;
  if (state.packageError) return {...status, targetReady: false, phase: 'failed', error: state.packageError};
  const target = state.target;
  if (target?.executable !== settings.executable || target.pending || state.pending) {
    const progress = target?.pending ? target.progress : undefined;
    return {...status, targetReady: false,
      phase: progress?.phase ?? 'installing', progress};
  }
  try {
    if (target.error) throw Error(target.error);
    await readAccess(settings.executable);
    if (state.target !== target) return {...status, phase: 'installing', targetReady: false};
    const version = target.version;
    if (settings.managed && version !== settings.version) {
      throw Error(`FinShield target version mismatch: expected ${settings.version}, got ${version}`);
    }
    status.requestedRelease = version;
    status.targetReady = true;
    status.reminderId = settings.executable;
    status.canReopen = !active.protected;
    status.reminderDismissed = state.dismissed === status.reminderId;
    status.phase = 'ready';
  } catch (error) {
    status.targetReady = false;
    status.error = error.message;
    status.canPrepare = !active.protected && settings.managed;
    status.phase = active.protected ? 'protected' : 'failed';
  }
  return status;
}

function retryTarget(active, settings, state) {
  if (active.protected) throw Error('Protected Host cannot install native FinShield');
  if (!settings.managed) throw Error('Cannot install over an explicit executable selection');
  if (state.target?.pending) return;
  state.target = undefined;
  void state.refresh();
}

module.exports = {readUpgradeStatus, prepareTarget, retryTarget, operationState, selectedSettings};
