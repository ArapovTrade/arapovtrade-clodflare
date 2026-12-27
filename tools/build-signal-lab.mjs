import {build} from 'esbuild';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const base=resolve('src/app/practice/signal-lab');
const out=resolve('dist/project-arapov/browser/assets/signal-lab');
await mkdir(out,{recursive:true});
const css=await readFile(resolve(base,'signal-lab.component.scss'),'utf8');
await build({entryPoints:[resolve(base,'signal-lab.element.ts')],bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'none',define:{LAB_CSS:JSON.stringify(css)},outfile:resolve(out,'lab.js')});
console.log('Indicator signal lab: bundled one educational module from the shared CoinLore archive.');
