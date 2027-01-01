import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { retainBundles, validateRetentionCapacity, retentionOrigin, MANIFEST } from '../tools/retain-bundles.mjs';

const time = new Date('2026-12-24T06:40:00Z');
const currentMain = 'main-AAAAAAAA.js';
const oldMain = 'main-BBBBBBBB.js';
const shared = 'chunk-CCCCCCCC.js';
const oldChunk = 'chunk-DDDDDDDD.js';
const style = 'styles-EEEEEEEE.css';
const retainedChunk = 'chunk-FFFFFFFF.js';
const expiredChunk = 'chunk-GGGGGGGG.js';
const currentBytes = 'import("./chunk-CCCCCCCC.js");';
const oldBytes = 'import("./chunk-DDDDDDDD.js"); import("./chunk-CCCCCCCC.js");';
const sharedBytes = 'export const n = 1;';
const olderBytes = 'export const n = 2;';
const styleBytes = 'body{color:#000}';
function meta(name, bytes) {
  return { name, size: Buffer.byteLength(bytes), sha256: createHash('sha256').update(bytes).digest('hex') };
}
const definePage = (main) => '<html><link rel="stylesheet" href="' + style + '"><script src="' + main + '"></script></html>';
async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'arapov-retention-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await Promise.all([
    writeFile(join(dir, currentMain), currentBytes),
    writeFile(join(dir, shared), sharedBytes),
    writeFile(join(dir, style), styleBytes),
    writeFile(join(dir, 'index.html'), definePage(currentMain)),
  ]);
  return dir;
}
function response(text, type = 'application/javascript', status = 200) {
  return new Response(text, { status, headers: { 'Content-Type': type } });
}
function mock(routes) {
  const calls = [];
  const fetcher = async (url, options) => {
    assert.equal(url.origin, 'https://example.test');
    assert.equal(options.redirect, 'error');
    calls.push(url.pathname);
    if (!Object.hasOwn(routes, url.pathname)) throw new Error('Unmocked request ' + url.pathname);
    return routes[url.pathname]();
  };
  return { calls, fetcher };
}
function makeManifest() {
  return {
    schema: 1,
    active: [meta(oldMain, oldBytes), meta(shared, sharedBytes), meta(oldChunk, olderBytes), meta(style, styleBytes)],
    retained: [
      { ...meta(retainedChunk, 'older-but-valid'), expiresAt: '2027-01-09T06:00:00Z' },
      { ...meta(expiredChunk, 'expired'), expiresAt: '2026-12-23T06:00:00Z' },
    ],
  };
}

test('bootstrap follows the previous import graph and only fetches changed files', async t => {
  const dir = await fixture(t);
  const { fetcher, calls } = mock({
    [MANIFEST]: () => response('missing', 'text/plain', 404),
    '/': () => response(definePage(oldMain), 'text/html'),
    ['/' + oldMain]: () => response(oldBytes),
    ['/' + oldChunk]: () => response(olderBytes),
  });
  const m = await retainBundles({ directory: dir, origin: 'https://example.test', fetcher, now: time, log() {} });
  assert.equal(m.active.length, 3);
  assert.deepEqual(m.retained.map(e => e.name).sort(), [oldMain, oldChunk].sort());
  assert.equal(m.retained[0].expiresAt, '2027-01-23T06:40:00.000Z');
  assert.equal(await readFile(join(dir, oldMain), 'utf8'), oldBytes);
  assert.equal(await readFile(join(dir, oldChunk), 'utf8'), olderBytes);
  assert.equal(await readFile(join(dir, 'index.html'), 'utf8'), definePage(currentMain));
  assert(!calls.includes('/' + shared));
  assert(!calls.includes('/' + style));
  assert.equal(calls.filter(p => p === '/').length, 2);
});

test('subsequent deployments retain previous files, preserve their expiry and drop expired ones', async t => {
  const dir = await fixture(t);
  const manifest = JSON.stringify(makeManifest());
  const { fetcher, calls } = mock({
    [MANIFEST]: () => response(manifest, 'application/json'),
    ['/' + oldMain]: () => response(oldBytes),
    ['/' + oldChunk]: () => response(olderBytes),
    ['/' + retainedChunk]: () => response('older-but-valid'),
  });
  const m = await retainBundles({ directory: dir, origin: 'https://example.test', fetcher, now: time, log() {} });
  assert.equal(m.active.length, 3);
  assert.equal(m.retained.length, 3);
  assert.equal(m.retained.find(e => e.name === retainedChunk).expiresAt, '2027-01-09T06:00:00Z');
  assert.equal(m.retained.find(e => e.name === oldMain).expiresAt, '2027-01-23T06:40:00.000Z');
  assert(!calls.includes('/' + expiredChunk));
  assert(!calls.includes('/' + shared));
  assert(!(await readdir(dir)).includes(expiredChunk));
  assert.equal(await readFile(join(dir, retainedChunk), 'utf8'), 'older-but-valid');
});

