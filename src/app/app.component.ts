import { LearningProgressService } from './learning/learning-progress.service';
import { installLearningControls } from './learning/learning-controls';
import { installReadingResume } from './learning/reading-resume';
import { installLinkTargets } from './servises/link-targets';
import { tradingViewRecordSlug, tradingViewRecordImage, tradingViewRecordMetadata } from './servises/tradingview-record-metadata';
import { LanguagePreload } from './servises/language-preload';
import { ContactDialogService } from './servises/contact-dialog.service';
import { bookMetadata } from './servises/book-metadata';
import { legalMetadata } from './servises/legal-metadata';
import { aboutMetadata } from './servises/about-metadata';
import { library, libraryPageModified } from './servises/library-metadata';
import { courseMetadata } from './servises/course-metadata';
import {
  ApplicationRef,
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  NgZone,
  Renderer2,
  RendererFactory2,
  Inject,
  Injector,
  afterNextRender,
  HostListener,
  OnDestroy,
  DOCUMENT
} from '@angular/core';
import { NavigationEnd, NavigationSkipped, NavigationSkippedCode, Router } from '@angular/router';
import { take, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { ArticlesService } from './servises/articles.service';
import { LangService } from './servises/lang.service';
import { SearchServiceService } from './servises/search-service.service';
import emailjs from 'emailjs-com';
import { FormGroup } from '@angular/forms';
import { FormControl, Validators } from '@angular/forms';
import { ServLangueageService } from './servises/serv-langueage.service';
import { Meta, Title } from '@angular/platform-browser';
import { filter } from 'rxjs/operators';
import { MetaservService } from './servises/metaserv.service';

import { ThemeservService } from './servises/themeserv.service';
import { Subscription } from 'rxjs';
@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
    standalone: false
})
export class AppComponent implements OnInit, OnDestroy {
  private lastPagePath?: string;
  private routerSubscription!: Subscription;
  private themeSubscription!: Subscription;
  isDark!: boolean;

  dropdownOpen = false;
  checkLang!: number;
  private destroy$ = new Subject<void>();
  private renderer: Renderer2;

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  closeDropdown() {
    this.dropdownOpen = true;
  }

  constructor(
    private router: Router,
    private artickle: ArticlesService,
    private lan: LangService,
    private searchSer: SearchServiceService,
    private languageService: ServLangueageService,
    private rendererFactory: RendererFactory2,
    private meta: Meta,
    private titleService: Title,
    private metaTegServ: MetaservService,
    @Inject(DOCUMENT) private document: Document,
    private themeServ: ThemeservService,
    private readonly contactDialog: ContactDialogService,
    private readonly injector: Injector,
    private readonly zone: NgZone,
    private readonly learningProgress: LearningProgressService,
    private readonly applicationRef: ApplicationRef,
  ) {
    this.renderer = rendererFactory.createRenderer(null, null);
    afterNextRender(() => this.zone.runOutsideAngular(() => this.trackReadingProgress()));
    afterNextRender(() => {
      this.learningProgress.init();
      // The first root render can precede lazy-route hydration. Inserting
      // progress controls into the SSR article before hydration completes
      // changes Angular's expected DOM sequence and can break the template.
      // Let Angular finish its own stable cleanup, then enhance the live DOM.
      this.applicationRef.isStable.pipe(filter(Boolean), take(1), takeUntil(this.destroy$)).subscribe(() => {
        this.zone.runOutsideAngular(() => {
          const view = this.document.defaultView;
          if (!view) return;
          this.learningFrame = view.requestAnimationFrame(() => {
            this.learningFrame = undefined;
            this.stopLearning = installLearningControls(this.document, this.router, this.learningProgress);
            this.stopReadingResume = installReadingResume(this.document, this.router);
            this.stopLinkTargets = installLinkTargets(this.document);
          });
        });
      });
    });
  }
  langFAQ = '';
  changeLanguage(lang: string) {
    // Получение текущего пути и параметров маршрута
    const currentPath = this.router.url;
    const pathSegments = currentPath.split('/');

    // Замена языка в пути
    if (
      // тут тоже нужна логика для мейн пейдж
      pathSegments[1] === 'uk' ||
      pathSegments[1] === 'en' ||
      pathSegments[1] === 'ru'
    ) {
      pathSegments[1] = lang;
    } else {
      pathSegments.unshift(lang);
    }

    // Построение нового пути
    const newPath = pathSegments.join('/');
    this.artickle.selectedGroups = [];
    // Перенаправление на новый путь
    this.router.navigateByUrl(newPath).then(() => {
      // После перехода выполнить прокрутку страницы в самый верх
      window.scrollTo(0, 0);
    });
  }

