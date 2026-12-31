import {writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {compileLab} from './build-lab-module.mjs';
const out=resolve('dist/project-arapov/browser/assets/bot-backtest');
await mkdir(out,{recursive:true});
await writeFile(resolve(out,'lab.js'),await compileLab('bot-backtest'));
console.log('Legacy lazy lab compatibility: bot-backtest');
