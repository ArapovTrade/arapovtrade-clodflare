import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Inject,
  Renderer2,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ThemeservService } from '../../../../../servises/themeserv.service';import { ActivatedRoute } from '@angular/router';
import { artickle } from '../../../../../servises/articles.service';
import { Subscription } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ArticlesService } from '../../../../../servises/articles.service';

@Component({
  selector: 'app-home-ru-blog-sixty-nine',
  templateUrl: './home-ru-blog-sixty-nine.component.html',
  styleUrl: './home-ru-blog-sixty-nine.component.scss',
})
export class HomeRuBlogSixtyNineComponent {
  constructor(
    private meta: Meta,
    private titleService: Title,
    private cdr: ChangeDetectorRef,
    private router: Router,private route: ActivatedRoute,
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
    // this.setArticleSchema();
    // this.setPersonSchema();
    // this.setFaqSchema();
    // this.setHowToSchema();
    // this.setGlossarySchema();

    this.themeSubscription = this.themeService.getTheme().subscribe((data) => {
      this.isDark = data;
      this.cdr.detectChanges();
    });

    this.ukrGroups = this.artickleServ.getRussianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;

    this.titleService.setTitle(
      'Криптовалюты: устройство и безопасность — вопросы и ответы | ArapovTrade',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Вопросы и ответы о криптокошельках, seed-фразах, стейблкоинах, DeFi, стейкинге, токеномике, фьючерсах, арбитраже и мошенничестве. Ссылки на подробные материалы.',
    });

