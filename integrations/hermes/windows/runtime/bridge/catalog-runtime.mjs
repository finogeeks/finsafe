import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {join,dirname,resolve} from 'node:path';
import {mkdir,mkdtemp,readFile,writeFile,copyFile,stat,rm} from 'node:fs/promises';
import {stagePluginPackage} from '../updater/common/package.js';

const execute=promisify(execFile),sdkName='@finogeeks2026/finsafe-sdk';

// The catalog carries only source. Obtain the separately versioned native SDK;
// never fetch or replace plugin code. The shared owner stages the complete tree.
export async function prepareRuntime(root,{base,fetchArchive=fetch,allowDownload=true}={}) {
  const manifest=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
  const catalog=manifest.finshield;
  if(!catalog?.sdkArchive)return root; // Explicit bundled distribution.
  const {version}=manifest,{sdkArchive,sourceDigest}=catalog;
  if(!/^\d+\.\d+\.\d+$/.test(version)||!(/^[a-f0-9]{64}$/).test(sdkArchive.sha256)
      ||!(/^[a-f0-9]{64}$/).test(sourceDigest)
      ||sdkArchive.url!==`https://registry.npmjs.org/${sdkName}/-/finsafe-sdk-${version}.tgz`)
    throw Error('Invalid pinned FinShield SDK source');
  if(!base){
    if(!process.env.LOCALAPPDATA)throw Error('Windows LOCALAPPDATA is unavailable');
    base=join(process.env.LOCALAPPDATA,'FinSAFE','hermes-plugin','catalog-runtime');
  }
  const destination=join(base,sourceDigest),target=join(destination,version);
  try {if((await stat(target)).isDirectory())return target;}
  catch(error){if(error.code!=='ENOENT')throw error;}
  if(!allowDownload)throw Error('FinShield SDK is not prepared; open an ordinary Hermes Host to prepare it');
  await mkdir(destination,{recursive:true});
  const temporary=await mkdtemp(join(destination,'.sdk-'));
  try {
    const response=await fetchArchive(sdkArchive.url);
    if(!response.ok)throw Error(`FinShield SDK download failed: HTTP ${response.status}: ${sdkArchive.url}`);
    const bytes=Buffer.from(await response.arrayBuffer());
    if(createHash('sha256').update(bytes).digest('hex')!==sdkArchive.sha256)
      throw Error('FinShield SDK SHA-256 mismatch');
    const archive=join(temporary,'sdk.tgz'),sdk=join(temporary,'node_modules',sdkName);
    await writeFile(archive,bytes);await mkdir(sdk,{recursive:true});
    // The exact publisher bytes have been authenticated before extraction.
    await execute('tar',['-xzf',archive,'--strip-components=1','-C',sdk],{windowsHide:true});
    const selected=JSON.parse(await readFile(join(sdk,'package.json'),'utf8'));
    if(selected.name!==sdkName||selected.version!==version)throw Error('Downloaded SDK version differs from plugin');
    await copyFile(join(sdk,'release.json'),join(temporary,'release.json'));
    return await stagePluginPackage(root,destination,{sdkSourceRoot:temporary});
  }finally{
    if(dirname(resolve(temporary))!==resolve(destination))throw Error('Invalid SDK staging cleanup path');
    await rm(temporary,{recursive:true,force:true});
  }
}
