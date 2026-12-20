import { DOCUMENT } from '@angular/common';
import { afterNextRender, inject, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';

export function normalizeLibrarySearch(value: string): string {
  return value.trim().toLowerCase().replace(/ё/g, 'е').replace(/[‘’ʼ`]/g, "'").replace(/\s+/g, ' ');
}

/** Keep the reader's place on this history entry including the scroll offset within a page. */
export function injectLibraryPosition(currentPage: () => number) {
  const view = inject(DOCUMENT).defaultView;
  const router = inject(Router);
  const injector = inject(Injector);

  router.events.pipe(takeUntilDestroyed()).subscribe(event => {
    // On Back/Forward the browser has already moved to the destination entry.
    if (!view || !(event instanceof NavigationStart) || event.navigationTrigger !== 'imperative') return;
    const libraryPosition = { page: currentPage(), top: view.scrollY };
    view.history.replaceState({ ...view.history.state, libraryPosition }, '');
  });

  return (): number | undefined => {
    const navigation = router.getCurrentNavigation() ?? router.lastSuccessfulNavigation;
    if (!view || navigation?.trigger !== 'popstate') return;
    const position = view.history.state?.libraryPosition;
    if (!Number.isInteger(position?.page) || position.page < 0 || !Number.isFinite(position.top)) return;
    afterNextRender(() => {
      view.scrollTo({ top: position.top, behavior: 'instant' });
    }, { injector });
    return position.page;
  };
}
