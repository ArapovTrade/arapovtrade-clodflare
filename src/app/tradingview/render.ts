import { frameInstruments } from './frame-instruments';
import { publications } from './publications';

export type Locale = 'ru' | 'uk' | 'en';
export interface Publication {
  symbol: string; ticker: string; extra: string; method: string;
  kind: 'market' | 'education' | 'other';
  media: 'video.other' | 'article';
  pick?: boolean; date: string; title: string; url: string; original: string;
  size: [number, number];
  duration?: string;
  cues?: ([number] | [number, number, number])[];
}
interface Commentary {
  translation?: { title: string; description: string; instrument?: string };
  analysis: string; outlook?: string; absent?: boolean;
  notes?: string[]; detail?: string; related?: Record<string, string>;
  extra?: string;
}
export interface Edition {
  intro: string; supplement: string;
  commentary: Record<string, Commentary>;
  labels: Record<'market' | 'education' | 'other' | 'video' | 'article' | 'review' |
    'frames' | 'chart' | 'zoom' | 'sourceChart' | 'reel' | 'analysis' | 'outlook' |
    'lesson' | 'conclusion' | 'about' | 'pick' | 'original' | 'related' | 'close' |
    'details' | 'frame' | 'zoomFrame' | 'name', string>;
}

const escapeHtml = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const time = (n: number) => [Math.floor(n / 60), n % 60].map(v => String(v).padStart(2, '0')).join(':');

// Ordered by publication time. A later review is linked in both directions,
// whether it confirmed or changed the author's original view.
const followUps = [
  { ids: ['vepNI4Yi', 'MjtFk3DP', 'QeM2eUdR'],
    ru: 'BTC · Слабый спрос', en: 'BTC · Weak demand', uk: 'BTC · Слабкий попит' },
  { ids: ['NWe4DLEu', 'RMkRIPc5'],
    ru: 'BTC · Перед заседанием ФРС', en: 'BTC · Before the Fed meeting', uk: 'BTC · Перед засіданням ФРС' },
  { ids: ['ZBVkijH9', 'NS7yQxj8'],
    ru: 'BTC · Пересмотр сценария', en: 'BTC · Revised outlook', uk: 'BTC · Перегляд сценарію' },
  { ids: ['YW8vcs9w', 'hnaP9dP2'],
    ru: 'BTC · От роста к снижению', en: 'BTC · From bullish to bearish', uk: 'BTC · Від зростання до зниження' },
  { ids: ['T3j5shMU', 'ijLCybYf'],
    ru: 'BTC · Слабость покупателей', en: 'BTC · Weak buying pressure', uk: 'BTC · Слабкість покупців' },
  { ids: ['DMx1c3CE', 's0bfc4xD'],
    ru: 'BTC · Пересмотр сценария', en: 'BTC · Revised outlook', uk: 'BTC · Перегляд сценарію' },
  { ids: ['JUhFQW7u', 'bpgbM2VX', '4ZlCruvU'],
    ru: 'BTC · Крупные покупатели', en: 'BTC · Large buyers', uk: 'BTC · Великі покупці' },
  { ids: ['fLPC3ZAS', 'nBMOEkCz'],
    ru: 'BTC · Поддержка у 46\u202f000', en: 'BTC · Support at 46,000', uk: 'BTC · Підтримка біля 46\u202f000' },
  { ids: ['qqV32C32', 'Df4Uu1n0'],
    ru: 'BTC · Проверка поддержки', en: 'BTC · Testing support', uk: 'BTC · Перевірка підтримки' },
  { ids: ['5zKU7Eqr', 'mlM7ECqc'],
    ru: 'BTC · Уровень 32\u202f000', en: 'BTC · The 32,000 level', uk: 'BTC · Рівень 32\u202f000' },
  { ids: ['46LVqpKu', 'zVesAoz3', 'HoK14M9U', 'LMy0uGjN'],
    ru: 'BTC · Пробой сопротивления', en: 'BTC · Breaking resistance', uk: 'BTC · Пробій опору' },
  { ids: ['enDXJuc4', 'XFciigjC'],
    ru: 'BTC · Доллар и переговоры', en: 'BTC · The dollar and US–Iran talks', uk: 'BTC · Долар і переговори' },
  { ids: ['7ixjakV6', 't7dkQezp', 'E5NO8Hca', 'cVCa9eIL'],
    ru: 'BTC · Решение ФРС в сентябре', en: 'BTC · The September Fed decision', uk: 'BTC · Рішення ФРС у вересні' },
  { ids: ['SOGqr3SG', 'X8C7ZgOL'],
    ru: 'BTC · Спрос у 60\u202f000', en: 'BTC · Demand at 60,000', uk: 'BTC · Попит біля 60\u202f000' },
];

