import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { injectLibraryFilter } from './library-filter';
import { findLibraryGroup, libraryGroups, libraryGroupFragment, libraryGroupFromFragment } from './library-groups';

@Component({ standalone: true, template: '' })
class FilterHost {
  readonly filter = injectLibraryFilter('uk');
}

describe('Library category URLs', () => {
  it('resolves all shared labels to stable, unique ASCII keys', () => {
    expect(new Set(libraryGroups.map(group => group.slug)).size).toBe(libraryGroups.length);
    for (const group of libraryGroups) {
      expect(group.slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
      for (const value of [group.slug, group.uk, group.ru, group.en]) {
        expect(findLibraryGroup(value)).toBe(group);
        expect(libraryGroupFromFragment(libraryGroupFragment(value)!)).toBe(group);
      }
    }
    expect(findLibraryGroup('Технический анализ')?.slug).toBe('technical-analysis');
    expect(findLibraryGroup('Психологія трейдингу')?.slug).toBe('trading-psychology');
    expect(findLibraryGroup('Trader`s Dictionary')?.slug).toBe('traders-dictionary');
    expect(findLibraryGroup('Об`ємний аналіз ринку')?.slug).toBe('market-volume-analysis');
    expect(findLibraryGroup("Trader's Dictionary")?.slug).toBe('traders-dictionary');
    const renamed = findLibraryGroup('practice-and-strategies');
    expect(renamed?.ru).toBe('Практика и стратегии');
    expect(renamed?.uk).toBe('Практика та стратегії');
    expect(renamed?.en).toBe('Practice and Strategies');
    for (const old of ['trade-examples', 'Примеры сделок', 'Приклади угод', 'Trade Examples']) {
      expect(findLibraryGroup(old)).toBe(renamed);
      expect(libraryGroupFragment(old)).toBe('group-practice-and-strategies');
    }
    expect(libraryGroupFromFragment('group-trade-examples')).toBe(renamed);
    expect(libraryGroupFromFragment('group-practice-and-strategies')).toBe(renamed);
    expect(findLibraryGroup('unknown')).toBeUndefined();
    expect(findLibraryGroup(null)).toBeUndefined();
  });

  it('keeps track of a bookmarked page when only the fragment changes', () => {
    const fragment = new BehaviorSubject<string | null>(null);
    const queryParamMap = new BehaviorSubject(convertToParamMap({}));
    const route = { fragment, queryParamMap };
    TestBed.configureTestingModule({ providers: [{ provide: ActivatedRoute, useValue: route }] });
    const fixture = TestBed.createComponent(FilterHost);
    const pages: (string | null)[] = [];
    const subscription = fixture.componentInstance.filter.selection$.subscribe(([, value]) => pages.push(value));
    fragment.next('page-2');
    fragment.next('page-1');
    fragment.next(null);
    expect(pages).toEqual([null, 'page-2', 'page-1', null]);
    subscription.unsubscribe();
  });

  it('replaces legacy labels once, preserves URL context and toggles the local filter', () => {
    const params = new BehaviorSubject(convertToParamMap({ group: 'Технический анализ', ref: 'test' }));
    const fragment = new BehaviorSubject<string | null>(null);
    const route = { queryParamMap: params, fragment, get snapshot() { return { queryParamMap: params.value, fragment: fragment.value }; } };
    TestBed.configureTestingModule({ providers: [{ provide: ActivatedRoute, useValue: route }] });
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    const fixture = TestBed.createComponent(FilterHost);
    const filter = fixture.componentInstance.filter;
    const labels: (string | undefined)[] = [];
    const subscription = filter.selected$.subscribe(group => labels.push(group));
    expect(navigate).not.toHaveBeenCalled();
    fixture.detectChanges();
    expect(navigate).toHaveBeenCalledOnceWith([], {
      relativeTo: route as unknown as ActivatedRoute,
      queryParams: { group: 'technical-analysis' }, queryParamsHandling: 'merge',
      replaceUrl: true, preserveFragment: true,
    });

    params.next(convertToParamMap({ group: 'technical-analysis', ref: 'test' }));
    fixture.detectChanges();
    expect(labels).toEqual(['Технічний аналіз']);
    expect(navigate).toHaveBeenCalledTimes(1);

    const input = document.createElement('input');
    input.addEventListener('change', filter.onGroupChange);
    input.value = 'Технічний аналіз';
    input.dispatchEvent(new Event('change'));
    expect(navigate.calls.mostRecent().args[1]?.queryParams).toEqual({ group: null });
    input.value = 'Психологія трейдингу';
    input.dispatchEvent(new Event('change'));
    expect(navigate.calls.mostRecent().args[1]?.queryParams).toEqual({ group: null });
    expect(navigate.calls.mostRecent().args[1]?.fragment).toBe('group-trading-psychology');
    fragment.next('group-trading-psychology');
    fixture.detectChanges();
    expect(labels).toEqual(['Технічний аналіз', 'Психологія трейдингу']);
    params.next(convertToParamMap({ group: 'unknown' }));
    fragment.next(null);
    fixture.detectChanges();
    expect(labels).toEqual(['Технічний аналіз', 'Психологія трейдингу', undefined]);
    expect(navigate).toHaveBeenCalledTimes(3);
    subscription.unsubscribe();
  });
});
