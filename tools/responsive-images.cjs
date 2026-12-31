// Optional maintenance tool. Run from the repo root with sharp available:
//   node tools/responsive-images.cjs [original-file-name]
//   node tools/responsive-images.cjs --verify-full  (read-only, full-size article art)
//   node tools/responsive-images.cjs --sidebar (only the small sidebar copies)
// The generated WebP files are checked in. Normal builds don't need sharp.
// Keep the original extension in derivative names to distinguish e.g. x.jpg and x.png.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const assets = 'public/assets';
const design = 'redesignArapovTrade/img';
const jobs = new Map();
const verifyFull = process.argv[2] === '--verify-full';

const libraryArt = new Set(['free_courses_img', 'Mask_group_archive'].map(name => design + '/' + name + '.webp'));

function fullSize(dest) {
  return libraryArt.has(dest) || /^img\/(reading|covers)\/full\//.test(dest);
}

function add(src, dest, width, quality, visibleWidth, square = false) {
  const filter = process.argv[2];
  if (verifyFull && !fullSize(dest)) return;
  if (filter === '--sidebar' && !square) return;
  if (filter && !verifyFull && filter !== '--sidebar' && path.basename(src) !== filter) return;
  jobs.set(dest, { src, width, quality, visibleWidth, square });
}

