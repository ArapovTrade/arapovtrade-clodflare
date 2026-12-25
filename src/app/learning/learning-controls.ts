import { Router, NavigationEnd } from '@angular/router';
import { LearningProgressService } from './learning-progress.service';
import { articleUnitSlugs, courseChapterIds, learningUnitIds, LearningLanguage } from './learning-routes.data';
import { learningLabels } from './learning-labels';

/** Browser-only progressive enhancement. The original articles and course HTML remain unchanged. */
export function installLearningControls(document: Document, router: Router, progress: LearningProgressService): () => void {
  const view = document.defaultView;
  if (!view) return () => {};
  let frame = 0;
  let current = '';
  const controls: Array<{button: HTMLButtonElement; key: string; lang: LearningLanguage; chapter: boolean; total: HTMLElement}> = [];
  const refresh = () => {
    for (const {button,key,lang,chapter,total} of controls) {
      const done = progress.completed().has(key);
      const labels = learningLabels[lang];
      button.textContent = done ? '✓ ' + (chapter ? labels.markedChapter : labels.markedArticle) : chapter ? labels.markChapter : labels.markArticle;
      button.setAttribute('aria-pressed', String(done));
      button.title = done ? labels.undo : '';
      button.classList.toggle('learning-button-done', done);
      total.textContent = progress.totalDone() + ' / ' + learningUnitIds.size;
    }
  };
  function makeControl(lang: LearningLanguage, key: string, chapter: boolean) {
    const l = learningLabels[lang];
    const block = document.createElement('div');
    block.className = chapter ? 'learning-mark learning-mark-chapter' : 'learning-mark';
    block.setAttribute('data-learning-control', key);
    const header = document.createElement('div');
    header.className = 'learning-mark-heading';
    const text = document.createElement('span');
    text.className = 'learning-mark-label';
    text.textContent = chapter ? l.progress : l.articleTitle;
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
    if (!chapter) {
      const map = document.createElement('a');
      map.href = '/' + lang + '/freestudying/library-knowledge-map#learning-routes';
      map.className = 'learning-map-link';
      map.textContent = l.map + ' →';
      actions.append(map);
    }
    block.append(actions);
    controls.push({button,key,lang,chapter,total});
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
      article.after(makeControl(lang, 'article:' + slug, false));
    } else if (slug === 'freeeducation') {
      const headings = Array.from(article.querySelectorAll<HTMLElement>('h2'));
      headings.forEach((heading,index) => {
        if (!courseChapterIds.has(heading.id)) return;
        const next = headings[index+1];
        const marker = makeControl(lang, 'course:' + heading.id, true);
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
