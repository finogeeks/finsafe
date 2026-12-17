import {readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {prepareRuntime} from './catalog-runtime.mjs';
import {validateCommand,dispatchHostRequest} from './host-request.mjs';

const MAX=16384;
async function main() {
  let bytes=Buffer.alloc(0);
  for await(const part of process.stdin){
    bytes=Buffer.concat([bytes,part]);
    if(bytes.length>MAX+1)throw Error('Hermes bridge request exceeds 16 KiB');
  }
  const input=JSON.parse(bytes.toString('utf8'));
  validateCommand(input.request);
  const source=fileURLToPath(new URL('../',import.meta.url));
  const root=await prepareRuntime(source,{allowDownload:input.protectedHost!==true&&['startup','ensure','install'].includes(input.request.command)});
  const {nativeAdapter}=await import(pathToFileURL(join(root,'updater/native.js')).href);
  const {resolveSettings}=await import(pathToFileURL(join(root,'updater/settings.js')).href);
  const {desktopConnections}=await import(pathToFileURL(join(root,'updater/bootstrap.js')).href);
  const {version}=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
  const call=nativeAdapter(root);
  try {
    const identity=await call({action:'context',apiPid:input.apiPid});
    const settings=resolveSettings(input.settings,await call({action:'locations'}),version);
    await call.select(settings);
    const context={...identity,home:input.home,requestedRelease:version,
      installation:settings.installation,configuration:settings.configuration,manageInstallation:settings.manageInstallation};
    const connections=desktopConnections({root,version,call,settings,context});
    return await dispatchHostRequest(input.request,{context,...connections});
  } finally {await call.close();}
}
try {
  const value=await main(),output=JSON.stringify({ok:true,value});
  if(Buffer.byteLength(output)>MAX)throw Error('Hermes bridge response exceeds 16 KiB');
  process.stdout.write(output+'\n');
} catch(error) {
  process.stdout.write(JSON.stringify({ok:false,error:String(error.message).slice(0,2048)})+'\n');
  process.exitCode=1;
}
