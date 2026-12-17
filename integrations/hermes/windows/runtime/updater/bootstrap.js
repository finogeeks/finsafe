import {join} from 'node:path';
import {stagePluginPackage} from './common/package.js';
import {connectUpdater,obtainUpdater} from './common/transport.js';

export function desktopConnections({root,version,call,settings,context}) {
  const connect=()=>connectUpdater({root:settings.updaterRoot,version},{call});
  const validateHello=hello=>{if(hello?.hermesDesktop!==true)throw Error('The running Hermes coordinator uses another protocol; close its Main before reopening');};
  const existing=async()=>{const connection=connect();validateHello(await connection.request('hello'));return connection;};
  return {existing,async obtain(){
    // Short bridges must not restart an updater that owns accepted work.
    const running=await call({action:'open_updater_job'});
    if(running.job){await call({action:'close_updater_job',job:running.job});return existing();}
    const staged=await stagePluginPackage(root,settings.updaterRoot);
    // Creation is shared with running commands. Only the explicit startup frame
    // submits admission; Retry and status must never select replacement.
    return obtainUpdater({root:settings.updaterRoot,node:process.execPath,entry:join(staged,'updater','server.js')},settings,{
      context,startup:false,reuseExisting:true,connect,validateHello,
      start:request=>call({action:'bootstrap',args:[request.entry,settings.installation,settings.configuration,
        String(context.mainPid),context.mainCreated,'',String(settings.manageInstallation),
        context.home]}),
    });
  }};
}
