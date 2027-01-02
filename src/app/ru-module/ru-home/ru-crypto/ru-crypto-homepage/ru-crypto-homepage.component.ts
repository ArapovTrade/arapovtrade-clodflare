import { injectTargetScroll } from '../../../../servises/target-scroll';
import {
  Component,
  OnInit,
  HostListener,
  Inject,
  OnDestroy,
  DOCUMENT
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';

import { ContactDialogService } from '../../../../servises/contact-dialog.service';
@Component({
    selector: 'app-ru-crypto-homepage',
    templateUrl: './ru-crypto-homepage.component.html',
    styleUrl: './ru-crypto-homepage.component.scss',
    standalone: false
})
export class RuCryptoHomepageComponent
  implements OnInit, OnDestroy
{
  constructor(
    readonly contactDialog: ContactDialogService,
    private meta: Meta,
    private titleService: Title,
    private router: Router,
    @Inject(DOCUMENT) private document: Document,
    private route: ActivatedRoute,
  ) {}



  currentLang = 'ru';
  dropdownOpen = false;
  menuOpen: boolean = false;
  ngOnInit() {
    this.removeExistingWebPageSchema();

    this.titleService.setTitle(
      'Обучение трейдингу и финансовым рынкам | ArapovTrade',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Бесплатная образовательная платформа Игоря Арапова: 53 интерактивных шага, 32 главы теории, торговый тренажёр на исторических графиках и 10 учебных маршрутов.',
    });
    this.meta.updateTag({
      name: 'keywords',
      content:
        'Трейдинг, Обучение трейдингу, Технический анализ, Финансовая биржа, Торговая система, Игорь Арапов',
    });

    this.meta.updateTag({ name: 'datePublished', content: '2025-06-07' });
    this.meta.updateTag({ name: 'dateModified', content: '2026-12-30' });



    // Open Graph
    this.meta.updateTag({
      property: 'og:site_name',
      content: 'ArapovTrade',
    });

    this.meta.updateTag({
      property: 'og:type',
      content: 'website',
    });

    this.meta.updateTag({
      property: 'og:locale',
      content: 'ru_RU',
    });

    this.meta.updateTag({
      property: 'og:url',
      content: 'https://arapovtrade.com/ru/main',
    });

    this.meta.updateTag({
      property: 'og:title',
      content: 'ArapovTrade — бесплатное обучение трейдингу',
    });

    this.meta.updateTag({
      property: 'og:description',
      content:
        'Бесплатная образовательная платформа Игоря Арапова: 53 интерактивных шага, 32 главы теории, торговый тренажёр на исторических графиках и 10 учебных маршрутов.',
    });

    const ogImage =
      'https://arapovtrade.com/assets/redesignArapovTrade/img/arapovtrade-banner-ru.jpg';

    this.meta.updateTag({
      property: 'og:image',
      content: ogImage,
    });

    this.meta.updateTag({
      property: 'og:image:secure_url',
      content: ogImage,
    });

    this.meta.updateTag({
      property: 'og:image:type',
      content: 'image/jpeg',
    });

    this.meta.updateTag({
      property: 'og:image:width',
      content: '1200',
    });

    this.meta.updateTag({
      property: 'og:image:height',
      content: '630',
    });

    this.meta.updateTag({
      property: 'og:image:alt',
      content: 'ArapovTrade — Бесплатная платформа для изучения трейдинга',
    });

    // Twitter Card
    this.meta.updateTag({
      name: 'twitter:card',
      content: 'summary_large_image',
    });

    this.meta.updateTag({
      name: 'twitter:url',
      content: 'https://arapovtrade.com/ru/main',
    });

    this.meta.updateTag({
      name: 'twitter:title',
      content: 'ArapovTrade — бесплатное обучение трейдингу',
    });

    this.meta.updateTag({
      name: 'twitter:description',
      content:
        'Бесплатная образовательная платформа Игоря Арапова: 53 интерактивных шага, 32 главы теории, торговый тренажёр на исторических графиках и 10 учебных маршрутов.',
    });

    this.meta.updateTag({
      name: 'twitter:image',
      content: ogImage,
    });

    this.meta.updateTag({
      name: 'twitter:image:alt',
      content: 'ArapovTrade — Бесплатная платформа для изучения трейдинга',
    });



    this.addWebSiteSchema();




    this.route.fragment.subscribe((fragment) => {
      if (fragment) {
        this.scrollToFragment(fragment);
      }
    });
  }

  readonly scrollToFragment = injectTargetScroll(50);


  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }
  selectLang(lang: string) {
    this.currentLang = lang;

    this.dropdownOpen = false;
  }
  closeNavigation(): void {
    this.menuOpen = false;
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

  ngOnDestroy() {
    // Отписка от подписок

  }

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
      } catch (e) {
        // Игнорируем некорректные JSON (например, из других источников)
      }
    });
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

    if (exists) return;

    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': 'https://arapovtrade.com/#website',
      url: 'https://arapovtrade.com/',
      name: 'ArapovTrade',
      alternateName: 'Обучение трейдингу',
      description:
        'Бесплатная образовательная платформа Игоря Арапова: 53 интерактивных шага, 32 главы теории, торговый тренажёр на исторических графиках и 10 учебных маршрутов.',
      inLanguage: 'ru-RU',
      publisher: {
        '@id': 'https://arapovtrade.com/#organization',
      },
    });

    this.document.head.appendChild(script);
  }
}
