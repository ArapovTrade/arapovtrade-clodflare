import { clientLinkFragment, readClientLinkState } from '../servises/client-link-state';
import { Router, NavigationEnd } from '@angular/router';
import { appliedStudySlug, LearningProgressService } from './learning-progress.service';
import { allRouteTokens, articleUnitSlugs, courseChapterIds, learningUnitIds, learningRoutes, routeTokens, unitKey, unitTarget, researchLearningTopics, researchTopicSlugs, researchForRoute } from './learning-runtime-index.data';
import type {LearningLanguage} from './learning-routes.data';
import { learningLabels } from './learning-labels';

// Canonical route data is immutable. Build the sequences once on first use,
// not once for every chapter button on every progress change.
const routesById = new Map(learningRoutes.map(route => [route.id, route]));
const researchBySlug = new Map(researchLearningTopics.map(topic => [topic.slug, topic]));
type RouteSequence = {keys: ReadonlyMap<string, number>; tokens: readonly string[]};
function makeSequence(tokens: readonly string[]): RouteSequence {
  const keys = new Map<string, number>();
  const unique: string[] = [];
  for (const token of tokens) {
    const key = unitKey(token);
    if (!keys.has(key)) { keys.set(key, unique.length); unique.push(token); }
  }
  return {keys, tokens: unique};
}
const routeSequences = new Map<string, {required: RouteSequence; all: RouteSequence; research: RouteSequence}>();
function sequences(id: string) {
  const existing = routeSequences.get(id);
  if (existing) return existing;
  const route = routesById.get(id);
  if (!route) return undefined;
  const value = {required: makeSequence(routeTokens(route)), all: makeSequence(allRouteTokens(route)),
    research: makeSequence(researchForRoute(id).map(topic => topic.slug))};
  routeSequences.set(id,value);
  return value;
}

export function courseProgramHref(lang: LearningLanguage): string {
  return '/' + lang + '/freestudying/freeeducation#course-contents';
}

export function learningReturnHref(lang: LearningLanguage, key: string, active: string, origin?: string | null, from?: string | null): string {
  const slug = appliedStudySlug(key);
  if (slug) {
    const topic = researchBySlug.get(slug);
    // A known originating route is preferred even if another tab changed
    // the globally selected route while this article was open.
    const routeIds = topic?.routes ?? [];
    const belongs = (id: string | null | undefined): id is string =>
      !!id && routeIds.includes(id) && routesById.has(id);
    const destination = belongs(origin) ? origin : belongs(active) ? active : routeIds.find(belongs);
    if (from === 'practice' && belongs(origin)) return '/' + lang + '/freestudying/trading-practice#practice-route-' + origin;
    return '/' + lang + '/freestudying/library-knowledge-map#' +
      (destination ? 'learning-route-' + destination : 'learning-routes');
  }
  const belongs = (id: string | null | undefined): id is string => !!id && !!sequences(id)?.all.keys.has(key);
  const route = belongs(origin) ? origin : belongs(active) ? active : null;
  const fragment = route ? 'learning-route-' + route : 'learning-routes';
  return '/' + lang + '/freestudying/library-knowledge-map#' + fragment;
}

/** Explicit route entry context travels with each link, not with a global
 * active-route default. A route from another tab cannot change this sequence. */
export function learningContinueLink(lang: LearningLanguage, key: string, origin?: string | null, from?: string | null): {href:string; last:boolean} | null {
  if (!origin) return null;
  const available = sequences(origin);
  if (!available) return null;
  const course = '/'+lang+'/freestudying/';
  let sequence: RouteSequence;
  if (from === 'route-research') {
    sequence = available.research;
  } else if (from === 'route') {
    // Optional sections are never inserted into the normal required sequence.
    sequence = available.required.keys.has(key) ? available.required : available.all;
  } else return null;
  const index = sequence.keys.get(key);
  if (index === undefined) return null;
  if(index === sequence.tokens.length-1) return {href:course+'library-knowledge-map#learning-route-'+origin,last:true};
  const target = unitTarget(sequence.tokens[index+1]);
  if(from==='route-research'&&!target.fragment)return {href:course+target.slug+clientLinkFragment('learning-context',{learningRoute:origin,learningFrom:from}),last:false};
  const query = new URLSearchParams({learningRoute:origin,learningFrom:from});
  return {href:course+target.slug+'?'+query.toString()+(target.fragment?'#'+encodeURIComponent(target.fragment):''),last:false};
}

