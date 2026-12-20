import { afterNextRender, inject, Injector } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest, distinctUntilChanged, map } from 'rxjs';
import { findLibraryGroup } from './library-groups';

export function injectLibraryFilter(language: 'uk' | 'ru' | 'en') {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const injector = inject(Injector);

  const selected$ = route.queryParamMap.pipe(
    map(params => {
      const value = params.get('group');
      const group = findLibraryGroup(value);
      if (group && value !== group.slug) {
        // Finish the initial navigation before replacing a bookmarked label in place.
        afterNextRender(() => {
          if (route.snapshot.queryParamMap.get('group') !== value) return;
          void router.navigate([], {
            relativeTo: route,
            queryParams: { group: group.slug },
            queryParamsHandling: 'merge',
            preserveFragment: true,
            replaceUrl: true,
          });
        }, { injector });
      }
      return group?.[language];
    }),
    distinctUntilChanged(),
  );

  function onGroupChange(event: Event) {
    const group = findLibraryGroup((event.target as HTMLInputElement).value);
    if (!group) return;
    const current = findLibraryGroup(route.snapshot.queryParamMap.get('group'));
    void router.navigate([], {
      relativeTo: route,
      queryParams: { group: current === group ? null : group.slug },
      queryParamsHandling: 'merge',
    });
  }

  // Changing only the page in the URL does not emit a new category.
  const selection$ = combineLatest([selected$, route.fragment]);
  return { selected$, selection$, onGroupChange };
}
