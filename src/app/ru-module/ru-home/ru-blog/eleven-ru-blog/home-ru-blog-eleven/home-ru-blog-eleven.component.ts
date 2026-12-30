import { removeArticlePageSchemas, appendArticlePageSchema } from '../../../../../servises/article-navigation';
import { practiceForArticle } from '../../../../../article-visual-practice/topics/crypto-basics';
import { libraryProjects } from '../../../../../servises/library-projects';
import { injectArticleNavigation } from '../../../../../servises/article-navigation';
import {
  Component,
  OnInit,
  Inject,
  Renderer2,
  signal,
  DOCUMENT
} from '@angular/core';


import { Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ArticleSidebarService } from '../../../../../servises/article-sidebar.service';

@Component({
    selector: 'app-home-ru-blog-eleven',
    templateUrl: './home-ru-blog-eleven.component.html',
    styleUrl: '../../../../../styles/articles/crypto-basics.scss',
    standalone: false
})
export class HomeRuBlogElevenComponent implements OnInit {
  readonly articlePracticeData = practiceForArticle;
  readonly navigation = injectArticleNavigation();

  constructor(
    private meta: Meta,
    private titleService: Title,
    private router: Router,
    private artickleServ: ArticleSidebarService,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
  ) {}


  ukrGroups: any = [];
  grr!: any;
  checkedGroup!: any;

  readonly panelOpenState = signal(false);

  ngOnInit(): void {
    removeArticlePageSchemas(this.document);
    this.setArticleSchema();



    this.ukrGroups = this.artickleServ.getRussianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;
    this.titleService.setTitle(
      'Основы криптовалют для новичков | ArapovTrade',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Криптовалюта для начинающих: блокчейн, виды монет, биржи и кошельки. Что проверить перед первой покупкой и как тренироваться на демосчёте.',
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

  readonly projects = libraryProjects('ru');



  navigateTo(path: string) {
    this.router.navigate([path]);
  }

  articleCounts: { [key: string]: number } = {};
  updateArticleCounts() {
    this.articleCounts = this.artickleServ.getArticleCounts('ru');
  }

  moveToTheTop() {
    const element = document.getElementById('scrollToTop');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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
          headline:
            'Криптовалюта с нуля: основы, риски и с чего начать новичку',
          description:
            'Основы криптовалют для начинающих: что такое блокчейн, биткоин и альткоины, как работает рынок и с чего начать трейдинг крипты безопасно.',
           author: {
            '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/ru',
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
            '@id': 'https://arapovtrade.com/ru/freestudying/crypto-basics',
          },
          image: {
            '@type': 'ImageObject',
            url: 'https://arapovtrade.com/assets/img/content/cryptocurrencybasics44.png',
            width: 1600,
            height: 600,
          },
          articleSection: 'Криптовалюта',
          keywords:
            'криптовалюта, блокчейн, децентрализация, криптобиржа, как начать торговать криптой, риски крипты, демосчёт',
          inLanguage: 'ru',
        },
      ],
    };

    appendArticlePageSchema(this.document, this.renderer, data);
  }
}
