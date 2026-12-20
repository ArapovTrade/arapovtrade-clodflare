import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, Component, ContentChild, Input, signal, TemplateRef, WritableSignal } from '@angular/core';

@Component({
  standalone: true,
  selector: 'app-exercise-options',
  imports: [NgTemplateOutlet],
  styleUrl: './exercise-options.component.scss',
  template: `
    @if (interactive()) {
      <div class="options" role="group" [attr.aria-labelledby]="labelledBy">
        @for (option of options; track option.value) {
          <button type="button" [attr.aria-pressed]="selected() === option.value"
                  (click)="selected.set(option.value)">{{ option.label }}</button>
        }
      </div>
      <output aria-live="polite" aria-atomic="true">
        <ng-container *ngTemplateOutlet="answer; context: { $implicit: selected() }" />
      </output>
    } @else {
      <div role="group" [attr.aria-labelledby]="labelledBy">
        @for (option of options; track option.value) {
          <details [attr.name]="labelledBy" [attr.open]="selected() === option.value ? '' : null">
            <summary>{{ option.label }}</summary>
            <ng-container *ngTemplateOutlet="answer; context: { $implicit: option.value }" />
          </details>
        }
      </div>
    }
  `,
})
export class ExerciseOptionsComponent {
  @Input({ required: true }) options!: readonly { value: number; label: string }[];
  @Input({ required: true }) selected!: WritableSignal<number>;
  @Input() labelledBy = 'exercise-question';
  @ContentChild(TemplateRef, { static: true }) answer!: TemplateRef<{ $implicit: number }>;
  readonly interactive = signal(false);

  constructor() {
    // Prerender every answer and keep the native controls until Angular takes over.
    afterNextRender(() => this.interactive.set(true));
  }
}
