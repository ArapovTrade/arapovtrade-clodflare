// One compiler configuration for the legacy and immutable lab entrypoints.
import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
export const LAB_NAMES=['signal-lab','ai-trading','bot-backtest'];
export async function compileLab(name){
 if(!LAB_NAMES.includes(name))throw Error('Unknown lab '+name);
 const base=resolve('src/app/practice',name);
 const css=name==='signal-lab'?['signal-lab.component.scss','LAB_CSS']:name==='ai-trading'?['ai-trading.styles.css','AI_CSS']:null;
 const define=css?{[css[1]]:JSON.stringify(await readFile(resolve(base,css[0]),'utf8'))}:{};
 const result=await build({entryPoints:[resolve(base,name+'.element.ts')],bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'none',define,write:false,outfile:'lab.js'});
 if(result.outputFiles.length!==1)throw Error('Expected a single standalone lab bundle: '+name);
 return Buffer.from(result.outputFiles[0].contents);
}
