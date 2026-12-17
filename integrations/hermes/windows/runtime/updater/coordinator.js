// Hermes owns one selected Main and one accepted operation. Native binding and
// current installation/authorization observations remain the source of truth.
export function createCoordinator({ports}) {
  let operation,target,dismissed;
  const busy=()=>operation?.pending===true;
  async function selected(b,release=target?.requestedRelease??b.requestedRelease) {
    return ports.select(b,release);
  }
  async function observe(b) {
    if(b.settings.manageInstallation!==false) {
      const installation=await ports.installation(b);
      if(!installation||installation.version!==b.requestedRelease)return {phase:'not_prepared',prepared:false};
    }
    const connection=await ports.backend(b);
    const state=await ports.preparation(b,connection);
    if(state.authorization_in_progress&&state.attempt&&ports.progress)
      return {...state,progress:await ports.progress(b,connection,state.attempt)};
    return state;
  }
  function start(b,phase,run) {
    if(busy())return;
    const owned={binding:b,phase,pending:true};operation=owned;
    owned.promise=Promise.resolve().then(()=>run(owned)).catch(error=>{
      owned.error=error.message;owned.phase=error.authority==='uac_cancelled'?'cancelled':'failed';
      ports.report?.(error);
    }).finally(()=>{owned.pending=false;ports.idle?.();});
  }
  async function prepare(b,owned) {
    if(b.settings.manageInstallation===false)return;
    const installed=await ports.installation(b);
    if(!installed||installed.version!==b.requestedRelease) {
      owned.phase='downloading';const staged=await ports.stage(b,b.requestedRelease);
      owned.phase='installing';const result=await ports.install(b,b.requestedRelease,staged);
      if(result.phase!=='completed'){owned.phase=result.phase;owned.result=result;return;}
      Object.assign(b,await ports.select(b,b.requestedRelease));
    }
    const actual=await observe(b);
    if(actual.prepared===true||actual.authorization_in_progress)return;
    owned.phase='authorizing';
    const submitted=await ports.prepare(b);
    const result=submitted?.completion?await submitted.completion:submitted;
    if(Number.isInteger(result?.exit_code)&&result.exit_code!==0)throw Error(result.error||`Desktop authorization exited (${result.exit_code})`);
  }
  async function status(b,proof) {
    const chosen=await selected(b);
    const identity=proof??await ports.state(chosen);
    const base={connectionState:identity.connectionState,currentProtected:identity.connectionState==='verified',
      requestedRelease:target?.requestedRelease??b.requestedRelease,reopenRequired:false};
    if(identity.connectionState==='pending')return {...base,phase:'starting'};
    if(busy()) {
      const owned=operation,phase=ports.replacementPhase?.(b)??owned.phase;
      const actual=phase==='authorizing'?await observe(owned.binding):{};
      return {...base,...actual,phase:phase==='replacing_main'?'restarting':phase};
    }
    if(operation?.error)return {...base,phase:operation.phase,error:operation.error};
    if(operation?.result)return {...base,...operation.result};
    if(base.currentProtected&&!identity.currentDifferentTarget)return {...base,phase:'protected'};
    const actual=await observe(chosen);
    const ready=actual.prepared===true&&!actual.authorization_in_progress;
    const reminderId=actual.attempt??JSON.stringify([chosen.profile,chosen.installation,chosen.configuration,chosen.requestedRelease]);
    return {...base,...actual,phase:ready?'ready':actual.phase??'not_prepared',reopenRequired:ready,
      reminderId,reminderDismissed:dismissed===reminderId};
  }
  return {
    busy,status,selection:selected,
    async startup(b,afterReply,proof) {
      const chosen=await selected(b,b.requestedRelease);
      const identity=proof??await ports.state(chosen);
      if(identity.connectionState==='pending')return {...identity,period:'keep'};
      if(busy())return {period:'keep'};
      if(identity.connectionState==='verified'&&!identity.currentDifferentTarget)return {period:'keep',...await status(b,identity)};
      target=chosen;
      const actual=await observe(target);
      if(actual.prepared===true&&!actual.authorization_in_progress&&identity.connectionState==='ordinary') {
        afterReply(()=>start(target,'preparing_host',()=>ports.wrap(target)));
        return {period:'wrap'};
      }
      if(!actual.prepared)afterReply(()=>start(target,'starting',owned=>prepare(target,owned)));
      return {period:'prepare'};
    },
    async request(b,command,afterReply,release,proof) {
      if(command==='status')return status(b,proof);
      if(command==='later') {const current=await status(b,proof);if(!current.reopenRequired)throw Error('No current reopen reminder');dismissed=current.reminderId;return {dismissed:true};}
      if(command==='exit'){afterReply(()=>start(b,'exiting',()=>ports.exit(b)));return {accepted:true};}
      if(!['ensure','install','start_protection'].includes(command))throw Error('Unknown Hermes management command');
      if(command==='install'&&b.settings.manageInstallation===false)throw Error('The selected external FinShield installation is read-only to this plugin');
      if(busy())return {accepted:true};
      const chosen=await selected(b,release??target?.requestedRelease??b.requestedRelease);
      const identity=proof??await ports.state(chosen);
      if(identity.connectionState==='pending')return {...identity,accepted:false};
      target=chosen;
      if(command==='start_protection') {
        if(identity.connectionState==='verified'&&!identity.currentDifferentTarget)return {accepted:true,alreadyProtected:true};
        const actual=await observe(target);
        if(!actual.prepared||actual.authorization_in_progress)throw Error('The selected FinShield target is not prepared');
        afterReply(()=>start(target,'preparing_host',()=>ports.wrap(target)));
      }else afterReply(()=>start(target,'starting',owned=>prepare(target,owned)));
      return {accepted:true};
    },
    async drain(){await operation?.promise;},
  };
}
