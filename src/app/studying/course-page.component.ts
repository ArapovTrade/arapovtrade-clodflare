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
  standalone: true,
  imports: [CandleChartComponent],
  templateUrl: './course-page.component.html',
  styleUrl: './course-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.dark]': 'dark', '[attr.lang]': 'locale' },
})
export class CoursePageComponent {
  @Input({ required: true }) locale!: keyof typeof courseCopy;
  @Input() dark = false;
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
      const update = () => {
        const boxes = controls.map(control => control.getBoundingClientRect());
        for (const { element, visibility } of floating) {
          const button = element.getBoundingClientRect();
          const overlaps = boxes.some(box =>
            button.right > box.left && button.left < box.right &&
            button.bottom > box.top && button.top < box.bottom
          );
          element.style.visibility = overlaps ? 'hidden' : visibility;
        }
      };

      const observer = new ResizeObserver(update);
      observer.observe(host);
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      update();
      destroy.onDestroy(() => {
        observer.disconnect();
        window.removeEventListener('scroll', update);
        window.removeEventListener('resize', update);
        for (const { element, visibility } of floating) element.style.visibility = visibility;
      });
    }));
  }
}
