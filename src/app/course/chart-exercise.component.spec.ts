import { TestBed } from '@angular/core/testing';
import { ChartExerciseComponent } from './chart-exercise.component';

describe('Course chart exercise opened before hydration', () => {
  for (const opened of [true, false]) {
    it('adopts the initial native open state ' + opened, () => {
      const fixture = TestBed.createComponent(ChartExerciseComponent);
      fixture.componentRef.setInput('exerciseId', 'range');
      const details = fixture.nativeElement.querySelector('details.chart-exercise') as HTMLDetailsElement;
      details.open = opened;
      fixture.detectChanges();
      // No toggle is dispatched here. The server-rendered disclosure already changed.
      expect(fixture.componentInstance.opened()).toBe(opened);
      fixture.detectChanges();
      expect(!!details.querySelector('.chart-exercise-primary')).toBe(opened);
      details.open = !opened;
      details.dispatchEvent(new Event('toggle'));
      fixture.detectChanges();
      expect(!!details.querySelector('.chart-exercise-primary')).toBe(!opened);
    });
  }
});
