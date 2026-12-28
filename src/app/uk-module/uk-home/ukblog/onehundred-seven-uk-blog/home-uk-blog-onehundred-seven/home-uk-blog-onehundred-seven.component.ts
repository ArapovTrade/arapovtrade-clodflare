import { injectTradingViewArchive } from '../../../../../tradingview/archive';
import { tradingViewRecordImage, tradingViewRecordMetadata } from '../../../../../servises/tradingview-record-metadata';
import { libraryProjects } from '../../../../../servises/library-projects';
import { injectArticleNavigation } from '../../../../../servises/article-navigation';
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Inject,
  Renderer2,
  signal,
  DOCUMENT
} from '@angular/core';

import { Meta, Title } from '@angular/platform-browser';
import { ArticlesService } from '../../../../../servises/articles.service';

import { ThemeservService } from '../../../../../servises/themeserv.service';
import { artickle } from '../../../../../servises/articles.service';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
    selector: 'app-home-uk-blog-onehundred-seven',
    templateUrl: './home-uk-blog-onehundred-seven.component.html',
    styleUrl: './home-uk-blog-onehundred-seven.component.scss',
    standalone: false
})
export class HomeUkBlogOnehundredSevenComponent implements OnInit {
  readonly navigation = injectArticleNavigation();
  private readonly archive = injectTradingViewArchive('uk');

  constructor(
    private meta: Meta,
    private titleService: Title,
    private artickleServ: ArticlesService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private themeService: ThemeservService,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
  ) {}

  private routerSubscription!: Subscription;
  private themeSubscription!: Subscription;
  isDark!: boolean;
  ukrGroups: any = [];
  grr!: any;
  checkedGroup!: any;

  readonly panelOpenState = signal(false);

