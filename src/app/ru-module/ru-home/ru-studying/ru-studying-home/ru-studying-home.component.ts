import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { LangService } from '../../../../servises/lang.service';
import { Subscription } from 'rxjs';
import { DOCUMENT } from '@angular/common';
declare var AOS: any;
import { ThemeservService } from '../../../../servises/themeserv.service';

@Component({
  selector: 'app-ru-studying-home',
  templateUrl: './ru-studying-home.component.html',
  styleUrl: '../../../../studying/studying-shell.scss',
})
export class RuStudyingHomeComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  constructor(
    private router: Router,
    private meta: Meta,
    private cdr: ChangeDetectorRef,
    private themeService: ThemeservService,
    @Inject(DOCUMENT) private document: Document,

    private titleService: Title,
    private lang: LangService,
  ) {}

  ngAfterViewInit() {
    setTimeout(() => {
      if (typeof AOS !== 'undefined') {
        AOS.init({
          duration: 1000,
          once: false,
          offset: 100,
        });
      }
    }, 500); // Задержка 0.5s
  }
  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
    if (this.menuOpen) {
      this.dropdownOpen = false; // Закрываем меню языков, если открываем навигацию
    }
  }
  isDark!: boolean;
  languages = ['ua', 'en', 'ru']; // какие языки нужны
  currentLang = 'ru';
  dropdownOpen = false;
  menuOpen: boolean = false;
  ngOnInit(): void {
    this.removeExistingWebPageSchema();

    this.lang.setNumber(2);
    this.titleService.setTitle(
      'Обучение трейдингу с наставником | Игорь Арапов',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({ name: 'datePublished', content: '2025-01-30' });

    const description =
      'Онлайн-курс Игоря Арапова по трейдингу. Изучайте уровни, объём и риск на примерах или разбирайте сделки с наставником в мини-группе или индивидуально.';
    this.meta.updateTag({ name: 'dateModified', content: '2026-12-12' });
    this.meta.updateTag({
      name: 'description',
      content: description,
    });
    this.meta.updateTag({
      name: 'keywords',
      content:
        'курсы трейдингу, обучение трейдингу онлайн, трейдинг с нуля, дистанционное обучение, инвестиции, торговые стратегии',
    });

    // Open Graph + Twitter Card — Russian studying page

const ogImage =
  'https://arapovtrade.com/assets/redesignArapovTrade/img/trading-mentor-support-ru.jpg';

const ogTitle = 'Обучение трейдингу с наставником — Игорь Арапов';

const ogImageAlt = 'ArapovTrade — Профессиональные курсы';

const pageUrl = 'https://arapovtrade.com/ru/studying';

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
  content: pageUrl,
});

this.meta.updateTag({
  property: 'og:title',
  content: ogTitle,
});

this.meta.updateTag({
  property: 'og:description',
  content: description,
});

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
  content: ogImageAlt,
});

// Twitter Card
this.meta.updateTag({
  name: 'twitter:card',
  content: 'summary_large_image',
});

this.meta.updateTag({
  name: 'twitter:url',
  content: pageUrl,
});

this.meta.updateTag({
  name: 'twitter:title',
  content: ogTitle,
});

this.meta.updateTag({
  name: 'twitter:description',
  content: description,
});

this.meta.updateTag({
  name: 'twitter:image',
  content: ogImage,
});

this.meta.updateTag({
  name: 'twitter:image:alt',
  content: ogImageAlt,
});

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

  private removeExistingWebPageSchema(): void {
    const scripts = this.document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    scripts.forEach((script) => {
      try {
        const content = JSON.parse(script.textContent || '{}');
        const graph = content['@graph'] || [content];
        if (graph.some((n: any) => n['@type'] === 'Course')) {
          script.remove();
        }
        // строку про WebSite убрал — не сносим сайт-узел
      } catch (e) {}
    });
  }
}
