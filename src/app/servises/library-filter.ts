import { afterNextRender, inject, Injector } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest, distinctUntilChanged, map } from 'rxjs';
import { findLibraryGroup, libraryGroupFragment, libraryGroupFromFragment } from './library-groups';

export function injectLibraryFilter(language: 'uk' | 'ru' | 'en') {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const injector = inject(Injector);

  const selection$ = combineLatest([route.queryParamMap, route.fragment]).pipe(
    map(([params, fragment]) => {
      const value = params.get('group');
      const fragmentGroup = libraryGroupFromFragment(fragment);
      const group = fragmentGroup ?? findLibraryGroup(value);
      if (!fragmentGroup && group && value !== group.slug) {
        // Keep every existing bookmarked query URL working, including localized labels.
        afterNextRender(() => {
          if (route.snapshot.queryParamMap.get('group') !== value ||
              libraryGroupFromFragment(route.snapshot.fragment)) return;
          void router.navigate([], {
            relativeTo: route,
            queryParams: { group: group.slug },
            queryParamsHandling: 'merge',
            preserveFragment: true,
            replaceUrl: true,
          });
        }, { injector });
      }
      // A category fragment is a filter selection, not a catalogue page number.
      return [group?.[language], fragmentGroup ? null : fragment] as const;
    }),
    distinctUntilChanged((a, b) => a[0] === b[0] && a[1] === b[1]),
  );
  const selected$ = selection$.pipe(map(([group]) => group), distinctUntilChanged());

  function onGroupChange(event: Event) {
    const group = findLibraryGroup((event.target as HTMLInputElement).value);
    if (!group) return;
    const current = libraryGroupFromFragment(route.snapshot.fragment) ??
      findLibraryGroup(route.snapshot.queryParamMap.get('group'));
    void router.navigate([], {
      relativeTo: route,
      queryParams: { group: null },
      queryParamsHandling: 'merge',
      fragment: current === group ? undefined : libraryGroupFragment(group.slug),
    });
  }

  return { selected$, selection$, onGroupChange };
}
