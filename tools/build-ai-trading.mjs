import {build} from 'esbuild';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const base=resolve('src/app/practice/ai-trading');
const out=resolve('dist/project-arapov/browser/assets/ai-trading');
await mkdir(out,{recursive:true});
const css=await readFile(resolve(base,'ai-trading.styles.css'),'utf8');
await build({entryPoints:[resolve(base,'ai-trading.element.ts')],bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'none',define:{AI_CSS:JSON.stringify(css)},outfile:resolve(out,'lab.js')});
console.log('AI trading lab: bundled one educational module with 47 frozen decisions and the shared CoinLore archive.');
