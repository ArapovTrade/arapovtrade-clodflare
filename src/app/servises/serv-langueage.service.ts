import { Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { filter } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ServLangueageService {
  private languageCodeSubject = new BehaviorSubject<number>(3); // Початкове значення
  languageCode$ = this.languageCodeSubject.asObservable();

  constructor(private router: Router) {
    // Підписка на події маршрутизації
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd => event instanceof NavigationEnd
        ) // Вказуємо тип через type predicate
      )
      .subscribe((event: NavigationEnd) => {
        const code = this.detectLanguageCode();
        this.languageCodeSubject.next(code);
      });

    // Початкова перевірка
    const initialCode = this.detectLanguageCode();
    this.languageCodeSubject.next(initialCode);
  }

  private detectLanguageCode(): number {
    const langSegment = this.router.url.split(/[?#]/, 1)[0].split('/')[1];
    return langSegment === 'ru' ? 2 : langSegment === 'en' ? 3 : 1;
  }

  getLanguageCode(): number {
    return this.detectLanguageCode();
  }
}
