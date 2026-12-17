import {pluginVersion, release} from './lifecycle-settings.mjs';
export const packageName = '@finogeeks2026/finshield-kilo';
const preparationPhases = new Set(['starting', 'downloading', 'installing', 'authorizing', 'waiting-authorization']);
const phaseNames = {unprepared: 'Protection is not configured', starting: 'Starting FinShield', downloading: 'Downloading FinShield', installing: 'Installing FinShield',
  authorizing: 'Authorizing Kilo access', 'waiting-authorization': 'Waiting for existing authorization',
  ready: 'Ready to restart', 'configuration-pending': 'Configuration changes need applying', protected: 'Protected', restarting: 'Restarting Kilo',
  cancelled: 'Preparation cancelled', failed: 'Preparation failed', unavailable: 'Status unavailable', 'reboot-required': 'Windows restart required'};
const phaseName = state => phaseNames[state.phase] ?? state.phase;
const percentage = state => {
  const value = state.progress?.overall_percent;
  return Number.isFinite(value) && value >= 0 && value <= 100 ? value : undefined;
};
const progressText = state => {
  const percent = percentage(state);
  if (percent === undefined) return 'Progress not reported yet';
  const filled = Math.floor(percent / 5);
  return `${'█'.repeat(filled)}${'░'.repeat(20 - filled)}  ${percent}%`;
};
function preparationMessage(state) {
  const step = {starting: -1, downloading: 0, installing: 1, authorizing: 2, 'waiting-authorization': 2}[state.phase];
  const stages = ['Download', 'Install', 'Authorize'].map((name, index) =>
    `${index < step ? '✓' : index === step ? '●' : '○'} ${name}`).join('   ');
  return ['Setting up protection for Kilo', '', stages, '', phaseName(state), progressText(state), '',
    'Current session: not protected', 'Close with Enter or Esc. Preparation continues.',
    'We will ask you to restart when it is ready.', '', `Plugin ${pluginVersion}  ·  Native ${state.requestedRelease ?? release}`].join('\n');
}
const panelKey = state => JSON.stringify([state.phase, percentage(state), state.error, state.currentProtected,
  state.currentRelease, state.requestedRelease, state.restartPolicy]);

