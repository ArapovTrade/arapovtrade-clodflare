import { TestBed } from '@angular/core/testing';
import { LearningProgressService, LEARNING_STORAGE_KEY, parseLearningState } from './learning-progress.service';
import { learningRoutes } from './learning-routes.data';
import { articleCompletionAnchor, learningReturnHref } from './learning-controls';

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

  it('returns to the selected route for its chapters and shared articles, otherwise to the route list', () => {
    expect(learningReturnHref('ru','course:start','beginner')).toBe('/ru/freestudying/library-knowledge-map#learning-route-beginner');
    expect(learningReturnHref('en','article:chart-reading','price')).toBe('/en/freestudying/library-knowledge-map#learning-route-price');
    expect(learningReturnHref('uk','article:chart-reading','beginner')).toBe('/uk/freestudying/library-knowledge-map#learning-route-beginner');
    expect(learningReturnHref('ru','course:start','crypto')).toBe('/ru/freestudying/library-knowledge-map#learning-routes');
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
