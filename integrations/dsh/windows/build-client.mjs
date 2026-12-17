import {buildPlatformClient} from '../shared/build-browser.mjs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

export const buildWindowsClient=options=>buildPlatformClient(new URL('./',import.meta.url),options);
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))buildWindowsClient();
