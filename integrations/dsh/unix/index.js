if(process.platform!=='darwin')throw Error(`Unsupported FinShield DSH Unix platform: ${process.platform}`);
const adapter=await import('./macos/src/index.js');
export const {name,inject,apply}=adapter;
