import { practiceForArticle } from '../../../../../article-visual-practice/topics/defi';
import { libraryProjects } from '../../../../../servises/library-projects';
import { injectArticleNavigation } from '../../../../../servises/article-navigation';
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Inject,
  Renderer2,
  signal,
  DOCUMENT
} from '@angular/core';


import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ArticleSidebarService } from '../../../../../servises/article-sidebar.service';

@Component({
    selector: 'app-home-uk-blog-twenty-two',
    templateUrl: './home-uk-blog-twenty-two.component.html',
    styleUrl: '../../../../../styles/articles/defi.scss',
    standalone: false
})
export class HomeUkBlogTwentyTwoComponent implements OnInit {
  readonly articlePracticeData = practiceForArticle;
  readonly navigation = injectArticleNavigation();

  constructor(
    private meta: Meta,
    private titleService: Title,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private artickleServ: ArticleSidebarService,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
  ) {}
  private routerSubscription!: Subscription;


  ukrGroups: any = [];
  grr!: any;
  checkedGroup!: any;

  readonly panelOpenState = signal(false);

  ngOnInit(): void {
    this.removeSelectedSchemas();
    this.setArticleSchema();



    this.ukrGroups = this.artickleServ.getUkrainianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;
    this.titleService.setTitle('DeFi: обмін, позики, дохід і ризики децентралізованих фінансів');

    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.meta.updateTag({
      name: 'description',
      content:
        'Як працюють програми DeFi, дозволи гаманця, пули ліквідності, позики під заставу та ліквідація. Що показує TVL і як перевіряти витрати та повернення коштів.',
    });

    this.meta.updateTag({ name: 'datePublished', content: '2026-06-25' });
    this.meta.updateTag({ name: 'dateModified', content: '2026-12-26' });

    this.gerRandom();
  }
  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.getRandomUkArticles();
  }

  hoveredIndex: number | null = null;

  readonly projects = libraryProjects('uk');
  paginatedArticles = []; // Статьи для отображения на текущей странице
  currentPage = 0;
  pageSize = 10;

  ngOnDestroy() {
    // Отписка от подписок
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }

  }
  hovered: string | null = null;


  navigateTo(path: string) {
    this.router.navigate([path]);
  }

  articleCounts: { [key: string]: number } = {};
  updateArticleCounts() {
    this.articleCounts = this.artickleServ.getArticleCounts('uk');
  }
  //popup
  flag1: boolean = false;
  flagTrue1: boolean = true;
  searchtoggle(event: Event) {
    this.flag1 = !this.flag1;
    this.flagTrue1 = !this.flagTrue1;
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
          headline: 'DeFi (децентралізовані фінанси): що це і які ризики',
          description:
            'Що таке DeFi, як працюють обмін, кредити й стейкінг без банків на смартконтрактах і які ризики — від дір у коді до втрати коштів — тут реальні.',
          author: {
            '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/uk',
          },
          publisher: {
            '@type': 'Organization',
            '@id': 'https://arapovtrade.com/#organization',
            name: 'ArapovTrade',
            url: 'https://arapovtrade.com',
            logo: {
              '@type': 'ImageObject',
              url: 'https://arapovtrade.com/assets/img/favicon.ico',
            },
          },
          datePublished: '2026-06-25T00:00:00Z',
          dateModified: '2026-12-26T00:00:00Z',
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': 'https://arapovtrade.com/uk/freestudying/defi',
          },
          image: {
            '@type': 'ImageObject',
            url: 'https://arapovtrade.com/assets/img/content/defi.jpeg',
            width: 1600,
            height: 600,
          },
          articleSection: 'Криптовалюта',
          keywords: 'defi, криптовалюти',
          inLanguage: 'uk',
        },
      ],
    };

    this.addJsonLdSchema(data);
  }
}
