import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';

export interface PageRouteMetadata {
  title: string;
  description: string;
  cover?: string;
}

// Resolve the exact page before NavigationEnd, rather than shipping every
// book and legal description to the unrelated course and library pages.
function pathOf(route: ActivatedRouteSnapshot): string {
  let leaf = route;
  while (leaf.firstChild) leaf = leaf.firstChild;
  return leaf.pathFromRoot.flatMap(part => part.url).map(segment => segment.path).join('/');
}

export const resolveBookPageMetadata: ResolveFn<PageRouteMetadata | null> = route =>
  import('./book-metadata').then(({ bookMetadata }) => bookMetadata[pathOf(route)] ?? null);

export const resolveLegalPageMetadata: ResolveFn<PageRouteMetadata | null> = route =>
  import('./legal-metadata').then(({ legalMetadata }) => legalMetadata[pathOf(route)] ?? null);

export function pageMetadataChanged(from: ActivatedRouteSnapshot, to: ActivatedRouteSnapshot): boolean {
  return pathOf(from) !== pathOf(to);
}

export function resolvedPageMetadata(root: ActivatedRouteSnapshot): PageRouteMetadata | null {
  let route: ActivatedRouteSnapshot | null = root;
  while (route) {
    if (Object.prototype.hasOwnProperty.call(route.data, 'pageMetadata')) {
      return route.data['pageMetadata'] ?? null;
    }
    route = route.firstChild;
  }
  return null;
}
