import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { learningReturnHref } from '../learning/learning-controls';
import { LearningProgressService, LEARNING_STORAGE_KEY } from '../learning/learning-progress.service';
import { practiceTasks } from './practice.data';
import { selfChecks } from './selfcheck.data';
import { materialPracticeGroups } from './material-practice-catalog.data';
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

  it('indexes existing materials once without counting them as completed exercises', () => {
    const fixture = TestBed.createComponent(PracticePageComponent);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    const links = materialPracticeGroups.flatMap(group => group.links);
    expect(materialPracticeGroups.length).toBe(12);
    expect(links.length).toBe(100);
    expect(new Set(links.map(link => link.slug+'#'+link.fragment)).size).toBe(100);
    expect(links.filter(link => link.slug==='freeeducation').length).toBe(25);
    expect(materialPracticeGroups[0].links.length).toBe(5);
    expect(page.materialCount(materialPracticeGroups[0])).toBe('5 тренажёров');
    expect(page.materialHref(links[0])).toBe('/ru/freestudying/chart-reading#chart-reading-trainer');
    for (const link of links) {
      expect(link.title.ru.length).toBeGreaterThan(0);
      expect(link.title.uk.length).toBeGreaterThan(0);
      expect(link.title.en.length).toBeGreaterThan(0);
      expect(link.slug).toMatch(/^[a-z0-9-]+$/);
      expect(link.fragment).toMatch(/^[a-zA-Z0-9-]+$/);
    }
    expect(page.totalPractice).toBe(50);
    expect(page.totalSelf).toBe(64);
    expect(page.solved()).toBe(0);
  });

  it('keeps the chosen route, tab and current question when jumping to catalog or trainer', () => {
    const fixture = TestBed.createComponent(PracticePageComponent);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    const before = location.href;
    try {
      page.select('markets', false);
      page.switchMode('self');
      page.step(1);
      const index = page.currentIndex();
      for (const fragment of ['#practice-material-catalog', '#practice-catalog-group-indicators', '#historical-replay', '#replay-route-risk', '#practice-replay-workshop', '#practice-free-analysis', '#practice-deal-builder','#practice-signal-lab','#practice-ai-trading','#practice-bot-backtest','#practice-grid-backtest','#practice-martin-backtest']) {
        history.replaceState(history.state, '', location.pathname+location.search+fragment);
        page['syncHash']();
        expect(page.selectedRoute()).toBe('markets');
        expect(page.mode()).toBe('self');
        expect(page.currentIndex()).toBe(index);
      }
    } finally { history.replaceState(history.state, '', before); }
  });

  it('opens only the unified tile for existing route and trainer fragments without resetting route navigation', () => {
    const fixture = TestBed.createComponent(PracticePageComponent);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    const before = location.href;
    const routeTile = document.createElement('details');
    routeTile.id = 'practice-route-workshop';
    const replayTile = document.createElement('details');
    replayTile.id = 'practice-free-analysis';
    const builderTile = document.createElement('details');
    builderTile.id = 'practice-deal-builder';
    document.body.append(routeTile,replayTile,builderTile);
    try {
      history.replaceState(history.state, '', location.pathname+location.search+'#practice-topic-markets');
      page['syncHash']();
      expect(routeTile.open).toBe(true);
      expect(page.selectedRoute()).toBe('markets');
      page.switchMode('self');
      page.step(1);
      const index = page.currentIndex();
      for(const fragment of ['#historical-replay','#replay-route-risk','#practice-replay-workshop','#practice-free-analysis']){
        history.replaceState(history.state, '', location.pathname+location.search+fragment);
        page['syncHash']();
        expect(replayTile.open).toBe(true);
      }
      history.replaceState(history.state, '', location.pathname+location.search+'#practice-deal-builder');
      page['syncHash']();
      expect(builderTile.open).toBe(true);
      expect(page.selectedRoute()).toBe('markets');
      expect(page.mode()).toBe('self');
      expect(page.currentIndex()).toBe(index);
    } finally {
      builderTile.remove();
      routeTile.remove();
      replayTile.remove();
      history.replaceState(history.state, '', before);
    }
  });

  it('keeps old achievements by ID but gives no credit for replacements', () => {
    const saved = parsePracticeState(JSON.stringify({
      choices: {'ind-sma':1, 'vol-gold-initiative':2, 'price-channel':0, 'risk-correlated':1, 'begin-limit':99},
      known: ['self-demo-2','self-demo-2','self-roadmap-2','self-fear-2',null]
    }));
    expect(saved).toEqual({choices:{'ind-sma':1},known:['self-demo-2'],solved:['ind-sma']});
    expect(parsePracticeState('{')).toEqual({choices:{},known:[],solved:[]});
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

  it('keeps credit after retry, a wrong second attempt and a reload', () => {
    localStorage.setItem(PRACTICE_KEY, JSON.stringify({choices:{'begin-broker':0},known:[],optionsVersion:2}));
    const fixture = TestBed.createComponent(PracticePageComponent);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    const task = page.tasks['beginner'].find(t=>t.id==='begin-broker')!;
    expect(page.solved()).toBe(1);
    expect(page.practiceDone('beginner')).toBe(1);
    page.retry(task);
    expect(page.answer(task)).toBeUndefined();
    expect(page.selected(task)).toBeUndefined();
    expect(page.solved()).toBe(1);
    expect(parsePracticeState(localStorage.getItem(PRACTICE_KEY)).solved).toContain(task.id);
    fixture.destroy();

    const reopened = TestBed.createComponent(PracticePageComponent);
    reopened.detectChanges();
    const restored = reopened.componentInstance;
    expect(restored.solved()).toBe(1);
    expect(restored.firstIncomplete('beginner','practice')).not.toBe(restored.tasks['beginner'].indexOf(task));
    restored.chooseOption(task, (task.correct+1)%task.options.length);
    restored.check(task);
    expect(restored.answer(task)).not.toBe(task.correct);
    expect(restored.solved()).toBe(1);
    expect(parsePracticeState(localStorage.getItem(PRACTICE_KEY)).solved).toContain(task.id);
    restored.retry(task);
    expect(restored.solved()).toBe(1);
    restored.chooseOption(task, task.correct);
    restored.check(task);
    expect(restored.solved()).toBe(1);
  });

  it('retains all 50 unique exercise credits and 64 self checks through repeat attempts and storage', () => {
    const fixture = TestBed.createComponent(PracticePageComponent);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    for (const task of practiceTasks) {
      page.chooseOption(task, (task.correct+1)%task.options.length);
      page.check(task);
      page.retry(task);
      expect(page.hasCredit(task)).toBe(false);
      page.chooseOption(task, task.correct);
      page.check(task);
      page.retry(task);
      expect(page.hasCredit(task)).toBe(true);
    }
    for (const task of selfChecks) page.markSelf(task,true);
    expect(page.solved()).toBe(50);
    expect(page.known()).toBe(64);
    const saved = parsePracticeState(localStorage.getItem(PRACTICE_KEY));
    expect(saved.solved.length).toBe(50);
    expect(saved.known.length).toBe(64);
    expect(saved.choices).toEqual({});
    const legacy = parsePracticeState(JSON.stringify({choices:Object.fromEntries(practiceTasks.map(t=>[t.id,t.correct])),known:selfChecks.map(q=>q.id),optionsVersion:2}));
    expect(legacy.solved.length).toBe(50);
    expect(legacy.known.length).toBe(64);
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
