import { TestBed } from '@angular/core/testing';
import { CoursePageComponent } from './course-page.component';
import { courseCopy } from './course-copy';

describe('CoursePageComponent', () => {
  for (const locale of ['uk', 'ru', 'en'] as const) {
    it(`links to the ${locale} course and lets the visitor retry the exercise`, () => {
      const fixture = TestBed.createComponent(CoursePageComponent);
      fixture.componentRef.setInput('locale', locale);
      fixture.detectChanges();
      const copy = courseCopy[locale];
      const page: HTMLElement = fixture.nativeElement;
      const button = (selector: string) => page.querySelector<HTMLButtonElement>(selector)!;
      const result = () => page.querySelector('#result')!.textContent!.trim();

      expect(page.querySelector('.course-actions a')!.getAttribute('href')).toBe(copy.url + '#join');
      expect(page.querySelector('#next a')!.getAttribute('href')).toBe(copy.url);
      expect(page.querySelectorAll('.units details').length).toBe(6);
      expect(result()).toBe(copy.hint);

      for (const choice of ['early', 'wait'] as const) {
        button(`[data-choice="${choice}"]`).click();
        fixture.detectChanges();
        expect(result()).toBe(choice === 'early' ? copy.earlyResult : copy.waitResult);
        expect(page.querySelector('.exercise-chart.revealed')).toBeTruthy();
        button('#related').click();
        expect(page.querySelector<HTMLDetailsElement>('#lesson-03')!.open).toBeTrue();
        button('#again').click();
        fixture.detectChanges();
        expect(result()).toBe(copy.hint);
        expect(page.querySelector('.exercise-chart.revealed')).toBeNull();
      }
    });
  }
});
