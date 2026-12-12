import { Router } from '@angular/router';
import { EMPTY } from 'rxjs';
import { translatedFragment } from './library-fragments';
import { ServLangueageService } from './serv-langueage.service';
import { PageNotFoundComponent } from '../page-not-found/page-not-found.component';

describe('Localized links', () => {
  it('uses the path for the form language and the 404 return link', () => {
    const source = { url: '/', events: EMPTY };
    const router = source as unknown as Router;
    const language = new ServLangueageService(router);
    const page = new PageNotFoundComponent(router);
    for (const [lang, code, home] of [['ru', 2, '/ru/main'], ['en', 3, '/en/main'], ['uk', 1, '/']] as const) {
      source.url = '/' + lang + '?utm_source=qa#contact';
      expect(language.getLanguageCode()).toBe(code);
      source.url = '/' + lang + '/missing?from=/ru';
      expect(page.homePath).toBe(home);
    }
  });

  it('translates the question anchor in both directions and keeps shared IDs', () => {
    const ru = 'question-p001-s06';
    const en = 'question-en-trading-for-beginners-06';
    for (const lang of ['ru', 'uk']) {
      expect(translatedFragment(ru, lang, 'en')).toBe(en);
      expect(translatedFragment(en, 'en', lang)).toBe(ru);
    }
    expect(translatedFragment(ru, 'ru', 'uk')).toBe(ru);
    expect(translatedFragment('topic-03', 'uk', 'en')).toBe('topic-03');
    expect(translatedFragment(null, 'uk', 'en')).toBeUndefined();
  });

  it('falls back to a shared section or clears an unavailable anchor', () => {
    expect(translatedFragment('question-en-order-types-02', 'en', 'ru')).toBe('topic-order-types');
    expect(translatedFragment('topic-intro', 'en', 'uk', '/en/freestudying/defi')).toBeUndefined();
    expect(translatedFragment('topic-intro', 'en', 'ru', '/en/freestudying/forex-guide?utm_source=qa#topic-intro')).toBe('topic-intro');
    expect(translatedFragment('question-unknown', 'ru', 'en')).toBeUndefined();
  });
});
