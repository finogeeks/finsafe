import {createHash} from 'node:crypto';

export function verifyPayload(bytes,sums,name,label='payload') {
  const matches=sums.split(/\r?\n/).map(line=>/^([a-f0-9]{64})\s+\*?(.+)$/i.exec(line))
    .filter(match=>match?.[2]===name);
  if(matches.length!==1)throw new Error(`Expected exactly one official ${label} checksum`);
  if(createHash('sha256').update(bytes).digest('hex')!==matches[0][1].toLowerCase())
    throw new Error('FinSAFE payload SHA256 mismatch');
}

/** Race the existing official sources; only verified bytes can win. */
export async function downloadRelease(version,cdnBaseUrl,asset,options={}) {
  options.signal?.throwIfAborted();
  const pinned=Object.hasOwn(options,'expectedSha256');
  if(pinned&&(typeof options.expectedSha256!=='string'||!(/^[a-f0-9]{64}$/i).test(options.expectedSha256)))
    throw new Error('Invalid pinned payload SHA256');
  const controller=new AbortController();
  const signal=options.signal?AbortSignal.any([options.signal,controller.signal]):controller.signal;
  const request=options.fetch??globalThis.fetch;
  const {name,kind,extension,description,checksumLabel}=asset;
  function verify(bytes,sums) {
    verifyPayload(bytes,sums,name,checksumLabel);
    if(pinned&&createHash('sha256').update(bytes).digest('hex')!==options.expectedSha256.toLowerCase())
      throw new Error('FinShield pinned payload SHA256 mismatch');
    return bytes;
  }
  async function download(url,format) {
    try {
      const response=await request(url,{signal});
      if(!response.ok)throw new Error(`HTTP ${response.status}`);
      return await response[format]();
    }catch(error){
      throw new Error(`FinShield download failed: ${error.message}: ${url}`,{cause:error});
    }
  }
  async function cdn() {
    if(typeof cdnBaseUrl!=='string'||!cdnBaseUrl)throw new Error('FinShield CDN download base is not configured');
    const base=`${cdnBaseUrl.replace(/\/$/,'')}/releases/download/v${version}`;
    const metadata=await download(`${base}/release.json`,'json');
    const assets=metadata?.version===version&&Array.isArray(metadata.assets)
      ?metadata.assets.filter(item=>item?.name===name&&item.kind===kind):[];
    const selected=assets[0],prefix=name.slice(0,-extension.length)+'-';
    const suffix=typeof selected?.mirror_name==='string'?selected.mirror_name.slice(prefix.length):'';
    if(assets.length!==1||typeof selected.mirror_name!=='string'||!selected.mirror_name.startsWith(prefix)
      ||suffix.length!==32+extension.length||!suffix.endsWith(extension)
      ||!(/^[a-f0-9]{32}$/).test(suffix.slice(0,32))||!(/^[a-f0-9]{64}$/i).test(selected.sha256))
      throw new Error(`Invalid FinShield release metadata for requested ${description}`);
    const bytes=Buffer.from(await download(`${base}/${selected.mirror_name}`,'arrayBuffer'));
    return verify(bytes,`${selected.sha256}  ${name}`);
  }
  async function github() {
    const base=`https://github.com/finogeeks/finsafe/releases/download/v${version}`;
    const [payload,sums]=await Promise.all([
      download(`${base}/${name}`,'arrayBuffer'),download(`${base}/SHA256SUMS`,'text')]);
    const bytes=Buffer.from(payload);
    return verify(bytes,sums);
  }
  try {
    return await Promise.any([cdn(),github()]);
  }catch(error){
    options.signal?.throwIfAborted();
    throw new AggregateError(error.errors,
      `FinShield CDN and GitHub download failed: ${error.errors.map(e=>e.message).join('; ')}`);
  }finally{
    controller.abort();
  }
}
