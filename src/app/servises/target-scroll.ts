
import { AfterRenderRef, Injectable, Injector, afterNextRender, inject, DOCUMENT } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { suppressPracticeReloadAnchor } from '../practice/practice-view-state';
import { libraryGroupFromFragment } from './library-groups';
import { readLibraryPosition } from './library-catalog';

@Injectable({ providedIn: 'root' })
class TargetScroll {
  private readonly document = inject(DOCUMENT);
  private pending?: AfterRenderRef;
  private waitingForFonts?: AbortController;

  show(id: string, offset: number | undefined, injector: Injector) {
    // The library shell and the nested FAQ both receive the same fragment.
    // Keep the last request, preserving the previous callback order.
    this.waitingForFonts?.abort();
    this.pending?.destroy();
    if (suppressPracticeReloadAnchor(this.document,id)) return;
    this.pending = afterNextRender(() => {
      this.pending = undefined;
      const target = this.document.getElementById(id);
      const view = this.document.defaultView;
      if (!target || !view) return;
      // Reveal the native article accordion before measuring a deep link.
      const fold = target.closest<HTMLDetailsElement>('details.article-fold-section');
      if (fold) fold.open = true;
      // A FAQ deep link must open the containing topic and the exact question,
      // including older localized question-heading IDs.
      const faqTopic = target.closest('.faq-reading-topic')?.querySelector<HTMLDetailsElement>(':scope > details.faq-topic-disclosure');
      if (faqTopic) faqTopic.open = true;
      const faqQuestion = target.closest('.faq-item')?.querySelector<HTMLDetailsElement>(':scope > details.faq-question-disclosure');
      if (faqQuestion) faqQuestion.open = true;
      if (offset === undefined) {
        // A large change in document height or a quick Back can cancel a
        // smooth scroll. Position the results as soon as the list is rendered.
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
        return;
      }

      // Measuring the new text starts any font loads needed after a language
      // switch, even if the original document finished loading long ago.
      const measure = () => target.getBoundingClientRect().top + view.scrollY - offset;
      const top = measure();
      const hash = view.location.hash;
      if (hash !== '#' + id || this.document.fonts?.status !== 'loading') {
        view.scrollTo({ top, behavior: 'smooth' });
        return;
      }
      // Do not take the scroll back from someone who has already moved on.
      const wait = this.waitingForFonts = new AbortController();
      const cancel = () => wait.abort();
      for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
        view.addEventListener(type, cancel, { passive: true, signal: wait.signal });
      }
      void this.document.fonts.ready.then(() => {
        const active = !wait.signal.aborted && target.isConnected && view.location.hash === hash;
        wait.abort();
        if (this.waitingForFonts === wait) this.waitingForFonts = undefined;
        if (active) view.scrollTo({ top: measure(), behavior: 'smooth' });
      });
    }, { injector });
  }
}

/** On a Back/Forward return, the catalogue's exact saved scroll wins over its category anchor. */
export function restoreCatalogueHistoryAnchor(path: string, id: string, trigger: string | undefined, state: unknown): boolean {
  return trigger === 'popstate' && /^\/(?:ru|uk|en)\/freestudying\/?$/.test(path) &&
    !!libraryGroupFromFragment(id) && !!readLibraryPosition(state);
}

/** The component injector cancels its pending work on destroy. No DOM reads during SSR. */
export function injectTargetScroll(offset?: number) {
  const injector = inject(Injector);
  const scroll = inject(TargetScroll);
  const router = inject(Router);
  const route = inject(ActivatedRoute);
  const view = inject(DOCUMENT).defaultView;

  return (id: string, event?: MouseEvent) => {
    if (event) {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // A new fragment is handled by the route subscription. A repeated click emits nothing.
      if (route.snapshot.fragment !== id) {
        void router.navigate([], { fragment: id, queryParamsHandling: 'preserve' });
        return;
      }
    }
    const trigger = (router.getCurrentNavigation() ?? router.lastSuccessfulNavigation())?.trigger;
    if (!event && view && restoreCatalogueHistoryAnchor(view.location.pathname, id, trigger, view.history.state?.libraryPosition)) return;
    scroll.show(id, offset, injector);
  };
}
