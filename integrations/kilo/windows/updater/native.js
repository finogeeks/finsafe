import {packageSdk} from './common/package.js';
import {join} from 'node:path';

// Kilo owns Node orchestration; the declared SDK carries product AppSeam.
export function nativeAdapter(root, {sdk = packageSdk(root).load(), libraryRoot, require} = {}) {
  const native = sdk.createClient({libraryRoot, require});
  const call = request => {
    if (request.action === 'run_setup') return native({module: 'installer',
      request: {action: 'setup', request: request.request, job_name: request.job_name}});
    if (request.action === 'run_uninstall') return native({module: 'installer',
      request: {action: 'uninstall', installation: request.installation}});
    return native({
      module: ['identity', 'diagnostic'].includes(request.action) ? 'prepare' : 'app_seam.kilo',
      request: ['stage_configuration', 'authorization_start'].includes(request.action)
        ? {...request, candidate: join(root, 'policy', 'candidate.yaml')} : request,
    });
  };
  call.watchMain = (request, onExit) => {
    const identity = native.sync({module: 'app_seam.kilo', request: {action: 'main_identity', ...request}});
    return native.watchMain({module: 'execution', request: identity}, onExit);
  };
  call.buildInfo = native.buildInfo;
  call.libraryPath = native.libraryPath;
  call.sdkRoot = native.sdkRoot;
  return call;
}
