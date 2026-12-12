import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ThemeservService {
  private readonly theme: BehaviorSubject<boolean>;

  constructor(@Inject(DOCUMENT) private readonly document: Document) {
    this.theme = new BehaviorSubject(this.readTheme());
  }

  getTheme(): Observable<boolean> {
    return this.theme.asObservable();
  }

  setTheme(isDark: boolean): void {
    if (this.theme.value === isDark) return;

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
