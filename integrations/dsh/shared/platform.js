export async function loadPlatform(platform,load){
  if(platform==='win32')return load('./windows/index.js');
  if(platform==='darwin'||platform==='linux')return load('./unix/index.js');
  throw Error(`Unsupported FinShield DSH platform: ${platform}`);
}
