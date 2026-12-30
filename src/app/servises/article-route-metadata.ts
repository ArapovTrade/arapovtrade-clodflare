import { Injector, inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import type { artickle } from './articles.service';

// Route data is resolved before NavigationEnd on both SSR and the client.
// This keeps the complete library catalogue off unrelated routes without
// making search metadata depend on a background asynchronous update.
function slugOf(route: ActivatedRouteSnapshot): string {
  let leaf = route;
  while (leaf.firstChild) leaf = leaf.firstChild;
  return leaf.pathFromRoot.flatMap(part => part.url).at(-1)?.path ?? '';
}

export const resolveArticleMetadata: ResolveFn<artickle | null> = (route) => {
  const slug = slugOf(route);
  if (!slug || slug === 'freestudying') return null;
  const injector = inject(Injector);
  return import('./articles.service').then(({ ArticlesService }) =>
    injector.get(ArticlesService).getArticleByLink(slug));
};

export function articleMetadataChanged(from: ActivatedRouteSnapshot, to: ActivatedRouteSnapshot): boolean {
  return slugOf(from) !== slugOf(to);
}

export function resolvedArticleMetadata(root: ActivatedRouteSnapshot): artickle | null {
  let route: ActivatedRouteSnapshot | null = root;
  while (route) {
    if (Object.prototype.hasOwnProperty.call(route.data, 'articleMetadata')) return route.data['articleMetadata'] ?? null;
    route = route.firstChild;
  }
  return null;
}
