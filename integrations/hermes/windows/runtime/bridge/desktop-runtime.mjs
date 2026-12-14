import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const execute=promisify(execFile);
export async function run(executable,args,options={}) {
  return (await execute(executable,args,{encoding:'utf8',windowsHide:true,maxBuffer:16384,...options})).stdout;
}
const query="import sys,json,os;from pathlib import Path;sys.path.insert(0,sys.argv[1]);from pm import installed_package;from pm.environments import owning_home_root,selected_venv,venv_command;p=installed_package('node');root=Path(sys.argv[1]);owner=owning_home_root(root);os.environ.update({'HERMES_HOME':str(owner)} if owner else {});print(json.dumps({'node':str(p.binary) if p and p.binary else None,'runtimeHome':str(owner) if owner else os.environ.get('HERMES_HOME'),'python':venv_command(root,selected_venv(root),['-I','-B'])}))";
export async function discoverRuntime(context,execute=run) {
  const launcher=JSON.parse(await execute(context.gateway,['--print-runtime-command']));
  if(!Array.isArray(launcher)||!launcher.length||launcher.some(value=>typeof value!=='string'))throw Error('Invalid Hermes launcher runtime command');
  const runtime=JSON.parse(await execute(launcher[0],['-I','-B','-c',query,context.projectRoot]));
  if(typeof runtime.node!=='string'||!runtime.node)throw Error('Hermes PM Node runtime is unavailable');
  if(!Array.isArray(runtime.python)||!runtime.python.length||runtime.python.some(value=>typeof value!=='string'))throw Error('Hermes PM Python runtime is unavailable');
  return runtime;
}