const covers = new Set(['imbalanceandfvg-ru.png']);
const articles = fs.readFileSync('src/app/servises/articles.service.ts', 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
for (const [, file] of articles.matchAll(/img(?:Ukr|Uk|En):\s*['"]\/assets\/img\/content\/([\w.-]+)['"]/g)) {
  covers.add(file);
}
for (const file of covers) {
  for (const width of [544, 896]) {
    add('img/content/' + file, 'img/covers/' + width + '/' + file + '.webp', width, 80);
  }
}

// Match the centered object-fit: cover crop. The original is still served at 3x.
for (const file of ['stockorderbook.webp', 'volmarketanalisys.webp', 'trading-faq.webp', 'library-knowledge-map-v2.webp', 'library-learning-routes-v1.webp']) {
  for (const width of file === 'stockorderbook.webp' ? [70] : [70, 140]) {
    add('img/sidebar/' + file, 'img/sidebar/' + width + '/' + file, width, null, null, true);
  }
}

// The workshop card is a 70px centered square, not a full article cover.
for (const width of [70, 140, 210]) {
  const dest = 'img/sidebar/' + (width === 210 ? '' : width + '/') + 'trading-practice.webp';
  add('img/content/trading-practice.webp', dest, width, 90, null, true);
}

// Mobile sources use fixed widths. Desktop diagrams keep all original pixels.
for (const file of fs.readdirSync('src/app', { recursive: true })) {
  if (!/\.(html|scss)$/.test(file)) continue;
  const text = fs.readFileSync(path.join('src/app', file), 'utf8');
  for (const [url, image] of text.matchAll(/img\/(?:reading|covers)\/full\/([\w.-]+)\.webp/g)) {
    add('img/content/' + image, url);
  }
  for (const [url, width, image] of text.matchAll(/img\/reading\/(\d+)\/([\w.-]+)\.webp/g)) {
    const losslessChart = /^trading-income-example-(en|ru|uk)\.webp$/.test(image);
    // The original 896px charts were rendered separately. Keep those exact pixels.
    if (losslessChart && width === '896' && fs.existsSync(path.join(assets, url))) continue;
    add('img/content/' + image, url, Number(width), losslessChart ? null : image.endsWith('.webp') ? 88 : 89);
  }
}

for (const dest of libraryArt) add(dest.replace(/\.webp$/, '.png'), dest);
for (const theme of ['-light']) {
  const name = design + '/free-courses-page_main-block_bg' + theme;
  add(name + '.webp', name + '-mobile.webp', 832, 83);
}
const bookCovers = [
  'cover_en.jpg', 'cover_en_amazon.png', 'cover_kdp-en.jpg',
  'IMG000.jpg', 'cover_tom2.jpg', 'cover_psychology.jpg',
  'cover_osnovy_treidynhu_ua.jpg', 'cover_ukr.png', 'Cover_Psihologiya_Ukrainian.jpg',
];
for (const file of bookCovers) {
  for (const width of [336, 672, 1008]) {
    add(design + '/' + file, design + '/book-webp/' + path.parse(file).name + '-' + width + '.webp', width, 88);
  }
}
for (const name of ['banner_books', 'tradingview-record']) {
  add('img/content/' + name + '.png', 'img/content/' + name + '.webp', null, 89);
}
add(design + '/courses-main-page-phone.png', design + '/courses-main-page-phone-337.webp', 337, 89);

// The workplace SVG embeds a photograph. Render its mask at sufficient resolution first.
for (const width of [764, 1146]) {
  add(design + '/six-block-main-img.svg', design + '/six-block-main-img-' + width + '.webp', width, 88);
}

function author(file, width, quality) {
  const name = path.parse(file).name + (width ? '-' + width : '');
  add(design + '/' + file, design + '/author-webp/' + name + '.webp', width, quality);
}
for (const width of [335, 612]) author('igor-arapov-portrait.png', width, 90);
for (const width of [529, 672, 794, 1058, 1587]) author('igor-arapov-laptop.jpg', width, 87);
for (const name of ['author-page_main-block_bg', 'author-page_main-block_bg-image', 'author-page_second-block_bg']) {
  for (const theme of ['-light']) author(name + theme + '.png');
}
author('section-two_image-block_shape-one.png', null, 93);

// Both book and author pages anchor the artwork at the left edge. Keep its
// intrinsic size for background-size: cover, but omit pixels outside the viewport.
for (const theme of ['-light']) {
  const name = 'author-page_main-block_bg-image' + theme;
  for (const [variant, visibleWidth] of [['phone', 540], ['mobile', 960]]) {
    add(design + '/' + name + '.png', design + '/author-webp/' + name + '-' + variant + '.webp',
      null, null, visibleWidth);
  }
}

// Check unconverted pixels and the embedded profile independently. Matching
// dimensions alone will not catch loss of contrast in a line or a small label.
async function checkFullSize(original, data) {
  const decode = file => sharp(file, { ignoreIcc: true });
  const a = await decode(original).metadata();
  const b = await decode(data).metadata();
  const profile = meta => meta.icc ?? Buffer.alloc(0);
  const pixels = file => decode(file).ensureAlpha().raw().toBuffer();
  if (a.width !== b.width || a.height !== b.height || (a.orientation ?? 1) !== (b.orientation ?? 1)
    || !profile(a).equals(profile(b)) || !(await pixels(original)).equals(await pixels(data))) {
    throw new Error('Changed article illustration: ' + original);
  }
  if (data.length >= fs.statSync(original).size) throw new Error('No size saving: ' + original);
}

async function prepare() {
  if (!jobs.size) throw new Error('No matching image references');
  for (const [dest, { src, width, quality, visibleWidth, square }] of jobs) {
    const target = path.join(assets, dest);
    const original = path.join(assets, src);
    if (verifyFull) {
      await checkFullSize(original, fs.readFileSync(target));
      continue;
    }
    const optionsSVG = src.endsWith('.svg') ? { density: 180 } : undefined;
    let input = sharp(original, optionsSVG);
    if (fullSize(dest) && (await input.metadata()).hasProfile) input.keepIccProfile();
    if (square) {
      const { width: w, height: h } = await input.metadata();
      input = input.extract({ left: Math.floor((w - h) / 2), top: 0, width: h, height: h });
    }
    if (width) input = input.resize({ width, withoutEnlargement: true });
    if (visibleWidth) {
      const { width: originalWidth, height } = await input.metadata();
      input = input.extract({ left: 0, top: 0, width: visibleWidth, height })
        .extend({ right: originalWidth - visibleWidth, background: { r: 0, g: 0, b: 0, alpha: 0 } });
    }
    const options = quality ? { quality, effort: 5, smartSubsample: true } : { lossless: true, effort: 6 };
    // Preserve the original RGBA channels, including colours under transparent pixels.
    if (libraryArt.has(dest)) Object.assign(options, { exact: true, quality: 100 });
    if (width && !quality) options.quality = 100;
    const reference = width && !quality ? await input.clone().raw().toBuffer() : null;
    const { data, info } = await input.webp(options).toBuffer({ resolveWithObject: true });
    if (reference && (!reference.equals(await sharp(data).raw().toBuffer()) || data.length >= fs.statSync(original).size)) {
      throw new Error('Lossless derivative failed pixel or size check: ' + dest);
    }
    if (fullSize(dest)) await checkFullSize(original, data);
    if (width && info.width !== width) throw new Error('Check srcset width for ' + src);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, data);
  }
  console.log(verifyFull ? 'Verified full-size article files:' : 'Generated WebP files:', jobs.size);
}

prepare().catch(error => { console.error(error); process.exitCode = 1; });
