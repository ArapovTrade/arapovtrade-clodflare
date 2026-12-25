import { provideZoneChangeDetection, NgModule } from "@angular/core";
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatPaginatorModule } from '@angular/material/paginator';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting,
} from '@angular/platform-browser-dynamic/testing';
import { provideRouter, RouterModule } from '@angular/router';

// Keep the CLI's strict template checks and dispose the test injector after each spec.
@NgModule({ providers: [ provideZoneChangeDetection() ] })
export class ZoneChangeDetectionModule {}


TestBed.initTestEnvironment([ZoneChangeDetectionModule, BrowserDynamicTestingModule], platformBrowserDynamicTesting(), {
  errorOnUnknownElements: true,
  errorOnUnknownProperties: true,
  teardown: { destroyAfterEach: true },
});

// Page components write metadata outside the Angular fixture. Restore only those
// tags, leaving Karma scripts, styles and the rest of the test document intact.
const metadata = 'title, meta[name], meta[property], link[rel="canonical"], link[hreflang], script[type="application/ld+json"]';
let originalMetadata: Node[];

beforeEach(() => {
  originalMetadata = Array.from(document.head.querySelectorAll(metadata), tag => tag.cloneNode(true));
  TestBed.configureTestingModule({
    imports: [
      RouterModule,
      FormsModule,
      MatExpansionModule,
      MatPaginatorModule,
      BrowserAnimationsModule,
    ],
    providers: [provideRouter([])],
  });
});

afterEach(() => {
  document.head.querySelectorAll(metadata).forEach(tag => tag.remove());
  document.head.append(...originalMetadata);
});
