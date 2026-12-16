import {spawn} from 'node:child_process';

const name='@finogeeks2026/finshield-kilo';
// FinShield publication accepts stable releases and numbered debug/beta builds.
function parse(value) {
 const match=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(debug|beta)\.([1-9]\d*))?$/.exec(value);
 if(!match)throw Error(`Unsupported FinShield registry version: ${value}`);
 return {base:match.slice(1,4).map(Number),channel:match[4]??'latest',sequence:Number(match[5]??0)};
}
function newer(target,current) {
 const a=parse(target),b=parse(current);
 for(let i=0;i<3;i++)if(a.base[i]!==b.base[i])return a.base[i]>b.base[i];
 if(a.channel==='latest'||b.channel==='latest')return a.channel==='latest'&&b.channel!=='latest';
 if(a.channel!==b.channel)throw Error('Changing FinShield prerelease channels requires an explicit installation');
 return a.sequence>b.sequence;
}
export function runKilo(executable,args,{cwd}) {
 const env={...process.env};
 for(const key of Object.keys(env))if(key.toUpperCase()==='BUN_BE_BUN')delete env[key];
 return new Promise((resolve,reject)=>{
  const child=spawn(executable,args,{cwd,env,windowsHide:true,stdio:['ignore','pipe','pipe']});
  let output='';const capture=bytes=>{output=(output+bytes.toString()).slice(-8192);};
  child.stdout.on('data',capture);child.stderr.on('data',capture);
  child.on('error',reject);
  child.on('close',(code,signal)=>code===0?resolve():reject(Error(`Kilo plugin update failed (${signal??code}): ${output.replace(/\x1b\[[0-?]*[ -/]*[@-~]/g,'').trim()}`)));
 });
}
export function createPackageUpdates({version,source='npm',registry=process.env.npm_config_registry??process.env.NPM_CONFIG_REGISTRY??'https://registry.npmjs.org/',fetch:request=globalThis.fetch,run=runKilo}) {
 const checks=new Set();
 async function metadata() {
   const url=new URL(registry);
   if(!['http:','https:'].includes(url.protocol))throw Error('Expected an HTTP npm registry');
   url.pathname=url.pathname.replace(/\/?$/,'/')+encodeURIComponent(name).replace('%40','@');
   const controller=new AbortController();checks.add(controller);
   try {
   const response=await request(url.href,{signal:controller.signal});
   if(!response.ok)throw Error(`FinShield update registry returned HTTP ${response.status}`);
   const manifest=await response.json();
   if(manifest.name!==name)throw Error('FinShield update registry package name differs');
   return manifest;
   } finally {checks.delete(controller);}
 }
 return {
  async check() {
   if(source==='file'||/^\d+\.\d+\.\d+-local\./.test(version))return {installed:version,source:'local'};
   const {channel}=parse(version),manifest=await metadata();
   const target=manifest['dist-tags']?.[channel];
   if(typeof target!=='string')throw Error(`FinShield npm channel ${channel} is missing`);
   return {installed:version,channel,...(newer(target,version)?{available:target}:{})};
  },
  cancelChecks(){for(const controller of checks)controller.abort();},
  async install({executable,cwd},target,global) {
   if(typeof global!=='boolean')throw Error('Select the original plugin installation scope');
   if(!newer(target,version))throw Error('The selected FinShield package is not newer');
   const manifest=(await metadata()).versions?.[target];
   if(manifest?.name!==name||manifest.version!==target||manifest.finshield?.nativeVersion!==target.split('-')[0])
     throw Error('FinShield registry metadata lacks the matching native component version');
   await run(executable,['plugin',`${name}@${target}`,...(global?['--global']:[]),'--force'],{cwd});
   return {version:target,nativeVersion:manifest.finshield.nativeVersion,reopenRequired:true};
  },
 };
}
