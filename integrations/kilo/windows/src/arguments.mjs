import {parseArgs} from 'node:util';
import {win32} from 'node:path';

// Audited Kilo 7.8.40 local TUI and global options. This only identifies the
// consumed project token; option values must never be mistaken for a project.
const options = {};
export {options as kiloOptions};
for (const [type, names] of [
  ['string', ['project', 'model', 'session', 'prompt', 'agent', 'worktree', 'port', 'hostname', 'mdns-domain', 'cors', 'log-level', 'replay-limit']],
  ['boolean', ['continue', 'fork', 'cloud-fork', 'auto', 'yolo', 'dangerously-skip-permissions', 'mini', 'replay', 'no-replay', 'demo', 'mdns', 'no-mdns', 'print-logs', 'pure', 'help', 'version']],
]) for (const name of names) {
  options[name] = {type};
  const camel = name.replace(/-([a-z])/g, (_, char) => char.toUpperCase());
  if (camel !== name) options[camel] = {type};
}
for (const [name, short] of Object.entries({model: 'm', session: 's', continue: 'c', help: 'h', version: 'v'})) options[name].short = short;

export function replacementArgs(args, cwd) {
  const parsed = parseArgs({args, options, allowPositionals: true, allowNegative: true, tokens: true});
  const project = parsed.tokens.find(token => token.kind === 'positional');
  const terminated = parsed.tokens.some(token => token.kind === 'option-terminator' && token.index < project?.index);
  if (project?.value === 'attach' && !terminated) throw Error('kilo attach uses an outside server; use the local Kilo TUI with FinShield');
  if (parsed.values.mini) throw Error('FinShield supports the full local Kilo TUI, not mini mode');
  const result = [...args];
  for (const token of parsed.tokens) {
    if (token.kind === 'positional' && !win32.isAbsolute(token.value)) result[token.index] = cwd;
    if (token.kind === 'option' && token.name === 'project' && !win32.isAbsolute(token.value)) {
      if (token.inlineValue) result[token.index] = `${token.rawName}=${cwd}`;
      else result[token.index + 1] = cwd;
    }
  }
  return result;
}
