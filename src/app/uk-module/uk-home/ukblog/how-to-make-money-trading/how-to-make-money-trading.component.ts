import { DOCUMENT } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { injectArticleNavigation } from '../../../../servises/article-navigation';
import { ArticlesService } from '../../../../servises/articles.service';
import { ThemeservService } from '../../../../servises/themeserv.service';

@Component({
  selector: 'app-uk-how-to-make-money-trading',
  templateUrl: './how-to-make-money-trading.component.html',
  styleUrl: '../../../../styles/articles/how-to-make-money-trading.scss',
})
export class HowToMakeMoneyTradingUkComponent implements OnInit {
  private readonly document = inject(DOCUMENT);
  private readonly articles = inject(ArticlesService);
  private readonly dark = toSignal(inject(ThemeservService).getTheme(), { initialValue: false });
  readonly navigation = injectArticleNavigation();
  readonly groups = this.articles.getUkrainianGroups();
  readonly checkedGroup = this.articles.selectedGroups;
  readonly popularArticles = this.articles.getRandomUkArticles();
  readonly articleCounts: Record<string, number> = {};
  readonly projects = [
    { title: 'Книги з трейдингу', link: 'https://arapovtrade.com/uk/books' },
    { title: 'Професійні курси', link: 'https://arapovtrade.com/uk/studying' },
    { title: 'Базовий курс', link: 'https://arapovtrade.com/uk/freestudying/freeeducation' },
  ];
  hoveredIndex: number | null = null;

  get isDark(): boolean {
    return this.dark();
  }

  ngOnInit(): void {
    for (const item of this.articles.ukrArtickles) {
      for (const group of item.groupsUkr) {
        this.articleCounts[group] = (this.articleCounts[group] ?? 0) + 1;
      }
    }

    // AppComponent uses this same catalogue entry for page metadata and breadcrumbs.
    const article = this.articles.getArticleByLink('how-to-make-money-trading');
    if (!article) return;
    const site = 'https://arapovtrade.com';
    const url = site + '/uk/freestudying/' + article.linkUkr;
    const script = this.document.createElement('script');
    script.id = 'trading-income-article';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': url + '#article',
      url,
      headline: article.titleUkr,
      description: article.descrUkr,
      datePublished: '2026-12-16',
      dateModified: '2026-12-16',
      articleSection: article.groupsUkr[0],
      inLanguage: 'uk',
      image: site + article.imgUkr,
      author: {
        '@type': 'Person',
        '@id': site + '/#person',
        name: 'Igor Arapov',
        url: site + '/uk',
      },
      publisher: { '@id': site + '/#organization' },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': url,
        breadcrumb: { '@id': url + '#breadcrumb' },
      },
    });
    this.document.getElementById(script.id)?.remove();
    this.document.head.appendChild(script);
  }

  moveToTheTop(): void {
    this.document.getElementById('scrollToTop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
