import { installLibraryScope } from './learning/library-scope';
import { installLinkTargets } from './servises/link-targets';
import {readSchemaJson} from './servises/schema-json-cache';
import { tradingViewRecordSlug, tradingViewRecordImage, tradingViewRecordMetadata } from './servises/tradingview-record-metadata';
import { LanguagePreload } from './servises/language-preload';
import { ContactDialogService } from './servises/contact-dialog.service';
import type { ContactPanelComponent } from './contact-panel/contact-panel.component';
import { resolvedPageMetadata } from './servises/page-route-metadata';
import { aboutMetadata } from './servises/about-metadata';
import { library, libraryPageModified } from './servises/library-metadata';
import { courseMetadata } from './servises/course-metadata';
import {
  ApplicationRef,
  Component,
  OnInit,
  ElementRef,
  ViewChild,
  ViewContainerRef,
  ComponentRef,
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
import { resolvedArticleMetadata } from './servises/article-route-metadata';
import { ServLangueageService } from './servises/serv-langueage.service';
import { Meta, Title } from '@angular/platform-browser';
import { filter } from 'rxjs/operators';
import { MetaservService } from './servises/metaserv.service';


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



  checkLang!: number;
  private destroy$ = new Subject<void>();
  private renderer: Renderer2;

  constructor(
    private router: Router,

    private languageService: ServLangueageService,
    private rendererFactory: RendererFactory2,
    private meta: Meta,
    private titleService: Title,
    private metaTegServ: MetaservService,
    @Inject(DOCUMENT) private document: Document,
    private readonly contactDialog: ContactDialogService,
    private readonly injector: Injector,
    private readonly zone: NgZone,
    private readonly applicationRef: ApplicationRef,
    private readonly host: ElementRef<HTMLElement>,
  ) {
    this.renderer = rendererFactory.createRenderer(null, null);
    afterNextRender(() => this.zone.runOutsideAngular(() => {
      this.trackReadingProgress();
      const root=this.host.nativeElement;
      const click=(event:MouseEvent)=>this.prepareLanguages(event.target);
      // Only language-selector clicks need prefetch. A root Angular click
      // listener would mark the application dirty on every ordinary click.
      root.addEventListener('click',click);
      this.stopLanguageClicks=()=>root.removeEventListener('click',click);
    }));
    afterNextRender(() => {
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
            this.stopLearning = installLibraryScope(this.document, this.router, this.injector, this.zone);
            this.stopLinkTargets = installLinkTargets(this.document);
          });
        });
      });
    });
  }
  readonly helpLabels = ['', 'Потрібна допомога?', 'Нужна помощь?', 'Need help?'];
  readonly topLabels = ['', 'На початок сторінки', 'В начало страницы', 'Back to top'];
  ngOnInit(): void {
    this.contactDialog.openRequests.pipe(takeUntil(this.destroy$)).subscribe(() => this.openContact(true));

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
      this.contactPanel?.setInput('checkLang', code);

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
        const article = resolvedArticleMetadata(this.router.routerState.snapshot.root);
        const pageMetadata = resolvedPageMetadata(this.router.routerState.snapshot.root);
        const book = pageMetadata?.cover ? pageMetadata : null;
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
            'Безкоштовна освітня платформа Ігоря Арапова: 53 інтерактивні кроки, 32 розділи теорії, торговий тренажер на історичних графіках і 10 навчальних маршрутів.';
        } else if (segments[1] === 'main' && segments[0] === 'ru') {
          description =
            'Бесплатная образовательная платформа Игоря Арапова: 53 интерактивных шага, 32 главы теории, торговый тренажёр на исторических графиках и 10 учебных маршрутов.';
        } else if (segments[1] === 'main' && segments[0] === 'en') {
          description =
            'Igor Arapov’s free trading education platform: 53 interactive steps, 32 theory chapters, a historical-chart trading simulator and 10 learning paths.';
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
    const paths = ['/assets/fonts/Lato/ArapovUI-v3-Regular.woff2', latin, ...(lang === 'en' ? [] : [cyrillic])];
    const head = this.document.head;
    for (const path of paths) {
      if (head.querySelector('link[rel="preload"][as="font"][href="' + path + '"]')) continue;
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'preload');
      link.setAttribute('as', 'font');
      link.setAttribute('type', 'font/woff2');
      link.setAttribute('crossorigin', 'anonymous');
      link.setAttribute('href', path);
      const fontSheet = head.querySelector('link[href*="google-webfonts/webfonts"]');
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
        const data = readSchemaJson(script);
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
    // A homepage has no breadcrumb trail; Google requires at least two ListItems.
    if (trail.length < 2) return;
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

  ngOnDestroy() {
    this.contactDestroyed = true;
    this.contactCloseSubscription?.unsubscribe();
    this.stopTracking?.();
    this.stopLanguageClicks?.();
    if (this.learningFrame !== undefined) this.document.defaultView?.cancelAnimationFrame(this.learningFrame);
    this.stopLearning?.();
    this.stopLinkTargets?.();
    this.destroy$.next();
    this.destroy$.complete();
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }

  }


  //popup
  flag: boolean = false;
  flagTrue: boolean = true;
  private contactFromMenu = false;
  @ViewChild('contactPanelHost', { read: ViewContainerRef }) private contactPanelHost?: ViewContainerRef;
  private contactPanel?: ComponentRef<ContactPanelComponent>;
  private contactLoading?: Promise<void>;
  private contactCloseSubscription?: Subscription;
  private contactDestroyed = false;
  contactLoadFailed = false;

  private prepareContactPanel() {
    if (this.contactPanel) {
      this.contactPanel.setInput('checkLang', this.checkLang);
      this.contactPanel.setInput('flag', this.flag);
      return;
    }
    if (this.contactLoading) return;
    this.contactLoading = import('./contact-panel/contact-panel.component').then(({ ContactPanelComponent }) => {
      if (this.contactDestroyed) return;
      if (!this.contactPanelHost) throw new Error('Contact panel host unavailable');
      const panel = this.contactPanelHost.createComponent(ContactPanelComponent);
      this.contactPanel = panel;
      this.contactCloseSubscription = panel.instance.closed.subscribe(() => this.close());
      panel.setInput('checkLang', this.checkLang);
      panel.setInput('flag', this.flag);
    }).catch(() => {
      if (!this.contactDestroyed && this.flag) this.contactLoadFailed = true;
    }).finally(() => {
      this.contactLoading = undefined;
    });
  }

  openContact(fromMenu = false) {
    this.contactFromMenu = fromMenu;
    this.contactLoadFailed = false;
    this.flag = true;
    this.flagTrue = false;
    this.prepareContactPanel();
    afterNextRender(() => {
      if (this.flag) this.document.querySelector<HTMLElement>('.popup_close-btn')?.focus({ preventScroll: true });
    }, { injector: this.injector });
  }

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

  close() {
    this.flag = false;
    this.flagTrue = true;
    this.contactLoadFailed = false;
    this.contactPanel?.setInput('flag', false);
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

    let basePath: string;

    if (
      !fullPath ||
      fullPath === 'main' ||
      fullPath === 'ru/main' ||
      fullPath === 'en/main'
    ) {
      basePath = 'main';
    } else {
      const first = segments[0];
      if (LANGS.includes(first)) {
        basePath = segments.slice(1).join('/');
      } else {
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
  private stopLanguageClicks?: () => void;
  private learningFrame?: number;
  private stopLearning?: () => void;
  private stopLinkTargets?: () => void;

  private trackReadingProgress() {
    const view = this.document.defaultView;
    if (!view) return;
    const button = this.backToTop.nativeElement;
    const ring = this.progressPath.nativeElement;
    const length = 2 * Math.PI * ring.r.baseVal.value;
    ring.style.strokeDasharray = `${length} ${length}`;
    // Let a native scroll timeline follow the document without synchronous
    // layout reads or inline SVG writes on every scroll frame. Creating the
    // animation once also avoids adding repeated CSS to prerendered HTML.
    const ScrollTimelineCtor = (view as Window & {ScrollTimeline?: new (options:{source:Element;axis:'block'})=>AnimationTimeline}).ScrollTimeline;
    let nativeAnimation:Animation|undefined;
    if (view.CSS?.supports('animation-timeline: scroll(root block)') && ScrollTimelineCtor && typeof ring.animate==='function') {
      try {
        const timeline=new ScrollTimelineCtor({source:this.document.scrollingElement??this.document.documentElement,axis:'block'});
        const candidate=ring.animate([{strokeDashoffset:length+'px'},{strokeDashoffset:'0px'}],{timeline,duration:'auto',fill:'both',easing:'linear'});
        if(candidate.timeline===timeline)nativeAnimation=candidate;
        else candidate.cancel();
      }catch{/* Older implementations may expose the feature but reject the timeline. */}
    }
    let frame = 0;
    let visible = false;
    const update = () => {
      frame = 0;
      const y = Math.max(0, view.scrollY);
      const show = y > 100;
      if (show && !nativeAnimation) {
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
      nativeAnimation?.cancel();
      if (frame) view.cancelAnimationFrame(frame);
    };
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
