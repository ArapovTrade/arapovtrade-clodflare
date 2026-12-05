import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  Renderer2,
  RendererFactory2,
  ElementRef,
  HostListener,
  ViewChild,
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
  styleUrl: './ru-studying-home.component.scss',
})
export class RuStudyingHomeComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  private renderer: Renderer2;
  constructor(
    private router: Router,
    private meta: Meta,
    private cdr: ChangeDetectorRef,
    private themeService: ThemeservService,
    private rendererFactory: RendererFactory2,
    @Inject(DOCUMENT) private document: Document,

    private titleService: Title,
    private lang: LangService,
  ) {
    this.renderer = rendererFactory.createRenderer(null, null);
  }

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
  isMenuOpen = false;

  openMenu() {
    this.isMenuOpen = true;
  }

  closeMenu() {
    this.isMenuOpen = false;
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
    // this.addWebSiteSchema();

    this.lang.setNumber(2);
    this.titleService.setTitle(
      'Курсы трейдинга онлайн с наставником | Игорь Арапов',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({ name: 'datePublished', content: '2025-01-30' });

    this.meta.updateTag({ name: 'dateModified', content: '2026-10-12' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Обучение трейдингу онлайн с наставником: торговая система, технический и объёмный анализ, метод Вайкоффа, риск-менеджмент и практика.',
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

const ogDescription =
  'Обучение трейдингу онлайн с наставником: торговая система, технический и объёмный анализ, метод Вайкоффа, риск-менеджмент и практика.';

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
  content: ogDescription,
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
  content: ogDescription,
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
  navigateToHomeWithId() {
    window.location.href = 'https://telegram.me/+380506308200';
  }
  scrollToRegistration() {
    const element = document.getElementById('registrationRu');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      console.error('Element with id "registrationRu" not found');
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
    this.router.navigate([path]);
  }

  @ViewChild('programSection', { static: true }) section!: ElementRef;
  @ViewChild('timelineProgress', { static: true }) progress!: ElementRef;

  @HostListener('window:scroll', [])
  onScroll() {
    const section = this.section.nativeElement;
    const progress = this.progress.nativeElement;

    const rect = section.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    // расстояние от верха страницы до секции
    const start = rect.top + window.scrollY - windowHeight;
    const end = rect.bottom + window.scrollY;
    const scrollPos = window.scrollY;

    // процент прокрутки блока
    const percent = Math.min(
      Math.max((scrollPos - start) / (end - start), 0),
      1,
    );

    progress.style.height = `${percent * 100}%`;
  }
    goToExternal(url: string): void {
  window.open(url, '_blank'); // '_blank' — новая вкладка
  // или window.location.href = url; — переход в текущей вкладке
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

  private addWebSiteSchema() {
    const exists = Array.from(
      this.document.querySelectorAll('script[type="application/ld+json"]'),
    ).some((script) => {
      try {
        const json = JSON.parse(script.textContent || '{}');
        const graph = json['@graph'] || [json];
        return graph.some(
          (n: any) =>
            n['@type'] === 'Course' &&
            n['name'] === 'Профессиональный курс трейдинга',
        );
      } catch {
        return false;
      }
    });

    if (exists) return;

    const script = this.document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Course',
          '@id': 'https://arapovtrade.com/ru/studying#course',
          name: 'Профессиональный курс трейдинга',
          description:
            'Индивидуальное обучение трейдингу с нуля под руководством опытного трейдера. Метод Вайкоффа, объёмный анализ, практика на демосчёте с виртуальными средствами.',
          url: 'https://arapovtrade.com/ru/studying',
          inLanguage: 'ru',
          author: {
            '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/ru',
          },
          provider: {
            '@type': 'Organization',
            '@id': 'https://arapovtrade.com/#organization',
            name: 'Arapov Trade',
            url: 'https://arapovtrade.com',
            logo: {
              '@type': 'ImageObject',
              url: 'https://arapovtrade.com/assets/img/favicon.ico',
            },
          },
          educationalLevel: 'Beginner to Advanced',
          teaches: [
            'Wyckoff Method',
            'Volume Analysis',
            'Technical Analysis',
            'Risk Management',
            'Market Psychology',
            'Smart Money Concepts',
          ],
          about: [
            { '@type': 'Thing', name: 'Stock Trading' },
            { '@type': 'Thing', name: 'Forex Trading' },
            { '@type': 'Thing', name: 'Cryptocurrency Trading' },
          ],
          hasCourseInstance: {
            '@type': 'CourseInstance',
            courseMode: 'online',
            courseWorkload: 'P4W',
            instructor: {
              '@type': 'Person',
              '@id': 'https://arapovtrade.com/#person',
              name: 'Igor Arapov',
              url: 'https://arapovtrade.com/ru',
            },
          },
        },
      ],
    });

    this.document.head.appendChild(script);
  }
}
