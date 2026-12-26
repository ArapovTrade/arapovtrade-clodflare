import { TestBed } from '@angular/core/testing';
import { LearningProgressService, LEARNING_STORAGE_KEY, parseLearningState } from './learning-progress.service';
import { learningRoutes } from './learning-routes.data';
import { articleCompletionAnchor, placeArticleCompletion, courseProgramHref, learningReturnHref } from './learning-controls';

describe('Learning progress', () => {
  beforeEach(() => localStorage.removeItem(LEARNING_STORAGE_KEY));
  afterEach(() => localStorage.removeItem(LEARNING_STORAGE_KEY));

  it('discards unknown and duplicate keys and malformed data', () => {
    expect(parseLearningState('{')).toEqual({completed: [],active:'beginner'});
    expect(parseLearningState(JSON.stringify({completed:['article:chart-reading','article:chart-reading','untrusted',42],active:'invalid'})))
      .toEqual({completed:['article:chart-reading'],active:'beginner'});
  });

  it('places completion immediately before the FAQ block in all three languages', () => {
    for (const name of ['Часто задаваемые вопросы', 'Частые вопросы', 'Часті запитання', 'Поширені запитання', 'Frequently Asked Questions']) {
      const article = document.createElement('article');
      article.innerHTML = '<p>Theory</p><section><h2>' + name + '</h2><p>Question</p></section><h2>Author</h2>';
      expect(articleCompletionAnchor(article)).toBe(article.querySelector('section'));
      article.innerHTML = '<p>Theory</p><h2>' + name + '</h2><p>Question</p><h2>Author</h2>';
      expect(articleCompletionAnchor(article)).toBe(article.querySelector('h2'));
    }
  });

  it('places completion immediately after practice and before FAQ and author', () => {
    for (const nested of [false,true]) {
      const article=document.createElement('article');
      const practice='<app-article-visual-practice data-article-completion-practice=""></app-article-visual-practice>';
      article.innerHTML=nested?'<section><p>Theory</p>'+practice+'<h2>Часто задаваемые вопросы</h2><p>FAQ</p></section><p>Author</p>':'<p>Theory</p>'+practice+'<section><h2>Часто задаваемые вопросы</h2><p>FAQ</p></section><p>Author</p>';
      const host=article.querySelector('[data-article-completion-practice]');
      const marker=document.createElement('div');
      placeArticleCompletion(article,marker);
      expect(host?.nextElementSibling).toBe(marker);
      const faq=article.querySelector('h2')!;
      expect(marker.compareDocumentPosition(faq)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('provides a separate course syllabus destination and selected route destination', () => {
    expect(learningReturnHref('ru','course:start','beginner')).toBe('/ru/freestudying/library-knowledge-map#learning-route-beginner');
    expect(courseProgramHref('ru')).toBe('/ru/freestudying/freeeducation#course-contents');
    expect(courseProgramHref('en')).toBe('/en/freestudying/freeeducation#course-contents');
    expect(courseProgramHref('uk')).toBe('/uk/freestudying/freeeducation#course-contents');
    expect(learningReturnHref('en','article:chart-reading','price')).toBe('/en/freestudying/library-knowledge-map#learning-route-price');
    expect(learningReturnHref('uk','article:chart-reading','beginner')).toBe('/uk/freestudying/library-knowledge-map#learning-route-beginner');
    expect(learningReturnHref('ru','course:start','crypto')).toBe('/ru/freestudying/library-knowledge-map#learning-routes');
    expect(learningReturnHref('ru','article:chart-reading','crypto')).toBe('/ru/freestudying/library-knowledge-map#learning-routes');
  });

  it('keeps optional articles in the library without requiring them to finish a route', () => {
    const service=TestBed.inject(LearningProgressService);
    const crypto=learningRoutes.find(route=>route.id==='crypto')!;
    service.init();
    service.toggle('article:solana-guide');
    expect(service.totalDone()).toBe(1);
    expect(service.routeDone(crypto)).toBe(0);
    expect(learningReturnHref('uk','article:solana-guide','crypto')).toContain('#learning-route-crypto');
    service.destroy();
  });

  it('recognises both risk-management anchors as the same article', () => {
    const service=TestBed.inject(LearningProgressService);
    service.init();
    service.toggle('article:risk-management');
    expect(service.totalDone()).toBe(1);
    for (const id of ['system','risk']) {
      expect(service.routeDone(learningRoutes.find(route=>route.id===id)!)).toBe(1);
    }
    service.destroy();
  });

  it('counts shared articles once overall and in each applicable route', () => {
    const service=TestBed.inject(LearningProgressService);
    service.init();
    service.toggle('article:chart-reading');
    expect(service.totalDone()).toBe(1);
    expect(service.routeDone(learningRoutes.find(route=>route.id==='beginner')!)).toBe(1);
    expect(service.routeDone(learningRoutes.find(route=>route.id==='price')!)).toBe(1);
    service.choose('price');
    const saved=parseLearningState(localStorage.getItem(LEARNING_STORAGE_KEY));
    expect(saved).toEqual({completed:['article:chart-reading'],active:'price'});
    service.toggle('article:chart-reading');
    expect(service.totalDone()).toBe(0);
    service.destroy();
  });
});
