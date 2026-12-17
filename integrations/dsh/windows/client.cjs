// Generated from this platform's client sources.
module.exports=function({require,PROTECTION_MODEL,FEEDBACK_MODEL,BRAND_LOGO,BROWSER}){
const module={exports:{}};const exports=module.exports;
const MESSAGES={"zh":{"networkTitle":"网络访问控制","networkBody":"FinShield 支持控制 DSH 的网络行为，包括允许或禁止它访问指定的网站、模型接口和其他网络服务。例如，只允许连接工作所需的模型服务和代码仓库，阻止访问其他网络地址。","networkAvailability":"这项功能目前需要在 FinShield 客户端中配置使用。插件暂不支持，请下载客户端体验。","networkDownload":"下载 FinShield 客户端 ↗","title":"FinShield","loading":"正在读取防护状态","loadingFirst":"正在连接FinShield","loadingSecond":"","loadingBody":"请稍候，防护状态以本次读取结果为准","installingFirst":"正在安装防护组件","installingBody":"DSH可照常使用，安装完成后将继续准备防护。","downloadingFirst":"正在下载更新包","downloadingBody":"DSH可照常使用，下载完成后将继续安装。","authorizing":"正在准备防护","installing":"正在安装防护组件","authorizingFirst":"首次设好安全边界，日常打开直接用","authorizingSecond":"","authorizingBody":"为DSH配置安全隔离规则，约束AI对电脑的访问与操作。完成后，日常启动无需重复准备。","authorizationTitle":"为什么需要管理员确认","authorizationBody":"FinShield需要管理员权限来配置Windows隔离规则，让DSH按设定的访问边界运行","authorizationAction":"出现Windows权限提示时，核对程序信息后选择“是”。","notProtected":"当前会话尚未受保护","updating":"正在准备更新","updatingFirst":"让AI做事，别让它惹事","updatingSecond":"","updatingBody":"正在安装新版本。安装完成后，请关闭应用并手动重新打开。","updateTitle":"更新期间需要做什么","updateBody":"先安装插件，再安装FinShield，下次打开时加载新版","updateAction":"出现Windows权限提示时，核对程序信息后选择“是”。","updateReady":"更新已安装","updateReadyFirst":"新版本已安装，下次打开生效","updateReadySecond":"","updateReadyBody":"插件和FinShield已安装。退出DSH后，请手动重新打开以生效。","currentProtected":"当前会话已受保护","authorizationPending":"目标授权待完成","downloading":"正在下载更新包","ready":"防护已就绪","readyFirst":"准备就绪，重新打开后开启防护","readySecond":"","readyBody":"请先保存工作并退出DSH，然后手动重新打开以启用准备好的防护。","exitTitle":"为什么需要重新打开","exitBody":"准备完成不会改变当前会话。下次正常启动时启用防护。","exitAction":"现在退出，或选择“稍后”继续工作。退出后需要手动重新打开。","protected":"防护已开启","protectedFirst":"让AI做事，别让它惹事","protectedSecond":"","protectedBody":"","exiting":"正在退出DSH","exitingFirst":"正在退出DSH","exitingSecond":"请稍候","exitingBody":"退出后，请从原入口手动重新打开。","failed":"准备未完成","failedFirst":"防护准备未完成","failedSecond":"","failedBody":"DSH可以继续使用。请查看下方原因，或向我们反馈。","cancelled":"授权未完成","cancelledFirst":"这次授权未完成","cancelledSecond":"","cancelledBody":"DSH仍可继续使用","cancelledTitle":"为什么没有完成","cancelledExplanation":"这次授权操作已取消","cancelledAction":"需要完成授权并退出后手动重新打开DSH后，防护才会生效","privacy":"隐私别乱碰","privacyBody":"约束摄录和截屏操作","interaction":"电脑别乱控","interactionBody":"限制窗口和鼠标干扰","system":"系统别乱改","systemBody":"限制进程与系统改动","data":"数据别乱动","dataBody":"保护敏感目录和文件","arena":"了解FinShield如何守护你","arenaUrl":"https://safety.finaios.ai/agents/dsh/zh-CN","documentation":"使用文档","documentationUrl":"https://finshield.finogeeks.club/zh-CN/agents/dsh.html","productLink":"打开FinShield使用文档（新窗口打开）","work":"返回DSH，继续工作","startWork":"返回DSH，开始工作","progress":"查看准备步骤","installed":"插件安装完成","nativePreparing":"正在配置安全权限","waiting":"准备完成后，请退出并手动重新打开应用","resume":"可以继续工作；准备完成后请退出并手动重新打开。","exitReminder":"请先保存工作。此操作将退出应用，不会自动重新打开。","failureReason":"未完成的原因","updateFailure":"本次更新未完成","feedback":"反馈问题 ↗","feedbackLanguage":"zh","exit":"退出DSH","later":"稍后","laterExit":"稍后","details":"查看详情","noticeTitle":"防护已就绪，下次打开生效","noticeBody":"请先保存工作并退出应用，然后手动重新打开。","refresh":"重新读取状态","setupFailed":"组件安装失败，错误码","jobFailure":"会话进程管理未完成","jobFailureBody":"未能将DSH加入FinShield的会话进程组，授权进度与此错误分别显示","technicalDetails":"技术详情","afterExit":"重新打开后开启防护","marketUpdate":"更新到","marketInstalled":"已安装","marketNewer":"已安装较新版本","marketConfirm":"更新FinShield","marketFrom":"当前版本","marketSource":"下载源","marketStart":"开始更新","marketUpdating":"正在更新插件","marketDone":"插件包已更新。防护状态请查看防护页。","marketFailed":"插件更新未完成","marketClose":"关闭","marketCancel":"取消"},"en":{"networkTitle":"Network access control","networkBody":"FinShield can control DSH's network access, allowing or blocking connections to specified websites, model APIs and other network services. For example, you can allow connections only to the model services and code repositories needed for work, and block access to other network addresses.","networkAvailability":"Configure and use this feature in the FinShield client. The plugin does not support it yet. Download the client to try it.","networkDownload":"Download the FinShield client ↗","title":"FinShield","loading":"Reading protection status","loadingFirst":"Connecting to FinShield","loadingSecond":"","loadingBody":"Please wait for the current session status","installingFirst":"Installing protection components","installingBody":"You can keep using DSH while installation continues.","downloadingFirst":"Downloading the update","downloadingBody":"You can keep using DSH while the download continues.","authorizing":"Preparing protection","installing":"Installing protection components","authorizingFirst":"Set boundaries once. Reuse them every day.","authorizingSecond":"","authorizingBody":"Configure isolation rules for DSH to limit AI access and actions on your computer. Daily launches reuse this setup.","authorizationTitle":"Why administrator consent is needed","authorizationBody":"FinShield needs administrator permission to configure Windows isolation rules so DSH runs within the selected access boundaries","authorizationAction":"If Windows asks for permission, check the program details, then select Yes.","notProtected":"Current session is not protected yet","updating":"Preparing an update","updatingFirst":"Let AI work. Keep trouble out.","updatingSecond":"","updatingBody":"Installing and configuring the update. Close and reopen manually when preparation is ready.","updateTitle":"What to do during the update","updateBody":"Install the plugin, then FinShield. The next normal start loads the update.","updateAction":"If Windows asks for permission, check the program details, then select Yes.","updateReady":"Update installed","updateReadyFirst":"Update installed. Applies on the next start.","updateReadySecond":"","updateReadyBody":"The plugin and FinShield update are installed. Exit DSH, then open it manually to apply them.","currentProtected":"Current session is protected","authorizationPending":"Target authorization pending","downloading":"Downloading the update","ready":"Protection ready","readyFirst":"Ready. Close and reopen manually to enable protection.","readySecond":"","readyBody":"Save your work, exit DSH, then open it manually to use the prepared protection.","exitTitle":"Why close and reopen?","exitBody":"Preparation does not change this session. The next normal start uses the prepared protection.","exitAction":"Exit now, or choose Later to keep working. Open the application manually after exit.","protected":"Protection is enabled","protectedFirst":"Let AI work. Keep trouble out.","protectedSecond":"","protectedBody":"","exiting":"Exiting DSH","exitingFirst":"Exiting DSH","exitingSecond":"Please wait","exitingBody":"After exit, open the application manually from its normal entry.","failed":"Setup incomplete","failedFirst":"Protection setup is incomplete","failedSecond":"","failedBody":"You can keep using DSH. See the reason below or report the issue.","cancelled":"Authorization incomplete","cancelledFirst":"Authorization did not finish","cancelledSecond":"","cancelledBody":"You can keep using DSH","cancelledTitle":"Why preparation did not finish","cancelledExplanation":"This authorization attempt was cancelled","cancelledAction":"Complete authorization and exit DSH to enable protection","privacy":"Privacy","privacyBody":"Limit recording & screenshots.","interaction":"Controls","interactionBody":"Limit window & mouse use.","system":"System","systemBody":"Limit processes & settings.","data":"Data","dataBody":"Protect sensitive files.","arena":"See how FinShield protects you","arenaUrl":"https://safety.finaios.ai/agents/dsh/index.html","documentation":"Documentation","documentationUrl":"https://finshield.finogeeks.club/en/agents/dsh.html","productLink":"Open FinShield documentation (opens in a new window)","work":"Continue working in DSH","startWork":"Start working in DSH","progress":"View setup steps","installed":"Plugin installed","nativePreparing":"Configuring security permissions","waiting":"When preparation finishes, exit and reopen manually","resume":"Keep working while preparation continues. Close and reopen manually when ready.","exitReminder":"Save your work first. This action exits the application and does not reopen it.","failureReason":"Why setup did not finish","updateFailure":"Update did not finish","feedback":"Report a problem ↗","feedbackLanguage":"en","exit":"Exit DSH","later":"Later","laterExit":"Later","details":"View details","noticeTitle":"Protection ready; applies on the next start","noticeBody":"Save your work, exit the application, then open it manually.","refresh":"Read status again","setupFailed":"Component installation failed with code","jobFailure":"Session process management is incomplete","jobFailureBody":"DSH could not join the FinShield session process group; authorization progress is shown separately","technicalDetails":"Technical details","afterExit":"Protection starts after exit","marketUpdate":"Update to","marketInstalled":"Installed","marketNewer":"A newer version is installed","marketConfirm":"Update FinShield","marketFrom":"Current version","marketSource":"Download source","marketStart":"Start update","marketUpdating":"Updating plugin","marketDone":"The plugin package is updated. Check the protection page for its status.","marketFailed":"Plugin update did not finish","marketClose":"Close","marketCancel":"Cancel"}};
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

return module.exports;
};
