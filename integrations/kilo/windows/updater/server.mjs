// The creator's Windows command line carries bootstrap inputs; no writable plan file.
import {serve} from './server-runtime.mjs';
await serve(JSON.parse(process.argv[2]));
