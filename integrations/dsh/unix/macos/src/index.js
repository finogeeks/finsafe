import {createRequire} from 'node:module';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import adapter from './desktop.cjs';
import upgrade from './upgrade.cjs';
import {remoteContract,packageName} from '../../../shared/contract.js';

export const name='finsafe-windows'; // Retain the installed DSH bundle entry ID.
export const inject=['typert','appReady','appExit'];

export async function apply(ctx,config={}) {
  const selected=config.macos??config,state=upgrade.operationState(ctx);
  const result=await adapter.apply(ctx,selected);
  state.refresh=async()=>{
    try {await upgrade.prepareTarget(result,upgrade.selectedSettings(selected),state);}
    catch(error){state.target={error:error.message};}
  };
  await state.refresh();
  const vendor=createRequire(join(process.argv[2],'node_modules','@deepseek-ai','dsh','package.json'));
  const {bindTypertRemote}=await import(pathToFileURL(vendor.resolve('@deepseek-ai/dsh-typert-protocol')).href);
  const status=async()=>{
    let status;
    try {status=await upgrade.readUpgradeStatus(result,upgrade.selectedSettings(selected),state);}
    catch(error){status={...result,currentProtected:result.protected,phase:result.protected?'protected':'failed',error:error.message};}
    return {...status,feedback:{platform:'darwin'},observedAt:new Date().toISOString()};
  };
  const service={ctx,status,exit(){throw Error('Use the DSH menu to quit, then reopen manually');},
    async later(){state.dismissed=(await status()).reminderId;return {};}};
  service.typertRemote=bindTypertRemote(service,'finsafeWindows');
  ctx.provide('finsafeWindows',service);
  ctx.effect(()=>ctx.typert.register({package:packageName,face:'host',schemas:[],
    model:{services:[],events:[],objects:[]},invocations:remoteContract.descriptors}));
}
