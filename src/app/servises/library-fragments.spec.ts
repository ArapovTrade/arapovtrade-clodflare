import { Router } from '@angular/router';
import { EMPTY } from 'rxjs';
import { currentLibraryFragment, isReplayFragment, libraryPageIndex, translatedFragment } from './library-fragments';
import { ServLangueageService } from './serv-langueage.service';
import { PageNotFoundComponent } from '../page-not-found/page-not-found.component';

describe('Localized links', () => {
  it('reserves numbered catalogue fragments and keeps article anchors separate', () => {
    expect(libraryPageIndex('page-1')).toBe(0);
    expect(libraryPageIndex('page-2')).toBe(1);
    for (const fragment of [null, 'topic-04', 'idea-nBMOEkCz', 'page-0', 'page-2-notes']) {
      expect(libraryPageIndex(fragment)).toBeUndefined();
    }
  });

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

  it('keeps the current review when the archive updates its own history', () => {
    const pathname = '/ru/freestudying/arapov-tradingview-ideas-6-years';
    expect(currentLibraryFragment({ pathname, hash: '#idea-nBMOEkCz' }, 'idea-fLPC3ZAS')).toBe('idea-nBMOEkCz');
    expect(currentLibraryFragment({ pathname, hash: '' }, 'idea-fLPC3ZAS')).toBeNull();
    expect(currentLibraryFragment(null, 'topic-03')).toBe('topic-03');
  });

  it('uses the actual selected learning route or workshop fragment after history changes and reload', () => {
    for (const lang of ['ru', 'uk', 'en']) {
      const map = '/' + lang + '/freestudying/library-knowledge-map';
      const workshop = '/' + lang + '/freestudying/trading-practice';
      expect(currentLibraryFragment({ pathname: map, hash: '#learning-route-price' }, 'learning-route-beginner')).toBe('learning-route-price');
      expect(currentLibraryFragment({ pathname: workshop, hash: '#practice-topic-price' }, 'practice-topic-beginner')).toBe('practice-topic-price');
      expect(currentLibraryFragment({ pathname: workshop, hash: '#practice-topic-price' }, null)).toBe('practice-topic-price');
      expect(currentLibraryFragment({ pathname: workshop, hash: '#practice-catalog-group-risk' }, null)).toBe('practice-catalog-group-risk');
      expect(currentLibraryFragment({ pathname: workshop + '/', hash: '#practice-free-analysis' }, null)).toBe('practice-free-analysis');
      expect(currentLibraryFragment({ pathname: workshop, hash: '#practice-deal-builder' }, null)).toBe('practice-deal-builder');
      expect(translatedFragment('practice-deal-builder',lang,lang==='en'?'ru':'en')).toBe('practice-deal-builder');
      expect(isReplayFragment('practice-deal-builder')).toBeTrue();
      expect(currentLibraryFragment({pathname:workshop,hash:'#practice-signal-lab'},null)).toBe('practice-signal-lab');
      expect(translatedFragment('practice-signal-lab',lang,lang==='en'?'ru':'en')).toBe('practice-signal-lab');
      expect(currentLibraryFragment({pathname:workshop,hash:'#practice-ai-trading'},null)).toBe('practice-ai-trading');
      expect(translatedFragment('practice-ai-trading',lang,lang==='en'?'ru':'en')).toBe('practice-ai-trading');
      for(const id of ['practice-bot-backtest','practice-averaging-backtest']){expect(currentLibraryFragment({pathname:workshop,hash:'#'+id},null)).toBe(id);expect(translatedFragment(id,lang,lang==='en'?'ru':'en')).toBe(id);}
      expect(currentLibraryFragment({ pathname: workshop, hash: '' }, 'practice-topic-price')).toBeNull();
      expect(currentLibraryFragment({ pathname: map, hash: '' }, 'learning-route-price')).toBeNull();
      expect(currentLibraryFragment({ pathname: workshop, hash: '#invalid/fragment' }, 'practice-topic-price')).toBeNull();
    }
  });

  it('uses the actual chapter or module after the course changes its fragment natively', () => {
    for (const lang of ['ru', 'uk', 'en']) {
      const path = '/' + lang + '/freestudying/freeeducation';
      for (const fragment of ['pcl', 'course-module-technical', 'course-practice-priority']) {
        expect(currentLibraryFragment({ pathname:path, hash:'#'+fragment }, 'terminal')).toBe(fragment);
        expect(currentLibraryFragment({ pathname:path+'/', hash:'#'+fragment }, null)).toBe(fragment);
        expect(translatedFragment(fragment, lang, lang==='en'?'ru':'en', path)).toBe(fragment);
      }
      expect(currentLibraryFragment({ pathname:path, hash:'' }, 'terminal')).toBeNull();
      expect(currentLibraryFragment({ pathname:path, hash:'#invalid/fragment' }, 'terminal')).toBeNull();
    }
  });

  it('does not override Angular fragments on FAQ or unrelated articles', () => {
    const location = { pathname: '/ru/freestudying/trading-faq-getting-started', hash: '#question-f004' };
    const fragment = currentLibraryFragment(location, 'question-p001-s06');
    expect(fragment).toBe('question-p001-s06');
    expect(translatedFragment(fragment, 'ru', 'en')).toBe('question-en-trading-for-beginners-06');
    expect(currentLibraryFragment({ pathname: '/ru/freestudying/chart-reading', hash: '#topic-02' }, 'topic-03')).toBe('topic-03');
    expect(currentLibraryFragment({ pathname: '/ru/freestudying/trading-practice-extra', hash: '#practice-topic-price' }, 'topic-04')).toBe('topic-04');
  });

  it('distinguishes shared questions from similar numbering', () => {
    expect(translatedFragment('question-f004', 'uk', 'en')).toBe('question-en-f004');
    expect(translatedFragment('question-en-n010', 'en', 'ru')).toBe('question-n010');
    expect(translatedFragment('question-p025-s05', 'uk', 'en')).toBe('topic-fibonacci-levels');
    expect(translatedFragment('question-p007-s08', 'uk', 'en')).toBe('question-en-trade-management-08');
    expect(translatedFragment('question-p007-s08', 'ru', 'uk')).toBe('topic-trade-management');
    expect(translatedFragment('question-en-trade-management-08', 'en', 'ru')).toBe('topic-trade-management');
  });

  it('falls back to a shared section or clears an unavailable anchor', () => {
    expect(translatedFragment('question-en-order-types-02', 'en', 'ru')).toBe('topic-order-types');
    expect(translatedFragment('topic-intro', 'en', 'uk', '/en/freestudying/defi')).toBeUndefined();
    expect(translatedFragment('topic-intro', 'en', 'ru', '/en/freestudying/forex-guide?utm_source=qa#topic-intro')).toBe('topic-intro');
    expect(translatedFragment('question-unknown', 'ru', 'en')).toBeUndefined();
  });
});
