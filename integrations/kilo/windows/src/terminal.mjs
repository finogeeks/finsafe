import {parseArgs} from 'node:util';
import {randomUUID} from 'node:crypto';
import {replacementArgs, kiloOptions} from './arguments.mjs';

function session(value) {
  if (value !== undefined && (typeof value !== 'string' || !value.length || value.length > 256 || value.includes('\0')))
    throw Error('Invalid current Kilo session ID');
  return value;
}
export function sessionArgs(args, cwd, sessionID) {
  session(sessionID);
  const normalized = replacementArgs(args, cwd);
  const {tokens} = parseArgs({args: normalized, options: kiloOptions, allowPositionals: true, allowNegative: true, tokens: true});
  const result = [];
  for (const token of tokens) {
    if (token.kind === 'option') {
      if (['session', 'continue', 'fork', 'cloud-fork', 'cloudFork', 'prompt'].includes(token.name)) continue;
      result.push(token.rawName);
      if (typeof token.value === 'string') result.push(token.value);
    } else if (token.kind === 'positional') result.push(token.value);
    else if (token.kind === 'option-terminator') result.push('--');
  }
  // Insert options before -- so they cannot become positional arguments.
  if (sessionID) result.splice(result.includes('--') ? result.indexOf('--') : result.length, 0, '--session', sessionID);
  return result;
}
export function createTerminal(api, {args = process.argv.slice(2), cwd = process.cwd()} = {}) {
  let suspended = false;
  return {
    async suspend({startup = false} = {}) {
      const route = api.route.current, sessionID = session(route.name === 'session' ? route.params.sessionID : undefined);
      const selected = startup && !sessionID ? replacementArgs(args, cwd) : sessionArgs(args, cwd, sessionID);
      suspended = true;
      try {await Promise.resolve(api.renderer.suspend());}
      catch (error) {await this.resume();throw error;}
      return {sessionID, args: selected};
    },
    async resume() {
      if (!suspended) return;
      await Promise.resolve(api.renderer.resume());suspended = false;api.renderer.requestRender?.();
    },
  };
}
export function terminalRequestBytes(value) {
  if (!value || !['terminal', 'terminal-state'].includes(value.operation) || (value.protocol !== undefined && value.protocol !== 1)
      || typeof value.client !== 'string' || !value.client.length
      || Object.keys(value).some(key => !(value.operation === 'terminal-state' ? ['protocol', 'operation', 'client'] : ['protocol', 'operation', 'client', 'sessionID', 'ticket']).includes(key))) throw Error('Invalid terminal selection frame');
  session(value.sessionID);
  if (value.ticket !== undefined && (typeof value.ticket !== 'string' || !value.ticket.length || value.ticket.length > 128 || value.ticket.includes('\0')))
    throw Error('Invalid terminal handoff ticket');
  const bytes = Buffer.from(JSON.stringify(value) + '\n');
  if (bytes.length > 16384) throw Error('Terminal selection exceeds 16 KiB');
  return bytes;
}

export function createTerminalHandoffs() {
  const pending = new Map();
  return {
    wait(mainKey) {
      return new Promise((resolve, reject) => {pending.set(mainKey, {ticket: randomUUID(), resolve, reject});});
    },
    state(mainKey) {return {ticket: pending.get(mainKey)?.ticket};},
    acknowledge(mainKey, ticket, args) {
      const item = pending.get(mainKey);
      if (!item || item.ticket !== ticket) throw Error('Terminal handoff is no longer current');
      pending.delete(mainKey);item.resolve(args);
    },
    cancel(error) {for (const item of pending.values()) item.reject(error);pending.clear();},
  };
}
