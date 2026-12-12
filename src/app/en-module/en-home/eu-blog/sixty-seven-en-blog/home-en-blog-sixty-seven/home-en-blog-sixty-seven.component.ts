import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Inject,
  Renderer2,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ThemeservService } from '../../../../../servises/themeserv.service';
import { artickle } from '../../../../../servises/articles.service';
import { Subscription } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router'; import { ActivatedRoute } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ArticlesService } from '../../../../../servises/articles.service';

@Component({
  selector: 'app-home-en-blog-sixty-seven',
  templateUrl: './home-en-blog-sixty-seven.component.html',
  styleUrl: './home-en-blog-sixty-seven.component.scss',
})
export class HomeEnBlogSixtySevenComponent {
  constructor(
    private meta: Meta,
    private titleService: Title,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private themeService: ThemeservService,
    private artickleServ: ArticlesService, private route: ActivatedRoute,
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
    // this.setArticleSchema();
    // this.setPersonSchema();
    // this.setFaqSchema();
    // this.setHowToSchema();
    // this.setGlossarySchema();
    this.themeSubscription = this.themeService.getTheme().subscribe((data) => {
      this.isDark = data;
      this.cdr.detectChanges();
    });
    this.ukrGroups = this.artickleServ.getEnglishGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;
    this.titleService.setTitle(
      'How Financial Markets Work — Q&A | ArapovTrade',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Financial markets Q&A: exchanges, order books, order types, Forex, leverage, futures, options, bonds, and macroeconomics. Links to detailed resources.',
    });
    this.meta.updateTag({ name: 'author', content: 'Igor Arapov' });
     this.meta.updateTag({ name: 'datePublished', content: '2026-10-04' });
    this.meta.updateTag({ name: 'dateModified', content: '2026-10-04' });
    this.meta.updateTag({
      property: 'og:image',
      content: 'https://arapovtrade.com/assets/img/content/trading-faq-financial-markets.jpg',
    });

