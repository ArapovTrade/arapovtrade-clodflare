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
  selector: 'app-uk-book-page',
  templateUrl: './uk-book-page.component.html',
  styleUrl: './uk-book-page.component.scss',
})
export class UkBookPageComponent implements OnInit, AfterViewInit, OnDestroy {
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
  currentLang = 'ua';
  dropdownOpen = false;
  menuOpen: boolean = false;
  ngOnInit() {
    this.removeExistingWebPageSchema();

    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.meta.updateTag({
      name: 'keywords',
      content:
        'Трейдинг, Навчання трейдингу, Технічний аналіз, Фінансова біржа, Торгова система, Ігор Арапов',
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
      alternateName: 'Ігор Арапов',
      url: 'https://arapovtrade.com/uk',
      jobTitle: 'Незалежний трейдер і дослідник',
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
      url: 'https://arapovtrade.com',
      name: 'ArapovTrade',
      alternateName: 'Навчання трейдингу',
      description:
        'Безкоштовне навчання трейдингу від Ігоря Арапова. 51+ статей, 78+ відеоуроків.',
      inLanguage: 'uk-UA',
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
            url: 'https://arapovtrade.com/uk',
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
          json['name'] === 'Книги Ігоря Арапова про трейдинг'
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
      name: 'Книги Ігоря Арапова про трейдинг',
      description:
        'Безкоштовні книги з трейдингу від Ігоря Арапова. Основи трейдингу, психологія трейдингу та практичні методи торгівлі.',
      numberOfItems: 3,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          item: {
            '@type': 'Book',
            '@id': 'https://arapovtrade.com/uk/books/osnovy-treydinga#book',
            name: 'Основи трейдингу',
            isbn: '979-8-90243-730-7',
            inLanguage: 'uk',
            bookFormat: 'https://schema.org/EBook',
            author: {
              '@type': 'Person',
              '@id': 'https://arapovtrade.com/#person',
              name: 'Igor Arapov',
              url: 'https://arapovtrade.com/uk',
            },
            publisher: {
              '@type': 'Organization',
              '@id': 'https://arapovtrade.com/#organization',
            },
            url: 'https://arapovtrade.com/uk/books/osnovy-treydinga',
          },
        },
        {
          '@type': 'ListItem',
          position: 2,
          item: {
            '@type': 'Book',
            '@id':
              'https://arapovtrade.com/uk/books/osnovy-treydinga-tom-two#book',
            name: 'Основи трейдингу. Том 2',
            isbn: '979-8-90243-732-1',
            inLanguage: 'uk',
            bookFormat: 'https://schema.org/EBook',
            author: {
              '@type': 'Person',
              '@id': 'https://arapovtrade.com/#person',
              name: 'Igor Arapov',
              url: 'https://arapovtrade.com/uk',
            },
            publisher: {
              '@type': 'Organization',
              '@id': 'https://arapovtrade.com/#organization',
            },
            url: 'https://arapovtrade.com/uk/books/osnovy-treydinga-tom-two',
          },
        },
        {
          '@type': 'ListItem',
          position: 3,
          item: {
            '@type': 'Book',
            '@id': 'https://arapovtrade.com/uk/books/psihologiya-treydinga#book',
            name: 'Психологія трейдингу',
            isbn: '979-8-90243-504-4',
            inLanguage: 'uk',
            bookFormat: 'https://schema.org/EBook',
            author: {
              '@type': 'Person',
              '@id': 'https://arapovtrade.com/#person',
              name: 'Igor Arapov',
              url: 'https://arapovtrade.com/uk',
            },
            publisher: {
              '@type': 'Organization',
              '@id': 'https://arapovtrade.com/#organization',
            },
            url: 'https://arapovtrade.com/uk/books/psihologiya-treydinga',
          },
        },
      ],
    });

    this.document.head.appendChild(script);
  }
}