test('invalid paths or checksums refuse the build and never write a bogus asset', async t => {
  const dir = await fixture(t);
  const invalid = makeManifest();
  invalid.active.push(meta('../unsafe.js', 'unsafe'));
  const malicious = mock({ [MANIFEST]: () => response(JSON.stringify(invalid), 'application/json') });
  await assert.rejects(retainBundles({ directory: dir, origin: 'https://example.test', fetcher: malicious.fetcher, now: time }), /Invalid asset name/);
  assert.deepEqual(malicious.calls, [MANIFEST]);
  const manifest = JSON.stringify(makeManifest());
  const wrong = mock({
    [MANIFEST]: () => response(manifest, 'application/json'),
    ['/' + oldMain]: () => response('wrong bytes'),
    ['/' + oldChunk]: () => response(olderBytes),
    ['/' + retainedChunk]: () => response('older-but-valid'),
  });
  await assert.rejects(retainBundles({ directory: dir, origin: 'https://example.test', fetcher: wrong.fetcher, now: time }), /checksum mismatch/);
  assert(!(await readdir(dir)).includes(oldMain));
});

test('HTML masquerading as a missing bundle and a changing live release are rejected', async t => {
  const dir = await fixture(t);
  const manifest = JSON.stringify(makeManifest());
  const htmlInstead = mock({
    [MANIFEST]: () => response(manifest, 'application/json'),
    ['/' + oldMain]: () => response('<html>not found</html>', 'text/html'),
    ['/' + oldChunk]: () => response(olderBytes),
    ['/' + retainedChunk]: () => response('older-but-valid'),
  });
  await assert.rejects(retainBundles({ directory: dir, origin: 'https://example.test', fetcher: htmlInstead.fetcher, now: time }), /Unexpected content type/);
  let count = 0;
  const changing = mock({
    [MANIFEST]: () => response(++count === 1 ? manifest : manifest + '\n', 'application/json'),
    ['/' + oldMain]: () => response(oldBytes),
    ['/' + oldChunk]: () => response(olderBytes),
    ['/' + retainedChunk]: () => response('older-but-valid'),
  });
  await assert.rejects(retainBundles({ directory: dir, origin: 'https://example.test', fetcher: changing.fetcher, now: time }), /deployment changed/);
  assert(!(await readdir(dir)).includes(oldMain));
});