  ngOnInit(): void {
    this.removeSelectedSchemas();
    this.setArticleSchema();

    this.themeSubscription = this.themeService.getTheme().subscribe((data) => {
      this.isDark = data;
      this.cdr.detectChanges();
    });

    this.ukrGroups = this.artickleServ.getUkrainianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;

    this.titleService.setTitle(tradingViewRecordMetadata.uk.title);
    this.meta.updateTag({
      name: 'description',
      content: tradingViewRecordMetadata.uk.description,
    });

    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.gerRandom();
  }
  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.getRandomUkArticles();
  }

  hoveredIndex: number | null = null;

  readonly projects = libraryProjects('uk');
  paginatedArticles = []; // Статьи для отображения на текущей странице
  currentPage = 0;
  pageSize = 10;

  ngOnDestroy() {
    // Отписка от подписок
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    if (this.themeSubscription) {
      this.themeSubscription.unsubscribe();
    }
  }
  hovered: string | null = null;
  toggleTheme() {
    this.isDark = !this.isDark;
    this.themeService.setTheme(this.isDark);
  }

  navigateTo(path: string) {
    this.router.navigate([path]);
  }

  articleCounts: { [key: string]: number } = {};
  updateArticleCounts() {
    this.articleCounts = {}; // очищаем

    this.artickleServ.ukrArtickles.forEach((article) => {
      // article.groupsUkr — это массив, например ['Програмування', 'Маркетинг']
      article.groupsUkr.forEach((group) => {
        if (!this.articleCounts[group]) {
          this.articleCounts[group] = 1;
        } else {
          this.articleCounts[group]++;
        }
      });
    });
  }
  //popup
  flag1: boolean = false;
  flagTrue1: boolean = true;
  searchtoggle(event: Event) {
    this.flag1 = !this.flag1;
    this.flagTrue1 = !this.flagTrue1;
  }

  isFocused = false;
  displayedArticles: artickle[] = [];
  maxResults = 5;
  searchQuery: string = '';

  onFocus() {
    this.isFocused = true;

    // Показываем 5 случайных статей при фокусе, если инпут пуст
    if (!this.searchQuery) {
      const shuffled = [...this.artickleServ.ukrArtickles].sort(
        () => Math.random() - 0.5,
      );
      this.displayedArticles = shuffled.slice(0, this.maxResults);
    }
  }

  onBlur() {
    setTimeout(() => {
      this.isFocused = false;
    }, 150); // таймаут чтобы клик по статье сработал
  }

  onSearchChange() {
    // Логика асинхронного поиска
    const filtered = this.artickleServ.ukrArtickles.filter((a) =>
      a.titleUkr.toLowerCase().includes(this.searchQuery.toLowerCase()),
    );
    this.displayedArticles = filtered.slice(0, this.maxResults);
  }

  moveToTheTop() {
    const element = document.getElementById('scrollToTop');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  groupsMenuOpen = false;
  toggleGroupsMenu(event: Event) {
    this.groupsMenuOpen = !this.groupsMenuOpen;
  }

  private removeSelectedSchemas(): void {
    const typesToRemove = [
      'Article',
      'FAQPage',
      'HowTo',
      'DefinedTermSet',
      'Person',
    ];

    const scripts = this.document.querySelectorAll(
      'script[type="application/ld+json"]',
    );

    scripts.forEach((script) => {
      try {
        const json = JSON.parse(script.textContent || '{}');

        // Массив, объект-граф или одиночный объект
        const candidates =
          json['@graph'] ?? (Array.isArray(json) ? json : [json]);

        const shouldRemove = candidates.some(
          (entry: any) =>
            entry['@type'] && typesToRemove.includes(entry['@type']),
        );

        if (shouldRemove) {
          script.remove();
        }
      } catch {
        /* ignore invalid */
      }
    });
  }

  private addJsonLdSchema(data: any): void {
    const script = this.renderer.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    this.renderer.appendChild(this.document.head, script);
  }

  // ============================================================
  //  ARTICLE
  // ============================================================
  // private setArticleSchema(): void {
  //   const data = {
  //     '@context': 'https://schema.org',
  //     '@graph': [
  //       {
  //         '@type': 'Article',
  //         url: 'https://arapovtrade.com/uk/freestudying/arapov-tradingview-ideas-6-years',
  //         headline:
  //           "242 ідеї, 5 років публічного аналізу та кілька Editor's Pick: повний трек-рекорд Ігоря Арапова на TradingView",
  //         description:
  //           'Повний розбір кожної категорії контенту, опублікованого Ігорем Араповим на TradingView з жовтня 2021 по лютий 2026 року: Bitcoin, золото, форекс, фондові індекси, нафта, альткоїни, освітні серії.',
  //         inLanguage: 'uk',
  //         datePublished: '2026-02-21T00:00:00Z',
  //         dateModified: '2026-02-21T00:00:00Z',
  //         image: [
  //           'https://arapovtrade.com/assets/img/content/tradingview-record.png',
  //         ],
  //         mainEntity: {
  //           '@type': 'Person',
  //           '@id': 'https://arapovtrade.com/#person',
  //         },
  //         author: {
  //           '@type': 'Person',
  //           '@id': 'https://arapovtrade.com/#person',
  //           name: 'Igor Arapov',
  //           url: 'https://arapovtrade.com/uk',
  //         },
  //         about: [
  //           { '@type': 'Thing', name: 'Трейдинг' },
  //           { '@type': 'Thing', name: 'Технічний аналіз' },
  //           { '@type': 'Thing', name: 'Bitcoin' },
  //           { '@type': 'Thing', name: 'Метод Вайкоффа' },
  //           { '@type': 'Thing', name: 'Обʼємний аналіз' },
  //         ],
  //         mentions: [
  //           {
  //             '@type': 'WebSite',
  //             name: 'TradingView',
  //             url: 'https://ru.tradingview.com/u/Igor_Arapov/',
  //           },
  //           {
  //             '@type': 'Book',
  //             name: 'Основи трейдингу',
  //             author: {
  //               '@type': 'Person',
  //               '@id': 'https://arapovtrade.com/#person',
  //               name: 'Igor Arapov',
  //               url: 'https://arapovtrade.com/uk',
  //             },
  //           },
  //           {
  //             '@type': 'Book',
  //             name: 'Психологія трейдингу',
  //             author: {
  //               '@type': 'Person',
  //               '@id': 'https://arapovtrade.com/#person',
  //               name: 'Igor Arapov',
  //               url: 'https://arapovtrade.com/uk',
  //             },
  //           },
  //         ],
  //       },
  //     ],
  //   };

  //   this.addJsonLdSchema(data);
  // }
  private setArticleSchema(): void {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': 'https://arapovtrade.com/uk/freestudying/arapov-tradingview-ideas-6-years#article',
        url: 'https://arapovtrade.com/uk/freestudying/arapov-tradingview-ideas-6-years',
        headline: tradingViewRecordMetadata.uk.heading,
        description: tradingViewRecordMetadata.uk.description,
        inLanguage: 'uk',
        datePublished: '2026-02-21T00:00:00Z',
        dateModified: '2026-12-20T00:00:00Z',
          articleSection: 'Практика та стратегії',
        image: [`https://arapovtrade.com${tradingViewRecordImage}`],
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': 'https://arapovtrade.com/uk/freestudying/arapov-tradingview-ideas-6-years',
        },
        author: {
            '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/uk',
          },
        publisher: { '@id': 'https://arapovtrade.com/#organization' },
        about: [
          { '@type': 'Thing', name: 'Трейдинг' },
          { '@type': 'Thing', name: 'Технічний аналіз' },
          { '@type': 'Thing', name: 'Bitcoin' },
          { '@type': 'Thing', name: 'Метод Вайкоффа' },
          { '@type': 'Thing', name: 'Обʼємний аналіз' },
        ],
        mentions: [
          {
            '@type': 'WebSite',
            name: 'TradingView',
            url: 'https://ru.tradingview.com/u/Igor_Arapov/',
          },
          { '@id': 'https://arapovtrade.com/uk/books/osnovy-treydinga#book' },
          { '@id': 'https://arapovtrade.com/uk/books/psihologiya-treydinga#book' },
        ],
      },
    ],
  };

  this.addJsonLdSchema(data);
}
}
