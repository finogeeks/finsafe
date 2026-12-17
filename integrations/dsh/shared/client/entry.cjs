const React=require('react');
const h=React.createElement;
const {createProtectionStore}=PROTECTION_MODEL;
const {useProtection,registerDetailScroll,registerDiscoverUpdates}=BROWSER;

function ProductPage({store,work,windowsT,unixT}){
  const snapshot=useProtection(store),platform=snapshot.status?.feedback?.platform,unix=platform==='darwin';
  if(!platform){
    const error=snapshot.status?.error||snapshot.requestError;
    return h('section',{className:'finshield-page'},h('p',{role:error?'alert':'status'},error||windowsT('loading')));
  }
  return h((unix?UNIX_CLIENT():WINDOWS_CLIENT()).ProductPage,{store,work,t:unix?unixT:windowsT});
}
function ExitNotice({store,windowsT,unixT,details}){
  const snapshot=useProtection(store);
  if(snapshot.status?.feedback?.platform==='darwin')return h(UNIX_CLIENT().ExitNotice,{store,t:unixT,details});
  if(snapshot.status?.feedback?.platform!=='win32')return null;
  return h(WINDOWS_CLIENT().ExitNotice,{store,t:windowsT,details});
}

exports.inject=['slots','locale','remote','layout'];
exports.apply=async function apply(ctx){
  registerDetailScroll(ctx);
  for(const [namespace,client] of [['finshield.windows',WINDOWS_MESSAGES],['finshield.unix',UNIX_MESSAGES]])
    ctx.effect(()=>ctx.locale.register(namespace,{en:client.en,zh:client.zh}));
  const windowsT=ctx.locale.bind('finshield.windows'),unixT=ctx.locale.bind('finshield.unix');
  registerDiscoverUpdates(ctx,windowsT);
  await ctx.remote.$mount(REMOTE_CONTRACT);
  ctx.inject(['remote.finsafeWindows'],ctx=>{
    const invoke=async request=>{const result=await request;if(!result.ok)throw new Error(result.error?.message||'DSH request failed');return result.value;};
    const store=createProtectionStore(()=>invoke(ctx.remote.finsafeWindows.status()),()=>invoke(ctx.remote.finsafeWindows.exit()),()=>invoke(ctx.remote.finsafeWindows.later()),()=>invoke(ctx.remote.finsafeWindows.prepare()));
    ctx.effect(()=>{let active=true,timer;const tick=async()=>{await store.refresh();if(active)timer=setTimeout(tick,2000);};void tick();return ()=>{active=false;clearTimeout(timer);};});
    const work=()=>ctx.layout.selectPanel(null),locale='finshield.windows';
    ctx.effect(()=>ctx.slots.inject('plugins.bundle.config',()=>ctx.slots.register({name:'plugins.bundle.config',key:REMOTE_CONTRACT.package,locale,inject:()=>({windowsT,unixT,store,work})},ProductPage)));
    ctx.effect(()=>ctx.slots.inject('shell.overlay',()=>ctx.slots.register({name:'shell.overlay',id:REMOTE_CONTRACT.package,locale,inject:()=>({windowsT,unixT,store,details:ctx.get('pluginNavigation')?()=>ctx.get('pluginNavigation').openBundle(REMOTE_CONTRACT.package):undefined})},ExitNotice)));
  });
};
