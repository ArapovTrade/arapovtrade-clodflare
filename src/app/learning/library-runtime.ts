import { Injector, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { LearningProgressService } from './learning-progress.service';
import { installLearningControls } from './learning-controls';
import { installReadingResume } from './reading-resume';
import { installRouteEntryScroll } from './route-entry-scroll';

export function activateLibrary(document: Document, router: Router, injector: Injector, zone: NgZone): () => void {
  const progress = injector.get(LearningProgressService);
  zone.run(() => progress.init());
  const stopControls = installLearningControls(document, router, progress);
  const stopResume = installReadingResume(document, router);
  const stopRouteEntry = installRouteEntryScroll(document, router);
  return () => {
    stopControls();
    stopResume();
    stopRouteEntry();
    zone.run(() => progress.suspend());
  };
}

export function suspendLibrary(injector: Injector, zone: NgZone): void {
  zone.run(() => injector.get(LearningProgressService).suspend());
}
