import {mkdir,mkdtemp,writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {downloadInstaller} from './common/download.js';
import {resolveSettings} from './settings.js';

// Desktop owns ACK/terminal records and the retained worker. This adapter only
// reads complete records supplied by the existing native child transport.
export async function authorization(call,request) {
  const {owner}=await call({action:'authorization_start',...request});
  let accepted,terminal,resolveAck,rejectAck;
  const ack=new Promise((resolve,reject)=>{resolveAck=resolve;rejectAck=reject;});
  const completion=(async()=>{
    for(;;){
      const result=await call({action:'authorization_read',owner});
      if(result.eof){
        if(result.code!==0)throw Error(terminal?.error??result.stderr??`Desktop authorization exited (${result.code})`);
        if(!accepted||accepted.accepted&&!terminal)throw Error('Desktop authorization ended without its result');
        return terminal??accepted;
      }
      const record=JSON.parse(result.stdout);
      if(record.record==='ack'){accepted=record.value;if(accepted.error)throw Error(accepted.error);resolveAck(accepted);}
      else if(record.record==='terminal')terminal=record.value;
      else throw Error('Unexpected Desktop authorization record');
    }
  })();
  completion.catch(rejectAck);
  return {...await ack,completion};
}

export function createOperations({call,folders,input,version,packageRoot,native}) {
  const requireManaged=b=>{if(!b.settings.manageInstallation)throw Error('The selected external FinShield installation is read-only to this plugin');};
  const installed=b=>call.product({module:'installer',request:{action:'installation',installation:b.settings.installation}});
  return {
    backend:b=>call.sdk.obtainShell(b.settings,{call:call.product}),
    installation:installed,
    async select(b,release){
      const settings=resolveSettings(input,folders,release);
      const resource=path=>call.product({module:'prepare',request:{action:'resource',path}});
      return {...b,sourceInstallation:b.settings.installation,sourceConfiguration:b.settings.configuration,
        requestedRelease:release,installation:settings.installation,configuration:settings.configuration,
        installationResource:await resource(settings.installation),configurationResource:await resource(settings.configuration),settings};
    },
    async stage(b,release,signal){
      requireManaged(b);
      const {finshield}=JSON.parse(await readFile(join(packageRoot,'package.json'),'utf8'));
      const options={signal};
      if(finshield){
        if(finshield.installer?.version!==release)
          throw Error(`No reviewed installer for FinShield ${release}; update the plugin through Hermes`);
        options.expectedSha256=finshield.installer.sha256;
      }
      const {cdnBaseUrl}=JSON.parse(await readFile(new URL('./download-source.json',import.meta.url),'utf8'));
      const bytes=await downloadInstaller(release,cdnBaseUrl,options);
      await mkdir(b.settings.downloads,{recursive:true});
      const root=await mkdtemp(join(b.settings.downloads,release+'-'));
      const path=join(root,`finshield-${release}-x64-setup.exe`);await writeFile(path,bytes);
      return {version:release,package:path};
    },
    async install(b,release,staged){
      requireManaged(b);
      const destination=join(b.settings.downloads,release,'candidate.yaml');
      const candidate=await native(b,'stage_configuration',{destination,sourceConfiguration:b.sourceConfiguration,
        candidate:join(packageRoot,'policy','candidate.yaml')});
      const previous=await call.product({module:'installer',request:{action:'installation',installation:b.sourceInstallation}});
      const result=await native(b,'setup',{request:{version:release,package:staged.package,
        operation_id:randomUUID(),installation:b.settings.installation,configuration:b.settings.configuration,
        previousInstallation:previous?.folder,candidate:candidate.candidate,integration_outputs:false,self_update_enabled:false}});
      if(![0,3010,1641].includes(result.code)){
        const terminal=JSON.parse(await readFile(result.resultPath,'utf8'));
        const error=Error(terminal.detail||`Windows setup returned ${result.code}`);
        error.result={phase:terminal.phase,error:error.message,nativeSetup:{code:terminal.code}};
        throw error;
      }
      b.retainedWorker=result.retainedWorker;
      return {phase:result.code===0?'completed':'reboot-required',nativeSetup:{code:result.code}};
    },
    async prepare(b){requireManaged(b);const result=await authorization(request=>request.action==='authorization_read'
      ?call(request):native(b,request.action,request),{
      executable:b.settings.executable,yamlPath:b.settings.yamlPath,retainedWorker:b.retainedWorker});
      b.retainedWorker=undefined;return result;
    },
    preparation:(_b,connection)=>call.sdk.createStatusClient(connection).authorizationState(),
    progress:(_b,connection,attempt)=>call.sdk.createStatusClient(connection).authorizationProgress(attempt),
  };
}