     this.meta.updateTag({ name: 'datePublished', content: '2026-10-04' });
    this.meta.updateTag({ name: 'dateModified', content: '2026-10-04' });
    this.meta.updateTag({
      property: 'og:image',
      content: 'https://arapovtrade.com/assets/img/content/trading-faq-crypto-mechanics.jpg',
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
    { title: 'Книги по трейдингу', link: 'https://arapovtrade.com/ru/books' },
    {
      title: 'Профессиональные курсы',
      link: 'https://arapovtrade.com/ru/studying',
    },
    {
      title: 'Базовый курс',
      link: 'https://arapovtrade.com/ru/freestudying/freeeducation',
    },
  ];

  onGroupChange(event: Event) {
    const checkbox = event.target as HTMLInputElement;
    const value = checkbox.value;

    this.router.navigate(['/ru/freestudying'], {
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

    this.router.navigate(['/ru/freestudying', nextpage]);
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

    this.router.navigate(['/ru/freestudying', nextpage]);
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
          headline: 'Анализ объемов: акции vs фьючерсы — ключевые различия',
          description:
            'Сравнение объемного анализа на фондовом и фьючерсном рынках: доступные данные, методы интерпретации и практические стратегии',
          image:
            'https://arapovtrade.com/assets/img/content/volumeandfuturesmarket1.png',
          author: {
            '@id': 'https://arapovtrade.com/ru#person',
          },
          publisher: {
            '@type': 'Organization',
            name: 'ArapovTrade',
            logo: {
              '@type': 'ImageObject',
              url: 'https://arapovtrade.com/assets/img/favicon.ico',
            },
          },
          datePublished: '2025-04-15T00:00:00Z',
         dateModified: '2026-04-15T00:00:00Z',
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id':
              'https://arapovtrade.com/ru/freestudying/volumeandfuturesmarket',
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
      '@id': 'https://arapovtrade.com/ru#person',
      name: 'Игорь Арапов',
      alternateName: [
        'Igor Arapov',
        'Арапов Игорь',
        'I. Arapov',
        'Ігор Арапов',
        'І. В. Арапов',
        'Арапов Ігор',
        'Arapov Igor',
      ],
      url: 'https://arapovtrade.com/ru',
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
        'Независимый исследователь',
        'трейдер',
        'автор и основатель ArapovTrade',
      ],
      description:
        'Независимый исследователь, практикующий трейдер, автор книг по трейдингу и научных публикаций. Специализируется на психологии трейдинга и когнитивных искажениях на финансовых рынках.',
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
          name: 'Чем отличается объем на фондовом рынке от фьючерсного?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'На фондовом рынке объем показывает количество проданных акций, но часть сделок проходит через темные пулы и невидима. На фьючерсном рынке все сделки централизованы, плюс доступен открытый интерес — количество незакрытых контрактов.',
          },
        },
        {
          '@type': 'Question',
          name: 'Что такое Open Interest и как его использовать?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Open Interest — количество открытых фьючерсных контрактов. Рост OI при росте цены подтверждает тренд. Падение OI при росте цены — сигнал закрытия позиций, возможен разворот.',
          },
        },
        {
          '@type': 'Question',
          name: 'Почему на акциях объемный анализ менее точен?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Значительная часть объема проходит через Dark Pools — внебиржевые площадки. HFT-алгоритмы создают шум. Акции торгуются на нескольких биржах, что фрагментирует данные.',
          },
        },
        {
          '@type': 'Question',
          name: 'Какие инструменты нужны для анализа объемов на фьючерсах?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Ключевые инструменты: Volume Profile для горизонтального распределения, Footprint Charts для анализа внутри свечей, Delta Volume для баланса покупок/продаж, DOM для потока ордеров.',
          },
        },
        {
          '@type': 'Question',
          name: 'Как объем помогает фильтровать ложные пробои?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Истинный пробой сопровождается всплеском объема — участники массово входят в рынок. Ложный пробой происходит на низком объеме, часто это сбор ликвидности перед разворотом.',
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
      name: 'Как анализировать объемы на разных рынках',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Определите тип рынка',
          text: 'Фондовый или фьючерсный рынок имеют разную структуру данных. Выберите соответствующие инструменты анализа.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Изучите доступные данные',
          text: 'На акциях: Trade Volume, VWAP, OBV. На фьючерсах: Volume, Open Interest, Delta, Footprint.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Определите зоны ликвидности',
          text: 'Используйте Volume Profile для выявления уровней с максимальным объемом торгов.',
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: 'Анализируйте баланс сил',
          text: 'Delta Volume показывает, кто доминирует — покупатели или продавцы. Это ключ к пониманию направления.',
        },
        {
          '@type': 'HowToStep',
          position: 5,
          name: 'Подтверждайте сигналы объемом',
          text: 'Любой пробой или разворот должен сопровождаться соответствующим изменением объема.',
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
      name: 'Термины объемного анализа',
      hasDefinedTerm: [
        {
          '@type': 'DefinedTerm',
          name: 'Volume Profile',
          description:
            'Горизонтальное распределение объемов по ценовым уровням за период',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Open Interest',
          description:
            'Количество открытых фьючерсных контрактов, не закрытых на текущий момент',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Delta Volume',
          description:
            'Разница между объемом покупок и продаж по рыночным ордерам',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Footprint Chart',
          description:
            'График, показывающий распределение объемов внутри каждой свечи',
        },
        {
          '@type': 'DefinedTerm',
          name: 'POC',
          description:
            'Point of Control — ценовой уровень с максимальным объемом торгов',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Dark Pool',
          description:
            'Внебиржевая площадка для крупных сделок, скрытых от публичного рынка',
        },
        {
          '@type': 'DefinedTerm',
          name: 'DOM',
          description: 'Depth of Market — биржевой стакан с лимитными ордерами',
        },
        {
          '@type': 'DefinedTerm',
          name: 'VWAP',
          description:
            'Volume Weighted Average Price — средневзвешенная по объему цена',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Tick Volume',
          description:
            'Количество изменений цены за период без учета фактического объема',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Cumulative Delta',
          description: 'Накопленная дельта объемов с начала сессии или периода',
        },
      ],
    };

    this.addJsonLdSchema(data);
  }
}
