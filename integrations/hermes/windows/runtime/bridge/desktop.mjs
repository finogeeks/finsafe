import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {nativeAdapter} from '../updater/native.js';
import {resolveSettings} from '../updater/settings.js';
import {desktopConnections} from '../updater/bootstrap.js';
import {createDiagnostics} from '../updater/common/index.js';
import {discoverRuntime,run} from './desktop-runtime.mjs';
import {decodeInput,outputFrame,validateDesktopRequest} from './desktop-protocol.mjs';

async function main() {
delete process.env.ELECTRON_RUN_AS_NODE;
const root=fileURLToPath(new URL('../',import.meta.url));
const {version}=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
const call=nativeAdapter(root),folders=await call({action:'locations'});
const diagnostic=createDiagnostics(request=>call.product({module:'prepare',request}),'hermes-plugin');
let runtime,selection,connection,client;
async function request(input) {
  validateDesktopRequest(input);
  const identity=await call({action:'desktop_context',profile:input.profile,connectionId:input.connectionId});
  if(!runtime){runtime=await discoverRuntime(identity);diagnostic({event:'desktop_runtime',runtimeHome:runtime.runtimeHome,selectedHome:identity.home,node:runtime.node});}
  const inputs=JSON.parse(await run(runtime.python[0],[...runtime.python.slice(1),
    fileURLToPath(new URL('./desktop_inputs.py',import.meta.url)),identity.projectRoot,identity.home],
    {env:{...process.env,HERMES_HOME:identity.home}}));
  const settings=resolveSettings(inputs.settings,folders,version);
  const key=JSON.stringify([identity.home,settings.installation,settings.configuration,settings.manageInstallation]);
  if(selection!==key) {
    await call.close();await call.select(settings);selection=key;connection=undefined;client=undefined;
  }
  const {kind,window,mainPid,mainCreated,home}=identity;
  const context={kind,window,mainPid,mainCreated,home,requestedRelease:version,
    installation:settings.installation,configuration:settings.configuration,manageInstallation:settings.manageInstallation};
  connection??=await desktopConnections({root,version,call,settings,context}).obtain();
  client??=(await connection.request('bind',{context})).client;
  const {command,profile,connectionId,...fields}=input;
  if(command==='confirm'&&fields.client!==client)throw Error('Hermes Desktop confirmation belongs to another binding');
  const result=await connection.request(command,{client,...fields});
  return command==='status'||command==='confirm'?{...result,pluginUpdateAvailable:inputs.pluginUpdateAvailable}:result;
}
let bytes='';
if(!process.stdin.isTTY||typeof process.stdin.setRawMode!=='function')throw Error('Hermes Desktop console bridge requires its owned terminal');
process.stdin.setRawMode(true);process.stdin.resume();
process.stdout.write(outputFrame({ready:true}));
try {
  for await(const part of process.stdin) {
    bytes+=part.toString('ascii');let end;
    while((end=bytes.search(/[\r\n]/))>=0) {
      const frame=bytes.slice(0,end);bytes=bytes.slice(end+1);if(!frame)continue;
      const input=decodeInput(frame);let response;
      try{response=outputFrame({ok:true,value:await request(input)});}
      catch(error){response=outputFrame({ok:false,error:String(error.message).slice(0,2048)});}
      process.stdout.write(response);
    }
    if(bytes.length>21852)throw Error('Hermes management request exceeds 16 KiB');
  }
  if(bytes.length)throw Error('Incomplete Hermes Desktop frame');
}finally {
  process.stdin.setRawMode(false);
  await call.close();
}
}
await main().catch(error=>{process.stdout.write(outputFrame({ok:false,error:String(error.message).slice(0,2048)}));process.exitCode=1;});
