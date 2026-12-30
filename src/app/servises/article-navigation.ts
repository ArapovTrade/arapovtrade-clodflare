import { inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ArticleSidebarService } from './article-sidebar.service';
import { libraryGroupFragment } from './library-groups';

/** One instance per article. The router activates a new component for each slug. */
export function injectArticleNavigation() {
  const router = inject(Router);
  const articles = inject(ArticleSidebarService).ukrArtickles;
  const segments = inject(ActivatedRoute).snapshot.pathFromRoot
    .flatMap(route => route.url.map(segment => segment.path));
  const [language, , slug] = segments;
  const library = `/${language ?? 'uk'}/freestudying`;
  const index = articles.findIndex(article => article.linkUkr === slug);

  // The course and about page sit outside the circular reading list.
  // From those pages, enter the list at its last or first article respectively.
  const previous = index > 0 ? articles[index - 1] : articles.at(-1);
  const next = articles[index + 1] ?? articles[0];

  return {
    previous: previous ? `${library}/${previous.linkUkr}` : library,
    next: next ? `${library}/${next.linkUkr}` : library,
    onGroupChange(event: Event) {
      // From an article, even the current category is a destination.
      // The catalogue handles toggling its own filter separately.
      const { value } = event.target as HTMLInputElement;
      return router.navigate([library], { fragment: libraryGroupFragment(value) });
    },
  };
}

// Shared article-page schema lifecycle, using the existing article navigation chunk.
export { removeArticlePageSchemas, appendArticlePageSchema } from './article-schema-helpers';
