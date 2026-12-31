import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildSync} from 'esbuild';
import {parseFragment} from 'parse5';
import path from 'node:path';
const dir=path.resolve('src/app/tradingview');
const script="export {renderArchive} from './render';export {publications} from './publications';export {default as ru} from './ru';export {default as uk} from './uk';export {default as en} from './en';";
const bundle=buildSync({stdin:{contents:script,resolveDir:dir,loader:'ts'},bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text;
const m={exports:{}};new Function('module','exports',bundle)(m,m.exports);
const {renderArchive,publications}=m.exports;
const walk=n=>[n,...(n.childNodes??[]).flatMap(walk)];
function checkFollowingSpace(node){const siblings=node.parentNode.childNodes;assert.equal(siblings[siblings.indexOf(node)+1].nodeName,'#text');assert.match(siblings[siblings.indexOf(node)+1].value,/^\s/);}
const attr=(n,k)=>n.attrs?.find(x=>x.name===k)?.value;
for(const lang of ['ru','uk','en'])test(lang+' archive keeps all 280 entries and separates labels and video times from text',()=>{
 const root=parseFragment(renderArchive(lang,publications,m.exports[lang]));const nodes=walk(root);
 assert.equal(nodes.filter(x=>x.tagName==='article'&&attr(x,'class')==='entry').length,280);
 const labels=nodes.filter(x=>x.tagName==='b'&&x.parentNode?.tagName==='p'&&attr(x.parentNode.parentNode,'class')==='message');assert.equal(labels.length,558);labels.forEach(checkFollowingSpace);
 const captions=nodes.filter(x=>x.tagName==='time'&&x.parentNode?.tagName==='figcaption');assert.equal(captions.length,786);captions.forEach(checkFollowingSpace);
 assert.equal(nodes.filter(x=>x.tagName==='p'&&attr(x,'class')==='original').length,280);
});
