// AppSeam owns replacement and gives its new Main session-only connection inputs.
const deferred=()=>{let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});
  promise.catch(()=>{});return {promise,resolve,reject};};

export function createMainReplacement({native,call,activated,report,progress=()=>{}}) {
  let current;
  function drain(launcher){
    void (async()=>{for(;;){const value=await call({action:'launch_read',owner:launcher.owner});
      if(value.eof){if(value.code)throw Error(value.stderr||`Hermes AppSeam exited (${value.code})`);return;}
    }})().catch(error=>report?.(error));
  }
  return {
    phase(binding){
      return current?.pending&&current.binding.mainKey===binding.mainKey?current.phase:undefined;
    },
    accepts(binding){return current?.pending&&['pending','verified'].includes(binding.connectionState)&&binding.profile===current.binding.profile;},
    async confirmed(binding,proof){
      if(!current?.pending)return;
      const entry=current;await entry.ready.promise;
      if(proof.connectionState!=='verified'||binding.mainKey!==entry.binding.mainKey)throw Error('Hermes successor connection does not match retained Main');
      entry.connected.resolve();
    },
    exited(binding){if(current?.pending&&current.retained&&binding.mainKey===current.binding.mainKey)
      current.connected.reject(Error('Hermes successor exited before connection confirmation'));},
    async wrap(binding){
      const entry={binding,ready:deferred(),connected:deferred(),pending:true,phase:'preparing_host'};current=entry;
      let launcher,ownsReader=false;
      try {
        launcher=await native(binding,'secure_start',{
          executable:binding.settings.executable,yamlPath:binding.settings.yamlPath});
        ownsReader=true;
        let ready;
        for(;;){
          let result;
          try{result=await call({action:'launch_read',owner:launcher.owner});}
          catch(error){ownsReader=false;throw error;}
          if(result.eof){ownsReader=false;throw Error(result.stderr||`Hermes AppSeam exited (${result.code})`);}
          ready=JSON.parse(result.stdout);
          if(['preparing_host','replacing_main'].includes(ready.phase)){
            entry.phase=ready.phase;progress(ready.phase);continue;
          }
          if(ready.hook_ready!==true)throw Error('Hermes AppSeam did not report protected startup readiness');
          if(ready.handoff_protocol!==1)throw Error('Unsupported Hermes native handoff protocol; update the selected FinShield runtime');
          break;
        }
        const retained=await native(binding,'retain_replacement',{launcher:launcher.pid,
          main:ready.main_pid,host:ready.host_pid,core:ready.core_pid,
          ...(ready.resident_reused?{residentReused:true,hostCreated:ready.host_created,coreCreated:ready.core_created}:{})});
        Object.assign(binding,{main:retained.main,mainKey:retained.mainKey,mainCreated:retained.mainCreated});
        entry.retained=true;
        await activated(retained);
        entry.ready.resolve(retained.startup);
        await entry.connected.promise;
        await native(binding,'confirm_replacement',{owner:launcher.owner});
        // The control input has transferred. A read error/EOF consumes its
        // native reader; only an explicit commit acknowledges Host lifetime.
        ownsReader=false;
        const committed=await call({action:'launch_read',owner:launcher.owner});
        if(committed.eof)throw Error(committed.stderr||`Hermes AppSeam ended before Host lifetime commit (${committed.code})`);
        try{if(JSON.parse(committed.stdout).phase!=='committed')throw Error('Hermes AppSeam did not confirm Host lifetime commit');}
        catch(error){drain(launcher);throw error;}
        drain(launcher);
      } catch(error) {
        if(ownsReader){
          try{await call({action:'cancel_launch',owner:launcher.owner});}
          catch(cleanup){error=Error(`${error.message}; launch cleanup failed: ${cleanup.message}`);}
        }
        entry.ready.reject(error);throw error;
      } finally {entry.pending=false;}
    },
  };
}
