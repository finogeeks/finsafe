import {loadPlatform} from './shared/platform.js';

const adapter=await loadPlatform(process.platform,specifier=>import(specifier));
export const {name,inject,apply}=adapter;
