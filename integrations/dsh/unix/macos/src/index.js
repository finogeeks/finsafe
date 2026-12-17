import {createRequire} from 'node:module';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import adapter from './desktop.cjs';
import upgrade from './upgrade.cjs';
import {macRemoteContract,packageName} from '../../../shared/contract.js';

export const name='finsafe-windows'; // Retain the installed DSH bundle entry ID.
export const inject=['typert','appReady','appExit'];

export async function apply(ctx,config={}) {
  const selected=config.macos??config,running=adapter.sampleRunning(ctx);
  const state=upgrade.operationState(ctx,{running});
  const result=await adapter.apply(ctx,selected,running);
  state.refresh=async()=>{
    try {await upgrade.prepareTarget(result,upgrade.selectedSettings(selected),state);}
    catch(error){state.target={error:error.message};}
  };
  // Preparation is management work. DSH activation and status never await it.
  void state.refresh();
  ctx.effect(()=>()=>{
    state.target?.controller?.abort(Error('DSH plugin disposed'));
    state.target=undefined;state.refresh=undefined;
  });
  const vendor=createRequire(join(process.argv[2],'node_modules','@deepseek-ai','dsh','package.json'));
  const {bindTypertRemote}=await import(pathToFileURL(vendor.resolve('@deepseek-ai/dsh-typert-protocol')).href);
  const status=async()=>{
    let status;
    try {status=await upgrade.readUpgradeStatus(result,upgrade.selectedSettings(selected),state);}
    catch(error){status={...result,currentProtected:result.protected,phase:result.protected?'protected':'failed',error:error.message};}
    return {...status,...state.reopening?{phase:'exiting'}:{},
      ...state.commandError?{error:state.commandError}:{},feedback:{platform:'darwin'},observedAt:new Date().toISOString()};
  };
  const service={ctx,status,prepare(){upgrade.retryTarget(result,upgrade.selectedSettings(selected),state);return {};},
    async exit(){
      const current=await status();
      if(state.reopening)return {};
      if(!current.canReopen)throw Error('FinShield is not ready to reopen this DSH session');
      state.reopening=true;state.commandError=undefined;
      const settings=upgrade.selectedSettings(selected);
      void adapter.reopen({...selected,executable:settings.executable},current).catch(error=>{
        state.reopening=false;state.commandError=error.message;
      });
      return {};
    },
    async later(){state.dismissed=(await status()).reminderId;return {};}};
  service.typertRemote=bindTypertRemote(service,'finsafeWindows');
  ctx.provide('finsafeWindows',service);
  ctx.effect(()=>ctx.typert.register({package:packageName,face:'host',schemas:[],
    model:{services:[],events:[],objects:[]},invocations:macRemoteContract.descriptors}));
}
