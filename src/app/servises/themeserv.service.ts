import { DOCUMENT } from '@angular/common';
import { afterNextRender, Inject, Injectable, Injector, NgZone } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { BehaviorSubject, first, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ThemeservService {
  private readonly theme = new BehaviorSubject(false);
  private restoringDark = false;

  constructor(@Inject(DOCUMENT) private readonly document: Document, injector?: Injector) {
    if (!this.readTheme()) return;
    if (!injector || injector.get(Router).navigated) {
      this.theme.next(true);
      return;
    }

    // Hydrate the light server markup before switching the routed header to dark.
    this.restoringDark = true;
    injector.get(Router).events.pipe(first(event => event instanceof NavigationEnd)).subscribe(() => {
      afterNextRender(() => {
        if (!this.restoringDark) return;
        this.restoringDark = false;
        injector.get(NgZone).run(() => this.theme.next(true));
      }, { injector });
    });
  }

  getTheme(): Observable<boolean> {
    return this.theme.asObservable();
  }

  setTheme(isDark: boolean): void {
    if (!this.restoringDark && this.theme.value === isDark) return;
    this.restoringDark = false;

    try {
      // Preserve existing preferences: the saved value names the opposite theme.
      this.document.defaultView?.localStorage.setItem('theme', isDark ? 'light' : 'dark');
    } catch {
      // Storage may be blocked or full. Switching still works for this session.
    }
    this.theme.next(isDark);
  }

  private readTheme(): boolean {
    try {
      return this.document.defaultView?.localStorage.getItem('theme') === 'light';
    } catch {
      return false;
    }
  }
}
