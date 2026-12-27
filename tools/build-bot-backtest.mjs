import {build} from 'esbuild';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const out=resolve('dist/project-arapov/browser/assets/bot-backtest');
await mkdir(out,{recursive:true});
await build({entryPoints:[resolve('src/app/practice/bot-backtest/bot-backtest.element.ts')],bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'none',outfile:resolve(out,'lab.js')});
console.log('Bot backtests: one shared lazy educational module for 3 cards.');
