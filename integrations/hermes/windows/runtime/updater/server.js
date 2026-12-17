import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {handleRequest,createDiagnostics} from './common/index.js';
import {nativeAdapter,bindHost} from './native.js';
import {resolveSettings} from './settings.js';
import {createManagement} from './management.js';
import {createOperations} from './operations.js';
import {createMainReplacement} from './handoff.js';

delete process.env.ELECTRON_RUN_AS_NODE;
process.env.HERMES_HOME=process.argv[8];
const root=fileURLToPath(new URL('../',import.meta.url));
const {version}=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
const call=nativeAdapter(root,{libraryRoot:process.argv[9]||undefined});
const folders=await call({action:'locations'});
const input={use_existing_installation:process.argv[7]!=='true',installation:process.argv[2],configuration:process.argv[3]};
const settings=resolveSettings(input,folders,version);
await call.select(settings);
const startup=await call({action:'retain_startup_main',pid:Number(process.argv[4]),created:process.argv[5]});
let activeStartup=startup.startup;
const job=await call({action:'initialize_session_job'});
const diagnostic=createDiagnostics(request=>call.product({module:'prepare',request}),'hermes-plugin');
const report=error=>diagnostic({event:'error',error:error.message});
let mainWatch,mainWatchKey,protectedEndpoint,draining=false;
const native=(b,action,fields={})=>{
  const request={action,native:b.native,...fields};
  // Retained-process lifetime is independent of the selected configuration.
  const pending=(b.pending??Promise.resolve()).catch(()=>{}).then(()=>
    ['main_alive','stop_main'].includes(action)?call(request):call.scoped(b.settings,request));
  b.pending=pending;return pending;
};
const replacement=createMainReplacement({native,call,report,
  activated:async retained=>{activeStartup=retained.startup;await ports.watchMain(retained);}});
const ports={
  ...createOperations({call,folders,input,version,packageRoot:root,native}),
  state:b=>native(b,'host_state'),hostProof:b=>native(b,'host_state'),
  alive:b=>native(b,'main_alive'),mainAlive:b=>b.native?native(b,'main_alive'):call({action:'startup_main_alive',startup:activeStartup}),
  exit:b=>native(b,'stop_main'),restore:async()=>{},
  async detach(b){if(b.native){await b.pending?.catch(()=>{});await call({action:'detach',native:b.native,peerOwner:b.peerOwner});}},
  async watchMain(b){
    const key=`${b.main??b.mainPid}:${b.mainCreated}`;if(mainWatchKey===key)return;
    await mainWatch?.();mainWatchKey=key;
    mainWatch=call.watchMain(b,identity=>{
      diagnostic({event:'main_exit',mainKey:identity.mainKey});
      replacement.exited(identity);void management.observeMainExits().catch(report);
    });
  },
  acceptsReplacement:b=>replacement.accepts(b),
  confirmed:(b,proof)=>replacement.confirmed(b,proof),
  replacementPhase:b=>replacement.phase(b),
  async wrap(b,retainMain){
    protectedEndpoint??=call({action:'server',container:true}).then(value=>{void serve(value.server).catch(fatal);});
    await protectedEndpoint;
    await replacement.wrap(b,retainMain);
  },report,
};
const management=createManagement({ports,startup,version,
  async bind(message,context){
    const identity=context;
    const started=performance.now();diagnostic({event:'bridge_bind',phase:'started'});
    const b=await bindHost(call,{startup:activeStartup,connection:message.connection,context:identity,settings});
    diagnostic({event:'bridge_bind',phase:'completed',durationMs:performance.now()-started});
    return b;
  },
  verify:(message,b)=>call({action:'verify_peer',peerOwner:b.peerOwner,connection:message.connection}),
  discard:b=>call({action:'detach',native:b.native,peerOwner:b.peerOwner}),
  confirm:(message,b,request)=>native(b,'desktop_confirm',{connection:message.connection,endpoint:request.endpoint,apiIdentity:request.apiIdentity}),
});
function fatal(error){report(error);void call({action:'exit_updater',code:1});}
async function serve(server){
  for(;;){let message;
    try{message=await call({action:'receive',server});}
    catch(error){if(error.message.includes('listener'))throw error;report(error);continue;}
    if(message)void handleRequest(message,{dispatch:async(message,afterReply)=>{
      const started=performance.now();diagnostic({event:'bridge_request',phase:'started',peer:message.peer});
      try{
        const result=await management.dispatch(message,afterReply);
        diagnostic({event:'bridge_request',phase:'completed',peer:message.peer,
          operation:message.request.operation,durationMs:performance.now()-started});
        return result;
      }catch(error){diagnostic({event:'bridge_request',phase:'failed',peer:message.peer,durationMs:performance.now()-started});throw error;}
    },
      reply:response=>call({action:'reply',connection:message.connection,response})}).catch(report);
  }
}
await ports.watchMain(startup);
void management.closed.then(()=>{if(!draining){draining=true;void call({action:'exit_updater',code:0}).catch(report);}});
for(const signal of ['SIGINT','SIGTERM','SIGBREAK'])process.on(signal,()=>management.stop());
await serve((await call({action:'server',container:false})).server);
