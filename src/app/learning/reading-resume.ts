import { NavigationEnd, Router } from '@angular/router';
import {articleUnitSlugs,courseChapterIds,researchTopicSlugs} from './learning-runtime-index.data';
import type {LearningLanguage} from './learning-routes.data';

export const READING_RESUME_KEY = 'arapov-reading-resume-v1';
export const READING_RESUME_LOCALE_PREFIX = READING_RESUME_KEY + ':locale:';
const knownReadingSlug = (slug:string) => articleUnitSlugs.has(slug) || researchTopicSlugs.has(slug) || slug === 'freeeducation';
export interface ReadingSpot { slug: string; fragment: string; title: string; section: string; }
type ReadingState = Partial<Record<LearningLanguage, ReadingSpot>>;
const languages: LearningLanguage[] = ['ru','uk','en'];
const safeFragment = /^[A-Za-z0-9_-]{1,120}$/;
const copy = {
  ru: {open:'Развернуть все разделы',close:'Свернуть все разделы',resume:'Продолжить с места остановки',last:'Последний открытый материал'},
  uk: {open:'Розгорнути всі розділи',close:'Згорнути всі розділи',resume:'Продовжити з місця зупинки',last:'Останній відкритий матеріал'},
  en: {open:'Expand all sections',close:'Collapse all sections',resume:'Continue where you left off',last:'Last opened material'},
} as const;

export function sectionCount(lang: LearningLanguage, count: number): string {
  if (lang === 'en') return count + (count === 1 ? ' section' : ' sections');
  const category = count % 100 >= 11 && count % 100 <= 14 ? 2 : count % 10 === 1 ? 0 : [2,3,4].includes(count % 10) ? 1 : 2;
  return count + ' ' + (lang === 'ru' ? ['раздел','раздела','разделов'] : ['розділ','розділи','розділів'])[category];
}

// Only known library material IDs and local fragments are accepted; never
// interpret a stored value as arbitrary HTML or as an external URL.
export function parseReadingState(raw: string | null): ReadingState {
  const result: ReadingState = {};
  try {
    const parsed = raw ? JSON.parse(raw) : {};
    for (const lang of languages) {
      const spot = parsed?.[lang];
      if (!spot || typeof spot.slug !== 'string' || !knownReadingSlug(spot.slug)) continue;
      if (typeof spot.title !== 'string' || !spot.title.trim() || spot.title.length > 300) continue;
      if (typeof spot.section !== 'string' || spot.section.length > 300 || typeof spot.fragment !== 'string') continue;
      if (spot.fragment && !safeFragment.test(spot.fragment)) continue;
      if (spot.slug === 'freeeducation' && !courseChapterIds.has(spot.fragment)) continue;
      result[lang] = {slug:spot.slug, fragment:spot.fragment, title:spot.title, section:spot.section};
    }
  } catch { /* Storage may be unavailable, disabled, or malformed. */ }
  return result;
}

// Each language has its own durable key, so concurrent reading in two tabs
// cannot erase a different language's last position. Preserve legacy data
// for languages that have not yet written the new key.
export function readReadingStorage(store: Pick<Storage,'getItem'>): ReadingState {
  const state = parseReadingState(store.getItem(READING_RESUME_KEY));
  for(const lang of languages) {
    const raw=store.getItem(READING_RESUME_LOCALE_PREFIX+lang);
    if(raw!==null) {
      const spot=parseReadingState(raw)[lang];
      if(spot)state[lang]=spot;
    }
  }
  return state;
}

// Read only the selected language on the hot path. Compare the exact raw
// storage value each time rather than relying on asynchronous storage events;
// a concurrent tab or legacy bundle can change it between two scrolls.
export function createReadingSpotReader() {
  const cache = new Map<string, {raw: string | null; state: ReadingState}>();
  function readKey(store: Pick<Storage,'getItem'>, key: string): ReadingState {
    const raw = store.getItem(key);
    const entry = cache.get(key);
    if (entry && entry.raw === raw) return entry.state;
    const state = parseReadingState(raw);
    cache.set(key, {raw, state});
    return state;
  }
  return (store: Pick<Storage,'getItem'>, lang: LearningLanguage): ReadingSpot | undefined =>
    readKey(store, READING_RESUME_LOCALE_PREFIX + lang)[lang] ?? readKey(store, READING_RESUME_KEY)[lang];
}

