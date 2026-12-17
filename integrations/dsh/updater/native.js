// Generated compatibility entry for frozen Windows senders.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {sourceRoot as installedRoot} from '../src/legacy-root.js';
const adapter=await import(pathToFileURL(join(installedRoot,'windows','updater','native.js')).href);
export const {nativeAdapter,sdkRoot,sdk,loadKoffi,sourceRoot}=adapter;
