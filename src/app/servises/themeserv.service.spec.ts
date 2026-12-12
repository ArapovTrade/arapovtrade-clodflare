import { ApplicationRef, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { ThemeservService } from './themeserv.service';

describe('ThemeservService', () => {
  function createService(saved: string | null = null) {
    const storage = jasmine.createSpyObj<Storage>('Storage', ['getItem', 'setItem']);
    storage.getItem.and.returnValue(saved);
    const doc = { defaultView: { localStorage: storage } } as unknown as Document;
    return { service: new ThemeservService(doc), storage };
  }

  it('restores both legacy values and falls back to light mode', () => {
    for (const saved of ['light', 'dark', null, 'unknown']) {
      const { service } = createService(saved);
      const states: boolean[] = [];
      service.getTheme().subscribe(value => states.push(value));
      expect(states).toEqual([saved === 'light']);
    }
  });

  it('reads once and emits once per change, including for late subscribers', () => {
    const { service, storage } = createService('dark');
    const first: boolean[] = [];
    const second: boolean[] = [];
    service.getTheme().subscribe(value => first.push(value));
    service.setTheme(true);
    service.getTheme().subscribe(value => second.push(value));
    service.setTheme(true);
    service.setTheme(false);
    expect(first).toEqual([false, true, false]);
    expect(second).toEqual([true, false]);
    expect(storage.getItem).toHaveBeenCalledOnceWith('theme');
    expect(storage.setItem.calls.allArgs()).toEqual([['theme', 'light'], ['theme', 'dark']]);
  });

  it('works when the browser denies access to localStorage', () => {
    const doc = { defaultView: { get localStorage() { throw new Error('Denied'); } } };
    const service = new ThemeservService(doc as unknown as Document);
    const states: boolean[] = [];
    service.getTheme().subscribe(value => states.push(value));
    service.setTheme(true);
    expect(states).toEqual([false, true]);
  });

  it('keeps the new theme in memory if saving fails', () => {
    const { service, storage } = createService('light');
    storage.setItem.and.throwError('Storage full');
    service.setTheme(false);
    const states: boolean[] = [];
    service.getTheme().subscribe(value => states.push(value));
    expect(states).toEqual([false]);
  });

  for (const changeBeforeRender of [false, true]) {
    it(changeBeforeRender ? 'respects a manual choice before hydration' : 'restores dark mode after the first routed render', () => {
      const events = new Subject<NavigationEnd>();
      TestBed.configureTestingModule({
        providers: [{ provide: Router, useValue: { navigated: false, events } }],
      });
      const storage = jasmine.createSpyObj<Storage>('Storage', ['getItem', 'setItem']);
      storage.getItem.and.returnValue('light');
      const doc = { defaultView: { localStorage: storage } } as unknown as Document;
      const service = new ThemeservService(doc, TestBed.inject(Injector));
      const states: boolean[] = [];
      service.getTheme().subscribe(value => states.push(value));
      events.next(new NavigationEnd(1, '/', '/'));
      expect(states).toEqual([false]);
      if (changeBeforeRender) service.setTheme(false);
      TestBed.inject(ApplicationRef).tick();
      expect(states[states.length - 1]).toBe(!changeBeforeRender);
      if (!changeBeforeRender) expect(storage.setItem).not.toHaveBeenCalled();
    });
  }

  it('works without a browser window during server rendering', () => {
    const service = new ThemeservService({ defaultView: null } as Document);
    const states: boolean[] = [];
    service.getTheme().subscribe(value => states.push(value));
    service.setTheme(true);
    expect(states).toEqual([false, true]);
  });
});
