// Process identity and settings are supplied by the Host plugin, never the page.
export function validateCommand(request) {
  const command=request?.command;
  if(!['startup','status','ensure','install','exit','later','start_protection'].includes(command))throw Error('Unknown Hermes management command');
  const fields=['install','start_protection'].includes(command)?['command','release']:['command'];
  if(Object.keys(request).some(key=>!fields.includes(key)))throw Error('Unknown Hermes management fields');
  if((command==='install'||request.release!==undefined)&&(typeof request.release!=='string'||!/^\d+\.\d+\.\d+$/.test(request.release)))
    throw Error('Select a stable FinShield release');
  return request;
}

export async function dispatchHostRequest(request,{context,existing,obtain}) {
  validateCommand(request);
  const connection=await (context.protected||request.command==='status'?existing():obtain());
  const {client}=await connection.request('bind',{context});
  const {command,...fields}=request;
  return connection.request(command,{client,...fields});
}