// Only read the edition for the current route. All entries are present before pagination.
const editions = { ru: () => import('./ru'), uk: () => import('./uk'), en: () => import('./en') };
export async function renderArchive(lang: Locale) {
  const { default: { labels: l, intro, supplement, commentary } } = await editions[lang]();
  const calendar = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang,
    { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
  const dateLabel = (id: string) => calendar.format(new Date(publications[id].date)).replace(/ (г|р)\.$/, '');
  const series = new Map<string, string>();
  for (const group of followUps) {
    const sameDay = new Set(group.ids.map(id => publications[id].date.slice(0, 10))).size < group.ids.length;
    const linkToReview = (id: string | undefined, previous: boolean) => {
      if (!id) return '';
      const stamp = dateLabel(id) + (sameDay ? ', ' + publications[id].date.slice(11, 16) + ' UTC' : '');
      const caption = previous ? '← ' + stamp : stamp + ' →';
      return `<a href="/${lang}/freestudying/arapov-tradingview-ideas-6-years#idea-${id}">${caption}</a>`;
    };
    const title = escapeHtml(group[lang]);
    group.ids.forEach((id, i) => {
      const adjacent = linkToReview(group.ids[i - 1], true) + linkToReview(group.ids[i + 1], false);
      series.set(id, `<nav class="series" aria-label="${title}"><b>${title}</b>${adjacent}</nav>`);
    });
  }

  function link(path: string, text: string) {
    if (!/^[a-z0-9-]+(?:#[\w-]+)?$/.test(path)) throw Error('Invalid theory link ' + path);
    return `<a class="concept" href="/${lang}/freestudying/${path}" target="_blank" rel="noopener">${text}</a>`;
  }
  const prose = (text: string) => escapeHtml(text).replace(/\[([^\]]+)\]\(([^)]+)\)/g,
    (_, caption, path) => link(path, caption));

  function entry(id: string, p: Publication, c: Commentary) {
    if (!/^[\w-]{8}$/.test(id) || !p.url.startsWith('https://ru.tradingview.com/chart/') ||
        !p.url.includes('/' + id + '-') || !c || p.cues?.length !== c.notes?.length) {
      throw Error('Incomplete TradingView record ' + id);
    }
    const date = dateLabel(id);
    const translation = lang === 'ru' ? undefined : c.translation;
    if (lang !== 'ru' && (!translation?.title.trim() || !translation.description.trim())) {
      throw Error('Missing ' + lang + ' TradingView translation for ' + id);
    }
    // Omit text emoticons on the site while keeping the archived titles intact.
    const title = escapeHtml((translation?.title ?? p.title).replace(/ *:(?:\)|-\/)(?=\s|$)/g, ''));
    const description = escapeHtml(translation?.description ?? p.original);
    const instrument = escapeHtml(translation?.instrument ?? p.extra);
    const ticker = escapeHtml(p.ticker);
    const symbol = escapeHtml(p.symbol);
    const isLesson = p.kind === 'education';
    const isVideo = p.media === 'video.other';
    const format = p.duration ? l.frames : isVideo ? l.review : l.article;
    const analysis = p.kind === 'other' ? l.about : isLesson ? l.lesson : l.analysis;
    const outcome = p.kind === 'market' ? l.outlook : l.conclusion;
    const outlook = !c.outlook ? '' : c.absent ? `<p class="absent">${prose(c.outlook)}</p>` :
      `<p class="expect"><b>${outcome}</b>${prose(c.outlook)}</p>`;
    const instruments = frameInstruments[id];
    function picture([w, h]: number[], at?: number, frameTicker = ticker) {
      const image = at === undefined ? `images/${id}.webp` : `moments/${id}-${at}.webp`;
      const label = at === undefined ? l.zoom : l.zoomFrame + ' ' + time(at) + ' · ' + frameTicker;
      const alt = at === undefined ? `${l.name} · TradingView · ${title} · ${date}` :
        `${l.frame} ${time(at)} · ${frameTicker} · ${p.date.slice(0, 10)}`;
      // When scripting is off, browsers ignore lazy loading. CSS loads the preview
      // only for an open card. The link still opens the original with attribution.
      return `<a class="zoom" href="/assets/tv/chart#${image}" aria-label="${label}"><picture><source media="(scripting: none)" srcset="/assets/tv/idle.svg"><img width="${w}" height="${h}" src="/assets/tv/s/${image}" srcset="/assets/tv/t/${image} 1.5x" loading="lazy" decoding="async" alt="${alt}"></picture>${at === undefined ? '' : '<span aria-hidden="true">⤢</span>'}</a>`;
    }
    const cover = `<figure class="cover">${picture(p.size)}<figcaption>${l.sourceChart} <span>⤢</span></figcaption></figure>`;
    let graphics = cover;
    if (p.cues) {
      const captions = p.cues.map((cue, i) => {
        const sec = cue[0];
        const frameTicker = escapeHtml(instruments?.[sec] ?? p.ticker);
        // Never substitute a different market's cover for an unillustrated timestamp.
        const illustration = cue.length === 3 ? picture(cue.slice(1), sec, frameTicker) : p.duration && !instruments ?
          `${picture(p.size)}<small class="original-chart">${l.sourceChart}</small>` : '';
        const market = instruments && cue.length === 3 ? `<strong>${frameTicker}</strong> · ` : '';
        return `<figure class="video-still">${illustration}<figcaption><time class="frame-time" datetime="PT${sec}S">${time(sec)}</time><span class="idea-note">${market}${prose(c.notes![i])}</span></figcaption></figure>`;
      }).join('');
      if (p.duration) {
        const buttons = [...p.cues.map(([s]) => time(s)), l.chart].map((label, i) =>
          `<button type="button" aria-pressed="${i === 0}">${label}</button>`).join('');
        graphics = `<div class="reel" data-length="${p.duration}"><div class="cuebar js" role="group" aria-label="${l.reel}">${buttons}</div><div class="shot" aria-live="polite">${captions}${cover}</div></div>`;
      } else {
        graphics = `<div class="reel notes-only">${cover}${captions}</div>`;
      }
    }
    const related = c.related ? `<div class="related"><b>${l.related}</b>${Object.entries(c.related)
      .map(([path, text]) => link(path, escapeHtml(text))).join('')}</div>` : '';
    const detail = c.detail ? `<details class="fold"><summary>${l.details}</summary><p>${prose(c.detail)}</p></details>` : '';
    return `<article class="entry" id="idea-${id}" aria-labelledby="title-${id}" data-year="${p.date.slice(0, 4)}" data-symbol="${symbol}" data-kind="${p.kind}" data-media="${p.media}" data-method="${escapeHtml(p.method)}" data-pick="${p.pick ? 1 : 0}" data-extra="${instrument}">
<details class="card" name="publication"><summary class="row"><time datetime="${p.date}">${date}</time><span class="ticker">${ticker}</span><span class="rowtitle" lang="${lang}">${title}</span><span class="format">${p.pick ? '★ ' : ''}${format}</span><span class="meta"><span>${symbol}</span><span>${l[p.kind]}</span><span>${isVideo ? l.video : l.article}</span>${p.pick ? '<span class="honor">' + l.pick + '</span>' : ''}</span></summary>
<div class="entrybody"><h4 id="title-${id}" lang="${lang}"><a href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">${title}</a></h4>
<div class="entrygrid">${graphics}<div class="message"><p><b>${analysis}</b>${prose(c.analysis)}</p>${outlook}</div></div>
${c.extra ?? ''}${series.get(id) ?? ''}${detail}<details class="fold"><summary>${l.original}</summary><p class="original" lang="${lang}">${description}</p></details>${related}<button type="button" class="js collapse">${l.close}</button></div></details></article>`;
  }
  const groups = new Map<string, string[]>();
  for (const [id, p] of Object.entries(publications).sort((a, b) => a[1].date.localeCompare(b[1].date))) {
    const year = p.date.slice(0, 4);
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year)!.push(entry(id, p, commentary[id]));
  }
  return intro + Array.from(groups, ([year, entries]) =>
    `<section class="yearblock" id="list-${year}" aria-label="${year}"><h3>${year}</h3>${entries.join('')}</section>`
  ).join('') + supplement;
}