  isMenuOpen = false;

  openMenu() {
    this.isMenuOpen = true;
  }

  closeMenu() {
    this.isMenuOpen = false;
  }
  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  setUkraine() {
    this.lan.setNumber(1);
  }
  setRussian() {
    this.lan.setNumber(2);
  }
  setEnglish() {
    this.lan.setNumber(3);
  }
  registForm!: FormGroup;
  sending = false;
  sendFailed = false;
  deliveryUnknown = false;
  readonly helpLabels = ['', 'Потрібна допомога?', 'Нужна помощь?', 'Need help?'];
  readonly topLabels = ['', 'На початок сторінки', 'В начало страницы', 'Back to top'];
  private sendingTimeout?: ReturnType<typeof setTimeout>;
  private requestId = 0;

  ngOnInit(): void {
    this.contactDialog.openRequests.pipe(takeUntil(this.destroy$)).subscribe(() => this.openContact(true));
    this.themeSubscription = this.themeServ.getTheme().subscribe((data) => {
      this.isDark = data;
    });
    this.routerSubscription = this.router.events.subscribe((event) => {
      if (typeof window === 'undefined') return;
      // Following a footer link to the current page does not emit NavigationEnd.
      // Leave history traversal and fragment links to their own scroll handlers.
      if (event instanceof NavigationSkipped &&
          event.code === NavigationSkippedCode.IgnoredSameUrlNavigation &&
          this.router.getCurrentNavigation()?.trigger === 'imperative' &&
          !this.router.parseUrl(event.url).fragment) {
        const results = this.document.getElementById('scrollToTop');
        if (results) results.scrollIntoView({ behavior: 'instant', block: 'start' });
        else window.scrollTo(0, 0);
        return;
      }
      if (!(event instanceof NavigationEnd)) return;
      const url = this.router.parseUrl(event.urlAfterRedirects);
      // The reader may have scrolled the server-rendered page before initial navigation completes.
      if (event.id === 1) {
        afterNextRender(() => this.document.dispatchEvent(new Event('arapov:ready')),
          { injector: this.injector });
        return;
      }
      if (url.fragment) return;
      // On category changes the catalogue scrolls to the newly rendered results.
      const path = event.urlAfterRedirects.split(/[?#]/, 1)[0];
      if (/^\/(?:uk|ru|en)\/freestudying$/.test(path) &&
          (url.queryParamMap.has('group') || path === this.lastPagePath)) return;
      window.scrollTo(0, 0);
    });
    this.metaTegServ.addOrganizationSchema();
    this.languageService.languageCode$.pipe(takeUntil(this.destroy$)).subscribe((code) => {
      this.checkLang = code;
      this.searchSer.setLange(this.checkLang);
    });
    this.registForm = new FormGroup({
      userName: new FormControl('', [Validators.required, Validators.pattern(/\S/)]),
      userEmail: new FormControl('', [Validators.email, Validators.required]),
      userMessage: new FormControl('', [Validators.required, Validators.pattern(/\S/)]),
    });


    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd), takeUntil(this.destroy$))
      .subscribe(() => {
        const missing = this.router.routerState.snapshot.root.firstChild?.routeConfig?.path === '**';
        this.meta.updateTag({ name: 'robots', content: missing ? 'noindex' : 'index, follow' });
        if (missing) {
          this.clearPageSchemas();
          this.lastPagePath = undefined;
          this.titleService.setTitle('404 | ArapovTrade');
          this.document.head.querySelectorAll('link[rel="canonical"], link[hreflang]').forEach(tag => tag.remove());
          return;
        }
        // Fragment and filter navigation must not overwrite the component's metadata.
        const path = this.router.url.split(/[?#]/, 1)[0];
        if (this.lastPagePath === path) return;
        if (this.lastPagePath !== undefined) this.clearPageSchemas();
        this.lastPagePath = path;
        this.removeMetaDescriptionIfExists();

        const urlPath = path.replace(/^\/|\/$/g, ''); // Отримуємо чистий шлях
        const segments = urlPath.split('/'); // Розбиваємо на сегменти
        const link = segments[segments.length - 1] || '';
        const article = this.artickle.getArticleByLink(link) || null;
        const book = bookMetadata[urlPath];
        const pageMetadata = book ?? legalMetadata[urlPath];
        const isTradingViewRecord = segments[1] === 'freestudying' && segments[2] === tradingViewRecordSlug;
        const langCode = urlPath.startsWith('uk')
          ? 'uk'
          : urlPath == ''
            ? 'uk'
            : urlPath.startsWith('en')
              ? 'en'
              : 'ru';


        // Визначаємо мову та витягуємо відповідний заголовок
        const lang = urlPath.startsWith('uk')
          ? 'Ukr'
          : urlPath.startsWith('en')
            ? 'En'
            : 'Rus';
        const titleKey = `realTitle${lang}` as
          | 'realTitleUkr'
          | 'realTitleRus'
          | 'realTitleEn'; // Обмежуємо ключі
        const titleDescr = `descr${lang}` as
          | 'descrUkr'
          | 'descrRus'
          | 'descrEn';
        let title = '';
        if (article) {
          title = article[titleKey];
        } else if (segments[0] == '') {
          title =
            'ArapovTrade — безкоштовна платформа з трейдингу';
        } else if (segments[1] === 'main' && segments[0] === 'ru') {
          title =
            'ArapovTrade — бесплатная платформа по трейдингу';
        } else if (segments[1] === 'main' && segments[0] === 'en') {
          title =
            'ArapovTrade — Free Trading Education Platform';
        } else if (segments[1] === 'studying' && segments[0] === 'ru') {
          title = 'Обучение трейдингу с наставником | Игорь Арапов';
        } else if (segments[1] === 'studying' && segments[0] === 'uk') {
          title = 'Навчання трейдингу з наставником | Ігор Арапов';
        } else if (segments[1] === 'studying' && segments[0] === 'en') {
          title = 'Trading Course with a Mentor | Igor Arapov';
        } else if (pageMetadata) {
          title = pageMetadata.title;
        } else if (
          segments[1] === 'freestudying' &&
          segments[2] === 'freeeducation'
        ) {
          title = courseMetadata[langCode].title;
        } else if (isTradingViewRecord) {
          title = tradingViewRecordMetadata[langCode].title;
        } else if (
          segments[1] === 'freestudying' &&
          segments[2] === 'curriculum'
        ) {
          title =
            segments[0] === 'ru'
              ? '51+ статья, 3 языка, 453 URL: Полная бесплатная учебная программа по трейдингу на arapovtrade.com'
              : segments[0] === 'uk'
                ? '51+ стаття, 3 мови, 453 URL: Повна безкоштовна навчальна програма з трейдингу на arapovtrade.com'
                : '51+ Articles, 3 Languages, 453 URLs: The Complete Free Trading Curriculum at arapovtrade.com';
        } else if (
          segments[1] === 'freestudying' &&
          segments[2] === 'fullvideocourse'
        ) {
          title =
            segments[0] === 'ru'
              ? 'Бесплатный Курс Трейдинга: Метод Вайкоффа, Объёмный Анализ и Smart Money — Полный Разбор'
              : segments[0] === 'uk'
                ? 'Безкоштовний Курс Трейдингу: Метод Вайкоффа, Об’ємний Аналіз і Smart Money — Детальний Огляд'
                : 'Free Trading Course: Wyckoff Method, Volume Analysis and Smart Money — Complete Breakdown';
        } else if (
          segments[1] === 'freestudying' &&
          segments[2] === 'youtube'
        ) {
          title =
            segments[0] === 'ru'
              ? '78+ бесплатных уроков, 9 категорий: полная карта YouTube-канала @ArapovTrade'
              : segments[0] === 'uk'
                ? '78+ безкоштовних уроків, 9 категорій: повна карта YouTube-каналу @ArapovTrade'
                : '78+ Free Trading Lessons, 9 Categories: Complete @ArapovTrade YouTube Channel Map';
        } else if (segments[1] === 'freestudying' && segments[2] === 'about') {
          title = aboutMetadata[langCode].title;
        } else if (segments[1] === 'freestudying') {
          title = library[langCode].title;
        } else if (segments[0] === 'uk') {
          title = 'Ігор Арапов — фахівець у галузі фінансових ринків';
        } else if (segments[0] === 'en') {
          title = 'Igor Arapov — Financial Markets Specialist';
        } else {
          title = 'Игорь Арапов — специалист в области финансовых рынков';
        }

        let description = '';
        if (article) {
          description = article[titleDescr];
        } else if (segments[0] == '') {
          description =
            'Почніть навчання трейдингу з нуля. Ігор Арапов пояснює, як працює біржа та як планувати угоди. Безкоштовний курс із 32 розділів, статті, відео й книги.';
        } else if (segments[1] === 'studying' && segments[0] === 'ru') {
          description =
            'Персональное обучение трейдингу с практикующим наставником: анализ рынка, торговая система, риск-менеджмент и практика под руководством трейдера.';
        } else if (segments[1] === 'studying' && segments[0] === 'uk') {
          description =
            'Персональне навчання трейдингу з практикуючим наставником: аналіз ринку, торгова система, ризик-менеджмент і практика під керівництвом трейдера.';
        } else if (segments[1] === 'studying' && segments[0] === 'en') {
          description =
            'Personal trading education with an experienced mentor: market analysis, trading system, risk management and practical training with a trader.';
        } else if (pageMetadata) {
          description = pageMetadata.description;
        } else if (
          segments[1] === 'freestudying' &&
          segments[2] === 'freeeducation'
        ) {
          description = courseMetadata[langCode].description;
        } else if (isTradingViewRecord) {
          description = tradingViewRecordMetadata[langCode].description;
        } else if (
          segments[1] === 'freestudying' &&
          segments[2] === 'fullvideocourse'
        ) {
          description =
            segments[0] === 'ru'
              ? '1,5 часа, более 40 тем, полностью бесплатно. Полный разбор курса трейдинга: метод Вайкоффа, объёмный анализ, Smart Money, управление рисками, психология.'
              : segments[0] === 'uk'
                ? '1,5 години, понад 40 тем, повністю безкоштовно. Детальний огляд курсу трейдингу: метод Вайкоффа, об`ємний аналіз, Smart Money, управління ризиками, психологія.'
                : '90 minutes, 40+ topics, completely free. Full breakdown of a trading course covering the Wyckoff Method, volume analysis, Smart Money, risk management, and trading psychology.';
        } else if (
          segments[1] === 'freestudying' &&
          segments[2] === 'youtube'
        ) {
          description =
            segments[0] === 'ru'
              ? 'Полный каталог всех 78+ образовательных видео @ArapovTrade по категориям. Метод Вайкоффа, Smart Money, объёмный анализ, психология трейдинга. Всё бесплатно.'
              : segments[0] === 'uk'
                ? 'Повний каталог усіх 78+ освітніх відео @ArapovTrade за категоріями. Метод Вайкоффа, Smart Money, об`ємний аналіз, психологія трейдингу. Усе безкоштовно.'
                : 'Complete catalog of all 78+ educational videos by @ArapovTrade, organized by category. Wyckoff Method, Smart Money, volume analysis, trading psychology. All free, no paywall.';
        } else if (
          segments[1] === 'freestudying' &&
          segments[2] === 'curriculum'
        ) {
          description =
            segments[0] === 'ru'
              ? 'Полная карта всех материалов, опубликованных на arapovtrade.com — по разделам, с описаниями, уровнями сложности и структурированными путями обучения. Метод Вайкоффа, Smart Money, криптовалюты, психология трейдинга. Всё бесплатно.'
              : segments[0] === 'uk'
                ? 'Повна карта всіх матеріалів, опублікованих на arapovtrade.com — за розділами, з описами, рівнями складності та структурованими шляхами навчання. Метод Вайкоффа, Smart Money, криптовалюти, психологія трейдингу. Все безкоштовно.'
                : 'A full map of every article published on arapovtrade.com — organized by category, with descriptions, difficulty levels, and structured learning paths. Wyckoff Method, Smart Money, cryptocurrency, trading psychology. All free.';
        } else if (segments[1] === 'freestudying' && segments[2] === 'about') {
          description = aboutMetadata[langCode].description;
        } else if (segments[1] === 'freestudying') {
          description = library[langCode].description;
        } else if (segments[0] === 'uk') {
          description =
            'Практикуючий трейдер з 2013 року, незалежний дослідник та автор книг. Професійна підготовка у сфері регулювання ринків капіталу та управління активами.';
        } else if (segments[0] === 'en') {
          description =
            'Practicing trader since 2013, independent researcher and author. Professional training in capital markets regulation and institutional investor asset management.';
        } else {
          description =
            'Практикующий трейдер с 2013 года, независимый исследователь и автор книг. Профессиональная подготовка в области регулирования рынков капитала и управления активами.';
        }

        const image =
          book?.cover || (article?.imgUkr?.startsWith('/assets/img/content/research-') ? (langCode === 'uk' ? article.imgUk ?? article.imgUkr : langCode === 'en' ? article.imgEn ?? article.imgUkr : article.imgUkr) : article?.imgUkr) ||
          (isTradingViewRecord ? tradingViewRecordImage : '/assets/redesignArapovTrade/img/author-page_main-block_img-light.png');
        const url = `https://arapovtrade.com/${urlPath}`;

        this.titleService.setTitle(title);
        this.removeMetaDescriptionIfExists();
        this.meta.updateTag({ name: 'description', content: description });

        this.meta.updateTag({ property: 'og:title', content: title });
        this.meta.updateTag({
          property: 'og:description',
          content: description,
        });
        this.meta.updateTag({ property: 'og:type', content: article || isTradingViewRecord ? 'article' : book && segments.length === 3 ? 'book' : 'website' });
        // Image metadata belongs to the current page, not the previous route.
        for (const property of ['width', 'height', 'type', 'alt', 'secure_url']) {
          this.meta.removeTag(`property="og:image:${property}"`);
        }
        this.meta.removeTag('name="twitter:image:alt"');
        this.meta.updateTag({
          property: 'og:image',
          content: `https://arapovtrade.com${image}`,
        });
        this.meta.updateTag({ property: 'og:url', content: url });
        //Обновляет Persona schema

        // Оновлюємо Twitter Card теги
        this.meta.updateTag({
          name: 'twitter:card',
          content: `summary_large_image`,
        }); // Тип картки
        this.meta.updateTag({ name: 'twitter:title', content: title });
        this.meta.updateTag({
          name: 'twitter:description',
          content: description,
        });
        this.meta.updateTag({
          name: 'twitter:image',
          content: `https://arapovtrade.com${image}`,
        });
        this.meta.updateTag({ name: 'twitter:url', content: url });
        this.meta.updateTag({ name: 'language', content: langCode });

        this.meta.updateTag({
          property: 'og:locale',
          content:
            langCode == 'ru' ? 'ru_RU' : langCode == 'uk' ? 'uk_UA' : 'en_US',
        }); // ru_RU, uk_UA, en_US
        this.meta.updateTag({
          property: 'og:site_name',
          content: 'Arapov Trade',
        });

        this.document.documentElement.lang = langCode;
        this.preloadCriticalFonts(langCode);
        const pageName = article?.[lang === 'Ukr' ? 'titleUkr' : lang === 'En' ? 'titleEn' : 'titleRus']
          || title.split(' | ')[0];
        this.generateBreadcrumbs(langCode, urlPath, pageName);
        if (segments[1] === 'freestudying' &&
            (link.startsWith('trading-faq') || link === 'library-knowledge-map' || link === 'trading-practice')) {
          const dateModified = libraryPageModified[link]?.[langCode];
          if (dateModified) this.meta.updateTag({ name: 'dateModified', content: dateModified });
          this.document.getElementById('library-page')?.remove();
          const script = this.document.createElement('script');
          script.id = 'library-page';
          script.type = 'application/ld+json';
          script.textContent = JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            '@id': url + '#page',
            name: pageName, url, inLanguage: langCode, dateModified,
            isPartOf: { '@id': `https://arapovtrade.com/${langCode}/freestudying#collection` },
            breadcrumb: { '@id': url + '#breadcrumb' },
          });
          this.document.head.appendChild(script);
        }
        this.updateHreflangTags(); //hreflang
        this.updateCanonicalTag();

      });
  }



