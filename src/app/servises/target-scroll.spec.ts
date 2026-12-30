import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { injectTargetScroll } from './target-scroll';

@Component({
  standalone: true,
  template: '<div id="anchor-test"></div><details class="article-fold-section"><summary><h2 id="fold-anchor">Section</h2></summary><p>Body</p></details><section id="faq-topic-test" class="faq-reading-topic"><details class="faq-topic-disclosure"><summary>Topic</summary><div class="faq-item" id="faq-question-test"><details class="faq-question-disclosure"><summary><h3 id="faq-legacy-test">Question</h3></summary><p>Answer</p></details></div></details></section>',
})
class ScrollHost {
  readonly shell = injectTargetScroll(80);
  readonly article = injectTargetScroll(50);
  readonly catalogue = injectTargetScroll();
}

describe('Scroll targets', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ScrollHost],
      providers: [{ provide: ActivatedRoute, useValue: { snapshot: { fragment: 'anchor-test' } } }],
    });
  });

  it('resolves a deep link once after rendering, using the article offset', () => {
    const fixture = TestBed.createComponent(ScrollHost);
    const scroll = spyOn(window, 'scrollTo');
    const target: HTMLElement = fixture.nativeElement.querySelector('#anchor-test');
    spyOn(target, 'getBoundingClientRect').and.returnValue(new DOMRect(0, 235));
    fixture.componentInstance.shell('anchor-test');
    fixture.componentInstance.article('anchor-test');
    expect(scroll).not.toHaveBeenCalled();
    fixture.detectChanges();
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll.calls.mostRecent().args as unknown[]).toEqual([
      { top: window.scrollY + 185, behavior: 'smooth' },
    ]);
  });

  it('opens an article accordion before scrolling to its heading', () => {
    const fixture = TestBed.createComponent(ScrollHost);
    const details: HTMLDetailsElement = fixture.nativeElement.querySelector('details');
    const heading: HTMLElement = fixture.nativeElement.querySelector('#fold-anchor');
    spyOn(window, 'scrollTo');
    const measure = spyOn(heading, 'getBoundingClientRect').and.callFake(() => {
      expect(details.open).toBeTrue();
      return new DOMRect(0, 240);
    });
    expect(details.open).toBeFalse();
    fixture.componentInstance.article('fold-anchor');
    fixture.detectChanges();
    expect(measure).toHaveBeenCalled();
    expect(details.open).toBeTrue();
  });

  it('opens nested FAQ disclosures before measuring a legacy question anchor', () => {
    const fixture = TestBed.createComponent(ScrollHost);
    const topic = fixture.nativeElement.querySelector('.faq-topic-disclosure') as HTMLDetailsElement;
    const question = fixture.nativeElement.querySelector('.faq-question-disclosure') as HTMLDetailsElement;
    const heading = fixture.nativeElement.querySelector('#faq-legacy-test') as HTMLElement;
    spyOn(window, 'scrollTo');
    const measure = spyOn(heading, 'getBoundingClientRect').and.callFake(() => {
      expect(topic.open).toBeTrue();
      expect(question.open).toBeTrue();
      return new DOMRect(0, 240);
    });
    fixture.componentInstance.article('faq-legacy-test');
    fixture.detectChanges();
    expect(measure).toHaveBeenCalled();
  });

  it('keeps native modified clicks and only navigates to a new fragment', () => {
    const { article } = TestBed.createComponent(ScrollHost).componentInstance;
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    const modified = new MouseEvent('click', { cancelable: true, ctrlKey: true });
    article('other', modified);
    expect(modified.defaultPrevented).toBeFalse();
    expect(navigate).not.toHaveBeenCalled();
    const click = new MouseEvent('click', { cancelable: true });
    article('other', click);
    expect(click.defaultPrevented).toBeTrue();
    expect(navigate).toHaveBeenCalledOnceWith([], { fragment: 'other', queryParamsHandling: 'preserve' });
  });

  it('scrolls a repeated fragment without waiting for another router event', () => {
    const fixture = TestBed.createComponent(ScrollHost);
    const scroll = spyOn(window, 'scrollTo');
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    fixture.componentInstance.article('anchor-test', new MouseEvent('click'));
    fixture.detectChanges();
    expect(navigate).not.toHaveBeenCalled();
    expect(scroll).toHaveBeenCalledTimes(1);
  });

  it('returns directly to the results from the bottom of a long article', () => {
    const fixture = TestBed.createComponent(ScrollHost);
    const target: HTMLElement = fixture.nativeElement.querySelector('#anchor-test');
    spyOn(target, 'getBoundingClientRect').and.returnValue(new DOMRect(0, -2000));
    const scroll = spyOn(target, 'scrollIntoView');
    fixture.componentInstance.catalogue('anchor-test');
    expect(scroll).not.toHaveBeenCalled();
    fixture.detectChanges();
    expect(scroll).toHaveBeenCalledOnceWith({ behavior: 'instant', block: 'start' });
  });

  it('scrolls to the updated catalogue once and drops work when leaving the page', () => {
    const fixture = TestBed.createComponent(ScrollHost);
    const target: HTMLElement = fixture.nativeElement.querySelector('#anchor-test');
    spyOn(target, 'getBoundingClientRect').and.returnValue(new DOMRect(0, 165));
    const scroll = spyOn(target, 'scrollIntoView');
    const { catalogue } = fixture.componentInstance;
    catalogue('anchor-test');
    catalogue('anchor-test');
    fixture.detectChanges();
    expect(scroll).toHaveBeenCalledOnceWith({ behavior: 'instant', block: 'start' });
    catalogue('anchor-test');
    fixture.destroy();
    TestBed.inject(ApplicationRef).tick();
    expect(scroll).toHaveBeenCalledTimes(1);
  });
});
