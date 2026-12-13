import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/** A sticky sidebar can be taller than the viewport. Keep keyboard focus visible
 * without introducing a second scroll area or moving links under the pointer. */
@Directive({ selector: '[appLibrarySidebar]', standalone: true })
export class LibrarySidebarDirective {
  private readonly panel = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  @HostListener('document:focusin', ['$event'])
  revealFocusedItem(event: FocusEvent) {
    const target = event.target;
    const panel = this.panel;
    if (!(target instanceof HTMLElement) || !panel.contains(target)) {
      panel.style.removeProperty('--sidebar-top');
      return;
    }
    if (!target.matches('a:focus-visible, input:focus-visible') ||
        getComputedStyle(panel).position !== 'sticky') return;

    const item = (target.closest('label') ?? target).getBoundingClientRect();
    if (item.top >= 4 && item.bottom <= window.innerHeight - 4) return;
    const middle = item.top - panel.getBoundingClientRect().top + item.height / 2;
    const top = Math.min(20, Math.round(window.innerHeight / 2 - middle));
    panel.style.setProperty('--sidebar-top', top + 'px');
  }
}
