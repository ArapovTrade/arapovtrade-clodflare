
import { NgModule, DOCUMENT } from '@angular/core';
import { BEFORE_APP_SERIALIZED, ServerModule } from '@angular/platform-server';
import { readFile } from 'node:fs/promises';

import { AppModule } from './app.module';
import { AppComponent } from './app.component';
import { normalizeLinkTargets } from './servises/link-targets';
import { fillCourseStatic } from './course/course-static';
import { courseStaticAssets } from './course/course-static-assets';

// Reuse the rendered mobile source so the preload matches the breakpoint.
function preloadMobileImage(doc: Document) {
  return () => {
    const image = doc.querySelector('img[fetchpriority="high"]');
    const source = image?.parentElement?.tagName === 'PICTURE'
      ? image.parentElement.querySelector('source[media][srcset]')
      : image;
    const viewport = doc.head.querySelector('meta[name="viewport"]');
    const candidates = source?.getAttribute('srcset')?.trim();
    if (!source || !viewport || !candidates) return;

    const link = doc.createElement('link');
    link.setAttribute('rel', 'preload');
    link.setAttribute('as', 'image');
    // The workshop uses one identical lightweight SVG on every viewport:
    // a plain href allows immediate discovery and reuse by both picture candidates.
    if (image?.parentElement?.classList.contains('workshop-cover') && !/[\s,]/.test(candidates)) {
      link.setAttribute('href', candidates);
      link.setAttribute('fetchpriority', 'high');
      doc.head.insertBefore(link, viewport.nextSibling);
      return;
    }
    const media = source.getAttribute('media');
    if (media) link.setAttribute('media', media);
    // Let the browser choose the same candidate as the image, including on high-DPI screens.
    const sizes = source.getAttribute('sizes');
    if (sizes) {
      link.setAttribute('imagesrcset', candidates);
      link.setAttribute('imagesizes', sizes);
    } else if (!/[\s,]/.test(candidates)) {
      link.setAttribute('href', candidates);
    } else {
      return;
    }
    link.setAttribute('fetchpriority', 'high');
    doc.head.insertBefore(link, viewport.nextSibling);
  };
}

// The course preview is the mobile LCP element. Discover its density-matched
// source immediately while preserving the desktop hero's existing preload.
function preloadCoursePreview(doc: Document) {
  return () => {
    const source = doc.querySelector('app-interactive-course-launch .course-preview source[media][srcset]');
    const viewport = doc.head.querySelector('meta[name="viewport"]');
    const candidates = source?.getAttribute('srcset')?.trim();
    const media = source?.getAttribute('media');
    if (!viewport || !candidates || !media) return;
    const link = doc.createElement('link');
    link.setAttribute('rel', 'preload');
    link.setAttribute('as', 'image');
    link.setAttribute('media', media);
    link.setAttribute('imagesrcset', candidates);
    const sizes = source?.getAttribute('sizes');
    if (sizes) link.setAttribute('imagesizes', sizes);
    const type = source?.getAttribute('type');
    if (type) link.setAttribute('type', type);
    // Preload only the first, typed source. Browsers without AVIF support
    // skip this preload and load the original eager WebP fallback normally.
    // Do not preload both formats or set href: that can duplicate downloads.
    link.setAttribute('fetchpriority', 'high');
    doc.head.insertBefore(link, viewport.nextSibling);
  };
}

// Insert the article after Angular has serialized its hydration instructions.
// Only the three TradingView routes need the archive data.
function prerenderArchive(doc: Document) {
  return async () => {
    const host = doc.querySelector<HTMLElement>('[data-tv-archive]');
    const code = host?.getAttribute('data-tv-archive');
    if (host && (code === 'ru' || code === 'uk' || code === 'en')) {
      // Discover above-the-fold assets before parsing the archive's body.
      const afterViewport = doc.head.querySelector('meta[name="viewport"]')?.nextSibling ?? null;
      for (const [as, href] of [
        ['font', '/assets/fonts/Lato/ArapovUI-v3-Regular.woff2'],
        ['font', '/assets/fonts/Lato/ArapovUI-v3-SemiBold.woff2'],
        ['image', '/assets/img/content/tradingview-record.webp'],
      ]) {
        // Shared critical fonts are already present on every prerendered page.
        if (doc.head.querySelector('link[rel="preload"][as="' + as + '"][href="' + href + '"]')) continue;
        const link = doc.createElement('link');
        link.setAttribute('rel', 'preload');
        link.setAttribute('as', as);
        link.setAttribute('href', href);
        if (as === 'font') {
          link.setAttribute('type', 'font/woff2');
          link.setAttribute('crossorigin', 'anonymous');
        }
        if (as === 'image') link.setAttribute('fetchpriority', 'high');
        doc.head.insertBefore(link, afterViewport);
      }
      // Inline the same stylesheet used on client-side navigation so the
      // first paragraph can paint without waiting for a blocking CSS request.
      const [css, { renderArchive }, {publications}, {default:edition}] = await Promise.all([
        readFile('public/assets/tv/archive.css', 'utf8'),
        import('./tradingview/render'),
        import('./tradingview/publications'),
        ({ru:()=>import('./tradingview/ru'),uk:()=>import('./tradingview/uk'),en:()=>import('./tradingview/en')})[code](),
      ]);
      const style = doc.createElement('style');
      style.id = 'tv-archive-style';
      style.textContent = css;
      doc.head.appendChild(style);
      host.innerHTML = renderArchive(code,publications,edition);
      normalizeLinkTargets(host);
    }
  };
}

// Add the authored native course fragments after Angular's hydration instructions.
function prerenderCourse(doc: Document) {
  return async () => {
    const first=doc.querySelector<HTMLElement>('[data-course-static]');
    const lang=first?.getAttribute('data-course-static')?.split(':')[0];
    if(lang==='ru'||lang==='uk'||lang==='en'){
      const data=JSON.parse(await readFile('public'+courseStaticAssets[lang],'utf8'));
      fillCourseStatic(doc,lang,data);
    }
  };
}

@NgModule({
  imports: [
    AppModule,
    ServerModule,
  ],
  providers: [
    { provide: BEFORE_APP_SERIALIZED, multi: true, useFactory: (doc: Document) => () => normalizeLinkTargets(doc), deps: [DOCUMENT] },
    { provide: BEFORE_APP_SERIALIZED, multi: true, useFactory: prerenderArchive, deps: [DOCUMENT] },
    { provide: BEFORE_APP_SERIALIZED, multi: true, useFactory: prerenderCourse, deps: [DOCUMENT] },
    { provide: BEFORE_APP_SERIALIZED, multi: true, useFactory: preloadMobileImage, deps: [DOCUMENT] },
    { provide: BEFORE_APP_SERIALIZED, multi: true, useFactory: preloadCoursePreview, deps: [DOCUMENT] },
  ],
  bootstrap: [AppComponent],
})
export class AppServerModule {}
