import { Injector, NgZone } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

export function isLibraryPath(path: string): boolean {
  return /^\/(ru|uk|en)\/freestudying(?:\/|$)/.test(path);
}

// Only the library needs progress storage, reading input listeners and controls.
// A navigation that leaves the library while its chunk is loading must not
// activate those handlers on the destination page.
export function installLibraryScope(document: Document, router: Router, injector: Injector, zone: NgZone): () => void {
  const view = document.defaultView;
  if (!view) return () => {};
  let disposed = false;
  let loading = false;
  let stop: (() => void) | undefined;
  const inLibrary = () => isLibraryPath(view.location.pathname);
  const sync = () => {
    if (disposed || !inLibrary()) {
      stop?.();
      stop = undefined;
      return;
    }
    if (stop || loading) return;
    loading = true;
    void import('./library-runtime').then(module => {
      loading = false;
      if (!disposed && inLibrary()) stop = module.activateLibrary(document, router, injector, zone);
      else module.suspendLibrary(injector, zone);
    }).catch(error => {
      loading = false;
      console.error('Unable to initialize library controls', error);
    });
  };
  const nav = router.events.subscribe(event => { if (event instanceof NavigationEnd) sync(); });
  sync();
  return () => { disposed = true; nav.unsubscribe(); stop?.(); };
}
