export function createActivation({observe,obtain,existing,running=false,prepare=true,restartAllowed=()=>true,report=()=>{}}) {
  let bindFailed=false;
  let active=true,state={phase:'starting'},connection,client,binding,currentProtected=false;
  const failure=error=>{if(active){state={phase:'failed',currentProtected,error:error.message};report(error);}};
  const bind=value=>{
    connection=value;
    binding=(async()=>{
      client=(await connection.request('bind',{context:connection.context})).client;
      return connection;
    })();
    return binding;
  };
  async function run() {
    if(!active||!connection||state.phase==='cancelled') return;
    // This runs in the next turn, after the plugin's apply has completed.
    if(connection.period==='keep')await connection.request('keep',{context:connection.context});
    if(!active)return;
    try {await bind(connection);}catch(error){bindFailed=true;throw error;}
    if(!active) return;
    if(prepare)await connection.request('ensure',{client});
  }
  return {
    start() {
      const startup=(async()=>{
        if(!active) return;
        const token=observe();
        currentProtected=token.appContainer===true;
        const selected=await (currentProtected?existing():obtain({startup:!running}));
        if(!active) return;
        connection=selected;
        if(!running&&!currentProtected&&!connection.admitted&&!connection.runningPeriod)
          {const decision=await connection.request('admit',{context:connection.context});connection.period=decision.period;connection.startupError=decision.error;connection.cancelled=decision.cancelled;}
        // A timely admission response releases startup cleanup ownership. Only
        // this old plugin apply remains unfinished while updater performs wrap.
        if(connection.cancelled===true){state={phase:'cancelled'};return;}
        if(connection.startupError){state={phase:'starting',error:connection.startupError};report(Error(connection.startupError));}
        if(connection.period==='wrap')await new Promise(()=>{});
      })().catch(failure);
      startup.then(()=>{setImmediate(()=>void run().catch(failure));},failure);
      return startup;
    },
    async status() {
      if(!connection||!client||['failed','cancelled'].includes(state.phase)) return {...state,currentProtected};
      try {const observed=await connection.request('status',{client});return state.phase==='failed'?state:
        {...observed,currentProtected,...(running?{restartAllowed:restartAllowed()}: {})};}
      catch(error){report(error);return {phase:'unavailable',currentProtected,error:error.message};}
    },
    async restart() {
      if(!active||!connection||!client) throw Error('Updater client is unavailable');
      if(running&&!restartAllowed())throw Error('DSH plugin operation has not settled');
      try {
        const result=await connection.request('restart',{client});
        return result;
      } catch(error){report(error);throw error;}
    },
    async prepare() {
      if(binding)await binding;
      if(!active||!connection||!client)throw Error('Updater client is unavailable');
      return connection.request('ensure',{client});
    },
    async packageStatus() {
      if(binding)await binding;
      if(!active||!connection||!client)throw Error('Updater client is unavailable');
      return connection.request('package-check',{client});
    },
    async updatePackage({version,global}) {
      if(binding)await binding;
      if(!active||!connection||!client)throw Error('Updater client is unavailable');
      return connection.request('package-update',{client,version,global});
    },
    async later() {
      if(!active||!connection||!client)throw Error('Updater client is unavailable');
      return connection.request('later',{client});
    },
    async restore() {
      if(binding)await binding;
      if(!connection||!client)throw Error('Updater client is unavailable');
      return connection.request('restore',{client});
    },
    async dispose() {
      active=false;
      try {
        if(bindFailed)return;
        if(binding) await binding;
        else if(connection) await bind(connection);
        else await bind(await existing());
        if(client) await connection.request('release',{client});
      } catch(error) {report(Error(`FinShield cleanup failed; the sandbox override may remain: ${error.message}`));throw error;}
    },
  };
}
