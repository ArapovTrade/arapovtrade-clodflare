
import { afterNextRender, inject, Injector, DOCUMENT } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';

export function normalizeLibrarySearch(value: string): string {
  return value.toLowerCase().replace(/ё/g, 'е').replace(/[‘’ʼ`]/g, "'").replace(/[-‐‑‒–—−]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Catalogue titles are static within a local route. Normalize them only on
 * its first search, and retain the original order and result limit. */
export function createLibraryTitleSearch<T extends {title:string}>(entries:readonly T[]) {
  let normalized: string[] | undefined;
  return (query:string, limit:number):T[] => {
    const needle=normalizeLibrarySearch(query);
    normalized??=entries.map(entry=>normalizeLibrarySearch(entry.title));
    if(!Number.isInteger(limit)||limit<0) return entries.filter((_,i)=>normalized![i].includes(needle)).slice(0,limit);
    const result:T[]=[];
    for(let i=0;i<entries.length&&result.length<limit;i++){
      if(normalized[i].includes(needle)) result.push(entries[i]);
    }
    return result;
  };
}

export interface LibraryPosition {
  page: number;
  top: number;
  query: string;
  searchOpen: boolean;
}

/** Old history entries have only page/top. Ignore malformed entry state. */
export function readLibraryPosition(value: unknown): LibraryPosition | undefined {
  if (!value || typeof value !== 'object') return;
  const position = value as Partial<LibraryPosition>;
  if (!Number.isInteger(position.page) || position.page! < 0 ||
      !Number.isFinite(position.top) || position.top! < 0) return;
  return {
    page: position.page!,
    top: position.top!,
    query: typeof position.query === 'string' ? position.query : '',
    searchOpen: position.searchOpen === true,
  };
}

/** Keep the reader's page, scroll and catalogue search state on this history entry. */
export function injectLibraryPosition(snapshot: () => Omit<LibraryPosition, 'top'>) {
  const view = inject(DOCUMENT).defaultView;
  const router = inject(Router);
  const injector = inject(Injector);

  router.events.pipe(takeUntilDestroyed()).subscribe(event => {
    // On Back/Forward the browser has already moved to the destination entry.
    if (!view || !(event instanceof NavigationStart) || event.navigationTrigger !== 'imperative') return;
    const libraryPosition = { ...snapshot(), top: view.scrollY };
    view.history.replaceState({ ...view.history.state, libraryPosition }, '');
  });

  return (): LibraryPosition | undefined => {
    const navigation = router.getCurrentNavigation() ?? router.lastSuccessfulNavigation();
    if (!view || navigation?.trigger !== 'popstate') return;
    const position = readLibraryPosition(view.history.state?.libraryPosition);
    if (!position) return;
    afterNextRender(() => {
      view.scrollTo({ top: position.top, behavior: 'instant' });
    }, { injector });
    return position;
  };
}
