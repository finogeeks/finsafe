// Fixed native owners decide installation, authorization and process identity.
// Startup keeps or wraps. Running Restart replaces Main through the same updater.
export function createUpdater({ports,startup}) {
  const clients=new Map(),sessions=new Map(),tasks=new Map(),operations=new Set(),requests=new Set();
  let sequence=0,draining=false,startupReleased=false,mainRetained=false,finish;
  const closed=new Promise(resolve=>{finish=resolve;});
  const wait=ports.wait??(()=>new Promise(done=>setTimeout(done,2000)));
  const resource=b=>JSON.stringify([b.installationResource??b.installation,b.configurationResource??b.configuration,b.profile]);
  const taskKey=b=>JSON.stringify([resource(b),b.requestedRelease]);
  // One live connection belongs to the current selected target of this updater.
  // A target change obtains that target; HTTP requests do not enter this path.
  let shell;
  async function obtainTargetShell(binding) {
    const target=resource(binding);
    if(shell?.target===target)return shell.connection;
    const connection=await ports.backend?.(binding);
    if(connection)shell={target,binding,connection};
    return connection;
  }
  const failure=error=>error.result??{phase:error.authority==='uac_cancelled'?'cancelled':'failed',error:error.message};
  const pending=s=>s?.phase!=='ready'||(Number.isInteger(s.exit_code)&&s.exit_code!==0);
  const active=s=>s?.authorization_in_progress===true;
  const readyAuth=s=>s?.prepared===true&&s.configuration_applied!==false&&!pending(s)&&!active(s);
  function tracked(binding,operation) {
    const work={binding};operations.add(work);
    work.promise=Promise.resolve().then(operation).finally(()=>operations.delete(work));
    work.promise.catch(()=>{});return work.promise;
  }
  function status(value,authorization) {
    const session=value.session,task=session.task??value.task;
    const state=task?.satisfied&&value.binding.protected?{phase:'protected'}:session.attempt?.state??task?.state;
    const observed=value.result??authorization??state??{phase:session.startupError?'failed':value.binding.protected?'protected':'unprepared'};
    const result=observed.phase==='ready'&&observed.configuration_applied===false
      ?{...observed,phase:'configuration-pending'}
      :observed.phase==='authorizing'&&observed.prepared===false&&observed.authorization_in_progress===false&&(!task||task.done)
        ?{...observed,phase:'unprepared'}:observed;
    const error=[result.error,session.startupError,task?.observationError].filter(Boolean).join('; ');
    return {...result,...(error?{error}:{}),
      currentProtected:value.binding.protected===true,currentRelease:session.currentRelease,requestedRelease:task?.binding.requestedRelease??value.binding.requestedRelease,
      reminderDismissed:task?.dismissed===true,reminderId:task?.id,
      restartPolicy:session.attempt||!readyAuth(result)||task?.satisfied?'never':task?.restartPolicy??'confirm'};
  }
  async function verifyRelease(task) {
    const selected=await ports.installation(task.target);
    if(selected?.version!==task.binding.requestedRelease)
      throw Error('Selected target installation is unavailable at the requested release');
  }
  async function observedStatus(value) {
    const task=value.session.task??value.task,state=task?.state;
    if(value.binding.protected&&!task)return status(value);
    if((task&&(!task.done||!['ready','protected','unavailable'].includes(state?.phase)||task.satisfied))
        ||value.result||value.session.wrapping||value.session.attempt||!shell)return status(value);
    const target=task?.target??shell.binding;
    if(resource(target)!==resource(value.binding)&&!task)return status(value);
    if(shell.target!==resource(target))return status(value);
    let authorization=await ports.preparation(target,shell.connection);
    if(active(authorization)&&authorization.attempt&&ports.progress)
      authorization=await readTask(target,shell.connection,authorization);
    const recovering=state?.phase==='unavailable';
    if(recovering&&readyAuth(authorization))await verifyRelease(task);
    if((value.session.task??value.task)!==task||task?.state!==state||value.session.attempt||value.session.wrapping
        ||value.session.closed||value.result)return status(value);
    if(recovering) {
      if(readyAuth(authorization)){task.state=authorization;task.restartPolicy='confirm';}
      else if(['cancelled','failed'].includes(authorization.phase))task.state=authorization;
    }
    if(!task&&readyAuth(authorization))value.session.task={id:String(++sequence),binding:value.binding,
      target,state:authorization,done:true,restartPolicy:'confirm'};
    return status(value,authorization);
  }
  function sessionFor(binding) {
    let session=sessions.get(binding.mainKey)??[...sessions.values()].find(current=>current.wrapping);
    if(!session) {
      session={mainKey:binding.mainKey,binding,mainBinding:binding,bindings:new Set(),closed:false,wrapping:false};
      sessions.set(binding.mainKey,session);
    }
    session.binding=binding;
    if(session.attempt&&!session.attempt.transition&&session.attempt.state.phase==='completed')session.attempt=undefined;
    return session;
  }
  async function readTask(binding,connection,state) {
    if(!active(state)||!state.attempt||!ports.progress)return ports.preparation(binding,connection);
    const progress=await ports.progress(binding,connection,state.attempt);
    if(active(progress))return {...state,progress};
    const current=await ports.preparation(binding,connection);
    if(current.attempt!==state.attempt)throw Object.assign(Error('Authorization observation was superseded'),
      {status:409,code:'observation_superseded'});
    return current;
  }
  // Without a native owner, stop on a read error. The next status request
  // can observe the selected Shell again without submitting authorization.
  async function readUnowned(task,connection,state) {
    try{return await readTask(task.target,connection,state);}
    catch(error) {
      ports.report?.(error,task.target,'prepare');
      return {phase:'unavailable',error:error.message};
    }
  }
  async function observe(task,connection,initial) {
    let state=initial;
    while(active(state)) {
      task.state={...state,phase:'authorizing'};
      await wait();
      state=await readUnowned(task,connection,state);
    }
    return state;
  }
  async function wrapRestart(session,target,onStopped) {
    session.wrapping=true;
    try {
      await ports.wrap(target,mainKey=>{
        // retain_replacement updates this target's native Binding. Host rebinds
        // create independent native owners and must not replace lifecycle ownership.
        session.mainBinding=target;
        if(mainKey&&mainKey!==session.mainKey) {
          sessions.delete(session.mainKey);
          session.mainKey=mainKey;sessions.set(mainKey,session);
          for(const value of clients.values())if(value.session===session&&value.binding.mainKey!==mainKey)value.released=true;
        }
      },onStopped);
      mainRetained=true;
    } finally {session.wrapping=false;}
    await ports.watchMain?.(session.mainBinding);
  }
  function restart(session) {
    const task=session.task,target=task?.target;
    const attempt={state:{phase:'restarting'},transition:true};session.attempt=attempt;
    attempt.promise=tracked(session.binding,async()=>{
      let mainStopped=false;
      try {
        await wrapRestart(session,target,()=>{mainStopped=true;});
        session.currentRelease=target.requestedRelease;
        if(task){task.satisfied=true;task.restartPolicy='never';}
        attempt.state={phase:'completed'};
      } catch(error){
        attempt.state=failure(error);ports.report?.(error,target,'restart');
        if(mainStopped||!await ports.mainAlive(session.mainBinding))stop();
      }
      finally{attempt.transition=false;}
    });
    return {accepted:true};
  }
  async function assess(task,session,value) {
    try {
      const b=task.binding,release=b.requestedRelease;
      if(!/^\d+\.\d+\.\d+$/.test(release))throw Error('A requested stable native release is required');
      task.target=await ports.select(b,release);
      const current=await ports.installation(b);
      session.currentRelease=current?.version;
      task.update=Boolean(current&&current.version!==release);
      const alreadyProtected=b.protected&&current?.version===release&&resource(task.target)===resource(b)
        &&!task.target.configurationUpgradeRequired;
      if(alreadyProtected&&!task.installOnly) {
        task.state={phase:'protected'};task.satisfied=true;task.restartPolicy='never';return;
      }
      const installed=await ports.installation(task.target);
      let needsSetup=!installed||installed.version!==release,backendObtained=false,connection;
      if(!needsSetup&&!task.installOnly) {
        try{connection=await obtainTargetShell(task.target);backendObtained=true;}
        catch(error){
          if(error.code!=='ENOENT'||error.path!==task.target.settings?.executable)throw error;
          needsSetup=true;
        }
      }
      if(needsSetup) {
        task.state={phase:'downloading'};
        task.download=new AbortController();
        task.staged=await ports.stage(task.target,release,task.download.signal);task.download=undefined;
        if(draining||session.closed||!await ports.mainAlive(b))return;
        task.state={phase:'installing'};
        const setup=await ports.install(task.target,release,task.staged);
        if(setup.phase!=='completed'){task.state=setup;return;}
        // Setup can create previously absent directories. Publish their actual
        // native identities before a re-enabled client joins this ongoing task.
        Object.assign(task.target,await ports.select(b,release));
        await ports.selected?.(b,task.target);
      }
      if(draining||session.closed||!await ports.mainAlive(b))return;
      // Same install-only operation as the shared DSH updater: prepare the
      // native package now; activation/authorization belongs to normal reopen.
      if(task.installOnly) {
        if(!needsSetup)await ports.selected?.(b,task.target);
        task.state={phase:'ready',reason:'update',authorizationPending:true};return;
      }
      if(!backendObtained)connection=await obtainTargetShell(task.target);
      const authorization=await readUnowned(task,connection);
      if(authorization.phase==='unavailable'){task.state=authorization;return;}
      const acknowledgment=active(authorization)?authorization:await ports.prepare(task.target,connection);
      if(acknowledgment.completion) {
        task.owner=tracked(task.target,()=>acknowledgment.completion);
      }
      if(task.reminder&&!pending(acknowledgment)&&acknowledgment.accepted!==true) {
        task.id=task.reminder.id;task.dismissed=task.reminder.dismissed;
      }
      task.state=pending(acknowledgment)?{...acknowledgment}:{phase:'starting',progress:acknowledgment.progress};delete task.state.completion;
      let state=acknowledgment;
      if(active(state)) {
        if(acknowledgment.accepted&&task.owner) {
          let terminal,terminalError;
          task.owner.then(result=>{terminal=result;},error=>{terminalError=error;});
          while(active(state)&&!terminal&&!terminalError) {
            await Promise.race([wait(), task.owner]);
            if(terminal||terminalError)break;
            try {state=await readTask(task.target,connection,state);}
            catch(error){task.observationError=error.message;state=await task.owner;break;}
            if(!active(state))break;
            task.state=pending(state)?state:{phase:'authorizing',progress:state.progress};
          }
          if(terminalError)throw terminalError;
          if(terminal)state=terminal;
        } else state=await observe(task,connection,state);
      }
      if(task.owner)state=await task.owner;
      if(draining||session.closed){task.state=state;return;}
      if(!readyAuth(state)){task.state=state;return;}
      await verifyRelease(task);
      task.restartPolicy='confirm';
      task.state={...state,phase:'ready',reason:task.update?'update':needsSetup?'install':'authorization'};
    } catch(error){task.state=failure(error);ports.report?.(error,task.target??session.binding,'prepare');}
    finally{task.done=true;delete task.reminder;tasks.delete(taskKey(task.binding));}
  }
  function stop() {
    draining=true;
    ports.cancelPackageChecks?.();
    for(const session of new Set(sessions.values()))session.closed=true;
    for(const task of tasks.values())task.download?.abort();
    finish();
  }
  async function drain() {
    stop();
    for(;;) {
      const work=[...requests,...operations].map(item=>item.promise??item);
      if(!work.length)break;
      await Promise.allSettled(work);
    }
    for(const session of new Set(sessions.values()))for(const binding of session.bindings) {
      await ports.detach(binding);
    }
    if(startup&&!startupReleased){startupReleased=true;await ports.detach(startup);}
  }
  async function beginAssessment(value,installOnly=false) {
    const {binding,session}=value;
    if((value.task&&!value.task.done)||session.wrapping||session.attempt?.transition)return {accepted:true};
    session.startupError=undefined;session.attempt=undefined;
    let task=tasks.get(taskKey(binding))??[...tasks.values()].find(t=>!t.done&&t.target
      &&t.binding.requestedRelease===binding.requestedRelease&&resource(t.target)===resource(binding));
    if(!task||task.done) {
      const ownInstall=binding.installationResource??binding.installation;
      const ownConfig=binding.configurationResource??binding.configuration;
      if([...tasks.values()].some(t=>!t.done&&((t.binding.installationResource??t.binding.installation)===ownInstall
        ||(t.binding.configurationResource??t.binding.configuration)===ownConfig)&&resource(t.binding)!==resource(binding)))
        throw Error('Selected installation/configuration conflict with active native work');
      const reminder=session.task?.done&&session.task.state.phase==='ready'
        &&session.task.binding.requestedRelease===binding.requestedRelease
        ?{id:session.task.id,dismissed:session.task.dismissed}:undefined;
      task={id:String(++sequence),reminder,binding,installOnly,state:{phase:'starting'},restartPolicy:'never',done:false};
      tasks.set(taskKey(binding),task);
      task.promise=tracked(binding,()=>assess(task,session,value));
    }
    value.task=task;session.task=task;return {accepted:true};
  }
  return {
    closed,
    running:()=>mainRetained||[...sessions.values()].some(session=>session.keep),
    async admit(binding) {
      if(sessions.size&&!sessions.has(binding.mainKey)&&![...sessions.values()].some(session=>session.wrapping))
        throw Error('Updater already owns another Kilo Main');
      const session=sessionFor(binding);
      if(session.wrapping||session.attempt?.transition)return {period:'keep'};
      session.startupError=undefined;
      let target,shouldWrap=false;
      try {
        if(!binding.protected) {
          target=await ports.select(binding,binding.requestedRelease);
          if(!target.configurationUpgradeRequired) {
            const connection=await obtainTargetShell(target);
            const state=await ports.preparation(target,connection);
            shouldWrap=state?.prepared===true&&state.configuration_applied!==false&&!active(state);
          }
        }
      } catch(error) {
        if(error.cancelled===true){session.keep=true;return {period:'keep',cancelled:true};}
        if(error.code!=='ENOENT'||error.path!==target?.settings?.executable) {
          session.startupError=error.message;
          ports.report?.(error,target??binding,'startup_readiness');
        }
      }
      if(shouldWrap) {
        let decision,rejectAdmission;
        const admission=new Promise((resolve,reject)=>{decision=resolve;rejectAdmission=reject;});
        void tracked(binding,async()=>{
          try {await wrapRestart(session,target,()=>decision({period:'wrap'}));}
          catch(error) {
            ports.report?.(error,target,'wrap');
            session.wrapping=false;
            if(await ports.mainAlive(startup??binding)) {
              session.keep=true;session.startupError=error.message;
              decision({period:'keep',error:error.message});
            } else {decision({period:'wrap'});stop();}
          }
        }).catch(rejectAdmission);
        return admission;
      }
      session.keep=true;
      return {period:'keep',...(session.startupError?{error:session.startupError}:{})};
    },
    async keep(binding) {
      const session=sessions.get(binding.mainKey);
      if(!session?.keep||binding.protected)throw Error('No ordinary Keep decision for this Main');
      return {kept:true};
    },
    async bind(peer) {
      const binding=await ports.bind(peer),id=String(++sequence);
      const session=sessionFor(binding);
      session.bindings.add(binding);session.binding=binding;
      clients.set(id,{binding,session,released:false});return id;
    },
    request(id,operation,fields={}) {
      const request=(async()=>{
        if(Object.keys(fields).some(key=>operation!=='package-update'||!['version','global'].includes(key)))throw Error('Unknown operation fields');
        if(!['status','ensure','restart','later','restore','release','uninstall','package-check','package-update'].includes(operation))throw Error('Unknown operation');
        const value=clients.get(id);
        if(!value||value.released)throw Error('Unknown client binding');
        const {binding,session}=value;
        if(operation==='status')return observedStatus(value);
        if(operation==='restart') {
          const current=await observedStatus(value);
          if(current.phase!=='ready'||current.restartPolicy!=='confirm')throw Error('Selected protection is not ready for restart');
          return restart(session);
        }
        if(operation==='restore'||operation==='release') {
          if(operation==='release')value.released=true;
          const pendingWork=[session.attempt?.transition&&session.attempt.promise,
            session.task&&!session.task.done&&session.task.promise].filter(Boolean);
          if(pendingWork.length&&operation==='release') {
            void tracked(binding,async()=>{await Promise.allSettled(pendingWork);await ports.restore(binding);}).catch(error=>ports.report?.(error));
            return {released:true,cleanupPending:true};
          }
          await tracked(binding,async()=>{await Promise.allSettled(pendingWork);await ports.restore(binding);});
          return operation==='release'?{released:true}:{restored:true};
        }
        if(draining||session.closed)throw Error('Updater is draining');
        if(!await ports.alive(binding))throw Error('Bound DSH process departed');
        if(operation==='package-check')return ports.packageCheck(binding);
        if(operation==='package-update') {
          if((session.task&&!session.task.done)||[...operations].some(work=>resource(work.binding)===resource(binding)))
            throw Error('Wait for the current FinShield operation to finish before updating');
          const installed=await tracked(binding,()=>ports.packageUpdate(binding,fields.version,fields.global));
          if(installed.nativeVersion) {
            await beginAssessment({...value,binding:{...binding,requestedRelease:installed.nativeVersion}},true);
            const task=session.task;await task.promise;
            if(task.state.phase!=='ready')throw Error(task.state.error??`FinShield native installation ${task.state.phase}`);
          }
          return installed;
        }
        if(operation==='ensure') {
          value.ensureIntent=true;
          return beginAssessment(value);
        }
        if(operation==='later') {
          const task=session.task??value.task;
          if(!task||(await observedStatus(value)).phase!=='ready')throw Error('No current restart reminder');
          task.dismissed=true;return {dismissed:true};
        }
        if(operation==='uninstall') {
          if(binding.protected)throw Error('Native uninstall requires an ordinary session');
          if([...operations].some(work=>resource(work.binding)===resource(binding)))throw Error('Native operation conflict');
          try {await ports.restore(binding);}
          catch(error){ports.report?.(error,binding,'uninstall_cleanup');}
          void tracked(binding,async()=>{try{const result=await ports.uninstall(binding);
            value.result={phase:result?.code?'failed':'completed',nativeUninstall:result};}
            catch(error){value.result=failure(error);}});
          return {accepted:true};
        }
      })();
      if(operation==='status')return request;
      requests.add(request);return request.finally(()=>requests.delete(request));
    },
    async observeMainExits() {
      if(draining)return true;
      const current=[...new Set(sessions.values())];
      if(!current.length){if(startup&&!await ports.mainAlive(startup)){stop();return true;}return false;}
      for(const session of current) {
        if(session.wrapping)continue;
        if(!await ports.mainAlive(session.mainBinding))session.closed=true;
      }
      if(current.every(session=>session.closed||session.wrapping)) {
        if(current.every(session=>session.wrapping))return false;
        stop();return true;
      }
      return false;
    },
    stop,drain,
  };
}
