const MAX=16384;
export function decodeInput(frame) {
  if(!/^#FS1:[A-Za-z0-9_-]+$/.test(frame))throw Error('Invalid Hermes management frame');
  const bytes=Buffer.from(frame.slice(5),'base64url');
  if(bytes.length>MAX)throw Error('Hermes management request exceeds 16 KiB');
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
export function outputFrame(value) {
  const bytes=Buffer.from(JSON.stringify(value));
  if(bytes.length>MAX)throw Error('Hermes management response exceeds 16 KiB');
  return 'FS1-OUT:'+bytes.toString('base64url')+'\r\n';
}
export function validateDesktopRequest(value) {
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid Hermes Desktop request');
  const commands=['status','startup','ensure','install','exit','later','start_protection','confirm'];
  if(!commands.includes(value.command))throw Error('Unknown Hermes Desktop command');
  const allowed=['command','profile','connectionId',...(['install','start_protection'].includes(value.command)?['release']:[]),
    ...(value.command==='confirm'?['client','endpoint','apiIdentity','nextCommand','release']:[])];
  if(Object.keys(value).some(key=>!allowed.includes(key)))throw Error('Unknown Hermes Desktop fields');
  if(value.connectionId!=='local'&&value.connectionId!==null)throw Error('FinShield Desktop management supports the local Hermes connection only');
  if(typeof value.profile!=='string'||!value.profile)throw Error('Select a Hermes profile');
  if((value.command==='install'||value.release!==undefined)&&!/^\d+\.\d+\.\d+$/.test(value.release??''))throw Error('Select a stable FinShield release');
  if(value.command==='confirm'&&(typeof value.client!=='string'||typeof value.endpoint!=='string'||!value.apiIdentity||typeof value.apiIdentity!=='object'
    ||!commands.includes(value.nextCommand)||value.nextCommand==='confirm'))throw Error('Invalid Hermes connection observation');
  return value;
}
