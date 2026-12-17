import {packageSdk} from './common/package.js';

export async function bindHost(call,{connection,context,startup,settings}) {
  const binding=await call({action:'bind',connection,context,startup});
  try {
    const proof=await call.scoped(settings,{action:'host_state',native:binding.native});
    return {...context,...binding,...proof,...settings,settings};
  } catch(error) {
    try {await call({action:'detach',native:binding.native,peerOwner:binding.peerOwner});}
    catch(cleanup){throw Error(`${error.message}; binding cleanup failed: ${cleanup.message}`);}
    throw error;
  }
}

export function nativeAdapter(root,{sdk,libraryRoot,measure=(_stage,run)=>run()}={}) {
  sdk??=measure('sdk.import',()=>packageSdk(root).load());
  const invoke=measure('sdk.load',()=>sdk.createClient({libraryRoot}));
  let scope;
  const call=request=>{
    const envelope={module:'app_seam.hermes',request:{...(scope&&request.action!=='desktop_context'?{scope}:{}),...request}};
    if(request.request?.context?.bridgeTiming&&Buffer.byteLength(JSON.stringify(envelope))>16384){
      const {bridgeTiming,...context}=request.request.context;
      envelope.request={...envelope.request,request:{...request.request,context}};
    }
    return measure(request.action==='request'?`updater.${request.request.operation}`:`native.${request.action}`,()=>invoke(envelope));
  };
  call.select=async settings=>{scope=(await call({action:'select_slot',...settings})).scope;};
  call.scoped=async(settings,request)=>{
    const selected=await call({action:'select_slot',...settings});
    try{return await call({...request,scope:selected.scope});}
    finally{await call({action:'release_scope',scope:selected.scope});}
  };
  call.close=async()=>{if(scope){const selected=scope;scope=undefined;await call({action:'release_scope',scope:selected});}};
  call.product=invoke;
  call.sdk=sdk;
  call.watchMain=(process,onExit)=>{
    const identity={main:process.main??process.mainPid,mainCreated:process.mainCreated,
      mainKey:`${process.main??process.mainPid}:${process.mainCreated}`};
    return invoke.watchMain({module:'execution',request:{pid:identity.main,created:identity.mainCreated}},()=>onExit(identity));
  };
  return call;
}
