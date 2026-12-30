import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import crypto from 'node:crypto';
const hash=data=>crypto.createHash('sha256').update(data).digest('hex').slice(0,12);
const sourceFiles=['ru','uk','en'].map(lang=>'faq-index.'+lang+'.ts');
const entries=source=>JSON.parse(source.match(/FAQ_INDEX: readonly FaqEntry\[\] = (\[[\s\S]*\]);/)[1]);
test('content-addressed FAQ JSON retains every authoritative question, answer and link',()=>{
 execFileSync(process.execPath,['tools/build-faq-json.mjs','--check']);
 const manifest=JSON.parse(fs.readFileSync('src/app/faq-explorer/faq-index-assets.ts','utf8').match(/FAQ_INDEX_ASSETS=(\{.*\}) as const/)[1]);
 for(const [lang,asset] of Object.entries(manifest)){
  const data=fs.readFileSync('public'+asset);
  assert.equal(asset,'/assets/faq-index/'+lang+'-'+hash(data)+'.json');
  const ts=fs.readFileSync('src/app/faq-explorer/faq-index.'+lang+'.ts','utf8');
  assert.deepEqual(JSON.parse(data),entries(ts));
 }
 for(const file of fs.readdirSync('public/assets/faq-index')){
  const data=fs.readFileSync('public/assets/faq-index/'+file);
  assert.match(file,new RegExp('^(ru|uk|en)-'+hash(data)+'\\.json$'));
 }
});
test('new FAQ index retains previous content hashes used by cached JS',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'faq-hash-rebuild-'));
 try{
  const sourceDir=path.join(root,'src/app/faq-explorer');
  fs.mkdirSync(sourceDir,{recursive:true});
  const generator=path.resolve('tools/build-faq-json.mjs');
  for(const file of sourceFiles)fs.copyFileSync('src/app/faq-explorer/'+file,path.join(sourceDir,file));
  const build=()=>execFileSync(process.execPath,[generator],{cwd:root});
  build();
  const assetDir=path.join(root,'public/assets/faq-index');
  const oldFiles=fs.readdirSync(assetDir);
  const old=new Map(oldFiles.map(file=>[file,fs.readFileSync(path.join(assetDir,file))]));
  const p=path.join(sourceDir,'faq-index.ru.ts'),s=fs.readFileSync(p,'utf8'),updated=entries(s);
  updated[0]={...updated[0],question:'Test updated question'};
  fs.writeFileSync(p,s.replace(/(FAQ_INDEX: readonly FaqEntry\[\] = )\[[\s\S]*\];/,'$1'+JSON.stringify(updated)+';'));
  build();
  assert.equal(fs.readdirSync(assetDir).length,4);
  for(const [file,bytes] of old)assert.deepEqual(fs.readFileSync(path.join(assetDir,file)),bytes);
  execFileSync(process.execPath,[generator,'--check'],{cwd:root});
  const bad=path.join(assetDir,oldFiles[0]);
  fs.writeFileSync(bad,'{}');
  assert.throws(()=>execFileSync(process.execPath,[generator,'--check'],{cwd:root,stdio:'pipe'}));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
