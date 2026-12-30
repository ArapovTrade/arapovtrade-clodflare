import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlSegment } from '@angular/router';
import { resolveBookPageMetadata, resolveLegalPageMetadata, pageMetadataChanged, resolvedPageMetadata } from './page-route-metadata';
import { bookMetadata } from './book-metadata';
import { legalMetadata } from './legal-metadata';

const route = (path: string): ActivatedRouteSnapshot => ({
  firstChild: null,
  pathFromRoot: [{ url: path.split('/').map(name => new UrlSegment(name, {})) }],
  data: {},
}) as unknown as ActivatedRouteSnapshot;

describe('Route-local book and legal metadata', () => {
  it('resolves each publication edition exactly and only for its path', async () => {
    for (const [path, metadata] of Object.entries(bookMetadata)) {
      expect(await resolveBookPageMetadata(route(path), {} as RouterStateSnapshot)).toEqual(metadata);
    }
    expect(await resolveBookPageMetadata(route('ru/freestudying'), {} as RouterStateSnapshot)).toBeNull();
  });
  it('resolves legal metadata exactly and only for its path', async () => {
    for (const [path, metadata] of Object.entries(legalMetadata)) {
      expect(await resolveLegalPageMetadata(route(path), {} as RouterStateSnapshot)).toEqual(metadata);
    }
    expect(await resolveLegalPageMetadata(route('en/books'), {} as RouterStateSnapshot)).toBeNull();
  });
  it('runs again on a different book but not on the same path', () => {
    expect(pageMetadataChanged(route('ru/books'), route('ru/books/osnovy-treydinga'))).toBeTrue();
    expect(pageMetadataChanged(route('ru/books/osnovy-treydinga'), route('ru/books/osnovy-treydinga'))).toBeFalse();
  });
  it('reads resolved data from the route tree', () => {
    const metadata = bookMetadata['ru/books'];
    const tree = { data: {}, firstChild: { data: { pageMetadata: metadata } } } as unknown as ActivatedRouteSnapshot;
    expect(resolvedPageMetadata(tree)).toBe(metadata);
  });
});
