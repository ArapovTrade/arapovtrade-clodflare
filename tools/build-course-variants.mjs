// Build normal site with regular defer. Only the three directly served course
// pages use incremental hydration, preserving their complete prerendered HTML.
// All hashed assets needed for SPA navigation from either flavor are retained.
import { readFileSync, writeFileSync, readdirSync, existsSync, copyFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const LANGS = ['ru', 'uk', 'en'];
export const BUNDLE = /^(?:chunk|main|polyfills|styles)-[A-Z0-9]{8}\.(?:js|css)$/;
export const coursePage = lang => join(lang, 'freestudying', 'freeeducation', 'index.html');
const template = lang => join('src', 'app', lang+'-module', lang+'-home', lang+'-trading',
  'fourty-five-'+lang+'-artickle', 'home-'+lang+'-fourty-five', 'home-'+lang+'-fourty-five.component.render.html');

export function regularTemplate(html) {
  const flag = '; hydrate on viewport';
  if (html.split(flag).length !== 26) throw new Error('Expected exactly 25 deferred course widgets');
  return html.replaceAll(flag, '');
}

export function mergeCourseVariants(normal, special) {
  const ordinaryNames = new Set(readdirSync(normal).filter(f=>BUNDLE.test(f)));
  const extra = [];
  const pages = LANGS.map(l => coursePage(l));
  const specialNames = readdirSync(special).filter(f=>BUNDLE.test(f));
  if (!ordinaryNames.size || !specialNames.some(n=>n.startsWith('main-'))) throw new Error('Missing compiled browser bundles');
  const available = new Set([...ordinaryNames,...specialNames]);
  // Validate every source before altering normal output.
  for (const name of specialNames) {
    const from=join(special,name), to=join(normal,name);
    if (existsSync(to)) {
      if (!readFileSync(from).equals(readFileSync(to))) throw new Error('Hashed bundle conflict: '+name);
    } else extra.push(name);
  }
  for (const page of pages) {
    const html=readFileSync(join(special,page),'utf8');
    if(!existsSync(join(normal,page))) throw new Error('Missing ordinary course page: '+page);
    const refs = [...new Set(html.match(/(?:chunk|main|polyfills|styles)-[A-Z0-9]{8}\.(?:js|css)/g)??[])];
    if (!refs.some(n=>n.startsWith('main-')) || refs.some(n=>!available.has(n))) throw new Error('Missing course bundle: '+page);
    if (!html.includes('data-course-practice-target')) throw new Error('Missing prerendered course widgets: '+page);
  }
  // Any separately emitted media must already be available without conflicts.
  const media = join(special,'media');
  if (existsSync(media)) for(const name of readdirSync(media)) {
    const target = join(normal,'media',name);
    if(!existsSync(target)||!readFileSync(join(media,name)).equals(readFileSync(target))) throw new Error('Unmatched course media: '+name);
  }
  for (const name of extra) copyFileSync(join(special,name),join(normal,name));
  for (const page of pages) copyFileSync(join(special,page),join(normal,page));
  return {pages:pages.length, extraBundles:extra.length, extraBytes:extra.reduce((sum,name)=>sum+readFileSync(join(normal,name)).length,0)};
}

function build(...args) {
  const result=spawnSync(process.execPath,['node_modules/@angular/cli/bin/ng.js','build',...args],{stdio:'inherit'});
  if(result.error) throw result.error;
  if(result.status!==0) throw new Error('Angular build failed: '+(result.signal??result.status));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const originals=LANGS.map(lang=>[template(lang),readFileSync(template(lang),'utf8')]);
  // Preflight all transformations before writing any file.
  const regular=originals.map(([p,html])=>[p,regularTemplate(html)]);
  try {
    for(const [p,html] of regular) writeFileSync(p,html);
    build('--configuration','production');
  } finally {
    for(const [p,html] of originals) writeFileSync(p,html);
  }
  build('--configuration','production,courseHydration');
  const result=mergeCourseVariants('dist/project-arapov/browser','dist/project-arapov-course/browser');
  console.log('Course hydration build merge:',JSON.stringify(result));
  rmSync('dist/project-arapov-course',{recursive:true,force:true});
}
