// Generated compatibility entry for frozen Windows senders.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {sourceRoot} from './legacy-root.js';
const adapter=await import(pathToFileURL(join(sourceRoot,'windows','index.js')).href);
export const {name,inject,apply}=adapter;
