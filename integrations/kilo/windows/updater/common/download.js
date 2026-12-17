import {downloadRelease,verifyPayload as verifyReleasePayload} from './release-download.js';

export function verifyPayload(bytes,sums,name) {
  return verifyReleasePayload(bytes,sums,name,'Windows payload');
}

export async function downloadInstaller(version,cdnBaseUrl,options={}) {
  return downloadRelease(version,cdnBaseUrl,
    {name:`finshield-${version}-x64-setup.exe`,kind:'windows-installer',extension:'.exe',
      description:'Windows installer',checksumLabel:'Windows payload'},options);
}