test('large release bursts fit the approved bounded Workers Paid budget', () => {
  assert.doesNotThrow(() => validateRetentionCapacity(374, 2904, 196 * 1024 * 1024, 9397));
  // The observed production release burst: 7,119 retired bundles and 513 MiB.
  assert.doesNotThrow(() => validateRetentionCapacity(389, 7119, 513 * 1024 * 1024, 9425));
  assert.doesNotThrow(() => validateRetentionCapacity(393, 9155, 694538184, 9569));
  // The approved seven-card release, with global sidebar links, remains below both limits.
  assert.doesNotThrow(() => validateRetentionCapacity(393, 9650, 730995807, 9656));
  assert.doesNotThrow(() => validateRetentionCapacity(487, 12472, 958041000, 14295));
  // Final practical series: exact projected count 29,038 on 23317e91 manifest.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 13350, 1025974470, 15687));
  // Editorial cleanup: projected 14,017 bundles, below 30,000 static files.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 13484, 1035062216, 15687));
  // Editorial integration of learning routes and research articles: 14,472 bundles, 29,627 static files.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 13939, 1069939268, 15687));
  // Stand-alone divergence sections and legacy reading-state migration: 14,535 bundles, 29,690 static files.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 14002, 1074468997, 15687));
  assert.doesNotThrow(() => validateRetentionCapacity(533, 14036, 1076602590, 15690));
  // Sentence-level editorial pass: 29,848 static files; preserve 30-day assets.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 14157, 1084370890, 15690));
  // Feedback wording refinement: 29,921 static files, preserve 30-day retention.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 14230, 1089737986, 15690));
  // Astra corrections, with approved 31,000 static-file safety cap.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 14317, 1095506995, 15710));
  // Full semantic audit: 30,104 static files with all unexpired bundles.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 14393, 1102313746, 15710));
  // Visual and responsive chart audit: 30,734 files, 30-day retention unchanged.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 14536, 1111852780, 16197));
  // Isolated font, attribution and browser cache optimization: 30,795 files.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 14597, 1116696074, 16197));
  // Signal clarity release: 30,991 static files, no change to 30-day retention.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 14703, 1124428409, 16287));
  // Owner-approved 90,000-file budget; the 90,001st file remains rejected.
  assert.doesNotThrow(() => validateRetentionCapacity(533, 29706, 2200 * 1024 * 1024, 16293));
  assert.doesNotThrow(() => validateRetentionCapacity(1245, 29234, 2077 * 1024 * 1024, 17060));
  assert.doesNotThrow(() => validateRetentionCapacity(1500, 69999, 2200 * 1024 * 1024, 20000));
  assert.throws(() => validateRetentionCapacity(1500, 70000, 100, 20000), /safe Cloudflare limit/);
  assert.doesNotThrow(() => validateRetentionCapacity(500, 13500, 100, 17499));
  assert.throws(() => validateRetentionCapacity(76501, 13500, 100, 76501), /Retention file limit/);
  assert.throws(() => validateRetentionCapacity(500, 13500, 100, 76500), /safe Cloudflare limit/);
  assert.doesNotThrow(() => validateRetentionCapacity(374, 2904, 2200 * 1024 * 1024, 9397));
  assert.doesNotThrow(() => validateRetentionCapacity(374, 2904, 2200 * 1024 * 1024 + 1, 9397));
  // 2027-01-01: all 31,152 retained entries and 1,247 active entries are
  // unexpired. Even retiring every active bundle fits the new byte guard.
  assert.doesNotThrow(() => validateRetentionCapacity(1247, 32399, 2374516916, 20000));
  assert.doesNotThrow(() => validateRetentionCapacity(374, 2904, 3000 * 1024 * 1024, 9397));
  assert.throws(() => validateRetentionCapacity(374, 2904, 3000 * 1024 * 1024 + 1, 9397), /Retention byte limit/);
  assert.throws(() => validateRetentionCapacity(374, 2904, 100, 87096), /safe Cloudflare limit/);
});


const revokedBundles = ['chunk-SJ4HYAET.js', 'chunk-KAJCIF54.js'];

test('revoked datasets are excluded from previous active and retained manifests', async t => {
  const dir = await fixture(t);
  const previous = makeManifest();
  previous.active.push(meta(revokedBundles[0], 'revoked-data-1'));
  previous.retained.push({ ...meta(revokedBundles[1], 'revoked-data-2'), expiresAt: '2027-01-09T06:00:00Z' });
  const { fetcher, calls } = mock({
    [MANIFEST]: () => response(JSON.stringify(previous), 'application/json'),
    ['/' + oldMain]: () => response(oldBytes),
    ['/' + oldChunk]: () => response(olderBytes),
    ['/' + retainedChunk]: () => response('older-but-valid'),
  });
  const m = await retainBundles({ directory: dir, origin: 'https://example.test', fetcher, now: time, log() {} });
  assert.deepEqual(m.retained.map(e => e.name).sort(), [oldMain, oldChunk, retainedChunk].sort());
  const files = await readdir(dir);
  for (const name of revokedBundles) {
    assert(!calls.includes('/' + name));
    assert(!files.includes(name));
    assert(![...m.active, ...m.retained].some(e => e.name === name));
  }
});

test('bootstrap also skips revoked bundles in the previous import graph', async t => {
  const dir = await fixture(t);
  const revokedImports = revokedBundles.map(name => `import("./${name}");`).join(' ');
  const { fetcher, calls } = mock({
    [MANIFEST]: () => response('missing', 'text/plain', 404),
    '/': () => response(definePage(oldMain), 'text/html'),
    ['/' + oldMain]: () => response(oldBytes + revokedImports),
    ['/' + oldChunk]: () => response(olderBytes),
  });
  const m = await retainBundles({ directory: dir, origin: 'https://example.test', fetcher, now: time, log() {} });
  assert.deepEqual(m.retained.map(e => e.name).sort(), [oldMain, oldChunk].sort());
  const files = await readdir(dir);
  for (const name of revokedBundles) {
    assert(!calls.includes('/' + name));
    assert(!files.includes(name));
    assert(![...m.active, ...m.retained].some(e => e.name === name));
  }
});

