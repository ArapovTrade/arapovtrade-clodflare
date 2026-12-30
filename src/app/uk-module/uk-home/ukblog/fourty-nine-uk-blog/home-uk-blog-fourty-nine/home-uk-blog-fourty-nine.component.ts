import { removeArticlePageSchemas, appendArticlePageSchema } from '../../../../../servises/article-navigation';
import { practiceForArticle } from '../../../../../article-visual-practice/topics/fibonacci-levels';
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
    selector: 'app-home-uk-blog-fourty-nine',
    templateUrl: './home-uk-blog-fourty-nine.component.html',
    styleUrl: '../../../../../styles/articles/fibonacci-levels.scss',
    standalone: false
})
export class HomeUkBlogFourtyNineComponent implements OnInit {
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



    this.ukrGroups = this.artickleServ.getUkrainianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;
    this.titleService.setTitle(
      'Що таке рівні Фібоначчі | ArapovTrade',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Рівні Фібоначчі: як будувати сітку корекції, ключові рівні 0.382, 0.5, 0.618 і чому це орієнтир для зон інтересу, а не сигнал.',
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

  readonly projects = libraryProjects('uk');



  navigateTo(path: string) {
    this.router.navigate([path]);
  }

  articleCounts: { [key: string]: number } = {};
  updateArticleCounts() {
    this.articleCounts = this.artickleServ.getArticleCounts('uk');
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
          headline: 'Рівні Фібоначчі в трейдингу: що це і як застосовувати',
          description:
            'Рівні Фібоначчі: як будувати сітку корекції, ключові рівні 0.382, 0.5, 0.618 і чому це орієнтир для зон інтересу, а не сигнал.',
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
          dateModified: '2026-12-27T00:00:00Z',
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': 'https://arapovtrade.com/uk/freestudying/fibonacci-levels',
          },
          image: {
            '@type': 'ImageObject',
            url: 'https://arapovtrade.com/assets/img/content/fibonacci-levels.jpeg',
            width: 1600,
            height: 600,
          },
          articleSection: 'Технічний аналіз',
          keywords:
            'рівні фібоначчі, рівні корекції фібоначчі, сітка фібоначчі, золотий перетин, розширення фібоначчі, обсяг',
          inLanguage: 'uk',
        },
      ],
    };

    appendArticlePageSchema(this.document, this.renderer, data);
  }
}
