import { openCourseFragment, toggleCourseChapter, toggleCourseModule } from '../../../../../course/course-chapters';
import { libraryProjects } from '../../../../../servises/library-projects';
import { injectArticleNavigation } from '../../../../../servises/article-navigation';
import { courseMetadata } from '../../../../../servises/course-metadata';
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Inject,
  Renderer2,
  signal,
  DOCUMENT
} from '@angular/core';

import { ThemeservService } from '../../../../../servises/themeserv.service';
import { artickle } from '../../../../../servises/articles.service';
import { ActivatedRoute } from '@angular/router';

import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ArticlesService } from '../../../../../servises/articles.service';

@Component({
    selector: 'app-home-en-fourty-five',
    templateUrl: './home-en-fourty-five.component.html',
    styleUrl: './home-en-fourty-five.component.scss',
    standalone: false
})
export class HomeEnFourtyFiveComponent implements OnInit {
  readonly navigation = injectArticleNavigation();

  constructor(
    private meta: Meta,
    private titleService: Title,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,

    private router: Router,
    private themeService: ThemeservService,
    private artickleServ: ArticlesService,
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
    this.setCourseSchema();
    this.setArticleSchema();


    this.ukrGroups = this.artickleServ.getEnglishGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;
    this.titleService.setTitle(courseMetadata.en.title);
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content: courseMetadata.en.description,
    });

    this.meta.updateTag({ name: 'datePublished', content: '2025-01-15' });
    this.meta.updateTag({ name: 'dateModified', content: '2026-12-12' });
    this.meta.updateTag({
      property: 'og:image',
      content: 'https://arapovtrade.com/assets/img/content/freeeducationnew.webp',
    });
    this.meta.updateTag({
      name: 'twitter:image',
      content: `https://arapovtrade.com/assets/img/content/freeeducationnew.webp`,
    });
    this.gerRandom();

    // Populate the server-rendered sidebar before requesting an OnPush refresh.
    this.themeSubscription = this.themeService.getTheme().subscribe((data) => {
      this.isDark = data;
      this.cdr.markForCheck();
    });

    this.route.fragment.subscribe((fragment) => {
      if (fragment) {
        this.scrollToFragment(fragment);
      }
    });
  }
  scrollToFragment(fragment: string) {
    openCourseFragment(this.document, fragment);
  }
  toggleChapter(fragment: string, event: MouseEvent) {
    toggleCourseChapter(this.document, fragment, event);
  }
  toggleModule(id:string,event:MouseEvent) {
    toggleCourseModule(this.document,id,event);
  }

  // Вызывай этот метод при клике на ссылку
  navigateTo(fragment: string, event?: MouseEvent) {
    if (
      event &&
      (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
    ) {
      return;
    }
    event?.preventDefault();
    this.router
      .navigate([], {
        fragment,
        // Это заставляет Angular эмитить событие даже если fragment тот же
        onSameUrlNavigation: 'reload',
      })
      .then(() => {
        this.scrollToFragment(fragment);
      });
  }
  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.getRandomUkArticles();
  }
  hoveredIndex: number | null = null;
  readonly projects = libraryProjects('en');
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
  // navigateTo(path: string) {
  //   this.router.navigate([path]);
  // }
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

  private removeSelectedSchemas(): void {
    const typesToRemove = [
      'Article',
      'FAQPage',
      'HowTo',
      'DefinedTermSet',
      'Person',
      'VideoObject',
      'EducationalOccupationalProgram',

      'Course', // NEW (Organization сюда НЕ добавлять)
    ];

    const scripts = this.document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    scripts.forEach((script) => {
      try {
        const json = JSON.parse(script.textContent || '{}');
        const candidates =
          json['@graph'] ?? (Array.isArray(json) ? json : [json]);
        const shouldRemove = candidates.some(
          (entry: any) =>
            entry['@type'] && typesToRemove.includes(entry['@type']),
        );
        if (shouldRemove) script.remove();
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
    this.addJsonLdSchema({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': 'https://arapovtrade.com/en/freestudying/freeeducation#article', // ← было /ru/ (баг A)
          inLanguage: 'en',
          headline: 'Free Trading Course for Beginners - Igor Arapov',
          description: courseMetadata.en.description,
          datePublished: '2025-01-15T00:00:00+02:00',
          dateModified: '2026-12-12T00:00:00+02:00',
          author: {
            '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/en',
          },
          publisher: { '@id': 'https://arapovtrade.com/#organization' },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': 'https://arapovtrade.com/en/freestudying/freeeducation',
          },
          image: {
            '@type': 'ImageObject',
            url: 'https://arapovtrade.com/assets/img/content/freeeducationnew.webp',
          },
          articleSection: 'Trading training',
          keywords: [
            'Free trading course',
            'Training in trading from scratch',
            'Trading for beginners',
            'Technical analysis',
            'Smart Money',
            'Volume analysis',
          ],
           
        },
      ],
    });
  }
// COURSE
private setCourseSchema(): void {
  this.addJsonLdSchema({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Course',
        '@id':
          'https://arapovtrade.com/en/freestudying/freeeducation#course',

        name:
          'Free Trading Course for Beginners',

        description: courseMetadata.en.description,

        url:
          'https://arapovtrade.com/en/freestudying/freeeducation',

        inLanguage: 'en',

        provider: {
          '@id': 'https://arapovtrade.com/#organization',
        },

        author: {
          '@id': 'https://arapovtrade.com/#person',
        },

        educationalLevel: 'Beginner',

        teaches: [
          'Financial Markets',
          'Exchange Market Structure',
          'Technical Analysis',
          'Volume Analysis',
          'Wyckoff Method',
          'Smart Money Concepts',
          'Risk Management',
          'Money Management',
          'Trading Psychology',
          'Trading System Development',
        ],

        about: [
          {
            '@type': 'Thing',
            name: 'Trading Education',
          },
          {
            '@type': 'Thing',
            name: 'Financial Markets',
          },
          {
            '@type': 'Thing',
            name: 'Technical Analysis',
          },
          {
            '@type': 'Thing',
            name: 'Volume Analysis',
          },
          {
            '@type': 'Thing',
            name: 'Risk Management',
          },
        ],

        hasCourseInstance: {
          '@type': 'CourseInstance',

          courseMode: 'online',

          instructor: {
            '@id': 'https://arapovtrade.com/#person',
          },
        },

        isPartOf: {
          '@id': 'https://arapovtrade.com/#website',
        },
      },
    ],
  });
}

}
