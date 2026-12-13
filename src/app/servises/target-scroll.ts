import { DOCUMENT } from '@angular/common';
import { AfterRenderRef, Injectable, Injector, afterNextRender, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
class TargetScroll {
  private readonly document = inject(DOCUMENT);
  private pending?: AfterRenderRef;
  private waitingForFonts?: AbortController;

  show(id: string, offset: number | undefined, injector: Injector) {
    // The library shell and the nested FAQ both receive the same fragment.
    // Keep the last request, preserving the previous callback order.
    this.waitingForFonts?.abort();
    this.pending?.destroy();
    this.pending = afterNextRender(() => {
      this.pending = undefined;
      const target = this.document.getElementById(id);
      const view = this.document.defaultView;
      if (!target || !view) return;
      if (offset === undefined) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      const align = () => {
        const top = target.getBoundingClientRect().top + view.scrollY - offset;
        view.scrollTo({ top, behavior: 'smooth' });
      };
      // On a cold deep link the browser already shows the anchor. Measure its
      // final offset once the initial fonts have settled. Never take the scroll
      // back from a reader who has started navigating in the meantime.
      const hash = view.location.hash;
      if (hash !== '#' + id || this.document.readyState === 'complete' ||
          this.document.fonts?.status !== 'loading' || view.navigator.userActivation?.hasBeenActive) {
        align();
        return;
      }
      const wait = this.waitingForFonts = new AbortController();
      const cancel = () => wait.abort();
      for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
        view.addEventListener(type, cancel, { passive: true, signal: wait.signal });
      }
      void this.document.fonts.ready.then(() => {
        const active = !wait.signal.aborted && target.isConnected && view.location.hash === hash;
        wait.abort();
        if (this.waitingForFonts === wait) this.waitingForFonts = undefined;
        if (active) align();
      });
    }, { injector });
  }
}

/** The component injector cancels its pending work on destroy. No DOM reads during SSR. */
export function injectTargetScroll(offset?: number) {
  const injector = inject(Injector);
  const scroll = inject(TargetScroll);
  const router = inject(Router);
  const route = inject(ActivatedRoute);

  return (id: string, event?: MouseEvent) => {
    if (event) {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // A new fragment is handled by the route subscription. A repeated click emits nothing.
      if (route.snapshot.fragment !== id) {
        void router.navigate([], { fragment: id, queryParamsHandling: 'preserve' });
        return;
      }
    }
    scroll.show(id, offset, injector);
  };
}
