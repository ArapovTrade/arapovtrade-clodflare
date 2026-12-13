import { DOCUMENT } from '@angular/common';
import { NgModule } from '@angular/core';
import { BEFORE_APP_SERIALIZED, ServerModule } from '@angular/platform-server';

import { AppModule } from './app.module';
import { AppComponent } from './app.component';

// Use the rendered home page's mobile source so the preload matches its theme and breakpoint.
function preloadMobileNumbers(doc: Document) {
  return () => {
    const source = doc.querySelector('picture.numbers-widget source[media][srcset]');
    const viewport = doc.head.querySelector('meta[name="viewport"]');
    if (!source || !viewport) return;

    const link = doc.createElement('link');
    link.setAttribute('rel', 'preload');
    link.setAttribute('as', 'image');
    link.setAttribute('href', source.getAttribute('srcset')!);
    link.setAttribute('media', source.getAttribute('media')!);
    link.setAttribute('fetchpriority', 'high');
    doc.head.insertBefore(link, viewport.nextSibling);
  };
}

@NgModule({
  imports: [
    AppModule,
    ServerModule,
  ],
  providers: [
    { provide: BEFORE_APP_SERIALIZED, multi: true, useFactory: preloadMobileNumbers, deps: [DOCUMENT] },
  ],
  bootstrap: [AppComponent],
})
export class AppServerModule {}
