import {randomUUID} from 'node:crypto';
import {protocol,projectState} from './common/protocol.js';
import {createCoordinator} from './coordinator.js';

export function createManagement({ports,startup,version,bind,verify,discard,confirm}) {
  const clients=new Map();let owner,stopping=false,finish;
  const closed=new Promise(resolve=>finish=resolve);
  const coordinator=createCoordinator({ports:{...ports,idle:()=>{void observeMainExits().catch(ports.report);}}});
  async function observeMainExits() {
    if(coordinator.busy())return false;
    if(!await ports.mainAlive(owner??startup)){stop();return true;}
    return false;
  }
  function stop(){if(!stopping){stopping=true;finish();}}
  async function attach(message,context) {
    const binding=await bind(message,context);
    try {
      if(owner&&(binding.installation!==owner.installation||binding.configuration!==owner.configuration))
        throw Error('Hermes coordinator already owns another target selection');
      if(owner&&binding.mainKey!==owner.mainKey&&!ports.acceptsReplacement?.(binding))
        throw Error('Hermes coordinator already owns another Main');
      // A profile selection needs its own native context. Keep prior bindings
      // until drain because an accepted operation can still use them.
      const previous=[...clients.entries()].find(([,b])=>b.apiKey===binding.apiKey&&b.profile===binding.profile);
      if(previous){await discard(binding);return {client:previous[0],binding:previous[1]};}
      owner=binding;const client=randomUUID();clients.set(client,binding);await ports.watchMain?.(binding);
      return {client,binding};
    }catch(error){await discard(binding);throw error;}
  }
  return {closed,stop,observeMainExits,
    async drain(){await coordinator.drain();for(const b of clients.values())await discard(b);clients.clear();},
    async dispatch(message,afterReply=()=>{}) {
      const raw=message.request;
      if(!raw||typeof raw!=='object'||raw.protocol!==protocol)throw Error('Invalid Hermes management protocol');
      const fields={hello:[],bind:['context'],startup:['client'],status:['client'],ensure:['client'],install:['client','release'],
        exit:['client'],later:['client'],start_protection:['client','release'],
        confirm:['client','endpoint','apiIdentity','nextCommand','release']};
      if(!fields[raw.operation]||Object.keys(raw).some(key=>!['protocol','operation',...fields[raw.operation]].includes(key)))throw Error('Unknown Hermes management request');
      if(raw.release!==undefined&&(typeof raw.release!=='string'||!/^\d+\.\d+\.\d+$/.test(raw.release)))throw Error('Select a stable FinShield release');
      if(raw.operation==='hello')return {version,protocol,hermesDesktop:true};
      if(stopping)throw Error('Hermes coordinator is closing');
      if(raw.operation==='bind'){const {client}=await attach(message,raw.context);return {client};}
      const b=clients.get(raw.client);if(!b)throw Error('Unknown Hermes Desktop binding');
      await verify(message,b);
      let command=raw.operation,proof;
      if(ports.hostProof&&command!=='confirm') {
        proof=await ports.hostProof(await coordinator.selection(b,raw.release));
        if(proof.connectionState==='verified')await ports.confirmed?.(b,proof);
      }
      if(command==='confirm') {
        if(!['startup','status','ensure','install','exit','later','start_protection'].includes(raw.nextCommand))throw Error('Unknown confirmed Hermes command');
        const selected=await coordinator.selection(b,raw.release);
        proof=await confirm(message,selected,raw);command=raw.nextCommand;
        await ports.confirmed?.(b,proof);
      }
      let result=command==='startup'?await coordinator.startup(b,afterReply,proof)
        :await coordinator.request(b,command,afterReply,raw.release,proof);
      if(result.phase!==undefined)result={...projectState(result),connectionState:result.connectionState,
        ...(result.period!==undefined?{period:result.period}:{})};
      return result.connectionState==='pending'?{...result,client:raw.client}:result;
    },
  };
}
