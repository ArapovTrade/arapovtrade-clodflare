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
import { Subscription } from 'rxjs';import { ActivatedRoute } from '@angular/router';
import { NavigationEnd, Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ArticlesService } from '../../../../../servises/articles.service';

@Component({
  selector: 'app-home-uk-blog-seventy',
  templateUrl: './home-uk-blog-seventy.component.html',
  styleUrl: './home-uk-blog-seventy.component.scss',
})
export class HomeUkBlogSeventyComponent {
  constructor(
    private meta: Meta,
    private titleService: Title,
    private cdr: ChangeDetectorRef,    private route: ActivatedRoute,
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
    // this.setArticleSchema();
    // this.setPersonSchema();
    // this.setFaqSchema();
    // this.setHowToSchema();
    // this.setGlossarySchema();

    this.themeSubscription = this.themeService.getTheme().subscribe((data) => {
      this.isDark = data;
      this.cdr.detectChanges();
    });

    this.ukrGroups = this.artickleServ.getUkrainianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;
    this.titleService.setTitle(
      'Bitcoin, альткоїни та ринкові цикли — питання та відповіді | ArapovTrade',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Питання та відповіді про Bitcoin, Ethereum, Solana, XRP, халвінг, Bitcoin ETF, домінування BTC, ETH/BTC і ринкові цикли. Посилання на матеріали ArapovTrade.',
    });

     this.meta.updateTag({ name: 'datePublished', content: '2026-10-04' });
    this.meta.updateTag({ name: 'dateModified', content: '2026-10-04' });
    this.meta.updateTag({
      property: 'og:image',
      content: 'https://arapovtrade.com/assets/img/content/trading-faq-bitcoin-altcoins.jpg',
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
    { title: 'Книги з трейдингу', link: 'https://arapovtrade.com/uk/books' },
    { title: 'Професійні курси', link: 'https://arapovtrade.com/uk/studying' },
    {
      title: 'Базовий курс',
      link: 'https://arapovtrade.com/uk/freestudying/freeeducation',
    },
     
  ];

  onGroupChange(event: Event) {
    const checkbox = event.target as HTMLInputElement;
    const value = checkbox.value;

    this.router.navigate(['/uk/freestudying'], {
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

    this.router.navigate(['/uk/freestudying', nextpage]);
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

    this.router.navigate(['/uk/freestudying', nextpage]);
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
          headline: 'Метод Вайкоффа: аналіз обсягів та ринкових циклів',
          description:
            'Концепція Річарда Вайкоффа: фази ринку, аналіз попиту та пропозиції, патерни хибних пробоїв',
          image: 'https://arapovtrade.com/assets/img/content/Wyckoff.jpg',
          author: {
            '@id': 'https://arapovtrade.com/uk#person',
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
      '@id': 'https://arapovtrade.com/uk#person',
      name: 'Ігор Арапов',
      alternateName: [
        'Igor Arapov',
              'Арапов Игорь',
              'I. Arapov',
              'Игорь Арапов',
              'І. В. Арапов',
              'Арапов Ігор',
              'Arapov Igor',
      ],
      url: 'https://arapovtrade.com/uk',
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
        'https://t.me/ArapovTrade'
      ],
       jobTitle: ['Незалежний дослідник', 'трейдер', 'автор і засновник ArapovTrade'],
      description:
        'Незалежний дослідник, практикуючий трейдер, автор книг з трейдингу та наукових публікацій. Спеціалізується на психології трейдингу та когнітивних упередженнях на фінансових ринках.',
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
          name: 'Що таке метод Вайкоффа?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Підхід до аналізу ринку через попит і пропозицію, обсяги та поведінку великих гравців. Чотири фази: накопичення, зростання, розподіл, падіння.',
          },
        },
        {
          '@type': 'Question',
          name: 'Що таке Спрінг?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Хибний пробій підтримки з швидким розворотом вгору. Smart Money збирають ліквідність і починають зростання.',
          },
        },
        {
          '@type': 'Question',
          name: 'Що таке Аптраст?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Хибний пробій опору з розворотом вниз. Великі гравці завершують розподіл позицій.',
          },
        },
        {
          '@type': 'Question',
          name: 'Як визначити фазу накопичення?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Бокове руху після падіння, зростання обсягів на мінімумах, Спрінг, потім пробій опору на високому обсязі.',
          },
        },
        {
          '@type': 'Question',
          name: 'Чому метод актуальний сьогодні?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Психологія ринку не змінилася. Великі гравці досі маніпулюють ліквідністю та накопичують позиції.',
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
      name: 'Як торгувати за методом Вайкоффа',
      step: [
        {
          '@type': 'HowToStep',
          position: 1,
          name: 'Визначте фазу ринку',
          text: 'Накопичення, зростання, розподіл чи падіння визначає напрямок торгівлі.',
        },
        {
          '@type': 'HowToStep',
          position: 2,
          name: 'Знайдіть ключові точки',
          text: 'SC, AR, ST, LPS, SOS показують структуру фази.',
        },
        {
          '@type': 'HowToStep',
          position: 3,
          name: 'Аналізуйте обсяги',
          text: 'Зростання обсягів на пробої підтверджує рух.',
        },
        {
          '@type': 'HowToStep',
          position: 4,
          name: 'Шукайте Спрінг або Аптраст',
          text: 'Хибні пробої — найкращі точки входу.',
        },
        {
          '@type': 'HowToStep',
          position: 5,
          name: 'Входьте після підтвердження',
          text: 'Дочекайтеся повернення ціни та підтвердження обсягом.',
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
      name: 'Термінологія методу Вайкоффа',
      hasDefinedTerm: [
        {
          '@type': 'DefinedTerm',
          name: 'Накопичення',
          description:
            'Фаза бокового руху після падіння, де великі гравці збирають позиції',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Розподіл',
          description:
            'Фаза бокового руху після зростання, де великі гравці фіксують прибуток',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Спрінг',
          description: 'Хибний пробій підтримки з подальшим розворотом вгору',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Аптраст',
          description: 'Хибний пробій опору з подальшим розворотом вниз',
        },
        {
          '@type': 'DefinedTerm',
          name: 'SC',
          description: 'Selling Climax — кульмінація продажів',
        },
        {
          '@type': 'DefinedTerm',
          name: 'AR',
          description:
            'Automatic Rally — автоматичний відскок після кульмінації',
        },
        {
          '@type': 'DefinedTerm',
          name: 'ST',
          description: 'Secondary Test — вторинний тест мінімуму',
        },
        {
          '@type': 'DefinedTerm',
          name: 'LPS',
          description: 'Last Point of Support — остання точка підтримки',
        },
        {
          '@type': 'DefinedTerm',
          name: 'SOS',
          description: 'Sign of Strength — ознака сили, пробій опору',
        },
        {
          '@type': 'DefinedTerm',
          name: 'Smart Money',
          description: 'Великі інституційні гравці, що формують ринкові тренди',
        },
      ],
    };

    this.addJsonLdSchema(data);
  }
}