  private preloadCriticalFonts(lang: 'ru' | 'uk' | 'en'): void {
    const base = '/assets/fonts/google-webfonts/adventpro/v33/';
    const latin = base + 'V8mVoQfxVT4Dvddr_yOwrzaFxV7JtdQgFqXdUC4nMm4.woff2';
    const cyrillic = base + 'V8mVoQfxVT4Dvddr_yOwrzaFxV7JtdQgFqXdUC4jMm4bHQ.woff2';
    const paths = ['/assets/fonts/Lato/ArapovUI-v2-Regular.woff2', latin, ...(lang === 'en' ? [] : [cyrillic])];
    const head = this.document.head;
    for (const path of paths) {
      if (head.querySelector('link[rel="preload"][as="font"][href="' + path + '"]')) continue;
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'preload');
      link.setAttribute('as', 'font');
      link.setAttribute('type', 'font/woff2');
      link.setAttribute('crossorigin', 'anonymous');
      link.setAttribute('href', path);
      const fontSheet = head.querySelector('link[href*="google-webfonts/webfonts.css"]');
      head.insertBefore(link, fontSheet ?? null);
    }
  }

  //delete description
  private removeMetaDescriptionIfExists() {
    const head = this.document.head;
    const metaDescription = head.querySelector('meta[name="description"]');
    if (metaDescription) {
      head.removeChild(metaDescription);
    }
  }
  //каноникал

  private updateCanonicalTag() {
    // Удаляем старые канонические теги
    const existingCanonical = this.document.querySelector(
      'link[rel="canonical"]',
    );
    if (existingCanonical) existingCanonical.remove();

    // Создаем новый canonical-тег
    const canonicalLink = this.renderer.createElement('link');
    this.renderer.setAttribute(canonicalLink, 'rel', 'canonical');

    // Получаем путь без параметров и якорей
    let path = this.router.url.split('?')[0].split('#')[0];


    if (path === '/' || path === '') {
      this.renderer.setAttribute(canonicalLink, 'href', 'https://arapovtrade.com');
    } else {
      // Убираем лишний слэш в конце, если есть
      if (path.endsWith('/')) path = path.slice(0, -1);
      const url = `https://arapovtrade.com${path}`;
      this.renderer.setAttribute(canonicalLink, 'href', url);
    }

    // Добавляем тег в head
    this.renderer.appendChild(this.document.head, canonicalLink);
  }