test('new builds cannot emit either revoked content-hashed path', async t => {
  for (const name of revokedBundles) {
    const dir = await fixture(t);
    await writeFile(join(dir, name), 'new bytes at prohibited path');
    const { fetcher, calls } = mock({});
    await assert.rejects(retainBundles({ directory: dir, origin: 'https://example.test', fetcher, now: time, log() {} }), /New build generated revoked bundle path/);
    assert.deepEqual(calls, [], 'collision should fail before fetching live assets');
  }
});

test('transient HTTP and streamed network failures are retried without changing asset bytes', async t => {
  const dir = await fixture(t);
  const manifest = JSON.stringify(makeManifest());
  let manifestAttempts = 0, mainAttempts = 0, chunkAttempts = 0;
  const { fetcher } = mock({
    [MANIFEST]: () => (++manifestAttempts === 1 ? response('temporary', 'text/plain', 503) : response(manifest, 'application/json')),
    ['/' + oldMain]: () => {
      if (++mainAttempts === 1) throw new DOMException('timed out', 'TimeoutError');
      return response(oldBytes);
    },
    ['/' + oldChunk]: () => {
      if (++chunkAttempts === 1) return {
        status: 200, headers: new Headers({ 'Content-Type': 'application/javascript' }),
        arrayBuffer: async () => { throw new DOMException('body timed out', 'TimeoutError'); },
      };
      return response(olderBytes);
    },
    ['/' + retainedChunk]: () => response('older-but-valid'),
  });
  const result = await retainBundles({ directory: dir, origin: 'https://example.test', fetcher, now: time, log() {} });
  assert.equal(manifestAttempts, 3);
  assert.equal(mainAttempts, 2);
  assert.equal(chunkAttempts, 2);
  assert.equal(result.retained.length, 3);
  assert.equal(await readFile(join(dir, oldMain), 'utf8'), oldBytes);
  assert.equal(await readFile(join(dir, oldChunk), 'utf8'), olderBytes);
});

test('persistent timeout fails with the exact path and bounded attempts', async t => {
  const dir = await fixture(t);
  let attempts = 0;
  const { fetcher } = mock({
    [MANIFEST]: () => { attempts++; throw new DOMException('timed out', 'TimeoutError'); },
  });
  await assert.rejects(retainBundles({ directory: dir, origin: 'https://example.test', fetcher, now: time, log() {} }), /Live request failed: \/assets\/build-retention.json/);
  assert.equal(attempts, 3);
});


test('staging retains no partial files and never overwrites a concurrent path', async t => {
  const parent = await mkdtemp(join(tmpdir(), 'arapov-retention-stage-test-'));
  t.after(() => rm(parent, { recursive: true, force: true }));
  const dir = join(parent,'browser');
  await mkdir(dir);
  await Promise.all([
    writeFile(join(dir,currentMain),currentBytes),
    writeFile(join(dir,shared),sharedBytes),
    writeFile(join(dir,style),styleBytes),
    writeFile(join(dir,'index.html'),definePage(currentMain)),
  ]);
  const previous=JSON.stringify(makeManifest());
  let manifestReads=0;
  const {fetcher}=mock({
    [MANIFEST]: async ()=>{
      if(++manifestReads===2){
        assert.deepEqual((await readdir(dir)).sort(),[currentMain,shared,style,'index.html'].sort());
        assert.ok((await readdir(parent)).some(name=>name.startsWith('.arapov-retention-')));
        // Simulate an unexpected collision after verification, before promotion.
        await writeFile(join(dir,oldChunk),'concurrent file');
      }
      return response(previous,'application/json');
    },
    ['/'+oldMain]:()=>response(oldBytes),
    ['/'+oldChunk]:()=>response(olderBytes),
    ['/'+retainedChunk]:()=>response('older-but-valid'),
  });
  await assert.rejects(retainBundles({directory:dir,origin:'https://example.test',fetcher,now:time,log() {}}),/EEXIST/);
  assert.equal(await readFile(join(dir,oldChunk),'utf8'),'concurrent file');
  assert(!(await readdir(dir)).includes(oldMain));
  assert(!(await readdir(dir)).includes(retainedChunk));
  assert.deepEqual(await readdir(parent),['browser']);
  await assert.rejects(readFile(join(dir,'assets','build-retention.json')), {code:'ENOENT'});
});

