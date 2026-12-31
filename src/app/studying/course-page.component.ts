import {
  afterNextRender,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Input,
  NgZone,
} from '@angular/core';
import { CandleChartComponent } from './candle-chart.component';
import { courseCopy } from './course-copy';

@Component({
    selector: 'app-course-page',
    imports: [CandleChartComponent],
    templateUrl: './course-page.component.html',
    styleUrl: './course-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { '[attr.lang]': 'locale' }
})
export class CoursePageComponent {
  @Input({ required: true }) locale!: keyof typeof courseCopy;

  choice: 'early' | 'wait' | null = null;

  get copy() {
    return courseCopy[this.locale];
  }

  get result() {
    if (this.choice === 'early') return this.copy.earlyResult;
    if (this.choice === 'wait') return this.copy.waitResult;
    return this.copy.hint;
  }

  showRelatedLesson(units: HTMLElement) {
    const lesson = units.querySelector<HTMLDetailsElement>('#lesson-03');
    if (!lesson) return;
    lesson.open = true;
    lesson.querySelector('summary')?.focus({ preventScroll: true });
    lesson.scrollIntoView({ block: 'nearest' });
  }

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    const changes = inject(ChangeDetectorRef);

    // Keep the native exercise available until the live controls work, even if a bundle fails.
    afterNextRender(() => {
      const picked = host.querySelector<HTMLInputElement>('.native-answers input:checked');
      const restoreFocus = picked === document.activeElement;
      host.classList.add('exercise-ready');
      if (picked) {
        this.choice = picked.id === 'enter-early' ? 'early' : 'wait';
        changes.markForCheck();
        if (restoreFocus) {
          host.querySelector<HTMLButtonElement>(`[data-choice="${this.choice}"]`)?.focus({ preventScroll: true });
        }
        picked.checked = false;
      }
    });
    const zone = inject(NgZone);

    // Prevent the floating site buttons from covering the quiz or lesson controls.
    afterNextRender(() => zone.runOutsideAngular(() => {
      const floating = Array.from(document.querySelectorAll<HTMLElement>('.contact-sign-popup, .scroll-to-top'),
        element => ({ element, visibility: element.style.visibility }));
      if (!floating.length) return;
      const controls = Array.from(host.querySelectorAll('.course-actions, #practice .inner, #next a'));
      let frame = 0;
      const update = () => {
        frame = 0;
        const boxes = controls.map(control => control.getBoundingClientRect());
        // Read all geometry before writing; a burst of scroll and resize
        // notifications needs only the final layout for the next frame.
        const buttons = floating.map(({ element }) => element.getBoundingClientRect());
        floating.forEach(({ element, visibility }, index) => {
          const button = buttons[index];
          const overlaps = boxes.some(box =>
            button.right > box.left && button.left < box.right &&
            button.bottom > box.top && button.top < box.bottom
          );
          const next = overlaps ? 'hidden' : visibility;
          if (element.style.visibility !== next) element.style.visibility = next;
        });
      };
      const schedule = () => {
        if (!frame) frame = window.requestAnimationFrame(update);
      };

      const observer = new ResizeObserver(schedule);
      observer.observe(host);
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      update();
      destroy.onDestroy(() => {
        observer.disconnect();
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
        if (frame) window.cancelAnimationFrame(frame);
        for (const { element, visibility } of floating) {
          if (element.style.visibility !== visibility) element.style.visibility = visibility;
        }
      });
    }));
  }
}
