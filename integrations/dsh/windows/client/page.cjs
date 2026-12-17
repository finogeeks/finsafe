// Browser source. build-client.mjs embeds the state model, Remote contract and logo.
const React=require('react');
const h=React.createElement;
const {useProtection,discoverAction,createDiscoverUpdate,registerDiscoverUpdates,scrollPageToTop,safetyDestination,registerDetailScroll}=BROWSER;
const {projectStatus,createProtectionStore}=PROTECTION_MODEL;
const {feedbackUrl}=FEEDBACK_MODEL;
const NS='finshield.windows';
const PACKAGE_NAME='@finogeeks2026/finshield-dsh';
const CLIENT_DOWNLOAD='https://github.com/finogeeks/finsafe/releases';
const {zh,en}=MESSAGES;
const styles=`
[data-plugin-detail="@finogeeks2026/finshield-dsh"],.finshield-page{--fs-line:#e5e7eb;--fs-paper:#fff;--fs-subtle:#f7f7f8;--fs-ink:#202020;--fs-muted:#646970;--fs-brand:#005fb8;--fs-green:#107c41;--fs-blue-bg:#edf5fc;--fs-warning:#925400;--fs-shadow:#20202014;font:14px/1.6 "Microsoft YaHei UI",sans-serif;color:var(--fs-ink)}
body[data-ds-dark-theme] :is([data-plugin-detail="@finogeeks2026/finshield-dsh"],.finshield-page){--fs-line:#343b45;--fs-paper:#171a1f;--fs-subtle:#12151a;--fs-ink:#edf1f4;--fs-muted:#b2b9c3;--fs-brand:#8dc8ff;--fs-green:#91d8b8;--fs-blue-bg:#202f3c;--fs-warning:#e5bc80;--fs-shadow:#00000042}
/* DSH owns these controls. Scope the compact prototype layout to this bundle. */
[data-plugin-detail="@finogeeks2026/finshield-dsh"]{display:grid;grid-template-columns:43px minmax(0,1fr) auto;column-gap:10px}
[data-plugin-detail="@finogeeks2026/finshield-dsh"] *{font-family:inherit;font-size:inherit}
[data-plugin-detail="@finogeeks2026/finshield-dsh"]>*{grid-column:1/-1}
[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag],[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]>div{display:contents}
[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]>button{grid-column:1/-1;justify-self:start;margin-bottom:12px;font:inherit}
[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]>div>span{grid-column:1;grid-row:2;width:43px;height:43px;border:0;border-radius:0}
[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]>div>div{grid-column:3;grid-row:2;gap:12px}
[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]+div{grid-column:2;grid-row:2;margin:0;gap:5px}
[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]+div h3{font:500 18px/1.3 "Microsoft YaHei UI",sans-serif}
[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]+div p,[data-plugin-detail="@finogeeks2026/finshield-dsh"] [data-plugin-name]{font:inherit;color:var(--fs-muted)}
[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]+div>p:not(:has(>[data-plugin-name])){display:none}
[data-plugin-detail="@finogeeks2026/finshield-dsh"]>div:has(>[data-plugin-config]){margin-top:12px;gap:20px}
[data-plugin-detail="@finogeeks2026/finshield-dsh"] [data-plugin-config]{gap:0}
/* Discover owns the introduction; the active installed page already presents it. */
[data-plugin-detail="@finogeeks2026/finshield-dsh"]:has(.finshield-page) [data-detail-document]{display:none}
.finshield-page{margin:0;padding:0;container-type:inline-size}
.finshield-page,.finshield-page *{box-sizing:border-box}
.finshield-page *{font-family:inherit;font-size:inherit}
.finshield-page h2,.finshield-page h3,.finshield-page p{margin:0}
.finshield-page button,.finshield-page summary{font:inherit}
.finshield-page button,.finshield-page a,.finshield-page summary{touch-action:manipulation}
.finshield-page button:focus-visible,.finshield-page a:focus-visible,.finshield-page summary:focus-visible{outline:2px solid var(--fs-brand);outline-offset:3px}
.finshield-page .fs-panel{padding:0}
.finshield-page .fs-hero{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));min-height:112px;gap:24px;align-items:center;padding:16px 0 8px}
.finshield-page .fs-protected-copy h2{margin-top:0}
.finshield-page[data-phase=protected] .fs-protected-copy .fs-actions{margin-top:14px}
.finshield-page .fs-protected-status{display:flex;align-items:center;justify-content:center;gap:20px;min-height:84px;padding:14px 48px 14px 16px;border-radius:8px;background:var(--fs-blue-bg)}
.finshield-page .fs-protected-status .fs-status{white-space:nowrap}
.finshield-page .fs-preparing-session{color:var(--fs-muted);margin-top:4px}
.finshield-page .fs-preparing-resume,.finshield-page .fs-exit-reminder,.finshield-page .fs-failure-reason{border-top:1px solid var(--fs-line);padding-top:14px;margin-top:14px}
.finshield-page .fs-failure-reason h3{font-size:14px;font-weight:500}
.finshield-page .fs-feedback-link{display:inline-block;margin-top:12px}
.finshield-page .fs-visible-progress{margin-top:16px;color:var(--fs-brand)}
.finshield-page .fs-permission-prompt{color:var(--fs-muted);margin-top:14px}
.finshield-page .fs-permission-help p{color:var(--fs-muted);margin-top:8px}
.finshield-page .fs-hero>div{min-width:0}
.finshield-page h2{font:500 18px/1.6 "Microsoft YaHei UI",sans-serif;margin-top:8px;overflow-wrap:anywhere}
.finshield-page .fs-status{display:flex;align-items:center;gap:7px;color:var(--fs-brand)}
.finshield-page .fs-dot{width:6px;height:6px;background:currentColor;border-radius:50%;flex:none}
.finshield-page[data-phase=protected] .fs-status{color:var(--fs-green)}
.finshield-page[data-phase=failed] .fs-status{color:var(--fs-warning)}
.finshield-page .fs-description{color:var(--fs-muted);margin-top:8px;line-height:1.8}
.finshield-page .fs-art{position:relative;width:56px;height:56px;display:flex;align-items:center;justify-content:center;flex:none}
.finshield-page .fs-art img{width:56px;height:56px;object-fit:contain}
.finshield-page .fs-moving{position:absolute;inset:-5px;border:1px solid transparent;border-top-color:var(--fs-brand);border-radius:50%;animation:fs-orbit-turn 4s linear infinite}
.finshield-page .fs-actions{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin-top:10px}
.finshield-page button{font-size:14px;min-height:36px;border:1px solid var(--fs-line);border-radius:8px;padding:7px 13px;background:var(--fs-paper);color:var(--fs-ink)}
.finshield-page button.fs-primary{color:var(--fs-paper);background:var(--fs-brand);border-color:var(--fs-brand)}
body[data-ds-dark-theme] .finshield-page button.fs-primary{color:#10243a}
.finshield-page button:disabled{opacity:.6}
.finshield-page .fs-areas{border-top:1px solid var(--fs-line)}
.finshield-page .fs-areas{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:26px;margin-top:14px}
.finshield-page .fs-area{display:grid;align-content:start;gap:4px;min-width:0;padding:12px 0;border-bottom:1px solid var(--fs-line)}
.finshield-page .fs-area h3{font-size:18px;font-weight:500;color:var(--fs-brand)}
.finshield-page .fs-area p{color:var(--fs-muted)}
.finshield-page details{margin-top:10px}
.finshield-page summary{color:var(--fs-brand);cursor:pointer}
.finshield-page .fs-progress>summary{display:flex;align-items:center;gap:7px;list-style:none}
.finshield-page .fs-progress>summary::-webkit-details-marker{display:none}
.finshield-page .fs-progress-content{margin-top:10px;padding:16px 18px;background:var(--fs-subtle);border-radius:8px}
.finshield-page ol{list-style:none;padding:0;margin:0;display:grid;gap:10px;color:var(--fs-muted)}
.finshield-page li{display:flex;align-items:center;gap:7px}
.finshield-page .fs-step-done{color:var(--fs-green)}
.finshield-page li[aria-current=step]{color:var(--fs-ink)}
.finshield-page .fs-step-current,.finshield-page .fs-progress-spinner{display:inline-block;flex:none;width:10px;height:10px;border:1px solid var(--fs-line);border-top-color:var(--fs-brand);border-radius:50%;animation:fs-orbit-turn 1.5s linear infinite}
.finshield-page progress{display:block;width:100%;height:7px;margin:10px 0;accent-color:var(--fs-brand)}
.finshield-page .fs-footer{display:flex;gap:24px;flex-wrap:wrap;margin-top:12px}
.finshield-page a{color:var(--fs-brand);text-decoration:none}
.finshield-page a:hover{text-decoration:underline}
.finshield-page .fs-error{color:var(--fs-muted);white-space:pre-wrap;overflow-wrap:anywhere;margin-top:12px}
.finshield-notice{position:absolute;right:20px;bottom:20px;max-width:calc(100% - 40px);width:365px;padding:18px;border:1px solid var(--fs-line);border-radius:10px;background:var(--fs-paper);box-shadow:0 7px 22px var(--fs-shadow);pointer-events:auto}
.finshield-notice h3{font-size:18px;font-weight:500}
.finshield-notice p{margin-top:7px;color:var(--fs-muted)}
@keyframes fs-orbit-turn{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.finshield-page .fs-moving,.finshield-page .fs-step-current,.finshield-page .fs-progress-spinner{animation:none}}
@media(max-width:650px){[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]>button{grid-column:1/3;grid-row:1}[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]>div>div{grid-column:3;grid-row:1;margin-bottom:12px}[data-plugin-detail="@finogeeks2026/finshield-dsh"]>[data-window-drag]+div{grid-column:2/-1}}
@container(max-width:580px){.finshield-page .fs-hero{grid-template-columns:minmax(0,1fr);gap:16px}.finshield-page .fs-protected-status{justify-content:flex-start;padding:14px 18px;min-height:68px}.finshield-page .fs-art,.finshield-page .fs-art img{width:40px;height:40px}.finshield-page .fs-areas{column-gap:18px}}
@container(max-width:500px){.finshield-page .fs-areas{grid-template-columns:minmax(0,1fr)}.finshield-page .fs-area{padding:10px 0}}
.finshield-page .fs-network{display:grid;gap:8px;margin-top:18px;padding:16px 18px;border:1px solid var(--fs-line);border-radius:8px;background:var(--fs-subtle)}
.finshield-page .fs-network h3{margin:0;font-size:18px;font-weight:500;line-height:1.6}
.finshield-page .fs-network p{margin:0;color:var(--fs-muted)}
.finshield-page .fs-network a{color:var(--fs-brand);width:fit-content;text-decoration:none}
.finshield-page .fs-network a:hover{text-decoration:underline;text-underline-offset:3px}

`;
function ProductPage({t,store,work}){
  const pageRef=React.useRef(null);
  const snapshot=useProtection(store),phase=snapshot.exitPending?'exiting':projectStatus(snapshot.status);
  const exitAllowed=true;
  const targetPhase=snapshot.status?.phase;
  const currentProtected=snapshot.status?.currentProtected??snapshot.status?.protected;
  const preparing=['downloading','installing','authorizing','waiting-authorization'].includes(phase);
  const authorizing=['authorizing','waiting-authorization'].includes(phase);
  const updateReady=phase==='ready'&&snapshot.status?.reason==='update';
  const preparingUpdate=preparing&&snapshot.status?.reason==='update';
  const cancelled=targetPhase==='cancelled';
  const hero=updateReady?'updateReady':preparingUpdate?'updating':phase==='failed'&&cancelled?'cancelled':authorizing?'authorizing':phase;
  const explanation=phase==='ready'?'exit':preparingUpdate?'update':cancelled?'cancelled':'authorization';
  const explanationBody=updateReady?'updateReadyBody':cancelled?'cancelledExplanation':explanation+'Body';
  const explanationAction=preparingUpdate&&!snapshot.status?.currentProtected?'authorizationAction':explanation+'Action';
  const operationLabel=targetPhase==='installing'?'installing':targetPhase==='downloading'?'downloading':'nativePreparing';
  const currentStep=snapshot.status?.progress?.items?.at(-1)?.path;
  const setup=snapshot.status?.nativeSetup;
  const installing=['installing','downloading'].includes(targetPhase);
  const jobError=snapshot.status?.jobError;
  const reportedError=snapshot.status?.error;
  // Updater appends the Job diagnostic after preparation and startup errors.
  const preparationError=reportedError===jobError?undefined:jobError&&reportedError?.endsWith('; '+jobError)?reportedError.slice(0,-jobError.length-2):reportedError;
  const failure=preparationError || snapshot.status?.authorization?.error || setup?.detail || (setup && setup.code!==0 ? t('setupFailed')+' '+setup.code : undefined);
  React.useEffect(()=>{store.showPage(true);return ()=>store.showPage(false);},[store]);
  React.useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      const page=pageRef.current;
      scrollPageToTop(page);
    });
    return ()=>cancelAnimationFrame(frame);
  },[]);
  const feedback=feedbackUrl({status:snapshot.status,language:t('feedbackLanguage')});
  const start=()=>{void store.exit().catch(()=>{});};
  const status=h('div',{className:'fs-status',role:'status'},h('span',{className:'fs-dot','aria-hidden':true}),t(phase==='authorizing'?(preparingUpdate?'updating':'authorizing'):hero));
  const session=phase!=='protected'&&(typeof currentProtected==='boolean'||preparing||['ready','exiting'].includes(phase))?h('p',{className:'fs-preparing-session'},t(typeof currentProtected==='boolean'?currentProtected?'currentProtected':'notProtected':'loading'),currentProtected&&snapshot.status.currentRelease?' '+snapshot.status.currentRelease:null):null;
  const art=h('a',{className:'fs-art',href:t('documentationUrl'),target:'_blank',rel:'noopener noreferrer','aria-label':t('productLink')},preparing?h('span',{className:'fs-moving','aria-hidden':true}):null,h('img',{src:BRAND_LOGO,alt:''}));
  const progressLabel=h('span',{role:'status'},t(operationLabel),typeof snapshot.status?.progress?.overall_percent==='number'?' '+snapshot.status.progress.overall_percent+'%':null);
  return h('section',{ref:pageRef,className:'finshield-page','data-phase':phase,'aria-label':t('title')},h('style',null,styles),h('div',{className:'fs-panel'},
    h('div',{className:'fs-hero'},h('div',{className:'fs-protected-copy'},h('h2',null,t(hero+'First'),t(hero+'Second')?h(React.Fragment,null,h('br'),t(hero+'Second')):null),t(hero+'Body')?h('p',{className:'fs-description'},t(hero+'Body')):null,
      h('div',{className:'fs-actions'},phase==='ready'&&exitAllowed?h(React.Fragment,null,h('button',{className:'fs-primary',onClick:start},t('exit')),h('button',{onClick:()=>{store.dismiss();work();}},t('laterExit'))):null,
        preparing||['protected','failed'].includes(phase)?h('button',{onClick:work},t(phase==='protected'?'startWork':'work')):null,phase==='failed'||failure||snapshot.requestError?h('button',{onClick:()=>void store.refresh()},t('refresh')):null)),
      h('div',{className:'fs-protected-status'},art,h('div',{className:'fs-state-label'},status,session))),
    phase==='ready'?h('p',{className:'fs-exit-reminder'},t('exitReminder')):null,
    preparing?h(React.Fragment,null,h('p',{className:'fs-preparing-resume'},t('resume')),
      h('div',{className:'fs-visible-progress'},progressLabel,h('progress',{max:100,value:typeof snapshot.status?.progress?.overall_percent==='number'?snapshot.status.progress.overall_percent:undefined,'aria-label':t(operationLabel)})),
      currentStep?h('p',{className:'fs-description',style:{overflowWrap:'anywhere'}},currentStep):null,
      h('details',{className:'fs-progress'},h('summary',null,t('progress')),h('div',{className:'fs-progress-content'},h('ol',null,
        h('li',{'aria-current':installing?'step':undefined,className:installing?undefined:'fs-step-done'},h('span',{className:installing?'fs-step-current':undefined,'aria-hidden':true},installing?null:'✓'),t(installing?operationLabel:'installed')),
        h('li',{'aria-current':installing?undefined:'step'},h('span',{className:installing?undefined:'fs-step-current','aria-hidden':true},installing?'○':null),t('nativePreparing')),
        h('li',null,h('span',{'aria-hidden':true},'○'),t('afterExit'))))),
      authorizing?h('p',{className:'fs-permission-prompt'},t(explanationAction)):null):null,
    authorizing||phase==='ready'?h('details',{className:'fs-permission-help'},h('summary',null,t(explanation+'Title')),h('p',null,t(explanationBody))):null,
    updateReady&&snapshot.status?.authorizationPending?h('p',{className:'fs-description'},t('authorizationPending')):null,
    (phase==='failed'||['failed','cancelled','reboot-required'].includes(targetPhase))?h('section',{className:'fs-failure-reason'},h('h3',null,t(snapshot.status?.reason==='update'?'updateFailure':'failureReason')),h('p',{className:'fs-error',role:'alert'},failure||(cancelled?t('cancelledExplanation'):t('failedBody'))),h('a',{className:'fs-feedback-link',href:feedback,target:'_blank',rel:'noopener noreferrer'},t('feedback'))):failure?h('p',{className:'fs-error',role:'alert'},failure):null,
    jobError?h('div',{className:'fs-error',role:'alert'},h('p',null,t('jobFailure')),h('p',null,t('jobFailureBody')),h('details',null,h('summary',null,t('technicalDetails')),h('p',null,jobError))):null,
    snapshot.requestError?h('p',{className:'fs-error',role:'alert'},snapshot.requestError):null,
    phase==='protected'?h('div',{className:'fs-areas'},...['privacy','interaction','system','data'].map(area=>h('section',{className:'fs-area',key:area},h('h3',null,t(area)),h('p',null,t(area+'Body'))))):null,
    h('section',{className:'fs-network','aria-label':t('networkTitle')},h('h3',null,t('networkTitle')),h('p',null,t('networkBody')),h('p',null,t('networkAvailability')),h('a',{href:CLIENT_DOWNLOAD,target:'_blank',rel:'noopener noreferrer'},t('networkDownload'))),
    h('footer',{className:'fs-footer'},h('a',{href:t('arenaUrl'),target:'_blank',rel:'noopener noreferrer'},t('arena')+' ↗'),h('a',{href:t('documentationUrl'),target:'_blank',rel:'noopener noreferrer'},t('documentation')+' ↗'),h('a',{href:feedback,target:'_blank',rel:'noopener noreferrer'},t('feedback')))));
}

function ExitNotice({t,store,details}){
  const snapshot=useProtection(store);
  if(!snapshot.notice||snapshot.pageVisible||snapshot.status?.phase!=='ready')return null;
  const update=snapshot.status?.reason==='update';
  return h('section',{className:'finshield-page finshield-notice',role:'status'},h('style',null,styles),h('h3',null,t(update?'updateReady':'noticeTitle')),h('p',null,t(update?'updateReadyBody':'noticeBody')),update?h('p',null,t('exitReminder')):null,
    update&&snapshot.status?.authorizationPending?h('p',null,t('authorizationPending')):null,
    snapshot.status?.authorization?.error?h('p',{className:'fs-error'},snapshot.status.authorization.error):null,
    h('div',{className:'fs-actions'},h('button',{className:'fs-primary',onClick:()=>{void store.exit().catch(()=>{});}},t('exit')),h('button',{onClick:store.dismiss},t('later')),details?h('button',{onClick:details},t('details')):null));
}

module.exports={ProductPage,ExitNotice,zh,en,...BROWSER};
