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
import { ThemeservService } from '../../../../servises/themeserv.service';
import { Subscription } from 'rxjs';
declare var AOS: any;
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-en-book-page',
  templateUrl: './en-book-page.component.html',
  styleUrl: './en-book-page.component.scss',
})
export class EnBookPageComponent implements OnInit, AfterViewInit, OnDestroy {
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
  currentLang = 'en';
  dropdownOpen = false;
  menuOpen: boolean = false;
  ngOnInit() {
    this.removeExistingWebPageSchema();

    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.meta.updateTag({
      name: 'keywords',
      content:
        'Trading, Trading education, Technical analysis, Stock exchange, Trading system, Igor Arapov',
    });

    this.meta.updateTag({ name: 'datePublished', content: '2026-06-25' });
    this.addWebSiteSchema();
    this.addBookSchema();
    // this.addPersonSchema();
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

    this.refreshAOS();
  }
  refreshAOS() {
    if (typeof AOS !== 'undefined') {
      setTimeout(() => {
        AOS.refresh(); // Обновление позиций AOS
        this.cdr.detectChanges(); // Принудительное обнаружение изменений
      }, 100); // Задержка для синхронизации
    } else {
      console.warn('AOS is not defined, refresh skipped');
    }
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

  private removeExistingWebPageSchema(): void {
    const scripts = this.document.querySelectorAll(
      'script[type="application/ld+json"]',
    );

    scripts.forEach((script) => {
      try {
        const content = JSON.parse(script.textContent || '{}');
        if (content['@type'] === 'WebSite') {
          script.remove();
        }
        if (['ItemList', 'Book', 'WebPage', 'FAQPage'].includes(content['@type'])) {
          script.remove();
        }
        if (content['@type'] === 'Person') {
          script.remove();
        }
      } catch (e) {
        // Игнорируем некорректные JSON (например, из других источников)
      }
    });
  }

  private addPersonSchema() {
    const exists = Array.from(
      this.document.querySelectorAll('script[type="application/ld+json"]'),
    ).some((script) => {
      try {
        const json = JSON.parse(script.textContent || '{}');
        return (
          json['@type'] === 'Person' &&
          json['@id'] === 'https://arapovtrade.com/#person'
        );
      } catch {
        return false;
      }
    });

    // Если уже существует — выходим
    if (exists) return;

    // Создаем новый JSON-LD
    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': 'https://arapovtrade.com/#person',
      name: 'Igor Arapov',
      url: 'https://arapovtrade.com/en',
      jobTitle: 'Independent trader and researcher',
      sameAs: [
        'https://orcid.org/0009-0003-0430-778X',
        'https://www.wikidata.org/wiki/Q137454477',
        'https://scholar.google.com/citations?user=N440tWQAAAAJ',
      ],
    });

    this.document.head.appendChild(script);
  }

  private addWebSiteSchema() {
    const exists = Array.from(
      this.document.querySelectorAll('script[type="application/ld+json"]'),
    ).some((script) => {
      try {
        const json = JSON.parse(script.textContent || '{}');
        return json['@type'] === 'WebSite' && json['name'] === 'ArapovTrade';
      } catch {
        return false;
      }
    });

    // Если уже существует — выходим
    if (exists) return;

    // Создаем новый JSON-LD
    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': 'https://arapovtrade.com/#website',
      url: 'https://arapovtrade.com/en/main',
      name: 'ArapovTrade',
      alternateName: 'Trading education',
      description:
        'Free trading education by Igor Arapov. 51+ articles and 78+ video lessons.',
      inLanguage: 'en-US',
      publisher: {
        '@type': 'Organization',
        '@id': 'https://arapovtrade.com/#organization',
        name: 'ArapovTrade',
        url: 'https://arapovtrade.com',
        logo: {
          '@type': 'ImageObject',
          url: 'https://arapovtrade.com/favicon.ico',
        },
        founder: {
             '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/en',
        },
      },
    });

    this.document.head.appendChild(script);
  }


  openLink(url: string) {
    window.open(url, '_blank');
  }

  private addBookSchema() {
    const exists = Array.from(
      this.document.querySelectorAll('script[type="application/ld+json"]'),
    ).some((script) => {
      try {
        const json = JSON.parse(script.textContent || '{}');
        return (
          json['@type'] === 'ItemList' &&
          json['name'] === "Igor Arapov's Trading Books"
        );
      } catch {
        return false;
      }
    });

    // Если уже существует — выходим
    if (exists) return;

    // Создаем новый JSON-LD
    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: "Igor Arapov's Trading Books",
      description:
        'Free trading books by Igor Arapov. Trading basics, trading psychology, and practical trading methods.',
      numberOfItems: 3,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          item: {
            '@type': 'Book',
            '@id': 'https://arapovtrade.com/en/books/osnovy-treydinga#book',
            name: 'Trading Fundamentals',
            isbn: '979-8-90243-734-5',
            inLanguage: 'en',
            bookFormat: 'https://schema.org/EBook',
            author: {
              '@type': 'Person',
              '@id': 'https://arapovtrade.com/#person',
              name: 'Igor Arapov',
              url: 'https://arapovtrade.com/en',
            },
            publisher: {
              '@type': 'Organization',
              '@id': 'https://arapovtrade.com/#organization',
            },
            url: 'https://arapovtrade.com/en/books/osnovy-treydinga',
          },
        },
        {
          '@type': 'ListItem',
          position: 2,
          item: {
            '@type': 'Book',
            '@id':
              'https://arapovtrade.com/en/books/osnovy-treydinga-tom-two#book',
            name: 'Trading Fundamentals. Volume 2: Practice',
            isbn: '979-8-90243-755-0',
            inLanguage: 'en',
            bookFormat: 'https://schema.org/EBook',
            author: {
              '@type': 'Person',
              '@id': 'https://arapovtrade.com/#person',
              name: 'Igor Arapov',
              url: 'https://arapovtrade.com/en',
            },
            publisher: {
              '@type': 'Organization',
              '@id': 'https://arapovtrade.com/#organization',
            },
            url: 'https://arapovtrade.com/en/books/osnovy-treydinga-tom-two',
          },
        },
        {
          '@type': 'ListItem',
          position: 3,
          item: {
            '@type': 'Book',
            '@id': 'https://arapovtrade.com/en/books/psihologiya-treydinga#book',
            name: 'Trading Psychology',
            isbn: '979-8-90243-138-1',
            inLanguage: 'en',
            bookFormat: 'https://schema.org/EBook',
            author: {
              '@type': 'Person',
              '@id': 'https://arapovtrade.com/#person',
              name: 'Igor Arapov',
              url: 'https://arapovtrade.com/en',
            },
            publisher: {
              '@type': 'Organization',
              '@id': 'https://arapovtrade.com/#organization',
            },
            url: 'https://arapovtrade.com/en/books/psihologiya-treydinga',
          },
        },
      ],
    });

    this.document.head.appendChild(script);
  }
}