/** The theory ends before the optional FAQ and author information. */
export function articleCompletionAnchor(article: HTMLElement): HTMLElement | null {
  const faq = Array.from(article.querySelectorAll<HTMLElement>('h2,h3,h4')).find(heading =>
    /^(?:часто задаваемые вопросы|частые вопросы|часті запитання|поширені запитання|frequently asked questions)$/i.test((heading.textContent ?? '').trim().replace(/\s+/g, ' ')));
  if (!faq) return null;
  // Most articles group the FAQ into its own section; others use a bare heading.
  const parent = faq.parentElement;
  return parent && parent !== article && parent.tagName === 'SECTION' ? parent : faq;
}

/** A marked practice is followed immediately by completion, before the FAQ. */
export function placeArticleCompletion(article: HTMLElement, marker: HTMLElement): void {
  const practice = article.querySelector<HTMLElement>('[data-article-completion-practice]');
  if (practice) {
    practice.after(marker);
    return;
  }
  const faq = articleCompletionAnchor(article);
  if (faq) faq.before(marker); else article.after(marker);
}

/** Browser-only progressive enhancement. The original articles and course HTML remain unchanged. */
export function installLearningControls(document: Document, router: Router, progress: LearningProgressService): () => void {
  const view = document.defaultView;
  if (!view) return () => {};
  let frame = 0;
  let current = '';
  // Only the actual course has these static progress elements. Cache their
  // DOM references once after route hydration, not on every progress event.
  let courseView:{whole:HTMLElement|null;count:HTMLElement|null;bar:HTMLElement|null;modules:Array<{lessons:string[];count:HTMLElement|null;track:HTMLElement|null;bar:HTMLElement|null}>}|undefined;
  let lastNavSearch: string | undefined, lastNavActive: string | undefined;
  const controls: Array<{done?: boolean; button: HTMLButtonElement; key: string; lang: LearningLanguage; chapter: boolean; applied: boolean; total: HTMLElement; map: HTMLAnchorElement; next: HTMLAnchorElement; note?: HTMLElement}> = [];
  const setText = (element: HTMLElement, text: string) => {
    if (element.textContent !== text) element.textContent = text;
  };
  const setAttr = (element: HTMLElement, name: string, value: string) => {
    if (element.getAttribute(name) !== value) element.setAttribute(name, value);
  };
  const setHidden = (element: HTMLElement, value: boolean) => {
    if (element.hidden !== value) element.hidden = value;
  };
  const setWidth = (element: HTMLElement, value: string) => {
    if (element.style.width !== value) element.style.width = value;
  };
  const refresh = () => {
    const completed = progress.completed();
    const whole = courseView?.whole;
    const courseDone = whole || controls.some(control => control.chapter)
      ? [...courseChapterIds].filter(id => completed.has('course:' + id)).length : 0;
    const active = progress.active();
    const hash=view.location.hash??'';
    const search = view.location.search+(hash.startsWith('#learning-context?')?hash:'');
    const navigationChanged = search !== lastNavSearch || active !== lastNavActive;
    const params = controls.length && navigationChanged ? readClientLinkState(view.location.search,hash.startsWith('#learning-context?')?hash:'').params : null;
    const origin = params?.get('learningRoute'), from = params?.get('learningFrom');
    for (const control of controls) {
      const {button,key,lang,chapter,applied,total,map,next,note}=control;
      const done = completed.has(key);
      const labels = learningLabels[lang];
      // Progress in another article must not rewrite unchanged controls.
      if (control.done !== done) {
        setText(button, done ? '✓ ' + (chapter ? labels.markedChapter : labels.markedArticle) : chapter ? labels.markChapter : applied ? labels.markApplied : labels.markArticle);
        setAttr(button, 'aria-pressed', String(done));
        setAttr(button, 'title', done ? labels.undo : '');
        button.classList.toggle('learning-button-done', done);
        if (chapter) button.closest('details.course-chapter')?.classList.toggle('course-chapter-completed', done);
        control.done = done;
      }
      setText(total, chapter ? courseDone + ' / ' + courseChapterIds.size : applied ? progress.appliedDone() + ' / ' + researchTopicSlugs.size : progress.totalDone() + ' / ' + learningUnitIds.size);
      // Destinations depend on the route entry context, not completion.
      if (navigationChanged) {
        const href = learningReturnHref(lang, key, active, origin, from);
        const continuation = learningContinueLink(lang,key,origin,from);
        setHidden(next, !continuation);
        if (continuation) {
          setAttr(next, 'href', continuation.href);
          setText(next, (continuation.last ? labels.routeOverview : labels.continueRoute) + ' →');
        } else next.removeAttribute('href');
        setAttr(map, 'href', href);
        setText(map, '← ' + (href.endsWith('#learning-routes') ? labels.map : labels.returnRoute));
      }
      if (applied && note) { setHidden(note, progress.persistent()); setText(note, labels.unavailable); }
    }
    lastNavSearch=search; lastNavActive=active;
    // Module summaries and overall course progress are read-only views of the same saved lesson IDs.
    courseView?.modules.forEach(({lessons,count,track,bar}) => {
      const done = lessons.filter(id=>completed.has('course:'+id)).length;
      if (count) { setText(count,done+' / '+lessons.length); setHidden(count,false); }
      if (track) setHidden(track,false);
      if (bar) setWidth(bar,(lessons.length ? done/lessons.length*100 : 0)+'%');
    });
    if (whole && courseView) {
      const done = courseDone;
      const {count,bar}=courseView;
      if (count) setText(count,done+' / '+courseChapterIds.size);
      if (bar) setWidth(bar,done/courseChapterIds.size*100+'%');
      setHidden(whole,false);
    }
  };
  function makeControl(lang: LearningLanguage, key: string, chapter: boolean, courseRouteLink?: HTMLAnchorElement, applied = false) {
    const l = learningLabels[lang];
    const block = document.createElement('div');
    block.className = chapter ? 'learning-mark learning-mark-chapter' : applied ? 'learning-mark learning-mark-applied' : 'learning-mark';
    const wrapper = applied ? document.createElement('div') : block;
    if (applied) { wrapper.className = 'learning-research-completion'; wrapper.append(block); }
    wrapper.setAttribute('data-learning-control', key);
    const header = document.createElement('div');
    header.className = 'learning-mark-heading';
    const text = document.createElement('span');
    text.className = 'learning-mark-label';
    text.textContent = chapter ? l.courseProgress : applied ? l.appliedTitle : l.articleTitle;
    const total = document.createElement('span');
    total.className = 'learning-mark-total';
    total.setAttribute('aria-live','polite');
    header.append(text,total);
    block.append(header);
    let note: HTMLElement | undefined;
    if (!chapter) {
      const sub = document.createElement('p');
      sub.className = 'learning-muted';
      sub.textContent = applied ? l.unavailable : l.articleSub;
      if (applied) sub.hidden = true;
      block.append(sub);
      note = sub;
    }
    const actions = document.createElement('div');
    actions.className = 'learning-mark-actions';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'learning-button';
    button.addEventListener('click', () => progress.toggle(key));
    actions.append(button);
    const map = courseRouteLink ?? document.createElement('a');
    if (!courseRouteLink) map.className = 'learning-button learning-map-link learning-button-secondary';
    // This control is inserted outside Angular's template lifecycle. Let the
    // ordinary same-tab href load a fresh document instead of navigating the
    // router outside Angular's zone, which could leave the old article visible.
    // The selected route and progress are already saved locally.
    map.href = learningReturnHref(lang, key, progress.active());
    block.append(actions);
    const next = document.createElement('a');
    next.className = 'course-return-link learning-route-next';
    next.hidden = true;
    next.setAttribute('data-learning-route-next','');
    controls.push({button,key,lang,chapter,applied,total,map,next,note});
    if (applied) {
      // Same layout and style as existing completion controls. Separate
      // primary mark from ordinary native links back to course and route.
      const nav = document.createElement('nav');
      nav.className = 'learning-study-return-nav';
      nav.setAttribute('aria-label', l.appliedNav);
      const course = document.createElement('a');
      course.className = 'course-return-link';
      map.className = 'course-return-link learning-map-link';
      course.href = courseProgramHref(lang);
      course.textContent = '← ' + l.courseReturn;
      nav.append(course,map,next);
      wrapper.append(nav);
    } else if (chapter && courseRouteLink?.parentElement) {
      courseRouteLink.parentElement.append(next);
    } else { actions.append(map,next); }
    return wrapper;
  }
  function render() {
    frame = 0;
    const match = /^\/(ru|uk|en)\/freestudying\/([a-z0-9-]+)\/?$/.exec(view!.location.pathname);
    const newPath = match ? match[0] : '';
    if (current === newPath && (!newPath || document.querySelector('[data-learning-control]'))) {refresh();return;}
    document.querySelectorAll('[data-learning-control],[data-learning-route-next]').forEach(node => node.remove());
    controls.length = 0;
    lastNavSearch=lastNavActive=undefined;
    courseView=undefined;
    current = newPath;
    if (!match) return;
    const lang = match[1] as LearningLanguage, slug = match[2];
    const article = document.querySelector<HTMLElement>('main[lang="' + lang + '"] article');
    if (!article) return;
    if (researchTopicSlugs.has(slug)) {
      const marker = makeControl(lang, 'article:' + slug, false, undefined, true);
      // The research article has six folded sections and may include author
      // links after practice; keep all of that content intact and put the
      // completion card immediately before the existing article navigation.
      article.after(marker);
    } else if (articleUnitSlugs.has(slug)) {
      const marker = makeControl(lang, 'article:' + slug, false);
      placeArticleCompletion(article, marker);
    } else if (slug === 'freeeducation') {
      const whole=document.querySelector<HTMLElement>('[data-course-progress]');
      courseView={whole,count:whole?.querySelector<HTMLElement>('[data-course-overall]')??null,bar:whole?.querySelector<HTMLElement>('[data-course-overall-bar]')??null,
       modules:[...document.querySelectorAll<HTMLElement>('[data-course-module]')].map(module=>({
        lessons:[...module.querySelectorAll<HTMLElement>('[data-course-part]')].map(part=>part.dataset['coursePart']!).filter(id=>courseChapterIds.has(id)),
        count:module.querySelector<HTMLElement>('[data-module-progress]'),track:module.querySelector<HTMLElement>('[data-module-track]'),bar:module.querySelector<HTMLElement>('[data-module-bar]')
       }))};
      const headings = Array.from(article.querySelectorAll<HTMLElement>('h2'));
      headings.forEach((heading,index) => {
        if (!courseChapterIds.has(heading.id)) return;
        const next = headings[index+1];
        // The course has a distinct 32-chapter progress card and two native
        // return links underneath it. The route destination follows the
        // selected route when that chapter belongs to it.
        const chapterBody = heading.closest('details.course-chapter')?.querySelector('.course-chapter-body');
        const chapterNav = chapterBody?.querySelector('.course-return-nav');
        const routeLink = chapterNav?.querySelector<HTMLAnchorElement>('[data-course-route-return]');
        const programLink = chapterNav?.querySelector<HTMLAnchorElement>('[data-course-program-return]');
        if (programLink) programLink.href = courseProgramHref(lang);
        const marker = makeControl(lang, 'course:' + heading.id, true, routeLink ?? undefined);
        if (chapterBody) {
          if (chapterNav) chapterNav.before(marker); else chapterBody.append(marker);
          return;
        }
        // The course chapters are sequential headings; the marker goes after the
        // existing explanation and self-check, before the next chapter.
        if (next && heading.parentElement === next.parentElement) next.before(marker);
        else if (next) {
          let position: HTMLElement = next;
          while (position.parentElement && position.parentElement !== heading.parentElement && position.parentElement !== article) position = position.parentElement;
          if (position.parentElement === heading.parentElement) position.before(marker); else heading.parentElement?.append(marker);
        } else heading.parentElement?.append(marker);
      });
    }
    refresh();
  }
  const schedule = () => {
    if (frame) view.cancelAnimationFrame(frame);
    frame = view.requestAnimationFrame(() => {frame = view.requestAnimationFrame(render);});
  };
  const nav = router.events.subscribe(event => {if (event instanceof NavigationEnd) schedule();});
  const unsub = progress.subscribe(refresh);
  schedule();
  return () => {nav.unsubscribe();unsub();if(frame)view.cancelAnimationFrame(frame);};
}
