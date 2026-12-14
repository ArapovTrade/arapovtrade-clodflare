// Optional maintenance tool. Run from the repo root with sharp available:
//   node tools/responsive-images.cjs [original-file-name]
// The generated WebP files are checked in. Normal builds don't need sharp.
// Keep the original extension in derivative names to distinguish e.g. x.jpg and x.png.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const assets = 'public/assets';
const design = 'redesignArapovTrade/img';
const jobs = new Map();

function add(src, dest, width, quality, visibleWidth) {
  if (process.argv[2] && path.basename(src) !== process.argv[2]) return;
  jobs.set(dest, { src, width, quality, visibleWidth });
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

// Article templates only request smaller versions of selected heavy images.
for (const file of fs.readdirSync('src/app', { recursive: true })) {
  if (!file.endsWith('.html')) continue;
  const text = fs.readFileSync(path.join('src/app', file), 'utf8');
  for (const [url, width, image] of text.matchAll(/img\/reading\/(\d+)\/([\w.-]+)\.webp/g)) {
    add('img/content/' + image, url, Number(width), image.endsWith('.webp') ? 88 : 89);
  }
}

for (const theme of ['', '-light']) {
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
  for (const theme of ['', '-light']) author(name + theme + '.png');
}
for (const theme of ['', '-dark']) author('section-two_image-block_shape-one' + theme + '.png', null, 93);

// Both book and author pages anchor the artwork at the left edge. Keep its
// intrinsic size for background-size: cover, but omit pixels outside the viewport.
for (const theme of ['', '-light']) {
  const name = 'author-page_main-block_bg-image' + theme;
  for (const [variant, visibleWidth] of [['phone', 540], ['mobile', 960]]) {
    add(design + '/' + name + '.png', design + '/author-webp/' + name + '-' + variant + '.webp',
      null, null, visibleWidth);
  }
}

async function prepare() {
  if (!jobs.size) throw new Error('No matching image references');
  for (const [dest, { src, width, quality, visibleWidth }] of jobs) {
    const target = path.join(assets, dest);
    const optionsSVG = src.endsWith('.svg') ? { density: 180 } : undefined;
    let input = sharp(path.join(assets, src), optionsSVG);
    if (width) input = input.resize({ width, withoutEnlargement: true });
    if (visibleWidth) {
      const { width: originalWidth, height } = await input.metadata();
      input = input.extract({ left: 0, top: 0, width: visibleWidth, height })
        .extend({ right: originalWidth - visibleWidth, background: { r: 0, g: 0, b: 0, alpha: 0 } });
    }
    const options = quality ? { quality, effort: 5, smartSubsample: true } : { lossless: true, effort: 6 };
    const { data, info } = await input.webp(options).toBuffer({ resolveWithObject: true });
    if (width && info.width !== width) throw new Error('Check srcset width for ' + src);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, data);
  }
  console.log('Generated WebP files:', jobs.size);
}

prepare().catch(error => { console.error(error); process.exitCode = 1; });
