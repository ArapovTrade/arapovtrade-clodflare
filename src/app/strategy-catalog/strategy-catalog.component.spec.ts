import {strategyData} from './strategy-local-ru.data';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { StrategyCatalogComponent } from './strategy-catalog.component';

describe('Strategy catalogue history', () => {
  const path = '/ru/freestudying/trading-strategies';
  let previousUrl: string;
  let previousState: unknown;
  const initial = () => ({
    path, hash: '', section: 6, scrollY: 2308,
    openDetails: ['pattern-flag', 'practice-pattern-flag'], answers: {'pattern:flag': 0}
  });

  beforeEach(() => {
    previousUrl = location.href;
    previousState = history.state;
    history.replaceState({ navigationId: 7, strategyCatalog: initial() }, '', path);
    TestBed.overrideProvider(ActivatedRoute, {useValue: {snapshot: {data: {strategyLang: 'ru',strategyData}}}});
    TestBed.overrideComponent(StrategyCatalogComponent, { set: {imports: [], template: `
      <article class="strategy-page">
        <details id="catalog-module-6" class="catalog-module" [open]="section() === 6">
          <details id="pattern-flag" class="rule" [open]="detailOpened('pattern-flag')">
            <details id="practice-pattern-flag" class="method-practice" [open]="detailOpened('practice-pattern-flag')"></details>
          </details>
        </details>
      </article>` } });
    spyOnProperty(window, 'scrollY', 'get').and.returnValue(3904);
    spyOn(window, 'scrollTo');
  });

  afterEach(() => history.replaceState(previousState, '', previousUrl));

  function render() {
    const fixture = TestBed.createComponent(StrategyCatalogComponent);
    fixture.detectChanges();
    TestBed.tick();
    fixture.detectChanges();
    expect(fixture.componentInstance.section()).toBe(6);
    return fixture;
  }

  it('leaves the destination intact when WebKit exposes it before the outgoing pagehide', () => {
    const fixture = render();
    const destination = {navigationId: 3, strategyCatalog: {
      path, hash: '', section: 0, scrollY: 2722, openDetails: ['strategy-rsi']
    }};
    // The outgoing window still reports its own URL.
    history.replaceState(destination, '', path);
    window.dispatchEvent(new Event('pagehide'));
    expect(history.state).toEqual(destination);
    fixture.destroy();
  });

  it('keeps the pre-navigation scroll and answers when restored bindings cause toggle events', () => {
    const fixture = render();
    const details: NodeListOf<HTMLDetailsElement> = fixture.nativeElement.querySelectorAll('details');
    expect(details.length).toBe(3);
    for (const d of details) {
      expect(d.open).toBeTrue();
      d.dispatchEvent(new Event('toggle'));
    }
    expect(history.state.strategyCatalog).toEqual(initial());
    fixture.destroy();
  });

  it('still saves an actual disclosure change and the last viewport of its own entry', () => {
    const fixture = render();
    const quiz = fixture.nativeElement.querySelector('.method-practice') as HTMLDetailsElement;
    quiz.open = false;
    quiz.dispatchEvent(new Event('toggle'));
    expect(history.state.strategyCatalog.openDetails).toEqual(['pattern-flag']);
    fixture.componentInstance.query.set('RSI');
    window.dispatchEvent(new Event('pagehide'));
    expect(history.state.strategyCatalog.query).toBe('RSI');
    expect(history.state.strategyCatalog.scrollY).toBe(3904);
    expect(history.state.navigationId).toBe(7);
    fixture.destroy();
  });
  it('saves keyboard search input immediately without requiring another click or pagehide', () => {
    const fixture = render();
    const input = document.createElement('input');
    input.value = 'MACD';
    fixture.componentInstance.setQuery({target: input} as unknown as Event);
    expect(history.state.strategyCatalog.query).toBe('MACD');
    expect(history.state.strategyCatalog.scrollY).toBe(3904);
    expect(history.state.navigationId).toBe(7);
    fixture.destroy();
  });
  it('keeps the same filter and case-insensitive match against each displayed strategy', () => {
    const fixture = render();
    const c = fixture.componentInstance;
    for (const query of ['', ' ', 'RSI', '  MaCd  ', 'средн', 'unknown']) {
      c.query.set(query);
      for (const filter of ['all', 'single', 'combo'] as const) {
        c.filter.set(filter);
        const expected = c.rows.filter(r => (filter === 'all' || filter === r.group) &&
          (!query.trim() || [r.id, ...r.rule, r.description].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())));
        expect(c.rows.filter(r => c.matches(r))).toEqual(expected);
        expect(c.visibleTotal()).toBe(expected.length);
        for (const group of c.groups) expect(c.count(group)).toBe(expected.filter(r=>r.group===group.id).length);
      }
    }
    fixture.destroy();
  });
  it('scans the rows once per changed query/filter, not once per repeated render binding', () => {
    const fixture = render();
    const c = fixture.componentInstance;
    const evaluate = spyOn<any>(c, 'rowMatches').and.callThrough();
    c.query.set('  RSI  ');
    c.visibleTotal();
    expect(evaluate.calls.count()).toBe(c.rows.length);
    for(let pass=0;pass<20;pass++){
      for(const r of c.rows)c.matches(r);
      for(const group of c.groups){c.count(group);c.count(group);}
      c.visibleTotal();
    }
    expect(evaluate.calls.count()).toBe(c.rows.length);
    c.filter.set('combo');
    c.visibleTotal();
    expect(evaluate.calls.count()).toBe(2*c.rows.length);
    fixture.destroy();
  });

});
