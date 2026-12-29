import { libraryProjects } from '../../../../../servises/library-projects';
import { injectArticleNavigation } from '../../../../../servises/article-navigation';
import { aboutMetadata } from '../../../../../servises/about-metadata';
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
import { ActivatedRoute, Router } from '@angular/router';
import { injectTargetScroll } from '../../../../../servises/target-scroll';

@Component({
    selector: 'app-home-ru-blog-onehundred-six',
    templateUrl: './home-ru-blog-onehundred-six.component.html',
    styleUrl: '../../../../../styles/articles/about.scss',
    standalone: false
})
export class HomeRuBlogOnehundredSixComponent implements OnInit {
  readonly navigation = injectArticleNavigation();
  readonly scrollToFragment = injectTargetScroll(50);
  private fragmentSubscription?: Subscription;

  constructor(
    private meta: Meta,
    private titleService: Title,
    private artickleServ: ArticlesService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute,
    private themeService: ThemeservService,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
  ) {}
  flagshipVideos = [
    {
      id: 'DkEHZrMlzBg',
      title: 'Как Устроена Биржа: Ордера, Фьючерсы, Шорт и Торговые Сессии',
      description:
        'Механика биржи с нуля: как формируется цена, чем лимитный ордер отличается от рыночного, что такое шорт-позиция и когда лучше торговать.',
    },
    {
      id: 'cwTS-V00I_o',
      title: 'Технический Анализ с Нуля: Уровни, Паттерны и Ложный Пробой',
      description:
        'Как строить уровни поддержки и сопротивления, читать трендовые каналы и распознавать ложный пробой.',
    },
    {
      id: 'VHAteBjM4qo',
      title: 'Метод Вайкоффа с Нуля: Объёмный Анализ, Фазы Накопления',
      description:
        'Как крупный капитал накапливает позицию до того, как цена начнёт двигаться.',
    },
    {
      id: 'RRIVwsgxp6o',
      title: 'Smart Money с Нуля: Ликвидность, Ордер-Блоки, Манипуляции',
      description:
        'Современный язык метода Вайкоффа: ликвидность толпы, ордер-блоки, имбаланс.',
    },
    {
      id: '5PLGouidw-A',
      title: 'Почему Теряют Депозит: Риск-Менеджмент и Психология',
      description:
        'Стоп-лосс, риск на сделку, соотношение риск/прибыль 1:3, математическое ожидание 60/40.',
    },
    {
      id: 'da06Sn3J4s8',
      title: 'Криптовалюты и Трейдинг: Трейдер или Инвестор, Bitcoin, Скам',
      description:
        'Разница между трейдингом и инвестированием в крипте, риски скама и мем-коинов.',
    },
    {
      id: 'tmiHem6NOZs',
      title:
        'Первая Сделка в Трейдинге: от TradingView до Демосчёта за 45 Минут',
      description:
        'Практический выпуск: как открыть демосчёт, настроить TradingView и совершить первую осознанную сделку.',
    },
    {
      id: 'vO9LNx0NfAI',
      title: 'Трейдинг с Нуля: Полный Курс для Начинающих (2,5 часа)',
      description: 'Весь курс в одном видео: биржа, система, психология.',
    },
    {
      id: 'ZHhJqYzyaO4',
      title: 'Бесплатный Курс: метод Вайкоффа и объёмный анализ | Smart Money',
      description: 'Объединённый разбор двух продвинутых тем вместе.',
    },
  ];

  private routerSubscription!: Subscription;
  private themeSubscription!: Subscription;
  isDark!: boolean;
  ukrGroups: any = [];
  grr!: any;
  checkedGroup!: any;

  readonly panelOpenState = signal(false);

  ngOnInit(): void {
    this.fragmentSubscription = this.route.fragment.subscribe(fragment => {
      if (fragment) this.scrollToFragment(fragment);
    });
    this.removeSelectedSchemas();
    this.setArticleSchema();

    this.titleService.setTitle(aboutMetadata.ru.title);
    this.meta.updateTag({
      name: 'description',
      content: aboutMetadata.ru.description,
    });

    this.themeSubscription = this.themeService.getTheme().subscribe((data) => {
      this.isDark = data;
      this.cdr.detectChanges();
    });

    this.ukrGroups = this.artickleServ.getRussianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;

    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.gerRandom();
  }
  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.getRandomUkArticles();
  }

  hoveredIndex: number | null = null;

  readonly projects = libraryProjects('ru');
  paginatedArticles = []; // Статьи для отображения на текущей странице
  currentPage = 0;
  pageSize = 10;

  ngOnDestroy() {
    this.fragmentSubscription?.unsubscribe();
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
      article.groupsRus.forEach((group) => {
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
      'AboutPage',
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
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          dateModified: '2026-12-17',
          url: 'https://arapovtrade.com/ru/freestudying/about',
          name: 'Про ArapovTrade',
          headline: aboutMetadata.ru.title,
          description: aboutMetadata.ru.description,
          inLanguage: 'ru',
          mainEntity: {
            '@type': 'EducationalOrganization',
            '@id': 'https://arapovtrade.com/#organization',
          },
          author: {
            '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/ru',
          },
        },
      ],
    };

    this.addJsonLdSchema(data);
  }
}
