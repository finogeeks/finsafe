export {createActivation} from './activation.js';
export {createUpdater,decideStartup} from './coordinator.js';
export {connectUpdater,obtainUpdater,handleRequest} from './transport.js';
export * from './protocol.js';
// Diagnostics never participate in an operation's result or readiness.
export function createDiagnostics(call,component) {
  return fields=>{
    try {void Promise.resolve(call({action:'diagnostic',component,fields})).catch(()=>{});}catch{}
  };
}
