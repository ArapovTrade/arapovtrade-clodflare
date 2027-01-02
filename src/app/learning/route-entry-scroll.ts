import { readClientLinkState } from '../servises/client-link-state';
import { NavigationEnd, Router } from '@angular/router';
import { articleUnitSlugs, learningRoutes, researchTopicSlugs } from './learning-runtime-index.data';

const routeIds = new Set(learningRoutes.map(route => route.id));

/** Only unfragmented entry into an actual lesson from a selected route.
 * Explicit section anchors and ordinary browsing keep their existing behavior. */
export function routeEntryMaterial(path: string, search: string, hash: string): { lang: string; slug: string } | null {
  const state=readClientLinkState(search,hash);
  if (hash && state.anchor!=='learning-context') return null;
  const match = /^\/(ru|uk|en)\/freestudying\/([a-z0-9-]+)\/?$/.exec(path);
  if (!match) return null;
  const [, lang, slug] = match;
  if (!articleUnitSlugs.has(slug) && !researchTopicSlugs.has(slug)) return null;
  const params = state.params;
  const from = params.get('learningFrom');
  if (!routeIds.has(params.get('learningRoute') ?? '') ||
      (from !== 'route' && from !== 'route-research' && from !== 'practice')) return null;
  return { lang, slug };
}

export function shouldAlignRouteEntry(trigger: string | undefined, initial: boolean, navigationType?: string, scrollY = 0): boolean {
  if (trigger === 'popstate' || trigger === 'hashchange') return false;
  if (initial && (navigationType === 'reload' || navigationType === 'back_forward' || scrollY > 24)) return false;
  return true;
}

/** The decorative article cover is not the lesson. A selected-route entry
 * starts at the real heading, only after the lazy article has hydrated.
 * No global listeners outside the library, no scroll on Back or explicit anchors. */
export function installRouteEntryScroll(document: Document, router: Router): () => void {
  const view = document.defaultView;
  if (!view) return () => {};
  let frame = 0;
  let pending: AbortController | undefined;
  const cancel = () => {
    if (frame) view.cancelAnimationFrame(frame);
    frame = 0;
    pending?.abort();
    pending = undefined;
  };
  const schedule = (initial: boolean, trigger?: string) => {
    cancel();
    const { pathname, search, hash } = view.location;
    const material = routeEntryMaterial(pathname, search, hash);
    const navigationType = initial ? (view.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type : undefined;
    if (!material || !shouldAlignRouteEntry(trigger, initial, navigationType, view.scrollY)) return;
    const signal = pending = new AbortController();
    const stop = () => cancel();
    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      view.addEventListener(type, stop, { passive: true, signal: signal.signal });
    }
    const stillHere = () => !signal.signal.aborted && view.location.pathname === pathname &&
      view.location.search === search && view.location.hash === hash;
    frame = view.requestAnimationFrame(() => {
      frame = view.requestAnimationFrame(() => {
        frame = 0;
        if (!stillHere()) return;
        const heading = document.querySelector<HTMLElement>('main[lang="' + material.lang + '"] h1');
        if (!heading) { cancel(); return; }
        const align = () => {
          if (!stillHere() || !heading.isConnected) return;
          const header = document.querySelector<HTMLElement>('.header-new_block');
          const offset = (header?.getBoundingClientRect().height || 0) + 16;
          const y = Math.max(0, heading.getBoundingClientRect().top + view.scrollY - offset);
          if (Math.abs(y - view.scrollY) > 2) view.scrollTo({ top: y, behavior: 'instant' });
        };
        align();
        // Font swaps or the fixed header may slightly change the measured
        // offset. Do not steal the customer's scroll position after interaction.
        if (document.fonts?.status === 'loading') {
          void document.fonts.ready.then(() => {
            if (stillHere()) align();
            signal.abort();
            if (pending === signal) pending = undefined;
          });
        } else {
          signal.abort();
          if (pending === signal) pending = undefined;
        }
      });
    });
  };
  const navigation = router.events.subscribe(event => {
    if (event instanceof NavigationEnd) schedule(false, (router.getCurrentNavigation() ?? router.lastSuccessfulNavigation())?.trigger);
  });
  const last = router.lastSuccessfulNavigation();
  schedule(!last || last.id === 1, last?.trigger);
  return () => { cancel(); navigation.unsubscribe(); };
}
