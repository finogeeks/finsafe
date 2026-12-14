import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {prepareRuntime} from './catalog-runtime.mjs';
import {discoverRuntime} from './desktop-runtime.mjs';

try {
  const root=await prepareRuntime(fileURLToPath(new URL('../',import.meta.url)));
  const {nativeAdapter}=await import(pathToFileURL(join(root,'updater/native.js')).href);
  const call=nativeAdapter(root);
  const context=await call({action:'desktop_context'});
  console.log(JSON.stringify({...await discoverRuntime(context),bridge:join(root,'bridge','desktop.mjs')}));
}catch(error){console.log(JSON.stringify({error:String(error.message).slice(0,2048)}));process.exitCode=1;}
