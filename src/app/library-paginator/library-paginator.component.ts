import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

export interface LibraryPageEvent {
  pageIndex: number;
  pageSize: number;
  length: number;
  previousPageIndex: number;
}
export type PaginatorLocale = 'ru' | 'uk' | 'en';
const labels = {
  ru: { of: 'из', previous: 'Предыдущая страница', next: 'Следующая страница' },
  uk: { of: 'з', previous: 'Попередня сторінка', next: 'Наступна сторінка' },
  en: { of: 'of', previous: 'Previous page', next: 'Next page' },
} as const;

/** The catalogue has a fixed page size; no select, overlay or animation engine is required. */
export function libraryRangeLabel(locale: PaginatorLocale, pageIndex: number, pageSize: number, length: number): string {
  return length && pageSize
    ? `${pageIndex * pageSize + 1} – ${Math.min((pageIndex + 1) * pageSize, length)} ${labels[locale].of} ${length}`
    : `0 ${labels[locale].of} ${length}`;
}

@Component({
  selector: 'app-library-paginator',
  standalone: true,
  templateUrl: './library-paginator.component.html',
  styleUrl: './library-paginator.component.scss',
  host: { role: 'group' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LibraryPaginatorComponent {
  @Input({ required: true }) locale!: PaginatorLocale;
  @Input() pageIndex = 0;
  @Input() pageSize = 72;
  @Input() length = 0;
  @Output() readonly page = new EventEmitter<LibraryPageEvent>();

  get copy() { return labels[this.locale]; }
  get range() { return libraryRangeLabel(this.locale, this.pageIndex, this.pageSize, this.length); }
  get previousDisabled() { return this.pageIndex <= 0 || this.pageSize <= 0; }
  get nextDisabled() { return this.pageSize <= 0 || (this.pageIndex + 1) * this.pageSize >= this.length; }

  move(delta: -1 | 1) {
    if (delta === -1 ? this.previousDisabled : this.nextDisabled) return;
    this.page.emit({ pageIndex: this.pageIndex + delta, pageSize: this.pageSize, length: this.length, previousPageIndex: this.pageIndex });
  }
}
