import { Injectable, Injector, inject } from '@angular/core';
import { PreloadingStrategy, Route, RouterPreloader } from '@angular/router';
import { EMPTY, Observable, catchError, defer, finalize } from 'rxjs';

interface ConnectionHints {
  saveData?: boolean;
  effectiveType?: string;
}

// The language switcher offers the same page in each locale. Route segments
// identify the section and the article or book within that section.
@Injectable({ providedIn: 'root' })
export class LanguagePreload implements PreloadingStrategy {
  private readonly injector = inject(Injector);
  private targets?: Set<string>;

  prepare(paths: string[], network?: ConnectionHints): void {
    if (this.targets || !paths.length || network?.saveData ||
        network?.effectiveType === 'slow-2g' || network?.effectiveType === '2g') return;

    const targets = new Set<string>();
    for (const path of paths) {
      if (path === '/') {
        targets.add('/');
        continue;
      }
      const [language, section, page] = path.slice(1).split('/');
      if (!['uk', 'ru', 'en'].includes(language)) continue;
      targets.add(language);
      targets.add(section ?? '');
      if (page) targets.add(page);
      else if (section) targets.add(section + '/');
    }
    if (!targets.size) return;
    this.targets = targets;
    // Invoke the router only on demand. Its loader shares outstanding requests
    // with a real navigation and remembers routes already loaded in this tab.
    this.injector.get(RouterPreloader).preload()
      .pipe(finalize(() => this.targets = undefined))
      .subscribe();
  }

  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    // The site root, author pages and catalogue all use an empty route path.
    const key = route.data?.['preloadKey'] ?? (route.path === '' && route.loadComponent ? '/' : route.path);
    if (key === undefined || !this.targets?.has(key)) return EMPTY;
    return defer(load).pipe(catchError(() => EMPTY));
  }
}