export function registerManagement(api, activation, {observe, sameTerminal = false, schedule = setInterval, cancel = clearInterval}) {
  let disposed = false, viewing = false, busy = false, reminder, automaticShown = false, rendered, lastNotice;
  let selected = 'background';
  let packageState, packageChecked=false, packageCheck, packageReminder=false;
  const fail = error => api.ui.toast({variant: 'error', message: `FinShield: ${error.message}`});
  async function checkPackage(manual=false) {
    packageChecked=true;
    try {
      if(!packageCheck)packageCheck=activation.packageStatus().finally(()=>{packageCheck=undefined;});
      packageState=await packageCheck;
      if(disposed)return;
      if(manual) {
        if(packageState.available)confirmPackageUpdate();
        else api.ui.dialog.replace(()=>api.ui.DialogAlert({title:'FinShield plugin updates',message:
          `Current plugin: ${pluginVersion}. ${packageState.source==='local'?'This is a local development installation. Install an accepted npm package to use registry updates.':'No newer package is available in this channel.'}`}));
      }
    } catch(error) {if(manual&&!disposed)fail(error);}
  }
  function confirmPackageUpdate() {
    if(!packageState?.available)return;
    packageReminder=true;viewing=false;
    const version=packageState.available;
    api.ui.dialog.replace(()=>api.ui.DialogConfirm({title:'FinShield update available',message:
      `Plugin ${pluginVersion} → ${version}. Update through Kilo? Choose the original installation scope next. The current session keeps its loaded version until you close Kilo and reopen it normally.`,
      // Kilo clears DialogConfirm after calling onConfirm. Replace it on the
      // next turn so that this clear cannot remove the scope selection.
      onCancel:()=>api.ui.dialog.clear(),onConfirm:()=>setImmediate(()=>{
        if(disposed)return;
        api.ui.dialog.replace(()=>api.ui.DialogSelect({
        title:'Original plugin installation scope',options:[
          {title:'Global (all projects)',value:'global'},
          {title:'Project (current workspace)',value:'local'},
        ],onSelect:option=>{
          if(busy||!['global','local'].includes(option.value))return;
          busy=true;
          api.ui.dialog.replace(()=>api.ui.DialogAlert({title:'Updating FinShield plugin',message:`Installing plugin ${version} through Kilo and its matching FinSAFE components. You can close this panel; installation continues. Wait for the completion message before closing Kilo.`}));
          void activation.updatePackage({version,global:option.value==='global'}).then(result=>{
            packageState={...packageState,available:undefined};
            if(!disposed)api.ui.dialog.replace(()=>api.ui.DialogAlert({title:'FinShield plugin update installed',message:
              `Installed plugin ${result.version} and its matching FinSAFE components. Save your work, close Kilo and reopen it with your normal kilo command. The current process still uses ${pluginVersion}. Protection is checked on reopening; Windows authorization may be required.`}));
          }).catch(error=>{if(!disposed)api.ui.dialog.replace(()=>api.ui.DialogAlert({title:'FinShield plugin update failed',message:
            `${error.message}\n\nThe current session still uses ${pluginVersion}. Correct the reported cause, then choose the update action again.`}));}).finally(()=>{busy=false;});
        },
        }));
      })}));
  }
  async function status() {
    const token = observe();
    return {...await activation.status(), currentProtected: token.appContainer === true};
  }
  function confirmSetup() {
    automaticShown = true;viewing = false;
    api.ui.dialog.replace(() => api.ui.DialogConfirm({title: 'Set up FinShield protection?', label: 'Later',
      message: 'The current Kilo session is not protected. FinShield will install missing native components and apply the selected configuration. Windows authorization may be required. Keep using your normal kilo command. Preparation does not restart this session.',
      onConfirm: () => {automaticShown = false;api.ui.dialog.clear();void activation.prepare().catch(fail);},
      onCancel: () => api.ui.dialog.clear()}));
  }
  function confirmRestart() {
    viewing = false;
    api.ui.dialog.replace(() => api.ui.DialogConfirm({title: 'Restart Kilo with FinShield?',
      message: 'FinShield is ready. Finish or stop active work before restarting. The current Kilo process will close and its saved conversation will reopen in protected Kilo. '
        + (sameTerminal ? 'Kilo will restart in this terminal; wait for it to return.' : 'Protected Kilo will open in a new terminal. Keep using your normal kilo command on later starts.'),
      onConfirm: () => {api.ui.dialog.clear();void activation.restart().catch(fail);},
      onCancel: () => {api.ui.dialog.clear();void activation.later().catch(fail);}}));
  }
  function renderPanel(state) {
      const preparing = !state.currentProtected && preparationPhases.has(state.phase);
      if (preparing) automaticShown = true;
      const closed = () => {viewing = false;rendered = undefined;};
      if (preparing) {
        api.ui.dialog.replace(() => api.ui.DialogAlert({title: 'FinShield preparation',
          message: preparationMessage(state), onConfirm: () => api.ui.dialog.clear()}), closed);
        viewing = true;rendered = panelKey(state);return;
      }
      const protectedText = state.currentProtected ? 'Protected (AppContainer)' : 'Not protected';
      const wrapper = state.currentProtected ? state.currentRelease ?? 'unavailable' : 'none (ordinary Kilo)';
      const rows = [
        {title: protectedText, value: 'status', category: 'Protection', description: `Wrapper: ${wrapper}`},
        {title: phaseName(state), value: 'phase'},
        {title: `Plugin ${pluginVersion}`, value: 'version', description: `Native target: ${state.requestedRelease ?? release}`},
        ...(preparing || percentage(state) !== undefined ? [{title: progressText(state), value: 'progress',
          description: preparing ? 'Closing this panel does not cancel native preparation.' : undefined}] : []),
        ...(state.error ? [{title: 'Operation failed', value: 'error', description: state.error}] : []),
        {title: preparing ? 'Continue in background' : 'Close panel', value: 'background'},
        {title: 'Refresh status', value: 'refresh'},
        {title: 'Set up protection', value: 'setup', disabled: state.currentProtected || !['unprepared','configuration-pending','failed','cancelled','unavailable'].includes(state.phase)},
        {title: 'Restart with prepared protection', value: 'restart', disabled: state.phase !== 'ready' || state.restartPolicy !== 'confirm'},
        ...(packageState?.available?[{title:`Update plugin to ${packageState.available}`,value:'update',category:'Manage'}]:[]),
        {title: 'Check for plugin updates', value: 'check-update', category: 'Manage'},
        {title: 'Disable plugin', value: 'disable', description: 'Applies to future Kilo starts.'},
        {title: 'Uninstall selected native FinShield', value: 'uninstall', disabled: state.currentProtected,
          description: 'Remove this native Windows installation.'},
        {title: 'Removal and recovery instructions', value: 'help'},
        {title: 'About FinShield', value: 'about', category: 'Help'},
      ];
      api.ui.dialog.replace(() => api.ui.DialogSelect({title: preparing ? 'FinShield preparation' : 'FinShield', options: rows,
        skipFilter: true, current: selected, onMove: option => {selected = option.value;}, onSelect: option => {
        if (option.disabled || busy) return;
        // Kilo hides disabled rows. Keep informational rows visible and inert.
        if (['status', 'phase', 'progress', 'error', 'version'].includes(option.value)) return;
        if (option.value === 'background') {api.ui.dialog.clear();return;}
        if (option.value === 'refresh') {void show();return;}
        if (option.value === 'setup') {confirmSetup();return;}
        if (option.value === 'restart') {confirmRestart();return;}
        if (option.value === 'about') {
          viewing = false;
          api.ui.dialog.replace(() => api.ui.DialogAlert({title: 'About FinShield', message: [
            'FinShield uses Windows AppContainer to limit',
            'file and system access for protected Kilo sessions',
            'and their tools, according to the configured',
            'permissions.', '',
            'Website', 'https://finshield.finogeeks.club/', '',
            'Usage guide', 'https://finshield.finogeeks.club/en/agents/kilo.html', '',
            'Download Personal Edition', 'https://finshield.finogeeks.club/en/getting-started/download.html', '',
            'Copy a URL and open it in your browser.',
          ].join('\n'), onConfirm: () => api.ui.dialog.clear()}));
          api.ui.dialog.setSize('large');return;
        }
        if (option.value === 'update') {
          confirmPackageUpdate();return;
        }
        if(option.value==='check-update'){viewing=false;void checkPackage(true);return;}
        if (option.value === 'help') {
          api.ui.dialog.replace(() => api.ui.DialogAlert({title: 'FinShield removal and recovery', message:
            `Disable this plugin in Kilo's Plugins command before removing its entry from the TUI configuration used for installation. Kilo owns its package cache. Native FinShield is a separate Windows installation; use its registered Windows uninstall entry and verify the selected installation path. A protected session stays confined until exit.\n\nAfter a cancelled or failed preparation, correct the reported cause and choose Set up protection to request another attempt. No automatic permission retry is performed.`}));return;
        }
        const nativeRemoval = option.value === 'uninstall';
        api.ui.dialog.replace(() => api.ui.DialogConfirm({title: nativeRemoval ? 'Uninstall native FinShield?' : 'Disable FinShield plugin?',
          message: nativeRemoval ? 'Windows will run the selected native uninstaller, including authorization cleanup. This does not remove the Kilo plugin. Disable/remove the plugin for permanent removal; an enabled plugin automatically prepares protection on normal startup.' :
            'Disable the plugin for future starts? A currently protected Kilo keeps its confinement until it exits.',
          onCancel: () => {void show();}, onConfirm: () => {
            busy = true;api.ui.dialog.clear();
            void (nativeRemoval ? activation.uninstall() : api.plugins.deactivate(packageName))
              .catch(fail).finally(() => {busy = false;if (!disposed && nativeRemoval) void show();});
          }}));
      }}), closed);
      // Kilo closes the old dialog synchronously during replace. Set ownership
      // after replacement so that old onClose cannot stop progress refreshes.
      viewing = true;rendered = panelKey(state);
  }
  async function show() {
    try {
      const state = await status();if (!disposed) renderPanel(state);
    } catch (error) {fail(error);}
  }
  const unregister = api.keymap.registerLayer({commands: [{name: 'finshield.manage', title: 'FinShield', category: 'Tools', namespace: 'palette', run: show}]});
  const timer = schedule(() => {
    void status().then(state => {
      if (disposed || busy) return;
      if(!packageChecked&&state.phase!=='starting')void checkPackage();
      const notice = JSON.stringify([state.phase, state.error, state.currentProtected]);
      if (notice !== lastNotice) {
        lastNotice = notice;
        api.ui.toast({title: 'FinShield', duration: state.error ? 15000 : 8000,
          variant: state.error || state.phase === 'failed' ? 'error' : state.phase === 'cancelled' ? 'warning' : state.currentProtected ? 'success' : 'info',
          message: `${phaseName(state)}${state.error ? ': ' + state.error : '. Open FinShield for progress and protection status.'}`});
      }
      if (state.phase === 'ready' && state.restartPolicy === 'confirm' && !state.reminderDismissed && state.reminderId !== reminder
          && (!api.ui.dialog.open || viewing)) {
        reminder = state.reminderId;confirmRestart();
      } else if (viewing) {
        if (!api.ui.dialog.open) viewing = false;
        else if (rendered !== panelKey(state)) renderPanel(state);
      } else if (!automaticShown && !state.currentProtected && preparationPhases.has(state.phase) && !api.ui.dialog.open) {
        renderPanel(state);
      } else if(packageState?.available&&!packageReminder&&!api.ui.dialog.open) {
        confirmPackageUpdate();
      }
    }).catch(fail);
  }, 2000);
  return {show, dispose() {disposed = true;cancel(timer);unregister?.();}};
}
