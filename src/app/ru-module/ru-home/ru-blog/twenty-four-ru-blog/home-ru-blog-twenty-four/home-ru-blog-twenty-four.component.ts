import { removeArticlePageSchemas, appendArticlePageSchema } from '../../../../../servises/article-navigation';
import { practiceForArticle } from '../../../../../article-visual-practice/topics/wyckoff-method';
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
    selector: 'app-home-ru-blog-twenty-four',
    templateUrl: './home-ru-blog-twenty-four.component.html',
    styleUrl: '../../../../../styles/articles/wyckoff-method.scss',
    standalone: false
})
export class HomeRuBlogTwentyFourComponent implements OnInit {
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

    this.titleService.setTitle('Метод Вайкоффа в трейдинге | ArapovTrade');
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Метод Вайкоффа: цена и объём, три закона, фазы накопления и распределения, Spring и UTAD. Как проверять рыночную структуру и условия сценария.',
    });

    this.meta.updateTag({ name: 'datePublished', content: '2026-06-25' });
    this.meta.updateTag({ name: 'dateModified', content: '2026-12-27' });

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
            'Метод Вайкоффа в трейдинге: фазы накопления и распределения',
          description:
            'Метод Вайкоффа: фазы накопления и распределения, действия крупных игроков и как объёмный анализ выявляет ключевые уровни рынка.',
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
          dateModified: '2026-12-27T00:00:00Z',
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': 'https://arapovtrade.com/ru/freestudying/wyckoff-method',
          },
          image: {
            '@type': 'ImageObject',
            url: 'https://arapovtrade.com/assets/img/content/wyckoffmethod.webp',
            width: 1600,
            height: 600,
          },
          articleSection: 'Объёмный анализ',
          keywords: 'метод вайкоффа',
          inLanguage: 'ru',
        },
      ],
    };

    appendArticlePageSchema(this.document, this.renderer, data);
  }
}
