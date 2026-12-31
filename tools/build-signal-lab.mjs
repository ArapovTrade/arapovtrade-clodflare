import {writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {compileLab} from './build-lab-module.mjs';
const out=resolve('dist/project-arapov/browser/assets/signal-lab');
await mkdir(out,{recursive:true});
await writeFile(resolve(out,'lab.js'),await compileLab('signal-lab'));
console.log('Legacy lazy lab compatibility: signal-lab');
