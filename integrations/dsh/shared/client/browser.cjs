exports.createBrowser=function(React){
const h=React.createElement;
const PACKAGE_NAME='@finogeeks2026/finshield-dsh';
const DOCS_HOME='https://finshield.finogeeks.club/en/';
function useProtection(store){return React.useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot);}
function discoverAction(bundle,version){
  if(!bundle?.installed)return 'install';
  if(bundle.version===version)return 'installed';
  if(!/^\d+\.\d+\.\d+$/.test(bundle.version)||!/^\d+\.\d+\.\d+$/.test(version))return null;
  const before=bundle.version.split('.').map(Number),after=version.split('.').map(Number);
  const differing=after.findIndex((part,index)=>part!==before[index]);
  return after[differing]>before[differing]?'update':'newer';
}
function createDiscoverUpdate(manager,requestId=()=>crypto.randomUUID()){
  let snapshot={bundle:null,checked:false,dialog:null};
  const listeners=new Set(),publish=next=>{snapshot=next;for(const listener of listeners)listener();};
  const invoke=async pending=>{const answer=await pending;if(!answer.ok)throw Error(answer.error?.message||'DSH request failed');return answer.value;};
  const store={
    getSnapshot:()=>snapshot,subscribe:listener=>{listeners.add(listener);return ()=>listeners.delete(listener);},
    async refresh(){
      const bundles=await invoke(manager.listBundles());
      publish({...snapshot,checked:true,bundle:bundles.find(bundle=>bundle.name===PACKAGE_NAME)??null});
    },
    open(target){if(discoverAction(snapshot.bundle,target.version)==='update'&&snapshot.dialog?.phase!=='running')publish({...snapshot,dialog:{...target,from:snapshot.bundle.version,phase:'confirm'}});},
    close(){if(snapshot.dialog?.phase!=='running')publish({...snapshot,dialog:null});},
    async confirm(){
      const dialog=snapshot.dialog;if(dialog?.phase!=='confirm')return;
      publish({...snapshot,dialog:{...dialog,phase:'running'}});
      try {
        const outcome=await invoke(manager.updateBundle(PACKAGE_NAME,dialog.version,{requestId:requestId(),...dialog.registry===undefined?{}:{registry:dialog.registry}}));
        const result=outcome.result;
        if(!['applied','restart-required'].includes(result.application))throw Error(result.error?.diagnostic||result.error?.code||result.application);
        publish({...snapshot,dialog:{...dialog,phase:'done',outcome}});
      } catch(error) {publish({...snapshot,dialog:{...dialog,phase:'failed',error:error.message}});return;}
      try {await store.refresh();}
      catch(error) {publish({...snapshot,dialog:{...snapshot.dialog,refreshError:error.message}});}
    },
  };
  return store;
}
function DiscoverUpdateDialog({store,t}){
  const snapshot=React.useSyncExternalStore(store.subscribe,store.getSnapshot,store.getSnapshot),dialog=snapshot.dialog;
  if(!dialog)return null;
  const {Modal,Button}=require('@deepseek-ai/dsh-client-ui-primitives');
  const running=dialog.phase==='running';
  return h(Modal,{open:true,onClose:store.close,title:t('marketConfirm'),closeLabel:t('marketClose')},
    h('div',{style:{display:'grid',gap:16,minWidth:260,maxWidth:440}},
      h('p',null,t('marketFrom')+' '+dialog.from+' → '+dialog.version),
      dialog.registry?h('p',{style:{overflowWrap:'anywhere'}},t('marketSource')+' '+dialog.registry):null,
      running?h('p',{role:'status'},t('marketUpdating')):null,
      dialog.phase==='done'?h('p',{role:'status'},t('marketDone')):null,
      dialog.refreshError?h('p',{role:'alert'},dialog.refreshError):null,
      dialog.phase==='failed'?h('p',{role:'alert'},t('marketFailed')+': '+dialog.error):null,
      h('div',{style:{display:'flex',justifyContent:'flex-end',gap:8}},
        h(Button,{variant:'outline',disabled:running,onClick:store.close},t(dialog.phase==='confirm'?'marketCancel':'marketClose')),
        dialog.phase==='confirm'?h(Button,{variant:'primary',onClick:()=>void store.confirm()},t('marketStart')):null)));
}
function registerDiscoverUpdates(ctx,t){
  if(typeof document==='undefined')return;
  ctx.inject(['remote.pluginManager'],ctx=>{
    const store=createDiscoverUpdate(ctx.remote.pluginManager);
    ctx.effect(()=>ctx.slots.inject('shell.overlay',()=>ctx.slots.register({name:'shell.overlay',id:PACKAGE_NAME+'.discover-update',inject:()=>({store,t})},DiscoverUpdateDialog)));
    ctx.effect(()=>{
      const buttons=new Map();
      const restore=(button,record)=>{button.textContent=record.text;button.disabled=record.disabled;if(record.label===null)button.removeAttribute('aria-label');else button.setAttribute('aria-label',record.label);};
      const reconcile=()=>{
        const root=document.querySelector('[data-market-detail="@finogeeks2026/finshield-dsh"]'),snapshot=store.getSnapshot();
        for(const [button,record] of buttons)if(!root?.contains(button)||!snapshot.bundle?.installed){restore(button,record);buttons.delete(button);}
        if(!root||!snapshot.checked||!snapshot.bundle?.installed)return;
        const supported=new Set();
        for(const row of root.querySelectorAll('[data-market-version]')) {
          const version=row.dataset.marketVersion,button=row.querySelector(':scope > button');
          if(!button)continue;
          const fact=[...root.querySelectorAll('dl dd > code')].find(code=>code.textContent===PACKAGE_NAME+'@'+version);
          if(!fact)continue;
          const source=fact.closest('div').nextElementSibling?.querySelector('dd > code')?.textContent;
          const registry=source&&/^https?:\/\//.test(source)?source:undefined;
          const action=discoverAction(snapshot.bundle,version);if(!action||action==='install')continue;
          supported.add(button);
          if(!buttons.has(button))buttons.set(button,{text:button.textContent,label:button.getAttribute('aria-label'),disabled:button.disabled});
          const record=buttons.get(button);record.target={version,registry};
          const label=action==='update'?t('marketUpdate')+' '+version:t(action==='installed'?'marketInstalled':'marketNewer');
          if(button.textContent!==label)button.textContent=label;
          if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
          button.disabled=action!=='update'||snapshot.dialog?.phase==='running';
        }
        for(const [button,record] of buttons)if(!supported.has(button)){restore(button,record);buttons.delete(button);}
      };
      const click=event=>{
        const button=event.target.closest?.('button'),record=buttons.get(button);
        if(!record||button.disabled)return;
        event.preventDefault();event.stopImmediatePropagation();store.open(record.target);
      };
      const observer=new MutationObserver(reconcile);
      observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-market-detail','data-market-version']});
      document.addEventListener('click',click,true);
      const unsubscribe=store.subscribe(reconcile);
      const refresh=()=>void store.refresh().catch(error=>ctx.logger.warn(error.message));
      const changed=ctx.remote.$on('plugin-manager/changed',refresh);refresh();
      return ()=>{observer.disconnect();document.removeEventListener('click',click,true);unsubscribe();changed();for(const [button,record] of buttons)restore(button,record);};
    });
  });
}
function scrollPageToTop(element){
  for(let parent=element;parent;parent=parent.parentElement)parent.scrollTop=0;
}
function safetyDestination(href){
  if(href==='https://www.finogeeks.com/products/finshield'||href==='https://safety.finaios.ai/')return DOCS_HOME;
  const match=/^https:\/\/agent-safety-arena\.finogeeks\.club\/([^?#]+)/.exec(href);
  if(!match)return href;
  const category={'screen-capture':'privacy','window-flood':'interaction','process-terminate':'system','protected-directory-delete':'data'}[match[1].split('/')[0]];
  if(!category&&!match[1].startsWith('agents/dsh/'))return href;
  return 'https://safety.finaios.ai/agents/dsh/'+(match[1].includes('zh-CN')?'zh-CN':'index.html')+(category?'#'+category:'');
}
function registerDetailScroll(ctx){
  if(typeof document==='undefined')return;
  ctx.effect(()=>{
    let current=null,frame;
    const opened=()=>{
      const next=document.querySelector('[data-market-detail="@finogeeks2026/finshield-dsh"]');
      if(next)for(const link of next.querySelectorAll('a[href]')){const href=safetyDestination(link.href);if(href!==link.href)link.href=href;}
      if(next===current)return;
      current=next;cancelAnimationFrame(frame);
      if(next)frame=requestAnimationFrame(()=>{if(next.isConnected)scrollPageToTop(next);});
    };
    const observer=new MutationObserver(opened);
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-market-detail']});opened();
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);};
  });
}
return {useProtection,discoverAction,createDiscoverUpdate,registerDiscoverUpdates,scrollPageToTop,safetyDestination,registerDetailScroll};
};
