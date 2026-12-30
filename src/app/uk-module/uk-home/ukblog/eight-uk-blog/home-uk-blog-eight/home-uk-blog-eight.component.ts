import { removeArticlePageSchemas, appendArticlePageSchema } from '../../../../../servises/article-navigation';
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

import { Meta, Title } from '@angular/platform-browser';
import { ArticleSidebarService } from '../../../../../servises/article-sidebar.service';


import { Router } from '@angular/router';

@Component({
    selector: 'app-home-uk-blog-eight',
    templateUrl: './home-uk-blog-eight.component.html',
    styleUrl: '../../../../../styles/articles/bitcoin-guide.scss',
    standalone: false
})
export class HomeUkBlogEightComponent implements OnInit {
  readonly navigation = injectArticleNavigation();

  constructor(
    private meta: Meta,
    private titleService: Title,
    private artickleServ: ArticleSidebarService,
    private router: Router,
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
      'Торгівля Bitcoin: аналіз BTC і план угоди',
    );
    this.meta.updateTag({ name: 'datePublished', content: '2026-06-25' });

    this.meta.updateTag({ name: 'dateModified', content: '2026-12-11' });

    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.meta.updateTag({
      name: 'description',
      content:
        'Як вибрати ринок BTC, позначити рівні на графіку й перевірити обсяг торгів. Приклад розрахунку можливої втрати під час купівлі біткоїна на споті.',
    });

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
          headline:
            'Як читати графік біткоїна й планувати угоду з BTC',
          description:
            'Що таке біткоїн, як працює блокчейн, майнінг та обмежена емісія, у чому цінність BTC і які ризики у першої криптовалюти.',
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
          dateModified: '2026-12-11T00:00:00Z',
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': 'https://arapovtrade.com/uk/freestudying/bitcoin-guide',
          },
          image: {
            '@type': 'ImageObject',
            url: 'https://arapovtrade.com/assets/img/content/bitcoin.webp',
            width: 1600,
            height: 600,
          },
          articleSection: 'Криптовалюта',
          keywords: 'біткоїн',
          inLanguage: 'uk',
        },
      ],
    };

    appendArticlePageSchema(this.document, this.renderer, data);
  }
}
