#!/usr/bin/env node
import {locateKilo, runForeground} from './foreground.mjs';
import {windowsNative} from './native.mjs';

try {
  process.exitCode = await runForeground({kilo: locateKilo(), args: process.argv.slice(2), cwd: process.cwd()}, windowsNative());
} catch (error) {process.stderr.write(`FinShield Kilo: ${error.message}\n`);process.exitCode = 1;}
