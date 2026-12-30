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


import { Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ArticleSidebarService } from '../../../../../servises/article-sidebar.service';

@Component({
    selector: 'app-home-en-blog-thirteen',
    templateUrl: './home-en-blog-thirteen.component.html',
    styleUrl: '../../../../../styles/articles/crypto-perpetuals-margin.scss',
    standalone: false
})
export class HomeEnBlogThirteenComponent implements OnInit {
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

    this.ukrGroups = this.artickleServ.getEnglishGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;

    this.titleService.setTitle(
      'Crypto Perpetual Futures: Funding, Margin and Liquidation',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'See who pays funding on crypto perpetual futures, how margin works and why a position can be liquidated before a stop order triggers.',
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
  readonly projects = libraryProjects('en');

  navigateTo(path: string) {
    this.router.navigate([path]);
  }
  articleCounts: { [key: string]: number } = {};
  updateArticleCounts() {
    this.articleCounts = this.artickleServ.getArticleCounts('en');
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
            'Perpetual Futures and Margin in Crypto: What They Are, Funding, and How to Avoid Liquidation',
          description:
            'What perpetual futures, leverage and margin trading in crypto are, why funding matters and why high leverage leads to liquidation.',
           author: {
            '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/en',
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
            '@id':
              'https://arapovtrade.com/en/freestudying/crypto-perpetuals-margin',
          },
          image: {
            '@type': 'ImageObject',
            url: 'https://arapovtrade.com/assets/img/content/crypto-perpetuals-margin.png',
            width: 1600,
            height: 600,
          },
          articleSection: 'Cryptocurrency',
          keywords:
            'perpetual futures, perpetual, funding, leverage, margin, liquidation, cryptocurrency',
          inLanguage: 'en',
        },
      ],
    };

    appendArticlePageSchema(this.document, this.renderer, data);
  }
}
