import { TestBed } from '@angular/core/testing';
import { ArticleVisualPracticeComponent } from './article-visual-practice.component';
import { articlePractices } from './article-visual-practice.data';

describe('Article visual practice chart geometry', () => {
  it('reuses geometry within a state and recomputes when an answer reveals data, a case or input changes', () => {
    TestBed.overrideComponent(ArticleVisualPracticeComponent, { set: { template: '' } });
    const fixture = TestBed.createComponent(ArticleVisualPracticeComponent);
    fixture.componentRef.setInput('kind', 'fibonacci-levels');
    fixture.componentRef.setInput('lang', 'ru');
    fixture.componentRef.setInput('exercise', articlePractices['fibonacci-levels']);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    const initial = c.visibleSeries;
    const bounds = c.bounds;
    const ticks = c.ticks;
    expect(c.visibleSeries).toBe(initial);
    expect(c.bounds).toBe(bounds);
    expect(c.ticks).toBe(ticks);
    expect(c.X(0)).toBe(c.plotLeft + .5 * c.plotWidth / c.n);
    expect(c.Y(bounds.hi)).toBe(12);
    c.answers.set({0: c.scenario.correct});
    expect(c.visibleSeries).toBe(c.scenario.series);
    expect(c.bounds).not.toBe(bounds);
    c.choose(1);
    expect(c.visibleSeries).not.toBe(initial);
    fixture.componentRef.setInput('kind', 'rsi-indicator');
    fixture.componentRef.setInput('exercise', articlePractices['rsi-indicator']);
    fixture.componentRef.setInput('lang', 'en');
    fixture.detectChanges();
    expect(c.bounds).toEqual({lo: 0, hi: 100, step: 20});
    expect(c.ticks).toEqual([0, 20, 40, 60, 80, 100]);
    fixture.destroy();
  });
});