export function readingHref(lang: LearningLanguage, spot: ReadingSpot): string {
  return '/' + lang + '/freestudying/' + spot.slug + (spot.fragment ? '#' + spot.fragment : '');
}

interface ReadingPage { path: string; lang: LearningLanguage; slug: string; article: HTMLElement; title: string; folds: HTMLDetailsElement[]; courseChapters: HTMLDetailsElement[]; headings: HTMLElement[]; }

export function installReadingResume(document: Document, router: Router): () => void {
  const view = document.defaultView;
  if (!view) return () => {};
  let frame = 0, pendingScroll = 0, intentUntil = 0, ignoreScrollUntil = 0;
  let page: ReadingPage | undefined;
  let toolbar: HTMLElement | undefined, card: HTMLAnchorElement | undefined;
  let toolbarCleanup: (()=>void) | undefined;
  const readSpot = createReadingSpotReader();
  const read = (lang: LearningLanguage): ReadingSpot | undefined => {
    try { return readSpot(view.localStorage, lang); } catch { return undefined; }
  };
  function save(active: ReadingPage, heading?: HTMLElement|null) {
    if (page !== active || view!.location.pathname.replace(/\/$/,'') !== active.path) return;
    const fragment = heading?.id && safeFragment.test(heading.id) ? heading.id : '';
    if (active.slug === 'freeeducation' && !courseChapterIds.has(fragment)) return;
    const section = fragment ? (heading?.textContent ?? '').trim().replace(/\s+/g,' ').slice(0,300) : '';
    const spot: ReadingSpot = {slug:active.slug, fragment, title:active.title, section};
    // Keep a previous precise position on this same article if the reader is
    // merely scrolling around the collapsed contents or intro.
    const previous = read(active.lang);
    if (previous?.slug === spot.slug && !spot.fragment && previous.fragment) return;
    if (previous && previous.slug === spot.slug && previous.fragment === spot.fragment && previous.title === spot.title && previous.section === spot.section) return;
    try {
      const store=view!.localStorage;
      store.setItem(READING_RESUME_LOCALE_PREFIX+active.lang,JSON.stringify({[active.lang]:spot}));
      // Mirror for pages still running an older bundle; the per-language
      // fields remain authoritative even if a parallel legacy write races.
      store.setItem(READING_RESUME_KEY,JSON.stringify(readReadingStorage(store)));
    } catch { /* No card when browser storage is unavailable. */ }
  }
  function removeUI() {
    toolbarCleanup?.();toolbarCleanup=undefined;toolbar?.remove();toolbar=undefined;card?.remove();card=undefined;
  }
  function renderCard(lang: LearningLanguage) {
    const spot = read(lang);
    const buttons=document.querySelector<HTMLElement>('.author-page_main-block_text-block .authot_button_block');
    if (!spot || !buttons || buttons.closest('.trainer-home-layout')) {card?.remove();card=undefined;return;}
    if (!card || !card.isConnected) {
      card=document.createElement('a');card.className='reading-resume-card';
      const img=document.createElement('img');img.src='/assets/img/content/course-module-book.svg';img.width=40;img.height=36;img.alt='';img.loading='lazy';img.decoding='async';
      const body=document.createElement('span');body.className='reading-resume-body';
      for (const part of ['label','title','section']) {const el=document.createElement('span');el.className='reading-resume-'+part;body.append(el);}
      const arrow=document.createElement('span');arrow.className='reading-resume-arrow';arrow.textContent='→';arrow.setAttribute('aria-hidden','true');
      card.append(img,body,arrow);buttons.after(card);
    }
    card.href=readingHref(lang,spot);
    card.querySelector<HTMLElement>('.reading-resume-label')!.textContent=copy[lang].resume;
    card.querySelector<HTMLElement>('.reading-resume-title')!.textContent=spot.title;
    card.querySelector<HTMLElement>('.reading-resume-section')!.textContent=spot.section || copy[lang].last;
  }
  function renderToolbar(active: ReadingPage) {
    if (!active.folds.length) return;
    const row=document.createElement('div');row.className='article-fold-toolbar';
    const count=document.createElement('span');count.textContent=sectionCount(active.lang,active.folds.length);
    const button=document.createElement('button');button.type='button';
    const label=document.createElement('span'),arrow=document.createElement('i');arrow.className='fold-all-arrow';arrow.setAttribute('aria-hidden','true');
    button.append(label,arrow);row.append(count,button);active.folds[0].before(row);toolbar=row;
    let lastOpened:boolean|undefined,syncFrame:number|undefined;
    const sync=()=>{const opened=active.folds.every(f=>f.open);if(opened===lastOpened)return;lastOpened=opened;button.setAttribute('aria-expanded',String(opened));label.textContent=opened?copy[active.lang].close:copy[active.lang].open;};
    const scheduleSync=()=>{if(syncFrame!==undefined)return;syncFrame=view!.requestAnimationFrame(()=>{syncFrame=undefined;sync();});};
    const toggle=()=>{const opened=!active.folds.every(f=>f.open);ignoreScrollUntil=Date.now()+650;for(const fold of active.folds)if(fold.open!==opened)fold.open=opened;sync();};
    button.addEventListener('click',toggle);for(const fold of active.folds)fold.addEventListener('toggle',scheduleSync);sync();
    toolbarCleanup=()=>{button.removeEventListener('click',toggle);for(const fold of active.folds)fold.removeEventListener('toggle',scheduleSync);if(syncFrame!==undefined)view!.cancelAnimationFrame(syncFrame);};
  }
  let currentPath='';
  function render() {
    frame=0;
    const path=view!.location.pathname.replace(/\/$/,'');
    if (path!==currentPath) {removeUI();page=undefined;currentPath=path;intentUntil=0;ignoreScrollUntil=0;}
    const library=/^\/(ru|uk|en)\/freestudying$/.exec(path);
    if (library) {renderCard(library[1] as LearningLanguage);return;}
    const match=/^\/(ru|uk|en)\/freestudying\/([a-z0-9-]+)$/.exec(path);
    if (!match || !knownReadingSlug(match[2])) return;
    const lang=match[1] as LearningLanguage,slug=match[2];
    const article=document.querySelector<HTMLElement>('main[lang="'+lang+'"] article');
    const h1=article?.closest('main')?.querySelector<HTMLElement>('h1') ?? article?.querySelector<HTMLElement>('h1');
    const title=(h1?.textContent ?? '').trim().replace(/\s+/g,' ').slice(0,300);
    if(!article || !title) return;
    if(page?.article===article && (toolbar?.isConnected || !page.folds.length)) return;
    removeUI();
    page={path,lang,slug,article,title,folds:[...article.querySelectorAll<HTMLDetailsElement>('details.article-fold-section')],courseChapters:slug==='freeeducation'?[...article.querySelectorAll<HTMLDetailsElement>('details.course-chapter[data-course-part]')]:[],headings:[...article.querySelectorAll<HTMLElement>('h2[id]')]};
    // Native details can respond before this lazy library module is ready.
    // All theory/research folds arrive closed; without an explicit URL
    // fragment an already open fold is an actual early reading selection.
    // Never infer a reading position from opening a course chapter by URL.
    if (slug!=='freeeducation' && !view!.location.hash) {
      const early=page.folds.find(fold=>fold.open);
      if (early) save(page,early.querySelector<HTMLElement>('h2[id]'));
    }
    renderToolbar(page);
  }
  function schedule() {
    if(frame)view!.cancelAnimationFrame(frame);
    frame=view!.requestAnimationFrame(()=>{frame=view!.requestAnimationFrame(render);});
  }
  function noteIntent() {intentUntil=Date.now()+2200;}
  function onClick(event: MouseEvent) {
    const active=page, target=event.target;
    if (!active || !(target instanceof Element) || !active.article.contains(target) || target.closest('.article-fold-toolbar')) return;
    // Capture a real lesson/section choice, not a programmatic opening or
    // the display of the page. This preserves a previous reading spot when
    // someone simply lands on another article without reading it.
    const fold=target.closest<HTMLDetailsElement>('details.article-fold-section,details.course-chapter[data-course-part]');
    if (fold) {
      const persist=()=>{if(fold.open)save(active,fold.querySelector<HTMLElement>('h2[id]'));};
      view!.requestAnimationFrame(persist);
      // WebKit may finish a native details toggle after the first frame.
      // Wait for the actual opening, only for a reader's summary click.
      if (!fold.open && target.closest('summary')?.parentElement===fold) {
        const cancel=new AbortController();
        fold.addEventListener('toggle',()=>{persist();cancel.abort();},{once:true,signal:cancel.signal});
        view!.setTimeout(()=>cancel.abort(),1200);
      }
    }
  }
  function onScroll() {
    const active=page;
    if(!active || Date.now()>intentUntil || Date.now()<ignoreScrollUntil) return;
    if(pendingScroll)view!.clearTimeout(pendingScroll);
    pendingScroll=view!.setTimeout(()=>{
      pendingScroll=0;
      if(page!==active || Date.now()<ignoreScrollUntil)return;
      const focus=Math.min(250,view!.innerHeight*.38);
      const rect=active.article.getBoundingClientRect();
      if(rect.top>focus || rect.bottom<focus)return;
      if(active.slug==='freeeducation') {
        const chapter=active.courseChapters.find(d=>{if(!d.open)return false;const r=d.getBoundingClientRect();return r.top<=focus&&r.bottom>=focus;});
        if(chapter)save(active,chapter.querySelector<HTMLElement>('h2[id]'));
      } else if(active.folds.length) {
        const fold=active.folds.find(d=>{if(!d.open)return false;const r=d.getBoundingClientRect();return r.top<=focus&&r.bottom>=focus;});
        save(active,fold?.querySelector<HTMLElement>('h2[id]'));
      } else {
        let heading: HTMLElement | undefined;
        for(let i=active.headings.length-1;i>=0;i--){
          const candidate=active.headings[i];
          if(candidate.getBoundingClientRect().top<=focus){heading=candidate;break;}
        }
        save(active,heading);
      }
    },180);
  }
  const storageChanged=(event:StorageEvent)=>{
    // Only the library landing page displays stored positions. Active
    // articles read current storage when saving, so no re-query is needed.
    const library=/^\/(ru|uk|en)\/freestudying\/?$/.exec(view!.location.pathname);
    if(library && (event.key===READING_RESUME_KEY||event.key===null||event.key===READING_RESUME_LOCALE_PREFIX+library[1]))schedule();
  };
  const navigation=router.events.subscribe(e=>{if(e instanceof NavigationEnd)schedule();});
  document.addEventListener('click',onClick,true);
  for(const type of ['wheel','touchstart','pointerdown','keydown'])view.addEventListener(type,noteIntent,{passive:true});
  view.addEventListener('scroll',onScroll,{passive:true});
  view.addEventListener('storage',storageChanged);
  view.addEventListener('pageshow',schedule);
  schedule();
  return ()=>{navigation.unsubscribe();page=undefined;removeUI();document.removeEventListener('click',onClick,true);for(const type of ['wheel','touchstart','pointerdown','keydown'])view.removeEventListener(type,noteIntent);view.removeEventListener('scroll',onScroll);view.removeEventListener('storage',storageChanged);view.removeEventListener('pageshow',schedule);if(frame)view.cancelAnimationFrame(frame);if(pendingScroll)view.clearTimeout(pendingScroll);};
}
