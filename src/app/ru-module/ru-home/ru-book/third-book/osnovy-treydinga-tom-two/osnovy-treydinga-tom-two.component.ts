import {
  Component,
  OnInit,
  HostListener,
  AfterViewInit,
  ChangeDetectorRef,
  Inject,
  OnDestroy,
} from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Router, NavigationEnd } from '@angular/router';
import { ThemeservService } from '../../../../../servises/themeserv.service';
import { Subscription } from 'rxjs';
declare var AOS: any;
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-osnovy-treydinga-tom-two',
  templateUrl: './osnovy-treydinga-tom-two.component.html',
  styleUrl: '../../../../../styles/book.scss',
})
export class OsnovyTreydingaTomTwoComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  constructor(
    private meta: Meta,
    private router: Router,
    private cdr: ChangeDetectorRef,
    @Inject(DOCUMENT) private document: Document,
    private themeService: ThemeservService,
  ) {}

  ngAfterViewInit() {}
  isDark!: boolean;
  languages = ['ua', 'en', 'ru']; // какие языки нужны
  currentLang = 'ru';
  dropdownOpen = false;
  menuOpen: boolean = false;
  ngOnInit() {
    this.removeExistingSchema();

    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.meta.updateTag({
      name: 'keywords',
      content:
        'книга трейдинг, обучение трейдингу, форекс для начинающих, технический анализ, объёмный анализ, Игорь Арапов, Smart Money',
    });

    this.meta.removeTag('name="datePublished"');
    this.injectSchema(this.bookSchema());
    this.injectSchema(this.webPageSchema());
    // this.injectSchema(this.faqSchema());

    this.themeSubscription = this.themeService.getTheme().subscribe((data) => {
      this.isDark = data;
      this.cdr.detectChanges();
    });

    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        if (typeof window !== 'undefined') {
          window.scrollTo(0, 0);
        }
      }
    });
  }
  toggleTheme() {
    this.isDark = !this.isDark;
    this.themeService.setTheme(this.isDark);
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }
  selectLang(lang: string) {
    this.currentLang = lang;

    this.dropdownOpen = false;
  }
  navigateTo(path: string) {
    this.menuOpen = false;
    this.router.navigate([path]);
  }
  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
    if (this.menuOpen) {
      this.dropdownOpen = false; // Закрываем меню языков, если открываем навигацию
    }
  }
  private routerSubscription!: Subscription;
  private themeSubscription!: Subscription;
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

  openLink(url: string) {
    window.open(url, '_blank');
  }

  private removeExistingSchema(): void {
    this.document
      .querySelectorAll('script[type="application/ld+json"]')
      .forEach((script) => {
        try {
          const type = JSON.parse(script.textContent || '{}')['@type'];
          if (['Book', 'WebPage', 'FAQPage', 'ItemList'].includes(type)) script.remove();
        } catch {
          // игнорируем чужой/битый JSON
        }
      });
  }

  private injectSchema(data: object): void {
    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    this.document.head.appendChild(script);
  }

  private bookSchema() {
    return {
      '@context': 'https://schema.org',
      '@type': 'Book',
      '@id': 'https://arapovtrade.com/ru/books/osnovy-treydinga-tom-two#book',
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': 'https://arapovtrade.com/ru/books/osnovy-treydinga-tom-two',
      },
      name: 'Основы трейдинга. Том 2',
      alternateName: [
        'Основи трейдингу. Том 2',
        'Trading Fundamentals. Volume 2: Practice',
      ],
      headline: 'Основы трейдинга. Том 2. Технический анализ • Объёмный анализ • Практика',
      description: this.meta.getTag('name="description"')?.content,
      isbn: '979-8-90243-078-0',
      bookFormat: 'https://schema.org/EBook',
      bookEdition: '1-е издание',
      inLanguage: { '@type': 'Language', name: 'Russian', alternateName: 'ru' },
      copyrightYear: 2025,
      copyrightHolder: { '@id': 'https://arapovtrade.com/#person' },
      genre: ['Business', 'Finance', 'Trading', 'Education', 'Investment'],
      about: [
        {
          '@type': 'Thing',
          name: 'Биржевая торговля',
          sameAs: 'https://ru.wikipedia.org/wiki/Биржевая_торговля',
        },
        {
          '@type': 'Thing',
          name: 'FOREX',
          sameAs: 'https://ru.wikipedia.org/wiki/Форекс',
        },
        {
          '@type': 'Thing',
          name: 'Технический анализ',
          sameAs: 'https://ru.wikipedia.org/wiki/Технический_анализ',
        },
        { '@type': 'Thing', name: 'Фундаментальный анализ' },
        { '@type': 'Thing', name: 'Объёмный анализ' },
        { '@type': 'Thing', name: 'Управление капиталом' },
        { '@type': 'Thing', name: 'Smart Money Concepts' },
      ],
      keywords:
        'трейдинг, форекс, технический анализ, объёмный анализ, биржа, инвестиции, smart money, обучение трейдингу',
      author: {
        '@type': 'Person',
        '@id': 'https://arapovtrade.com/#person',
        name: 'Igor Arapov',
        url: 'https://arapovtrade.com/ru',
      },
      publisher: { '@id': 'https://arapovtrade.com/#organization' },
      image: {
        '@type': 'ImageObject',
        url: 'https://arapovtrade.com/assets/redesignArapovTrade/img/cover_tom2.jpg',
        caption: '«Основы трейдинга. Том 2» — Игорь Арапов',
      },
      url: 'https://arapovtrade.com/ru/books/osnovy-treydinga-tom-two',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        url: 'https://arapovtrade.com/ru/books/osnovy-treydinga-tom-two',
        seller: { '@id': 'https://arapovtrade.com/#organization' },
      },
      workExample: {
        '@type': 'Book',
        isbn: '979-8-90243-078-0',
        bookFormat: 'https://schema.org/EBook',
        inLanguage: 'ru',
        potentialAction: {
          '@type': 'ReadAction',
          target: {
            '@type': 'EntryPoint',
            url: 'https://arapovtrade.com/ru/books/osnovy-treydinga-tom-two',
            actionPlatform: [
              'http://schema.org/DesktopWebPlatform',
              'http://schema.org/MobileWebPlatform',
            ],
          },
          expectsAcceptanceOf: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
            eligibleRegion: { '@type': 'Place', name: 'Worldwide' },
          },
        },
      },
    };
  }

  private webPageSchema() {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': 'https://arapovtrade.com/ru/books/osnovy-treydinga-tom-two',
      url: 'https://arapovtrade.com/ru/books/osnovy-treydinga-tom-two',
      name: 'Основы трейдинга. Том 2',
      description: this.meta.getTag('name="description"')?.content,
      inLanguage: 'ru',
      isPartOf: { '@id': 'https://arapovtrade.com/#website' },
      about: {
        '@id': 'https://arapovtrade.com/ru/books/osnovy-treydinga-tom-two#book',
      },
      author: {
        '@type': 'Person',
        '@id': 'https://arapovtrade.com/#person',
        name: 'Igor Arapov',
        url: 'https://arapovtrade.com/ru',
      },
      mainEntity: {
        '@id': 'https://arapovtrade.com/ru/books/osnovy-treydinga-tom-two#book',
      },
      // breadcrumb: {
      //   '@type': 'BreadcrumbList',
      //   itemListElement: [
      //     {
      //       '@type': 'ListItem',
      //       position: 1,
      //       name: 'Главная',
      //       item: 'https://arapovtrade.com',
      //     },
      //     {
      //       '@type': 'ListItem',
      //       position: 2,
      //       name: 'Про автора',
      //       item: 'https://arapovtrade.com/ru',
      //     },
      //     {
      //       '@type': 'ListItem',
      //       position: 3,
      //       name: 'Мои книги',
      //       item: 'https://arapovtrade.com/ru/books',
      //     },
      //     {
      //       '@type': 'ListItem',
      //       position: 4,
      //       name: 'Книга',
      //       item: 'https://arapovtrade.com/ru/books/osnovy-treydinga-tom-two',
      //     },
      //   ],
      // },
    };
  }
}