    this.gerRandom();
   this.route.fragment.subscribe((fragment) => {
      if (fragment) {
        this.scrollToFragment(fragment);
      }
    });
  }
   scrollToFragment(fragment: string, event?: MouseEvent) {
    if (event && (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
    if (event) {
      event.preventDefault();
      if (this.route.snapshot.fragment !== fragment) {
        this.router.navigate([], { fragment, queryParamsHandling: 'preserve' });
        return;
      }
    }
    // requestAnimationFrame надёжнее чем setTimeout
    requestAnimationFrame(() => {
      setTimeout(() => {
        const element = this.document.getElementById(fragment);
        if (element) {
          const offset = 50;
          const top =
            element.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }, 400);
    });
  }
  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.getRandomUkArticles();
  }
  hoveredIndex: number | null = null;
  projects = [
    { title: 'Trading Books', link: 'https://arapovtrade.com/en/books' },
    { title: 'Professional courses', link: 'https://arapovtrade.com/en/studying' },
    {
      title: 'Basic course',
      link: 'https://arapovtrade.com/en/freestudying/freeeducation',
    },
  ];
  onGroupChange(event: Event) {
    const checkbox = event.target as HTMLInputElement;
    const value = checkbox.value;
    this.router.navigate(['/en/freestudying'], {
      queryParams: { group: value },
    });
    this.checkedGroup = this.artickleServ.selectedGroups;
  }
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
      article.groupsEng.forEach((group) => {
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

  goToNextPage() {
    let nextpage: any;
    const path: string =
      this.router.url.split('/')[this.router.url.split('/').length - 1];
    let index = this.artickleServ.ukrArtickles.findIndex(
      (a) => a.linkUkr == path,
    );

    if (this.artickleServ.ukrArtickles.length - 1 == index) {
      nextpage = this.artickleServ.ukrArtickles[0].linkUkr;
    } else {
      nextpage = this.artickleServ.ukrArtickles[index + 1].linkUkr;
    }
    this.router.navigate(['/en/freestudying', nextpage]);
  }
  goToPreviousPage() {
    let nextpage: any;
    const path: string =
      this.router.url.split('/')[this.router.url.split('/').length - 1];
    let index = this.artickleServ.ukrArtickles.findIndex(
      (a) => a.linkUkr == path,
    );
    if (index == 1) {
      nextpage =
        this.artickleServ.ukrArtickles[
          this.artickleServ.ukrArtickles.length - 1
        ].linkUkr;
    } else {
      nextpage = this.artickleServ.ukrArtickles[index - 1].linkUkr;
    }
    this.router.navigate(['/en/freestudying', nextpage]);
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
  private setArticleSchema(): void {
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: 'Volume Analysis for Trends: Practical Trading Guide',
          description:
            'Learn how to use volume analysis for market trends. Trend phases, volume indicators, false breakout detection, and Smart Money strategies explained.',
          image:
            'https://arapovtrade.com/assets/img/content/trendvolumeanalysis2.jpg',
          datePublished: '2025-04-15T00:00:00Z',
          dateModified: '2026-04-15T00:00:00Z',
          author: {
            '@id': 'https://arapovtrade.com/en#person',
          },
          publisher: {
            '@type': 'Organization',
            name: 'ArapovTrade',
            logo: {
              '@type': 'ImageObject',
              url: 'https://arapovtrade.com/assets/img/favicon.ico',
            },
          },
        },
      ],
    };

    this.addJsonLdSchema(data);
  }

  // ============================================================
  //  PERSON
  // ============================================================
  private setPersonSchema(): void {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': 'https://arapovtrade.com/en#person',
      name: 'Igor Arapov',
      alternateName: [
        'Ігор Арапов',
        'Арапов Игорь',
        'I. Arapov',
        'Игорь Арапов',
        'І. В. Арапов',
        'Арапов Ігор',
        'Arapov Igor',
      ],
      url: 'https://arapovtrade.com/en',
      image:
        'https://arapovtrade.com/assets/redesignArapovTrade/img/imageAuthor-light.png',
      sameAs: [
        'https://www.wikidata.org/wiki/Q137454477',
        'https://scholar.google.com/citations?user=N440tWQAAAAJ',
        'https://orcid.org/0009-0003-0430-778X',
        'https://isni.org/isni/0000000529518564',
        'https://www.amazon.com/stores/author/B0GBRFY457',
        'https://github.com/ArapovTrade',
        'https://ua.linkedin.com/in/arapovtrade',
        'https://www.youtube.com/@ArapovTrade',
        'https://t.me/ArapovTrade',
      ],
      jobTitle: [
        'Independent researcher,',
        'trader',
        'author and founder of ArapovTrade',
      ],
      description:
        'Independent researcher, practicing trader, author of books on trading and scientific publications. Specializes in trading psychology and cognitive biases in financial markets.',
    };

    this.addJsonLdSchema(data);
  }

  // ============================================================
  //  FAQ
  // ============================================================
  private setFaqSchema(): void {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is volume analysis in trading?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: "Volume analysis is a methodology for assessing market activity based on executed orders. It helps determine price movement validity, identify liquidity zones, and understand institutional participants' intentions.",
          },
        },
        {
          '@type': 'Question',
          name: 'How does volume confirm trend strength?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Strong trends feature rising volume during directional moves and declining volume on corrections. If price rises on falling volume, the trend is weakening and reversal becomes likely.',
          },
        },
        {
          '@type': 'Question',
          name: 'How to identify false breakouts using volume?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'True breakouts feature sharp volume spikes and continued movement. False breakouts occur on low volume with quick price return to range — a market maker manipulation tactic.',
          },
        },
        {
          '@type': 'Question',
          name: 'What indicators are used for volume analysis?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Key tools include Volume Profile for price level distribution, Delta Volume for buy/sell balance, Footprint Charts for cluster analysis, VWAP for volume-weighted price, and OBV for cumulative volume.',
          },
        },
        {
          '@type': 'Question',
          name: 'What is Point of Control (POC)?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'POC is the price level with maximum trading volume for the period. It serves as a price magnet and often acts as dynamic support or resistance.',
          },
        },
      ],
    };

    this.addJsonLdSchema(data);
  }

  // ============================================================
  //  HOWTO
  // ============================================================
  private setHowToSchema(): void {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'How to Analyze Trends Using Volume',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Identify current trend phase',
          text: 'Assess whether market is in accumulation, markup, distribution, or correction.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Analyze Volume Profile',
          text: 'Find HVN and LVN zones. POC shows fair value level.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Evaluate Delta Volume',
          text: 'Compare aggressive buying and selling volume.',
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: 'Check volume on breakouts',
          text: 'True breakouts feature sharp volume increases.',
        },
        {
          '@type': 'HowToStep',
          position: 5,
          name: 'Look for divergences',
          text: 'Price new highs with declining volume signals weakness.',
        },
      ],
    };

    this.addJsonLdSchema(data);
  }

  // ============================================================
  //  GLOSSARY
  // ============================================================
  private setGlossarySchema(): void {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'DefinedTermSet',
      name: 'Volume Analysis Glossary',
      hasDefinedTerm: [
        {
          '@type': 'DefinedTerm',
          name: 'Volume analysis',
          description:
            'Methodology for assessing market activity based on executed trades.',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Volume Profile',
          description:
            'Indicator displaying volume distribution across price levels.',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Point of Control',
          description:
            'Price level with maximum trading volume for the period.',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Delta Volume',
          description:
            'Difference between aggressive buying and selling volume.',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Footprint Charts',
          description:
            'Cluster charts showing volume distribution within candles.',
        },
        {
          '@type': 'DefinedTerm',
          name: 'VWAP',
          description: 'Volume-weighted average price for the trading session.',
        },
        {
          '@type': 'DefinedTerm',
          name: 'OBV',
          description:
            'On Balance Volume indicator tracking cumulative volume.',
        },
        {
          '@type': 'DefinedTerm',
          name: 'False breakout',
          description: 'Brief price movement beyond a level with quick return.',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Accumulation phase',
          description:
            'Period of hidden position building by large participants.',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Smart Money',
          description:
            'Large institutional market participants with informational advantage.',
        },
      ],
    };

    this.addJsonLdSchema(data);
  }
}