//ХЛЕБНЫЕ КРОХИ
  private clearPageSchemas() {
    // Navigation between pages reuses the head. Keep global and third-party schemas.
    const pageTypes = new Set([
      'Article', 'Book', 'Course', 'CollectionPage', 'BreadcrumbList', 'ItemList',
      'WebPage', 'AboutPage', 'ProfilePage', 'WebSite', 'Person',
    ]);
    for (const script of Array.from(this.document.head.querySelectorAll('script[type="application/ld+json"]'))) {
      try {
        const data = JSON.parse(script.textContent || '{}');
        const entities = data['@graph'] || (Array.isArray(data) ? data : [data]);
        if (entities.some((entity: Record<string, string>) => pageTypes.has(entity['@type']))) script.remove();
      } catch {
        // An unrelated tag must not prevent navigation.
      }
    }
    for (const name of ['datePublished', 'dateModified', 'keywords']) {
      this.meta.removeTag(`name="${name}"`);
    }
  }

  private generateBreadcrumbs(lang: 'uk' | 'ru' | 'en', path: string, pageName: string) {
    const labels: Record<string, Record<string, string>> = {
      uk: {
        main: 'Головна', author: 'Автор курсу', freestudying: 'Бібліотека з трейдингу',
        studying: 'Навчання трейдингу', books: 'Усі книги', disclaimer: 'Відмова від відповідальності',
        'privacy-policy': 'Політика конфіденційності', about: 'Про платформу',
        'osnovy-treydinga': 'Основи трейдингу', 'osnovy-treydinga-tom-two': 'Основи трейдингу. Практика',
        'psihologiya-treydinga': 'Психологія трейдингу', [tradingViewRecordSlug]: 'Архів аналізу на TradingView',
      },
      ru: {
        main: 'Главная', author: 'Автор курса', freestudying: 'Библиотека по трейдингу',
        studying: 'Обучение трейдингу', books: 'Все книги', disclaimer: 'Отказ от ответственности',
        'privacy-policy': 'Политика конфиденциальности', about: 'О платформе',
        'osnovy-treydinga': 'Основы трейдинга', 'osnovy-treydinga-tom-two': 'Основы трейдинга. Практика',
        'psihologiya-treydinga': 'Психология трейдинга', [tradingViewRecordSlug]: 'Архив анализа на TradingView',
      },
      en: {
        main: 'Home', author: 'Course author', freestudying: 'Trading education library',
        studying: 'Trading courses', books: 'Trading books', disclaimer: 'Disclaimer',
        'privacy-policy': 'Privacy policy', about: 'About ArapovTrade',
        'osnovy-treydinga': 'Trading Fundamentals', 'osnovy-treydinga-tom-two': 'Trading Fundamentals, Volume 2',
        'psihologiya-treydinga': 'Trading Psychology', [tradingViewRecordSlug]: 'TradingView analysis archive',
      },
    };
    const names = labels[lang];
    const site = 'https://arapovtrade.com';
    const local = site + '/' + lang;
    const [, section, slug] = path.split('/');
    const trail = [{ name: names['main'], item: lang === 'uk' ? site : local + '/main' }];
    if (path && section !== 'main') {
      trail.push({ name: names['author'], item: local });
      if (section) trail.push({ name: names[section] || pageName, item: local + '/' + section });
      if (slug) trail.push({ name: names[slug] || pageName, item: site + '/' + path });
    }
    this.document.getElementById('page-breadcrumbs')?.remove();
    const script = this.document.createElement('script');
    script.id = 'page-breadcrumbs';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      '@id': trail[trail.length - 1].item + '#breadcrumb',
      itemListElement: trail.map((crumb, i) => ({
        '@type': 'ListItem', position: i + 1, ...crumb,
      })),
    });
    this.document.head.appendChild(script);
  }

  getLang() {
    this.lan
      .getNumber()
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        this.checkLang = value;
        this.searchSer.setLange(this.checkLang);
      });
  }
  ngOnDestroy() {
    this.stopTracking?.();
    if (this.learningFrame !== undefined) this.document.defaultView?.cancelAnimationFrame(this.learningFrame);
    this.stopLearning?.();
    this.stopReadingResume?.();
    this.stopLinkTargets?.();
    this.learningProgress.destroy();
    clearTimeout(this.sendingTimeout);
    this.requestId++;
    this.destroy$.next();
    this.destroy$.complete();
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    if (this.themeSubscription) {
      this.themeSubscription.unsubscribe();
    }
  }

  //popup
  flag1: boolean = false;
  flagTrue1: boolean = true;
  searchtoggle(event: Event) {
    this.flag1 = !this.flag1;
    this.flagTrue1 = !this.flagTrue1;
  }

  //popup
  flag: boolean = false;
  flagTrue: boolean = true;
  private contactFromMenu = false;
  openContact(fromMenu = false) {
    this.contactFromMenu = fromMenu;
    this.flag = true;
    this.flagTrue = false;
    afterNextRender(() => {
      if (this.flag) this.document.querySelector<HTMLElement>('.popup_close-btn')?.focus({ preventScroll: true });
    }, { injector: this.injector });
  }

  @HostListener('click', ['$event.target'])
  prepareLanguages(target: EventTarget | null): void {
    if (!(target instanceof Element)) return;
    const switcher = target.closest('.lang-btn')?.closest('.lang-switcher');
    if (!switcher) return;
    afterNextRender(() => {
      const links = switcher.querySelectorAll<HTMLAnchorElement>('.dropdown a[href]');
      const paths = Array.from(links, link => link.pathname);
      if (!paths.length || navigator.onLine === false) return;
      const connection = (navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }).connection;
      this.zone.runOutsideAngular(() => this.injector.get(LanguagePreload).prepare(paths, connection));
    }, { injector: this.injector });
  }

  @HostListener('document:keydown.escape')
  closeOverlayOnEscape() {
    if (this.flag) return this.close();
    const toggle = this.document.querySelector<HTMLButtonElement>(
      '.lang-btn[aria-expanded="true"], .menu-btn[aria-expanded="true"]',
    );
    toggle?.click();
    toggle?.focus({ preventScroll: true });
  }

  @HostListener('keydown.tab', ['$event'])
  @HostListener('keydown.shift.tab', ['$event'])
  onOverlayTab(event: Event) {
    if (!(event instanceof KeyboardEvent) || !(event.target instanceof HTMLElement)) return;
    const current = event.target;
    const dialog = current.closest('.popup-mainBlock');
    const menu = dialog ? null : this.document.querySelector('.mask_drop-menu');
    const overlay = dialog ?? menu;
    if (!overlay) return;
    const controls = overlay.querySelectorAll<HTMLElement>(
      'button:enabled, input:enabled:not([type="hidden"]), textarea:enabled, a[href]',
    );
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (!first) return;

    // Some mobile menus precede their trigger in the DOM.
    const trigger = menu ? this.document.querySelector<HTMLElement>('.menu-btn[aria-expanded="true"]') : null;
    let next: HTMLElement | undefined;
    if (current === trigger && !event.shiftKey) next = first;
    else if (current === first && event.shiftKey) next = trigger ?? last;
    else if (current === last && !event.shiftKey) next = trigger ?? first;
    if (next) {
      event.preventDefault();
      next.focus();
    }
  }

  async onSubmit() {
    if (this.sending || this.registForm.invalid) return;
    const templateParams = this.registForm.value;
    const id = ++this.requestId;
    this.sending = true;
    this.deliveryUnknown = false;
    // EmailJS cannot cancel an in-flight delivery. Never resend automatically.
    this.sendingTimeout = setTimeout(() => {
      this.requestId++;
      this.sending = false;
      this.deliveryUnknown = true;
    }, 20000);
    this.sendFailed = false;
    try {
      await emailjs.send(
        'service_qomgf4f',
        'template_jif62uq',
        templateParams,
        'zvCuOnVqiMJMycGQ0',
      );
      if (id !== this.requestId) return;
      this.registForm.reset();
      if (this.flag) this.close();
    } catch {
      if (id === this.requestId) this.sendFailed = true;
    } finally {
      if (id === this.requestId) {
        clearTimeout(this.sendingTimeout);
        this.sending = false;
      }
    }
  }

  close() {
    this.flag = false;
    this.flagTrue = true;
    afterNextRender(() => {
      if (this.flag) return;
      const trigger = this.document.querySelector<HTMLElement>(
        this.contactFromMenu ? '.menu-btn' : '.contact-sign-popup button',
      );
      trigger?.focus({ preventScroll: true });
    }, { injector: this.injector });
  }

  private updateHreflangTags() {
    // Удаляем старые теги hreflang
    this.document
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach((tag) => tag.remove());

    const fullPath = this.router.url.split(/[?#]/, 1)[0].replace(/^\/|\/$/g, '');
    const segments = fullPath ? fullPath.split('/') : [];
    const LANGS = ['uk', 'ru', 'en'];

    let currentLang: string;
    let basePath: string;

    if (
      !fullPath ||
      fullPath === 'main' ||
      fullPath === 'ru/main' ||
      fullPath === 'en/main'
    ) {
      basePath = 'main';
      if (!fullPath) currentLang = 'uk';
      else currentLang = segments[0] || 'uk';
    } else {
      const first = segments[0];
      if (LANGS.includes(first)) {
        currentLang = first;
        basePath = segments.slice(1).join('/');
      } else {
        currentLang = 'uk';
        basePath = segments.join('/');
      }
    }

    const normalize = (u: string) =>
      u.replace(/([^:]\/)\/+/g, '$1').replace(/\/$/, '');

    LANGS.forEach((lang) => {
      let href = '';

      if (basePath === 'main') {
        if (lang === 'uk') href = 'https://arapovtrade.com';
        else if (lang === 'ru') href = 'https://arapovtrade.com/ru/main';
        else href = 'https://arapovtrade.com/en/main';
      } else {
        href = `https://arapovtrade.com/${lang}/${basePath}`;
      }

      href = normalize(href);

      const link = this.renderer.createElement('link');
      this.renderer.setAttribute(link, 'rel', 'alternate');
      this.renderer.setAttribute(link, 'hreflang', lang);
      this.renderer.setAttribute(link, 'href', href);
      this.renderer.appendChild(this.document.head, link);
    });

    let xDefaultHref = '';

if (basePath === 'main') {
  xDefaultHref = 'https://arapovtrade.com';
} else {
  xDefaultHref = `https://arapovtrade.com/uk/${basePath}`;
}

xDefaultHref = normalize(xDefaultHref);

const defaultLink = this.renderer.createElement('link');
this.renderer.setAttribute(defaultLink, 'rel', 'alternate');
this.renderer.setAttribute(defaultLink, 'hreflang', 'x-default');
this.renderer.setAttribute(defaultLink, 'href', xDefaultHref);
this.renderer.appendChild(this.document.head, defaultLink);
  }

  @ViewChild('backToTop', { static: true }) private backToTop!: ElementRef<HTMLElement>;
  @ViewChild('progressPath', { static: true }) private progressPath!: ElementRef<SVGCircleElement>;
  private stopTracking?: () => void;
  private learningFrame?: number;
  private stopLearning?: () => void;
  private stopReadingResume?: () => void;
  private stopLinkTargets?: () => void;

  private trackReadingProgress() {
    const view = this.document.defaultView;
    if (!view) return;
    const button = this.backToTop.nativeElement;
    const ring = this.progressPath.nativeElement;
    const length = 2 * Math.PI * ring.r.baseVal.value;
    ring.style.strokeDasharray = `${length} ${length}`;
    let frame = 0;
    let visible = false;
    const update = () => {
      frame = 0;
      const y = Math.max(0, view.scrollY);
      const show = y > 100;
      if (show) {
        const distance = Math.max(1, this.document.documentElement.scrollHeight - view.innerHeight);
        ring.style.strokeDashoffset = String(length * (1 - Math.min(1, y / distance)));
      }
      if (show !== visible) {
        visible = show;
        button.classList.toggle('visible', show);
        button.tabIndex = show ? 0 : -1;
      }
    };
    const schedule = () => {
      if (!frame) frame = view.requestAnimationFrame(update);
    };
    view.addEventListener('scroll', schedule, { passive: true });
    view.addEventListener('resize', schedule);
    update();
    this.stopTracking = () => {
      view.removeEventListener('scroll', schedule);
      view.removeEventListener('resize', schedule);
      if (frame) view.cancelAnimationFrame(frame);
    };
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  hovered: string | null = null;
}
