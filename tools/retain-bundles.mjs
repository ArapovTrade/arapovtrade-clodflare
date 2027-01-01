// Run only after Angular has generated the current browser build.
// Keep exact, content-hashed JS/CSS from the currently deployed site for 30 days
// after retirement. Never keep HTML, non-fingerprinted files, or invent content
// for missing assets. The live manifest makes retention work with a fresh CI checkout.
import { mkdir, readFile, readdir, writeFile, stat, mkdtemp, link, unlink, rm, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

export const BUNDLE = /^(?:chunk|main|polyfills|styles)-[A-Z0-9]{8}\.(?:js|css)$/;
export const MANIFEST = '/assets/build-retention.json';
// These two historic bundles must not be publicly reintroduced by retention.
const REVOKED_BUNDLES = new Set(['chunk-SJ4HYAET.js', 'chunk-KAJCIF54.js']);
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_STATIC_FILES = 90000; // owner-approved headroom below Workers Paid 100,000-file limit
const MAX_FILES = MAX_STATIC_FILES; // total static count independently includes non-bundle assets
// Keep request pressure low, particularly after closely spaced releases.
const FETCH_CONCURRENCY = 4;
const FETCH_ATTEMPTS = 3;
const TRANSIENT_HTTP = new Set([408, 429, 500, 502, 503, 504]);
const retryableNetworkError = error => error?.name === 'TimeoutError' || error?.name === 'AbortError' || (error instanceof TypeError && error.message === 'fetch failed');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const MAX_FILE_BYTES = 8 * 1024 * 1024;
// The 2027-01-01 live manifest reached 2,199.866 MiB of unexpired assets.
// Allow room for subsequent releases without expiring the 30-day import graphs.
// This internal byte guard remains independent of the 90,000 static-file cap.
const MAX_RETAINED_BYTES = 3000 * 1024 * 1024;
// A 90,000-entry manifest fits within 16 MiB, below the platform asset size limit.
const MAX_MANIFEST_BYTES = 16 * 1024 * 1024;
const LIVE = 'https://arapovtrade.com';
const MIRROR = 'https://arapov.trade';
export function retentionOrigin(workerName) {
  // Each production Worker must preserve its own active release, not the other domain’s.
  return workerName === 'arapovtrade-clodflare' ? MIRROR : LIVE;
}

const hash = b => createHash('sha256').update(b).digest('hex');
const metadata = (name, bytes) => ({ name, size: bytes.length, sha256: hash(bytes) });
const refs = text => [...new Set(text.match(/(?:chunk|main|polyfills|styles)-[A-Z0-9]{8}\.(?:js|css)/g) ?? [])];
const requireValid = (condition, message) => { if (!condition) throw new Error(message); };
const isMissing = e => e?.code === 'ENOENT';

export function validateRetentionCapacity(active, retained, retainedBytes, currentFiles) {
  requireValid(active + retained <= MAX_FILES, 'Retention file limit exceeded; review deployment history');
  requireValid(retainedBytes <= MAX_RETAINED_BYTES, 'Retention byte limit exceeded; review deployment history');
  requireValid(currentFiles + retained + 1 <= MAX_STATIC_FILES, 'Projected static file count exceeds the safe Cloudflare limit');
}

function checkEntry(e, retained, names) {
  requireValid(e && typeof e.name === 'string' && BUNDLE.test(e.name), 'Invalid asset name in live build manifest');
  requireValid(Number.isSafeInteger(e.size) && e.size > 0 && e.size <= MAX_FILE_BYTES, 'Invalid asset size: ' + e.name);
  requireValid(typeof e.sha256 === 'string' && /^[a-f0-9]{64}$/.test(e.sha256), 'Invalid asset checksum: ' + e.name);
  requireValid(!names.has(e.name), 'Duplicate asset in live manifest: ' + e.name);
  names.add(e.name);
  if (retained) requireValid(typeof e.expiresAt === 'string' && Number.isFinite(Date.parse(e.expiresAt)), 'Invalid retention expiry: ' + e.name);
}

function validateManifest(m) {
  requireValid(m?.schema === 1 && Array.isArray(m.active) && Array.isArray(m.retained), 'Invalid live build manifest schema');
  requireValid(m.active.length > 0 && m.active.length + m.retained.length <= MAX_FILES, 'Unexpected live manifest size');
  const names = new Set();
  m.active.forEach(e => checkEntry(e, false, names));
  m.retained.forEach(e => checkEntry(e, true, names));
  requireValid(m.active.some(e => e.name.startsWith('main-')), 'Live manifest has no main entrypoint');
  return m;
}

async function bytesOf(response, limit, label) {
  const bytes = Buffer.from(await response.arrayBuffer());
  requireValid(bytes.length > 0 && bytes.length <= limit, 'Unexpected response size: ' + label);
  return bytes;
}

// esbuild's generated chunk identifier is not a guarantee of identical final
// bytes across different builds. If it collides with a live name, assign new
// content-derived names to that chunk and to every importing chunk, preserving
// the entire previous import graph. Only the new, undeployed build is rewritten.
async function resolveCurrentCollisions(dir, current, previous, log) {
  const oldByName = new Map([...previous.active, ...previous.retained].map(e => [e.name,e]));
  const collisions = [...current.keys()].filter(name => oldByName.has(name) && oldByName.get(name).sha256 !== current.get(name).sha256);
  if (!collisions.length) return;
  const parents = new Map();
  const source = new Map();
  for (const name of current.keys()) {
    const bytes = await readFile(join(dir,name));
    const dependencies = refs(bytes.toString('utf8')).filter(dep => dep !== name && current.has(dep));
    for (const child of dependencies) {
      if (!parents.has(child)) parents.set(child,new Set());
      parents.get(child).add(name);
    }
  }
  const affected = new Set(collisions), queue = [...collisions];
  while (queue.length) for (const parent of parents.get(queue.pop()) ?? []) {
    if (!affected.has(parent)) { affected.add(parent); queue.push(parent); }
  }
  const names = [...affected].sort();
  for (const name of names) source.set(name,(await readFile(join(dir,name))).toString('utf8'));
  const seed = hash(names.map(name => name+':'+current.get(name).sha256).join('\n'));
  const replace = (text, mapping) => text.replace(/(?:chunk|main|polyfills|styles)-[A-Z0-9]{8}\.(?:js|css)/g,name=>mapping.get(name)??name);
  let mapping, rewritten;
  // Reserve the existing current namespace and reject any candidate that
  // would overwrite older bytes; an identical previously published candidate
  // is safe to reuse on a repeated build.
  for (let salt=0;salt<100;salt++) {
    mapping = new Map(); const occupied = new Set([...current.keys(), ...REVOKED_BUNDLES]);
    for (const name of names) {
      // Use the original base and extension explicitly, regardless of chunk type.
      const parts = /^(chunk|main|polyfills|styles)-[A-Z0-9]{8}(\.js|\.css)$/.exec(name);
      requireValid(parts, 'Unrecognized current bundle: '+name);
      let candidate, nonce=0;
      do { candidate = parts[1]+'-'+hash(seed+'|'+salt+'|'+name+'|'+nonce++).slice(0,8).toUpperCase()+parts[2]; }
      while(occupied.has(candidate));
      occupied.add(candidate); mapping.set(name,candidate);
    }
    rewritten = new Map(names.map(name=>[mapping.get(name),Buffer.from(replace(source.get(name),mapping))]));
    if ([...rewritten].every(([name,bytes])=>!oldByName.has(name)||oldByName.get(name).sha256===hash(bytes))) break;
    mapping=null;
  }
  requireValid(mapping, 'Cannot allocate compatible bundle paths');
  // Validate references before publishing anything. All changed references
  // must resolve in the new graph; the original graph will be retained below.
  const nextNames = new Set([...current.keys()].filter(n=>!affected.has(n)).concat([...rewritten.keys()]));
  for (const [name,bytes] of rewritten) {
    requireValid(bytes.length > 0 && bytes.length <= MAX_FILE_BYTES, 'Unexpected rewritten asset size: '+name);
    for (const ref of refs(bytes.toString('utf8'))) {
      if (current.has(ref)||rewritten.has(ref)) requireValid(nextNames.has(ref),'Unrewritten bundle reference: '+name+' → '+ref);
    }
  }
  const htmlFiles = [];
  async function collect(folder) {
    for (const entry of await readdir(folder,{withFileTypes:true})) {
      const path = join(folder,entry.name);
      if (entry.isDirectory() && entry.name !== 'assets') await collect(path);
      else if (entry.isFile() && entry.name.endsWith('.html')) {
        const text = await readFile(path,'utf8');
        const patched = replace(text,mapping);
        if (text !== patched) htmlFiles.push([path,patched]);
      }
    }
  }
  await collect(dir);
  // New names must not overwrite files. Modify a disposable, freshly built
  // directory only; an unsuccessful build never changes a live deployment.
  for (const [name,bytes] of rewritten) await writeFile(join(dir,name),bytes,{flag:'wx'});
  for (const [path,html] of htmlFiles) await writeFile(path,html);
  for (const name of names) {await unlink(join(dir,name));current.delete(name);}
  for (const [name,bytes] of rewritten) current.set(name,metadata(name,bytes));
  log('Bundle retention resolved '+collisions.length+' conflicting paths; '+names.length+' new import paths, '+htmlFiles.length+' HTML files updated. Old paths preserved.');
}

export async function retainBundles({
  directory,
  origin = LIVE,
  fetcher = fetch,
  now = new Date(),
  log = console.log,
  cacheDirectory,
  localSources = [],
} = {}) {
  requireValid(directory, 'Build output directory is required');
  requireValid(Number.isFinite(now.getTime()), 'Invalid build time');
  const originUrl = new URL(origin);
  requireValid(originUrl.protocol === 'https:' && originUrl.pathname === '/' && !originUrl.username && !originUrl.password, 'Expected HTTPS origin');
  const dir = resolve(directory);
  const manifestPath = join(dir, 'assets', 'build-retention.json');
  try {
    await stat(manifestPath);
    throw new Error('Retention must run after a clean Angular build; manifest already exists.');
  } catch (error) { if (!isMissing(error)) throw error; }

  const activeNames = (await readdir(dir, { withFileTypes: true }))
    .filter(e => e.isFile() && BUNDLE.test(e.name)).map(e => e.name).sort();
  requireValid(activeNames.length > 0 && activeNames.length <= MAX_FILES, 'No hashed build assets found');
  const current = new Map();
  for (const name of activeNames) {
    requireValid(!REVOKED_BUNDLES.has(name), 'New build generated revoked bundle path: ' + name);
    const bytes = await readFile(join(dir, name));
    requireValid(bytes.length > 0 && bytes.length <= MAX_FILE_BYTES, 'Unexpected current asset size: ' + name);
    current.set(name, metadata(name, bytes));
  }
  // Validate all current entry points are represented before touching the output.
  const currentHtml = await readFile(join(dir, 'index.html'), 'utf8');
  for (const name of refs(currentHtml)) requireValid(current.has(name), 'Current HTML references missing asset: ' + name);
  requireValid(refs(currentHtml).some(n => n.startsWith('main-')), 'Current HTML has no main entrypoint');

  async function request(path, accept) {
    requireValid(path === MANIFEST || path === '/' || (path.startsWith('/') && BUNDLE.test(path.slice(1))), 'Unsafe live asset path');
    const url = new URL(path, originUrl);
    requireValid(url.origin === originUrl.origin, 'Refusing cross-origin request');
    for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt++) {
      try {
        const response = await fetcher(url, {
          redirect: 'error',
          signal: AbortSignal.timeout(30000),
          headers: { Accept: accept, 'Cache-Control': 'no-cache' },
        });
        if (TRANSIENT_HTTP.has(response.status) && attempt < FETCH_ATTEMPTS) {
          const retryAfter = Number(response.headers.get('retry-after'));
          await response.body?.cancel().catch(() => {});
          log('Retrying live asset ' + path + ' (HTTP ' + response.status + ', attempt ' + attempt + ')');
          await pause(Math.max(attempt * 250, Math.min(5000, Number.isFinite(retryAfter) ? retryAfter * 1000 : 0)));
          continue;
        }
        // Consume successful bodies inside the retry loop: a stalled stream
        // can time out after the headers have already arrived.
        if (response.status !== 200) return response;
        const body = await response.arrayBuffer();
        return { status: response.status, headers: response.headers, arrayBuffer: async () => body };
      } catch (error) {
        if (!retryableNetworkError(error) || attempt === FETCH_ATTEMPTS) {
          throw new Error('Live request failed: ' + path + ' (' + error.message + ')', { cause: error });
        }
        log('Retrying live asset ' + path + ' (' + error.name + ', attempt ' + attempt + ')');
        await pause(attempt * 250);
      }
    }
  }
  let fetched = 0, reused = 0;
  const cache = cacheDirectory ? resolve(cacheDirectory) : null;
  if (cache) await mkdir(cache, { recursive: true });
  const sources = localSources.map(dir => resolve(dir));
  const cacheKey = old => old.sha256 + '-' + old.name;
  async function validLocal(path, old) {
    try {
      const info = await stat(path);
      if (!info.isFile() || info.size !== old.size) return null;
      const bytes = await readFile(path);
      return hash(bytes) === old.sha256 ? bytes : null;
    } catch (error) { if (isMissing(error)) return null; throw error; }
  }
  async function cacheVerified(old, bytes) {
    if (!cache) return;
    const target = join(cache, cacheKey(old));
    const temp = join(cache, '.' + cacheKey(old) + '-' + process.pid + '-' + Math.random().toString(16).slice(2));
    await writeFile(temp, bytes, { flag: 'wx' });
    try { await rename(temp, target); } finally { await unlink(temp).catch(() => {}); }
  }

  // Stage on the same filesystem, outside the deploy directory. A build may
  // retain over a gigabyte; never accumulate those buffers in memory.
  const stage = await mkdtemp(join(dirname(dir), '.arapov-retention-'));
  const pending = new Set();
  try {
    async function getBundle(name, expected) {
      requireValid(BUNDLE.test(name), 'Invalid bundle name');
      requireValid(!REVOKED_BUNDLES.has(name), 'Refusing to collect revoked bundle: ' + name);
      if (pending.has(name)) return readFile(join(stage, name));
      if (expected) {
        const paths = [...(cache ? [join(cache, cacheKey(expected))] : []), ...sources.map(source => join(source, name))];
        for (const path of paths) {
          const bytes = await validLocal(path, expected);
          if (!bytes) continue;
          await writeFile(join(stage, name), bytes, { flag: 'wx' });
          if (cache && path !== join(cache, cacheKey(expected))) await cacheVerified(expected, bytes);
          pending.add(name); reused++; return bytes;
        }
      }
      const response = await request('/' + name, name.endsWith('.css') ? 'text/css' : 'application/javascript, text/javascript');
      requireValid(response.status === 200, 'Live bundle not available: ' + name + ' (' + response.status + ')');
      const type = response.headers.get('content-type') ?? '';
      const validType = name.endsWith('.css') ? /^text\/css(?:;|$)/i.test(type) : /^(?:text|application)\/(?:x-)?javascript(?:;|$)/i.test(type);
      requireValid(validType, 'Unexpected content type for live bundle: ' + name);
      const bytes = await bytesOf(response, MAX_FILE_BYTES, name);
      if (expected) {
        requireValid(bytes.length === expected.size && hash(bytes) === expected.sha256, 'Live bundle checksum mismatch: ' + name);
        await cacheVerified(expected, bytes);
      }
      await writeFile(join(stage, name), bytes, { flag: 'wx' });
      pending.add(name); fetched++;
      return bytes;
    }
    // A manifest is absent only when we are bootstrapping the very first
    // retention-enabled deployment. Read the old main/import graph in that case.
    const response = await request(MANIFEST, 'application/json');
    let previous, originalManifestHash, originalSeeds;
    if (response.status === 404) {
      const home = await request('/', 'text/html');
      requireValid(home.status === 200 && /^text\/html(?:;|$)/i.test(home.headers.get('content-type') ?? ''), 'Cannot bootstrap: live homepage unavailable');
      const homeBytes = await bytesOf(home, 4 * 1024 * 1024, 'live homepage');
      const seed = refs(homeBytes.toString('utf8')).sort();
      requireValid(seed.some(n => n.startsWith('main-')), 'Cannot bootstrap: no live main bundle');
      originalSeeds = seed.join('\n');
      const queue = [...seed], visited = new Set(), active = [];
      while (queue.length) {
        const name = queue.pop();
        if (visited.has(name) || REVOKED_BUNDLES.has(name)) continue;
        visited.add(name);
        requireValid(visited.size <= MAX_FILES, 'Previous import graph too large');
        // Same content-hashed filename is reusable; only request files absent
        // from the freshly compiled output.
        const bytes = current.has(name) ? await readFile(join(dir, name)) : await getBundle(name);
        active.push(metadata(name, bytes));
        if (name.endsWith('.js')) queue.push(...refs(bytes.toString('utf8')).filter(ref => !visited.has(ref)));
      }
      previous = validateManifest({ schema: 1, active, retained: [] });
      log('Bootstrapped live build: ' + active.length + ' hashed files');
    } else {
      requireValid(response.status === 200, 'Live retention manifest request failed: ' + response.status);
      requireValid(/^application\/json(?:;|$)/i.test(response.headers.get('content-type') ?? ''), 'Unexpected manifest Content-Type');
      const bytes = await bytesOf(response, MAX_MANIFEST_BYTES, 'live manifest');
      originalManifestHash = hash(bytes);
      previous = validateManifest(JSON.parse(bytes.toString('utf8')));
    }

    await resolveCurrentCollisions(dir,current,previous,log);
    const retired = [];
    const expires = new Date(now.getTime() + RETENTION_MS).toISOString();
    for (const old of [...previous.active.map(e => ({ ...e, expiresAt: expires })), ...previous.retained]) {
      if (REVOKED_BUNDLES.has(old.name)) continue;
      if (current.has(old.name)) {
        // A content-hashed path must never be reused with different bytes.
        requireValid(current.get(old.name).sha256 === old.sha256, 'Content-hash collision or different asset bytes: ' + old.name);
        continue;
      }
      if (Date.parse(old.expiresAt) <= now.getTime()) continue;
      retired.push(old);
    }
    const currentFiles = (await readdir(dir, { recursive: true, withFileTypes: true })).filter(e => e.isFile()).length;
    const retainedBytes = retired.reduce((sum, e) => sum + e.size, 0);
    validateRetentionCapacity(activeNames.length, retired.length, retainedBytes, currentFiles);
    log('Bundle retention capacity: ' + (currentFiles + retired.length + 1) + '/' + MAX_STATIC_FILES + ' static files, ' + Math.ceil(retainedBytes / 1024 / 1024) + ' MiB retained.');
    // Keep the bounded worker pool busy instead of waiting for the slowest
    // request in each batch. A failed verification still prevents deployment.
    let next = 0, checked = 0, failure;
    const workers = Array.from({ length: Math.min(FETCH_CONCURRENCY, retired.length) }, async () => {
      try {
        while (!failure && next < retired.length) {
          const old = retired[next++];
          const bytes = await getBundle(old.name, old);
          requireValid(bytes.length === old.size && hash(bytes) === old.sha256, 'Live bundle checksum mismatch: ' + old.name);
          checked++;
          if (checked % 250 === 0 || checked === retired.length) log('Bundle retention progress: ' + checked + '/' + retired.length);
        }
      } catch (error) { failure ??= error; }
    });
    // Wait for all in-flight writes before cleanup; never leak staged data.
    await Promise.all(workers);
    if (failure) throw failure;
    // Avoid building a mixed release if another deployment changes the live
    // manifest while we are collecting its files.
    if (originalManifestHash) {
      const latest = await request(MANIFEST, 'application/json');
      requireValid(latest.status === 200 && hash(await bytesOf(latest, MAX_MANIFEST_BYTES, 'manifest recheck')) === originalManifestHash, 'Live deployment changed during retention; retry build');
    } else {
      const latest = await request('/', 'text/html');
      requireValid(latest.status === 200 && refs((await bytesOf(latest, 4 * 1024 * 1024, 'homepage recheck')).toString('utf8')).sort().join('\n') === originalSeeds, 'Live deployment changed during bootstrap; retry build');
    }
    requireValid(retired.every(e => pending.has(e.name)), 'Retired asset was not collected');
    const manifest = {
      schema: 1,
      generatedAt: now.toISOString(),
      active: [...current.values()],
      retained: retired.sort((a, b) => a.name.localeCompare(b.name)),
    };
    // Cache only manifest-approved data, and prune files no longer needed.
    // This does not change the retention window or deployment output.
    if (cache) {
      // Seed the next build with today’s verified content as well.
      for (const old of current.values()) {
        const target = join(cache, cacheKey(old));
        if (await validLocal(target, old)) continue;
        const bytes = await readFile(join(dir, old.name));
        requireValid(bytes.length === old.size && hash(bytes) === old.sha256, 'Current bundle changed during retention: ' + old.name);
        await cacheVerified(old, bytes);
      }
      const keys = new Set([...retired, ...current.values()].map(cacheKey));
      for (const e of await readdir(cache, { withFileTypes: true })) {
        if (e.isFile() && /^[a-f0-9]{64}-(?:chunk|main|polyfills|styles)-[A-Z0-9]{8}\.(?:js|css)$/.test(e.name) && !keys.has(e.name)) await unlink(join(cache,e.name));
      }
    }
    // Publish only after *all* checks and the live manifest recheck succeed.
    // link is atomic, refuses to overwrite an existing path, and does not copy
    // the staged bytes. Roll back only paths created by this operation on error.
    const linked = [];
    try {
      await mkdir(join(dir, 'assets'), { recursive: true });
      for (const e of retired) {
        const destination = join(dir,e.name);
        await link(join(stage,e.name), destination);
        linked.push(destination);
      }
      const stagedManifest = join(stage, 'build-retention.json');
      await writeFile(stagedManifest, JSON.stringify(manifest) + '\n', { flag: 'wx' });
      await link(stagedManifest, manifestPath);
      linked.push(manifestPath);
    } catch (error) {
      await Promise.allSettled(linked.map(path => unlink(path)));
      throw error;
    }
    log('Bundle retention: ' + manifest.active.length + ' current, ' + manifest.retained.length + ' retained, ' + fetched + ' fetched from live, ' + reused + ' reused after checksum verification.');
    return manifest;
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const directory = resolve(process.argv[2] ?? 'dist/project-arapov/browser');
  // Workers Builds caches npm's global cache directory across builds.
  // A dedicated subdirectory keeps retained site binaries separate from npm packages.
  const cacheDirectory = process.env.ARAPOV_RETENTION_CACHE || (process.env.CI ? join(process.env.npm_config_cache || join(homedir(), '.npm'), 'arapov-retention-v1') : undefined);
  const localSources = process.env.ARAPOV_RETENTION_SOURCE ? [process.env.ARAPOV_RETENTION_SOURCE] : [];
  retainBundles({ directory, origin: retentionOrigin(process.env.WRANGLER_CI_OVERRIDE_NAME), cacheDirectory, localSources }).catch(error => {
    console.error('Bundle retention failed: ' + error.message);
    process.exitCode = 1;
  });
}
