import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { learningReturnHref } from '../learning/learning-controls';
import { LearningProgressService, LEARNING_STORAGE_KEY } from '../learning/learning-progress.service';
import { PRACTICE_KEY, PracticePageComponent, parsePracticeState } from './practice-page.component';

describe('Workshop progress and navigation', () => {
  const clear = () => {
    localStorage.removeItem(LEARNING_STORAGE_KEY);
    localStorage.removeItem(PRACTICE_KEY);
  };
  beforeEach(() => {
    clear();
    TestBed.overrideProvider(ActivatedRoute, {useValue: {snapshot: {data: {practiceLang: 'ru'}}}});
    // The prerender tests cover the full template, including all three languages.
    TestBed.overrideComponent(PracticePageComponent, {set: {template: '', imports: []}});
  });
  afterEach(() => {
    TestBed.inject(LearningProgressService).destroy();
    clear();
  });

  it('restores the last topic and returns to the new one from a shared article', () => {
    localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify({active:'beginner', completed:['article:chart-reading']}));
    const fixture = TestBed.createComponent(PracticePageComponent);
    fixture.detectChanges();
    fixture.componentInstance.select('price', false);
    fixture.componentInstance.select('not-a-route', false);
    const saved = JSON.parse(localStorage.getItem(LEARNING_STORAGE_KEY)!);
    expect(saved).toEqual({active:'price', completed:['article:chart-reading']});
    expect(learningReturnHref('ru', 'article:chart-reading', saved.active)).toContain('#learning-route-price');
    fixture.destroy();
    const reopened = TestBed.createComponent(PracticePageComponent);
    reopened.detectChanges();
    expect(reopened.componentInstance.selectedRoute()).toBe('price');
  });

  it('keeps old achievements by ID but gives no credit for replacements', () => {
    const saved = parsePracticeState(JSON.stringify({
      choices: {'ind-sma':1, 'vol-gold-initiative':2, 'price-channel':0, 'risk-correlated':1, 'begin-limit':99},
      known: ['self-demo-2','self-demo-2','self-roadmap-2','self-fear-2',null]
    }));
    expect(saved).toEqual({choices:{'ind-sma':1},known:['self-demo-2']});
    expect(parsePracticeState('{')).toEqual({choices:{},known:[]});
  });

  it('never displays a rewritten alternative as a previous answer', () => {
    const old = {choices:{'market-depth':1,'begin-candle':2,'begin-broker':0},known:[]};
    expect(parsePracticeState(JSON.stringify(old)).choices).toEqual({'begin-candle':2,'begin-broker':0});
    const fixture = TestBed.createComponent(PracticePageComponent);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    const task = page.tasks['markets'].find(t=>t.id==='market-depth')!;
    page.chooseOption(task,1);
    page.check(task);
    expect(parsePracticeState(localStorage.getItem(PRACTICE_KEY)).choices[task.id]).toBe(1);
  });

  it('resumes at the first unfinished lesson and counts a shared check once', () => {
    localStorage.setItem(PRACTICE_KEY, JSON.stringify({
      choices:{'ind-sma':1}, known:['self-indicatorsInTrading-1','self-size-1']
    }));
    const fixture = TestBed.createComponent(PracticePageComponent);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    page.select('indicators', false);
    expect(page.tasks['indicators'][page.currentIndex()].id).toBe('ind-adx');
    page.switchMode('self');
    expect(page.questions['indicators'][page.currentIndex()].id).toBe('self-indicatorsInTrading-2');
    expect(page.selfDone('crypto')).toBe(1);
    expect(page.selfDone('risk')).toBe(1);
    expect(page.known()).toBe(2);
    const gap = page.questions['risk'].find(q=>q.id==='self-stop-gap')!;
    expect(page.theoryHref(gap)).toBe('/ru/freestudying/holding-trades-overnight-and-over-the-weekend#topic-02');
    page.markSelf(gap,true);
    expect(page.selfDone('markets')).toBe(1);
    expect(parsePracticeState(localStorage.getItem(PRACTICE_KEY)).known).toContain(gap.id);
    page.markSelf(gap,false);
    expect(page.selfDone('markets')).toBe(0);
  });
});
