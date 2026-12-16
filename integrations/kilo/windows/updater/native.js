import {loadKoffi} from '@finogeeks2026/finsafe-sdk';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';

export function nativeAdapter(root, {require} = {}) {
  const koffi = require ? require('koffi') : loadKoffi();
  const library = koffi.load(join(root, 'bin', 'finshield_kilo_native.dll'));
  const invoke = library.func('void* finshield_kilo_call(str input)');
  const free = library.func('void finshield_kilo_free(void* value)');
  const callbackType = koffi.proto(`void FinShieldKiloExit_${randomUUID().replaceAll('-', '')}(void)`);
  const decode = pointer => {try {const result = JSON.parse(koffi.decode(pointer, 'char', -1));
    if (!result.ok) throw Error(result.error);return result.value;} finally {free(pointer);}};
  const call = request => new Promise((resolve, reject) => {
    const input = JSON.stringify(request);
    if (Buffer.byteLength(input) > 16384) return reject(Error('Native request exceeds 16 KiB'));
    invoke.async(input, (error, pointer) => {if (error) return reject(error);
      try {resolve(decode(pointer));} catch (error) {reject(error);}});
  });
  call.watchMain = (request, onExit) => {
    const callback = koffi.register(onExit, koffi.pointer(callbackType));
    const watch = library.func('void* finshield_kilo_watch_main(str input, void* callback)');
    let observer;
    try {observer = decode(watch(JSON.stringify(request), callback)).observer;}
    catch (error) {koffi.unregister(callback);throw error;}
    return async () => {await call({action: 'unwatch_main', observer});koffi.unregister(callback);};
  };
  return call;
}
