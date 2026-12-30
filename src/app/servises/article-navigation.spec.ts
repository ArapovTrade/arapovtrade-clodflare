import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, PRIMARY_OUTLET, Router, UrlSegment } from '@angular/router';
import { injectArticleNavigation } from './article-navigation';
import { ArticlesService } from './articles.service';
import {ArticleSidebarService} from './article-sidebar.service';
import { libraryGroups } from './library-groups';

describe('Article navigation', () => {
  let router: Router;
  let articles: ArticlesService;
  let snapshot: { pathFromRoot: { url: UrlSegment[] }[] };

  beforeEach(() => {
    snapshot = { pathFromRoot: [] };
    TestBed.configureTestingModule({
      providers: [{ provide: ActivatedRoute, useValue: { snapshot } }],
    });
    router = TestBed.inject(Router);
    articles = TestBed.inject(ArticlesService);
  });

  function open(url: string) {
    const { segments } = router.parseUrl(url).root.children[PRIMARY_OUTLET];
    // The lazy article module has an empty child route under the slug.
    snapshot.pathFromRoot = [{ url: [] }, ...segments.map(segment => ({ url: [segment] })), { url: [] }];
    return TestBed.runInInjectionContext(injectArticleNavigation);
  }

  for (const language of ['uk', 'ru', 'en'] as const) {
    const library = `/${language}/freestudying`;

    it(`keeps ${language} neighbours consistent across fragments, tracking parameters and list boundaries`, () => {
      const slugs = articles.ukrArtickles.map(article => article.linkUkr);
      const pages = [...slugs, 'freeeducation', 'about'];
      for (const slug of pages) {
        const index = slugs.indexOf(slug);
        const before = index < 0 ? slugs.length - 1 : (index + slugs.length - 1) % slugs.length;
        const after = (index + 1) % slugs.length;
        for (const suffix of ['', '?utm_source=qa', '#topic-03', '?utm_source=qa#topic-03']) {
          const url = `${library}/${slug}${suffix}`;
          const links = open(url);
          expect(links.previous).withContext(url).toBe(`${library}/${slugs[before]}`);
          expect(links.next).withContext(url).toBe(`${library}/${slugs[after]}`);
        }
      }
    });

    it(`opens each ${language} category from an article even if it is already selected`, () => {
      const navigate = spyOn(router, 'navigate').and.resolveTo(true);
      const links = open(`${library}/bitcoin-guide#topic-03`);
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.addEventListener('change', links.onGroupChange);
      for (const group of libraryGroups) {
        checkbox.value = group[language];
        for (const checked of [true, false]) {
          checkbox.checked = checked;
          checkbox.dispatchEvent(new Event('change'));
          expect(navigate.calls.mostRecent().args).toEqual([[library], {
            fragment: 'group-' + group.slug,
          }]);
        }
      }
    });
  }

  it('offers a safe return to the library for an empty catalogue', () => {
    Object.defineProperty(TestBed.inject(ArticleSidebarService),'ukrArtickles',{value:[]});
    const links = open('/en/freestudying/about');
    expect(links.previous).toBe('/en/freestudying');
    expect(links.next).toBe('/en/freestudying');
  });
});
