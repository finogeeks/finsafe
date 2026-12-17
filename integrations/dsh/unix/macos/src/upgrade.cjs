'use strict';
const {readFileSync} = require('node:fs');
const path = require('node:path');
const {execFile} = require('node:child_process');
const {promisify} = require('node:util');
const {access} = require('node:fs/promises');
const {constants} = require('node:fs');
const {resolveSettings} = require('./settings.cjs');
const packageName = '@finogeeks2026/finshield-dsh';
const stateKey = Symbol.for('finshield.dsh.macos.operation');

function operationState(ctx, holder = globalThis) {
  const state = holder[stateKey] ??= {};
  ctx.on('plugin-manager/operation', operation => {
    if (![packageName, 'finsafe-windows'].includes(operation.target)) return;
    if (operation.phase === 'started') {state.pending = true;state.target = undefined;}
    if (operation.phase === 'settled') {state.pending = false;void state.refresh?.();}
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

async function prepareTarget(active, settings, state, inspect = nativeVersion) {
  if (!active.activeExecutable || active.activeExecutable === settings.executable || state.target?.executable === settings.executable) return;
  const target = state.target = {executable: settings.executable, pending: true};
  try {target.version = await inspect(settings.executable);}
  catch (error) {target.error = error.message;}
  finally {target.pending = false;}
}

async function readUpgradeStatus(active, settings, state, readAccess = executable => access(executable, constants.X_OK)) {
  const status = {...active, currentProtected: active.protected,
    phase: active.protected ? 'protected' : 'ready'};
  if (!active.activeExecutable || active.activeExecutable === settings.executable) {
    return {...status, restartRequired: active.restartRequired ?? false};
  }
  status.restartRequired = true;
  status.reason = 'update';
  status.requestedRelease = settings.version;
  const target = state.target;
  if (target?.executable !== settings.executable || target.pending) {
    return {...status, targetReady: false, phase: state.pending ? 'installing' : status.phase};
  }
  try {
    if (target.error) throw Error(target.error);
    await readAccess(settings.executable);
    const version = target.version;
    if (settings.managed && version !== settings.version) {
      throw Error(`FinShield target version mismatch: expected ${settings.version}, got ${version}`);
    }
    status.requestedRelease = version;
    status.targetReady = true;
    status.reminderId = settings.executable;
    status.reminderDismissed = state.dismissed === status.reminderId;
    status.phase = state.pending ? 'installing' : 'ready';
  } catch (error) {
    status.targetReady = false;
    status.error = error.message;
  }
  return status;
}

module.exports = {readUpgradeStatus, prepareTarget, operationState, selectedSettings};
