import { Router, NavigationEnd } from '@angular/router';
import { LearningProgressService } from './learning-progress.service';
import { allRouteTokens, articleUnitSlugs, courseChapterIds, learningUnitIds, LearningLanguage, learningRoutes, unitKey } from './learning-routes.data';
import { learningLabels } from './learning-labels';

export function courseProgramHref(lang: LearningLanguage): string {
  return '/' + lang + '/freestudying/freeeducation#course-contents';
}

export function learningReturnHref(lang: LearningLanguage, key: string, active: string): string {
  const route = learningRoutes.find(item => item.id === active);
  const fragment = route && allRouteTokens(route).some(token => unitKey(token) === key)
    ? 'learning-route-' + route.id : 'learning-routes';
  return '/' + lang + '/freestudying/library-knowledge-map#' + fragment;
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

/** Explicit article-end practices take precedence over the legacy pre-FAQ marker. */
export function placeArticleCompletion(article: HTMLElement, marker: HTMLElement): void {
  const practice = article.querySelector<HTMLElement>(':scope > [data-article-completion-practice]');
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
  const controls: Array<{button: HTMLButtonElement; key: string; lang: LearningLanguage; chapter: boolean; total: HTMLElement; map: HTMLAnchorElement}> = [];
  const refresh = () => {
    for (const {button,key,lang,chapter,total,map} of controls) {
      const done = progress.completed().has(key);
      const labels = learningLabels[lang];
      button.textContent = done ? '✓ ' + (chapter ? labels.markedChapter : labels.markedArticle) : chapter ? labels.markChapter : labels.markArticle;
      button.setAttribute('aria-pressed', String(done));
      button.title = done ? labels.undo : '';
      button.classList.toggle('learning-button-done', done);
      total.textContent = chapter ? [...courseChapterIds].filter(id => progress.completed().has('course:' + id)).length + ' / ' + courseChapterIds.size : progress.totalDone() + ' / ' + learningUnitIds.size;
      if (chapter) {
        button.closest('details.course-chapter')?.classList.toggle('course-chapter-completed', done);
      }
      const href = learningReturnHref(lang, key, progress.active());
      map.href = href;
      map.textContent = '← ' + (href.endsWith('#learning-routes') ? labels.map : labels.returnRoute);
    }
    // Module summaries and overall course progress are read-only views of the same saved lesson IDs.
    document.querySelectorAll<HTMLElement>('[data-course-module]').forEach(module => {
      const lessons = [...module.querySelectorAll<HTMLElement>('[data-course-part]')].map(part=>part.dataset["coursePart"]!).filter(id=>courseChapterIds.has(id));
      const done = lessons.filter(id=>progress.completed().has('course:'+id)).length;
      const count = module.querySelector<HTMLElement>('[data-module-progress]');
      const track = module.querySelector<HTMLElement>('[data-module-track]');
      const bar = module.querySelector<HTMLElement>('[data-module-bar]');
      if (count) { count.textContent=done+' / '+lessons.length; count.hidden=false; }
      if (track) track.hidden=false;
      if (bar) bar.style.width=(lessons.length ? done/lessons.length*100 : 0)+'%';
    });
    const whole = document.querySelector<HTMLElement>('[data-course-progress]');
    if (whole) {
      const done = [...courseChapterIds].filter(id=>progress.completed().has('course:'+id)).length;
      const count = whole.querySelector<HTMLElement>('[data-course-overall]');
      const bar = whole.querySelector<HTMLElement>('[data-course-overall-bar]');
      if (count) count.textContent=done+' / '+courseChapterIds.size;
      if (bar) bar.style.width=done/courseChapterIds.size*100+'%';
      whole.hidden=false;
    }
  };
  function makeControl(lang: LearningLanguage, key: string, chapter: boolean, courseRouteLink?: HTMLAnchorElement) {
    const l = learningLabels[lang];
    const block = document.createElement('div');
    block.className = chapter ? 'learning-mark learning-mark-chapter' : 'learning-mark';
    block.setAttribute('data-learning-control', key);
    const header = document.createElement('div');
    header.className = 'learning-mark-heading';
    const text = document.createElement('span');
    text.className = 'learning-mark-label';
    text.textContent = chapter ? l.courseProgress : l.articleTitle;
    const total = document.createElement('span');
    total.className = 'learning-mark-total';
    total.setAttribute('aria-live','polite');
    header.append(text,total);
    block.append(header);
    if (!chapter) {
      const sub = document.createElement('p');
      sub.className = 'learning-muted';
      sub.textContent = l.articleSub;
      block.append(sub);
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
    controls.push({button,key,lang,chapter,total,map});
    if (!chapter || !courseRouteLink) actions.append(map);
    return block;
  }
  function render() {
    frame = 0;
    const match = /^\/(ru|uk|en)\/freestudying\/([a-z0-9-]+)\/?$/.exec(view!.location.pathname);
    const newPath = match ? match[0] : '';
    if (current === newPath && (!newPath || document.querySelector('[data-learning-control]'))) {refresh();return;}
    document.querySelectorAll('[data-learning-control]').forEach(node => node.remove());
    controls.length = 0;
    current = newPath;
    if (!match) return;
    const lang = match[1] as LearningLanguage, slug = match[2];
    const article = document.querySelector<HTMLElement>('main[lang="' + lang + '"] article');
    if (!article) return;
    if (articleUnitSlugs.has(slug)) {
      const marker = makeControl(lang, 'article:' + slug, false);
      placeArticleCompletion(article, marker);
    } else if (slug === 'freeeducation') {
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
