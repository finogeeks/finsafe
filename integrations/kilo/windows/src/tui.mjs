import {join} from 'node:path';
import {absolutePath} from './options.mjs';
import {lifecycleSettings} from './lifecycle-settings.mjs';
import {createActivation} from './activation.js';
import {registerManagement} from './management.mjs';
import {createTerminal} from './terminal.mjs';

export async function initializeProduct(api, options, injected, metadata) {
  let management;
  try {
    if (!injected && (process.platform !== 'win32' || process.arch !== 'x64')) throw Error('FinShield Kilo supports Windows x64');
    const ports = injected ?? await (async () => {
      const {windowsNative} = await import('./native.mjs');
      const {hostConnections} = await import('../updater/host.mjs');
      const {knownFolderEnvironment} = await import('./known-folders.mjs');
      const native = windowsNative();
      return {observe: () => native.currentIdentity(), connect: hostConnections, env: knownFolderEnvironment()};
    })();
    api.ui.toast({variant: 'info', title: 'FinShield', duration: 10000,
      message: 'Starting FinShield. Preparation progress will appear in Kilo; use the FinShield command to reopen it.'});
    const settings = lifecycleSettings(options, ports.env);
    if (ports.observe().appContainer) {
      const paths = ports.clientPaths ? await ports.clientPaths() : (await api.client.path.get(undefined, {throwOnError: true})).data;
      settings.clientSupportDirectory = join(absolutePath(paths?.state, 'Kilo state directory'), 'finshield-native');
    }
    const connections = await ports.connect(settings, {terminal: createTerminal(api), agentVersion: api.app.version,packageSource:metadata?.source});
    const report = error => api.ui.toast({variant: 'error', message: `FinShield: ${error.message}`});
    const activation = createActivation({observe: ports.observe, obtain: connections.obtain, existing: connections.existing, report});
    // Native uninstall stays with the ordinary coordinator. No host-side ACL code.
    activation.uninstall = connections.uninstall ?? (async () => {throw Error('Open the selected native installation in Windows installed apps to uninstall it');});
    management = registerManagement(api, activation, {observe: ports.observe, sameTerminal: connections.foreground === true, ...ports.observation});
    api.lifecycle.onDispose(async () => {management.dispose();await activation.dispose();});
    await activation.start();
    api.ui.toast({variant: 'info', message: 'FinShield: use the FinShield command for protection and preparation status.'});
  } catch (error) {
    api.ui.dialog.replace(() => api.ui.DialogAlert({title: 'FinShield is unavailable', message:
      `${error.message}\n\nProtection was not started by this plugin. Correct the reported cause and restart Kilo. A process already in AppContainer keeps its existing confinement.`}));
  }
}

// Kilo's third callback argument is package metadata, never appReady or a test port.
export default {id: '@finogeeks2026/finshield-kilo', tui(api, options, metadata) {return initializeProduct(api, options, undefined, metadata);}};
