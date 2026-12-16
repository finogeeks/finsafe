import packageInfo from '../package.json' with {type:'json'};
import {absolutePath} from './options.mjs';

export function buildLaunch(plan, environment = process.env) {
  for (const key of ['kilo', 'cwd', 'finsafe', 'yamlPath']) absolutePath(plan[key], key);
  if (!Array.isArray(plan.args) || plan.args.some(arg => typeof arg !== 'string' || arg.includes('\0')))
    throw Error('Kilo arguments must be strings without NUL');
  if (!Number.isSafeInteger(plan.original?.pid) || plan.original.pid <= 0
      || typeof plan.original.created !== 'string' || !/^\d+$/.test(plan.original.created))
    throw Error('Invalid original process identity');
  // These Windows control-variable names are ASCII and case-insensitive.
  const env = Object.fromEntries(Object.entries(environment).filter(([key]) =>
    !['BUN_BE_BUN', 'KILO_NO_DAEMON'].includes(key.toUpperCase())));
  env.KILO_NO_DAEMON = '1';
  env.FINSHIELD_USAGE_CONTEXT=JSON.stringify({agent_id:'kilo',launch_method:'plugin',plugin_id:packageInfo.name,plugin_version:packageInfo.version,agent_version:typeof plan.agentVersion==='string'?plan.agentVersion:'unknown'});
  return {executable: plan.finsafe, cwd: plan.cwd, env,
    args: ['self-confine', '--yaml-path', plan.yamlPath, '--integration-id', 'kilo', '--', plan.kilo, ...plan.args]};
}

export async function replaceProcess(plan, ports) {
  const launch = buildLaunch(plan, ports.env);
  const original = ports.openOriginal(plan.original);
  try {
    await ports.stopOriginal(original);
    ports.record({phase: 'original-exited'});
    return ports.startProtected(launch);
  } finally {original.close();}
}
