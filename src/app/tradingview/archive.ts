import { afterNextRender, DestroyRef, ElementRef, inject, NgZone } from '@angular/core';
import type { Locale } from './render';
import { enhanceArchive } from './interactive';

export function injectTradingViewArchive(lang: Locale) {
  const host = inject<ElementRef<HTMLElement>>(ElementRef);
  const destroy = inject(DestroyRef);
  const zone = inject(NgZone);
  return afterNextRender(() => zone.runOutsideAngular(async () => {
    const archive = host.nativeElement.querySelector<HTMLElement>('[data-tv-archive]');
    if (!archive) return;
    // Direct visits have the styles in the document head. In-app visits
    // fetch them in parallel with the archive and release them on navigation.
    let styles = document.getElementById('tv-archive-style');
    if (!styles) {
      const link = document.createElement('link');
      link.id = 'tv-archive-style';
      link.rel = 'stylesheet';
      link.href = '/assets/tv/archive.css';
      styles = document.head.appendChild(link);
    }
    destroy.onDestroy(() => styles.remove());
    // Direct visits already have all the HTML. Only client-side navigation
    // needs to load the local publications and the current translation.
    if (!archive.querySelector('.library')) {
      try {
        const { renderArchive } = await import('./render');
        const html = await renderArchive(lang);
        if (!archive.isConnected) return;
        archive.innerHTML = html;
      } catch {
        // A stale tab may reference a chunk from a previous deployment.
        const retry = document.createElement('a');
        retry.href = location.href;
        retry.textContent = { ru: 'Открыть архив', uk: 'Відкрити архів', en: 'Open archive' }[lang];
        retry.onclick = event => { event.preventDefault(); location.reload(); };
        archive.replaceChildren(retry);
        return;
      }
    }
    destroy.onDestroy(enhanceArchive(archive, lang));
  }));
}
