// Generated from this platform's client sources.
module.exports=function({require,PROTECTION_MODEL,FEEDBACK_MODEL,BRAND_LOGO,BROWSER}){
const module={exports:{}};const exports=module.exports;
const MESSAGES={"zh":{"macTitle":"DSH 沙箱防护","macProtected":"已受保护","macUpdateReady":"更新已就绪","macUpdateReopen":"保存工作，从 DSH 菜单退出，再重新打开以使用新版本。","macLater":"稍后","macDetails":"查看详情","macReopen":"请先保存工作，从 DSH 菜单退出，再重新打开原来的 DSH 以启用防护。","macCustomNote":"当前使用自定义策略，保护范围以所选策略为准。","macFiles":"文件访问","macFilesBody":"工作区可读写，敏感路径禁止访问，其余目录按策略限权。","macPrivacy":"隐私权限","macPrivacyBody":"限制剪贴板、麦克风与钥匙串机密访问。","macProcesses":"进程控制","macProcessesBody":"限制跨沙箱进程查询、信号操作与外部应用启动。","macEnvironment":"环境变量","macEnvironmentBody":"仅传入基础变量与显式授权变量。","macNetworkAvailability":"这项功能目前需要在 FinShield 个人版中配置使用。插件暂不支持，请下载个人版体验。","macNetworkDownload":"下载 FinShield 个人版 ↗","title":"FinShield","loading":"正在读取防护状态","notProtected":"当前会话尚未受保护","refresh":"重新读取状态","feedbackLanguage":"zh","networkTitle":"网络访问控制","networkBody":"FinShield 支持控制 DSH 的网络行为，包括允许或禁止它访问指定的网站、模型接口和其他网络服务。例如，只允许连接工作所需的模型服务和代码仓库，阻止访问其他网络地址。","arena":"了解FinShield如何守护你","arenaUrl":"https://safety.finaios.ai/agents/dsh/zh-CN","documentation":"使用文档","documentationUrl":"https://finshield.finogeeks.club/zh-CN/agents/dsh.html","feedback":"反馈问题 ↗","macReady":"防护已就绪","macDownloading":"正在下载 FinShield","macVerifying":"正在校验 FinShield","macInstalling":"正在安装 FinShield","macPreparingBody":"准备期间可以继续使用 DSH，当前防护状态如上所示。完成后将提醒你重新打开。","macRetry":"重试安装","macReopenAction":"重新打开 DSH","macReopenBody":"请先保存工作。重新打开 DSH 会中断正在运行的任务，并启用防护。","macReopening":"正在重新打开 DSH…"},"en":{"macTitle":"DSH sandbox protection","macProtected":"Protected","macUpdateReady":"Update ready","macUpdateReopen":"Save your work, quit from the DSH menu, then reopen to use the new version.","macLater":"Later","macDetails":"Details","macReopen":"Save your work, quit from the DSH menu, then open the original DSH normally to enable protection.","macCustomNote":"A custom policy is selected. It defines the protection scope.","macFiles":"File access","macFilesBody":"Read/write access to workspaces. Sensitive paths are blocked; other directories follow the policy.","macPrivacy":"Privacy permissions","macPrivacyBody":"Restrict clipboard, microphone and keychain secret access.","macProcesses":"Process controls","macProcessesBody":"Restrict cross-sandbox process queries, signals and external application launches.","macEnvironment":"Environment variables","macEnvironmentBody":"Pass only baseline and explicitly authorized variables.","macNetworkAvailability":"Configure and use this feature in FinShield Personal. The plugin does not support it yet. Download the personal edition to try it.","macNetworkDownload":"Download FinShield Personal ↗","title":"FinShield","loading":"Reading protection status","notProtected":"Current session is not protected yet","refresh":"Read status again","feedbackLanguage":"en","networkTitle":"Network access control","networkBody":"FinShield can control DSH's network access, allowing or blocking connections to specified websites, model APIs and other network services. For example, you can allow connections only to the model services and code repositories needed for work, and block access to other network addresses.","arena":"See how FinShield protects you","arenaUrl":"https://safety.finaios.ai/agents/dsh/index.html","documentation":"Documentation","documentationUrl":"https://finshield.finogeeks.club/en/agents/dsh.html","feedback":"Report a problem ↗","macReady":"Protection ready","macDownloading":"Downloading FinShield","macVerifying":"Verifying FinShield","macInstalling":"Installing FinShield","macPreparingBody":"You can keep using DSH while preparation runs. The current protection status is shown above. A reminder appears when it is ready to reopen.","macRetry":"Retry installation","macReopenAction":"Reopen DSH","macReopenBody":"Save your work first. Reopening DSH stops running tasks and enables protection.","macReopening":"Reopening DSH…"}};
const React=require('react');
const h=React.createElement;
const {projectStatus}=PROTECTION_MODEL;
const {feedbackUrl}=FEEDBACK_MODEL;
const {useProtection,scrollPageToTop}=BROWSER;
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
.finshield-page[data-platform=darwin]{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
.finshield-page[data-platform=darwin] h2{font-family:inherit}
.finshield-page .fs-mac-hero{display:grid;grid-template-columns:minmax(0,1fr) 218px;gap:25px;align-items:center;padding:24px 0}
.finshield-page .fs-mac-title{font-size:26px;line-height:1.4;font-weight:600;margin:0}
.finshield-page .fs-mac-description{margin-top:9px;color:var(--fs-muted);line-height:1.8}
.finshield-page .fs-mac-status{display:flex;flex-direction:column;align-items:center;gap:8px;border-radius:10px;padding:20px 14px;background:var(--fs-blue-bg);text-align:center}
.finshield-page .fs-mac-status[data-protected=true]{background:color-mix(in srgb,var(--fs-green) 8%,var(--fs-paper))}
.finshield-page .fs-mac-status[data-protected=true] strong{color:var(--fs-green)}
.finshield-page .fs-mac-status strong{font-weight:500}
.finshield-page .fs-mac-status p,.finshield-page .fs-mac-status small{color:var(--fs-muted);font-size:12px}
.finshield-page .fs-mac-features{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.finshield-page .fs-mac-feature{position:relative;min-width:0;padding:15px 15px 15px 44px;border:1px solid var(--fs-line);border-radius:9px}
.finshield-page .fs-mac-feature-icon{position:absolute;left:15px;top:13px;font-size:18px;color:var(--fs-brand)}
.finshield-page .fs-mac-feature h3{font-size:14px;font-weight:600}
.finshield-page .fs-mac-feature p{font-size:13px;margin-top:5px;color:var(--fs-muted);line-height:1.8}
.finshield-page .fs-mac-shield{display:grid;place-items:center;width:35px;height:39px;background:var(--fs-green);color:var(--fs-paper);clip-path:polygon(50% 0,95% 17%,88% 67%,50% 100%,12% 67%,5% 17%);font-size:20px;margin-bottom:3px}
.finshield-page[data-platform=darwin] .fs-network{margin-top:25px;padding:23px 0;gap:12px;border-width:1px 0;border-radius:0;background:transparent}
.finshield-page[data-platform=darwin] .fs-network h3{font-size:17px;font-weight:600}
.finshield-page[data-platform=darwin] .fs-network p{font-size:13px;line-height:1.9}
.finshield-page[data-platform=darwin] .fs-network a{margin-top:5px;padding:9px 15px;border:1px solid var(--fs-line);border-radius:7px;font-size:13px;background:var(--fs-subtle)}
.finshield-page[data-platform=darwin] .fs-footer{font-size:12px;margin-top:21px;gap:12px 24px}
@container(max-width:580px){.finshield-page .fs-mac-hero{grid-template-columns:minmax(0,1fr);gap:17px;padding:20px 0}.finshield-page .fs-mac-status{display:grid;grid-template-columns:34px minmax(0,1fr);gap:0 12px;text-align:left;padding:14px}.finshield-page .fs-mac-shield{grid-row:1/3;width:28px;height:32px;margin:0}.finshield-page .fs-mac-title{font-size:26px}.finshield-page .fs-mac-features{grid-template-columns:minmax(0,1fr);gap:9px}}
.finshield-page .fs-error{color:var(--fs-muted);white-space:pre-wrap;overflow-wrap:anywhere;margin-top:12px}
.finshield-page .fs-exit-reminder{color:var(--fs-muted);margin:12px 0}
.finshield-page .fs-network{display:grid;border:1px solid var(--fs-line)}
.finshield-page .fs-network p{margin:0;color:var(--fs-muted)}
.finshield-page .fs-network a{width:fit-content}
.finshield-page .fs-footer{display:flex;flex-wrap:wrap}
.finshield-page a{color:var(--fs-brand);text-decoration:none}
.finshield-page a:hover{text-decoration:underline}
.finshield-page button{font:inherit;min-height:36px;border:1px solid var(--fs-line);border-radius:8px;padding:7px 13px;background:var(--fs-paper);color:var(--fs-ink)}
.finshield-page .fs-actions{margin-top:10px}
.finshield-page .fs-visible-progress{margin:16px 0;color:var(--fs-brand)}
.finshield-page progress{display:block;width:100%;height:7px;margin:10px 0;accent-color:var(--fs-brand)}

`;
function versionSwitch(status){return [status.currentRelease||'?',status.requestedRelease||'?'].join(' → ');}
function readyTitle(status){return status.reason==='update'||status.currentProtected?'macUpdateReady':'macReady';}
function ExitNotice({store,t,details}){
  const snapshot=useProtection(store),status=snapshot.status;
  const error=status?.error||snapshot.requestError;
  if(snapshot.pageVisible||status?.phase!=='ready'||!status.restartRequired||!status.targetReady||status.reminderDismissed)return null;
  if(!snapshot.notice&&!error)return null;
  return h('aside',{className:'finshield-mac-notice',role:'status',style:{position:'fixed',right:24,bottom:24,zIndex:1000,maxWidth:360,padding:18,border:'1px solid ButtonBorder',borderRadius:10,background:'Canvas',color:'CanvasText',boxShadow:'0 4px 20px #0002',pointerEvents:'auto'}},
    h('strong',null,t(readyTitle(status))),status.currentProtected?h('p',null,versionSwitch(status)):null,
    h('p',null,t(status.canReopen?'macReopenBody':'macUpdateReopen')),
    error?h('p',{role:'alert'},error):null,
    status.canReopen?h('button',{onClick:()=>void store.exit().catch(()=>{})},t('macReopenAction')):null,
    details?h('button',{onClick:details},t('macDetails')):null,
    h('button',{onClick:()=>void store.dismiss()},t('macLater')));
}
function ProductPage({t,store,work}){
  const pageRef=React.useRef(null),snapshot=useProtection(store),phase=projectStatus(snapshot.status);
  const feedback=feedbackUrl({status:snapshot.status,language:t('feedbackLanguage')});
  React.useEffect(()=>{store.showPage(true);return ()=>store.showPage(false);},[store]);
  React.useEffect(()=>{const frame=requestAnimationFrame(()=>scrollPageToTop(pageRef.current));return ()=>cancelAnimationFrame(frame);},[]);
  const selected=snapshot.status??{},protectedNow=(selected.currentProtected??selected.protected)===true;
  const observed=typeof (selected.currentProtected??selected.protected)==='boolean';
  const custom=!!selected.policy,error=selected.error||snapshot.requestError;
  const status=t(!observed?'loading':protectedNow?'macProtected':'notProtected');
  const preparing=['downloading','installing'].includes(selected.phase);
  const ready=selected.phase==='ready'&&selected.restartRequired&&selected.targetReady;
  const stage=selected.progress?.stage??(selected.phase==='downloading'?'downloading':'installing');
  const progressLabel=t(stage==='verifying'?'macVerifying':stage==='downloading'?'macDownloading':'macInstalling');
  const features=['macFiles','macPrivacy','macProcesses','macEnvironment'].map(feature=>({title:t(feature),description:t(feature+'Body')}));
  return h('section',{ref:pageRef,className:'finshield-page','data-platform':'darwin','data-phase':phase,'aria-label':t('title')},h('style',null,styles),h('div',{className:'fs-panel'},
    h('div',{className:'fs-mac-hero'},h('div',null,h('h2',{className:'fs-mac-title'},t('macTitle'))),
      h('div',{className:'fs-mac-status','data-protected':protectedNow},h('span',{className:'fs-mac-shield','aria-hidden':true},protectedNow?'✓':observed?'!':'…'),h('strong',{role:'status'},status),protectedNow?h('p',null,'Seatbelt',selected.currentRelease?' · '+selected.currentRelease:''):null)),
    ready?h('div',{className:'fs-exit-reminder',role:'status'},
      h('p',null,t(readyTitle(selected)),protectedNow?' · '+versionSwitch(selected):'',' · ',t(selected.canReopen?'macReopenBody':'macReopen')),
      selected.canReopen?h('div',{className:'fs-actions'},
        h('button',{disabled:snapshot.exitPending,onClick:()=>void store.exit().catch(()=>{})},t('macReopenAction')),
        h('button',{onClick:()=>{void store.dismiss();work();}},t('macLater'))):null):null,
    phase==='exiting'?h('p',{role:'status'},t('macReopening')):null,
    preparing?h('div',{className:'fs-visible-progress'},
      h('p',{role:'status'},progressLabel,typeof selected.progress?.overall_percent==='number'?' '+selected.progress.overall_percent+'%':null),
      h('progress',{max:100,value:selected.progress?.overall_percent,'aria-label':progressLabel}),
      h('p',{className:'fs-mac-description'},t('macPreparingBody'))):null,
    error?h('p',{className:'fs-error',role:'alert'},error):null,
    custom?h('p',{className:'fs-mac-description'},t('macCustomNote')):null,
    h('div',{className:'fs-mac-features'},...features.map((feature,index)=>h('section',{className:'fs-mac-feature',key:feature.title},h('span',{className:'fs-mac-feature-icon','aria-hidden':true},['▱','◇','⌘','▤'][index]),h('h3',null,feature.title),h('p',null,feature.description)))),
    h('section',{className:'fs-network','aria-label':t('networkTitle')},h('h3',null,t('networkTitle')),h('p',null,t('networkBody')),h('p',null,t('macNetworkAvailability')),h('a',{href:CLIENT_DOWNLOAD,target:'_blank',rel:'noopener noreferrer'},t('macNetworkDownload'))),
    error?h('div',{className:'fs-actions'},selected.canPrepare?h('button',{onClick:()=>void store.prepare()},t('macRetry')):null,
      h('button',{onClick:()=>void store.refresh()},t('refresh'))):null,
    h('footer',{className:'fs-footer'},h('a',{href:t('arenaUrl'),target:'_blank',rel:'noopener noreferrer'},t('arena')+' ↗'),h('a',{href:t('documentationUrl'),target:'_blank',rel:'noopener noreferrer'},t('documentation')+' ↗'),h('a',{href:feedback,target:'_blank',rel:'noopener noreferrer'},t('feedback')))));
}

module.exports={ProductPage,ExitNotice,zh,en};

return module.exports;
};
