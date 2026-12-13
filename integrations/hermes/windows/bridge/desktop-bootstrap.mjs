import {fileURLToPath} from 'node:url';
import {nativeAdapter} from '../updater/native.js';
import {discoverRuntime} from './desktop-runtime.mjs';

try {
  const call=nativeAdapter(fileURLToPath(new URL('../',import.meta.url)));
  const context=await call({action:'desktop_context'});
  console.log(JSON.stringify(await discoverRuntime(context)));
}catch(error){console.log(JSON.stringify({error:String(error.message).slice(0,2048)}));process.exitCode=1;}
