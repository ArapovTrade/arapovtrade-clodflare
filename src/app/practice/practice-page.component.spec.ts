import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { learningReturnHref } from '../learning/learning-controls';
import { LearningProgressService, LEARNING_STORAGE_KEY, LEARNING_FIELD_PREFIX } from '../learning/learning-progress.service';
import { practiceTasks } from './practice.data';
import { selfChecks } from './selfcheck.data';
import { practiceContent } from './practice-content.ru';
import { materialPracticeGroups } from './material-practice-catalog.data';
import { PRACTICE_KEY, PRACTICE_FIELD_PREFIX, PracticePageComponent, parsePracticeState, readPracticeStorage } from './practice-page.component';

describe('Workshop progress and navigation', () => {
  const clear = () => {
    localStorage.removeItem(LEARNING_STORAGE_KEY);
    localStorage.removeItem(PRACTICE_KEY);
    for(const key of Object.keys(localStorage))if(key.startsWith(PRACTICE_FIELD_PREFIX)||key.startsWith(LEARNING_FIELD_PREFIX))localStorage.removeItem(key);
  };
  beforeEach(() => {
    clear();
    TestBed.overrideProvider(ActivatedRoute, {useValue: {snapshot: {data: {practiceLang: 'ru',practiceContent}}}});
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
      for (const fragment of ['#practice-material-catalog', '#practice-catalog-group-indicators', '#historical-replay', '#replay-route-risk', '#practice-replay-workshop', '#practice-free-analysis', '#practice-deal-builder','#practice-trade-journal']) {
        history.replaceState(history.state, '', location.pathname+location.search+fragment);
        page['syncHash']();
        expect(page.selectedRoute()).toBe('markets');
        expect(page.mode()).toBe('self');
        expect(page.currentIndex()).toBe(index);
      }
    } finally { history.replaceState(history.state, '', before); }
  });

  it('recognizes only the explicit terminal entry and consumes its query on exit', () => {
    const fixture = TestBed.createComponent(PracticePageComponent);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    const before = location.href;
    const align = spyOn<any>(page, 'alignTrainer');
    try {
      history.replaceState(history.state, '', location.pathname+'?terminal=fullscreen&keep=yes#practice-free-analysis');
      expect(page['isDirectTerminalLink']()).toBe(true);
      page.onTrainerFullscreenExited();
      expect(new URL(location.href).searchParams.get('terminal')).toBeNull();
      expect(new URL(location.href).searchParams.get('keep')).toBe('yes');
      expect(location.hash).toBe('#practice-free-analysis');
      expect(align).toHaveBeenCalledOnceWith('#practice-free-analysis','practice-free-analysis');
      expect(page['isDirectTerminalLink']()).toBe(false);
      history.replaceState(history.state, '', location.pathname+'?terminal=fullscreen#practice-trade-journal');
      expect(page['isDirectTerminalLink']()).toBe(false);
    } finally { history.replaceState(history.state, '', before);fixture.destroy(); }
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

  it('merges independent fields even when a stale tab overwrites the compatibility mirror',()=>{
    const a=practiceTasks.find(t=>t.id==='begin-broker')!,b=practiceTasks.find(t=>t.id==='market-spread')!;
    const q=selfChecks[0].id;
    localStorage.setItem(PRACTICE_KEY,JSON.stringify({choices:{[a.id]:a.correct},known:[q],optionsVersion:2}));
    localStorage.setItem(PRACTICE_FIELD_PREFIX+'solved:'+a.id,'1');
    localStorage.setItem(PRACTICE_FIELD_PREFIX+'choice-v2:'+a.id,'none');
    localStorage.setItem(PRACTICE_FIELD_PREFIX+'solved:'+b.id,'1');
    localStorage.setItem(PRACTICE_FIELD_PREFIX+'choice-v2:'+b.id,String(b.correct));
    localStorage.setItem(PRACTICE_FIELD_PREFIX+'known:'+q,'0');
    localStorage.setItem(PRACTICE_FIELD_PREFIX+'choice-v1:'+a.id,String(a.correct));
    expect(readPracticeStorage(localStorage)).toEqual({choices:{[b.id]:b.correct},known:[],solved:[a.id,b.id].sort()});
    localStorage.setItem(PRACTICE_KEY,JSON.stringify({choices:{[a.id]:a.correct},known:[q],optionsVersion:2}));
    expect(readPracticeStorage(localStorage)).toEqual({choices:{[b.id]:b.correct},known:[],solved:[a.id,b.id].sort()});
  });

  it('retains a local correct attempt when storage is blocked, and saves it when writes recover',()=>{
    const fixture=TestBed.createComponent(PracticePageComponent);fixture.detectChanges();const page=fixture.componentInstance;
    const a=practiceTasks.find(t=>t.id==='begin-broker')!,b=practiceTasks.find(t=>t.id==='market-spread')!;
    const write=spyOn(Storage.prototype,'setItem').and.throwError('blocked');
    page.chooseOption(a,a.correct);page.check(a);expect(page.hasCredit(a)).toBeTrue();expect(page.persistent()).toBeFalse();
    write.and.callThrough();
    page.chooseOption(b,b.correct);page.check(b);
    expect(readPracticeStorage(localStorage).solved).toEqual([a.id,b.id].sort());expect(page.persistent()).toBeTrue();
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
  it('retains both stale tabs’ independent achievements and does not resurrect a retried answer', () => {
    const first = TestBed.createComponent(PracticePageComponent);
    const second = TestBed.createComponent(PracticePageComponent);
    first.detectChanges();second.detectChanges();
    const a=first.componentInstance,b=second.componentInstance;
    const one=practiceTasks[0],two=practiceTasks[1],q=selfChecks[0],r=selfChecks[1];
    a.chooseOption(one,one.correct);a.check(one);
    b.chooseOption(two,two.correct);b.check(two);
    a.markSelf(q,true);b.markSelf(r,true);
    const saved=readPracticeStorage(localStorage);
    expect(saved.solved).toEqual(jasmine.arrayContaining([one.id,two.id]));
    expect(saved.known).toEqual(jasmine.arrayContaining([q.id,r.id]));
    a.retry(one);b.markSelf(q,false);
    const after=readPracticeStorage(localStorage);
    expect(after.choices[one.id]).toBeUndefined();
    expect(after.solved).toContain(one.id);
    expect(after.known).not.toContain(q.id);
    expect(after.known).toContain(r.id);
    first.destroy();second.destroy();
  });

  it('keeps route counters identical to the original calculation and reuses a snapshot until progress changes', () => {
    const fixture = TestBed.createComponent(PracticePageComponent);
    fixture.detectChanges();
    const page=fixture.componentInstance;
    const allTasks=Object.values(page.tasks).flat().map(t=>t.id);
    const allQuestions=Object.values(page.questions).flat().map(t=>t.id);
    for(const stride of [1,2,3,5]){
      page.state.set({...page.state(),solved:[...new Set(allTasks.filter((_,i)=>i%stride===0))],known:[...new Set(allQuestions.filter((_,i)=>i%stride===0))]});
      const snapshot=(page as any).routeProgressCounts();
      for(let pass=0;pass<6;pass++)for(const route of page.routes){
        expect(page.practiceDone(route.id)).toBe(page.tasks[route.id].filter(t=>page.state().solved.includes(t.id)).length);
        expect(page.selfDone(route.id)).toBe(page.questions[route.id].filter(t=>page.state().known.includes(t.id)).length);
        for(const question of page.questions[route.id])expect(page.isKnown(question)).toBe(page.state().known.includes(question.id));
        for(const task of page.tasks[route.id])expect(page.hasCredit(task)).toBe(page.state().solved.includes(task.id));

      }
      expect((page as any).routeProgressCounts()).toBe(snapshot);
    }
    fixture.destroy();
  });

});