test('verified old local builds and content-addressed cache remove redundant requests without weakening checksum rules',async t=>{
 const dir=await fixture(t),source=await mkdtemp(join(tmpdir(),'arapov-retention-source-')),cache=await mkdtemp(join(tmpdir(),'arapov-retention-cache-'));
 t.after(()=>Promise.all([rm(source,{recursive:true,force:true}),rm(cache,{recursive:true,force:true})]));
 const m=makeManifest(),manifest=JSON.stringify(m),expected=m.retained[0];
 await writeFile(join(source,oldMain),oldBytes);await writeFile(join(source,oldChunk),'corrupted');
 await writeFile(join(cache,expected.sha256+'-'+expected.name),'older-but-valid');
 const {fetcher,calls}=mock({[MANIFEST]:()=>response(manifest,'application/json'),['/'+oldChunk]:()=>response(olderBytes)});
 const result=await retainBundles({directory:dir,origin:'https://example.test',fetcher,now:time,log(){},cacheDirectory:cache,localSources:[source]});
 assert.equal(result.retained.length,3);assert.equal(await readFile(join(dir,oldMain),'utf8'),oldBytes);
 assert(calls.includes('/'+oldChunk));assert(!calls.includes('/'+oldMain));assert(!calls.includes('/'+retainedChunk));
 assert.equal((await readdir(cache)).length,6);
 const second=await fixture(t),secondMock=mock({[MANIFEST]:()=>response(manifest,'application/json')});
 await retainBundles({directory:second,origin:'https://example.test',fetcher:secondMock.fetcher,now:time,log(){},cacheDirectory:cache});
 assert.deepEqual(secondMock.calls,[MANIFEST,MANIFEST]);
});

 test("production workers independently retain the prior release on their own public origin",()=>{assert.equal(retentionOrigin("arapovtrade-com"),"https://arapovtrade.com");assert.equal(retentionOrigin("arapovtrade-clodflare"),"https://arapov.trade");});

test('a generated filename collision is isolated to a new transitive import graph without changing old bytes', async t => {
  const dir = await fixture(t);
  const middle='chunk-HHHHHHHH.js', middleBytes='export {n} from "./'+shared+'";';
  const newMainBytes='import "./'+middle+'";';
  const newSharedBytes='export const n = 7;';
  await writeFile(join(dir,currentMain),newMainBytes);
  await writeFile(join(dir,middle),middleBytes);
  await writeFile(join(dir,shared),newSharedBytes);
  await mkdir(join(dir,'uk','freestudying'),{recursive:true});
  await writeFile(join(dir,'uk','freestudying','index.html'),definePage(currentMain));
  const previous={schema:1,active:[meta(currentMain,newMainBytes),meta(middle,middleBytes),meta(shared,sharedBytes),meta(style,styleBytes)],retained:[]};
  const {fetcher}=mock({
    [MANIFEST]:()=>response(JSON.stringify(previous),'application/json'),
    ['/'+currentMain]:()=>response(newMainBytes),
    ['/'+middle]:()=>response(middleBytes),
    ['/'+shared]:()=>response(sharedBytes)
  });
  const result=await retainBundles({directory:dir,origin:'https://example.test',fetcher,now:time,log(){}});
  assert.equal(result.active.length,4);
  assert.deepEqual(result.retained.map(e=>e.name).sort(),[currentMain,middle,shared].sort());
  assert.equal(await readFile(join(dir,currentMain),'utf8'),newMainBytes);
  assert.equal(await readFile(join(dir,middle),'utf8'),middleBytes);
  assert.equal(await readFile(join(dir,shared),'utf8'),sharedBytes);
  let html=await readFile(join(dir,'index.html'),'utf8');
  assert.equal(await readFile(join(dir,'uk','freestudying','index.html'),'utf8'),html);
  const main=html.match(/main-[A-Z0-9]{8}\.js/)[0];
  assert.notEqual(main,currentMain);
  let newMiddle=(await readFile(join(dir,main),'utf8')).match(/chunk-[A-Z0-9]{8}\.js/)[0];
  assert.notEqual(newMiddle,middle);
  let newShared=(await readFile(join(dir,newMiddle),'utf8')).match(/chunk-[A-Z0-9]{8}\.js/)[0];
  assert.notEqual(newShared,shared);
  assert.equal(await readFile(join(dir,newShared),'utf8'),newSharedBytes);
  for(const entry of [...result.active,...result.retained]) {
    const bytes=await readFile(join(dir,entry.name));
    assert.equal(meta(entry.name,bytes).sha256,entry.sha256);
  }
});
