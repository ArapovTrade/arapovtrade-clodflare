import { practiceForArticle } from '../../../../../article-visual-practice/topics/imbalance-fvg';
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
    selector: 'app-home-ru-blog-one',
    templateUrl: './home-ru-blog-one.component.html',
    styleUrl: '../../../../../styles/articles/imbalance-fvg.scss',
    standalone: false
})
export class HomeRuBlogOneComponent implements OnInit {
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
    this.removeSelectedSchemas();
    this.setArticleSchema();



    this.ukrGroups = this.artickleServ.getRussianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;
    this.titleService.setTitle(
      'Имбаланс и FVG (Fair Value Gap) | ArapovTrade',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Что такое имбаланс и FVG, как определить область по трём свечам и проверить её границы. Почему возврат цены и полное закрытие разрыва не гарантированы.',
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
          headline:
            'Имбаланс и FVG в трейдинге: что это и как торговать дисбаланс',
          description:
            'Что такое имбаланс и FVG (Fair Value Gap), как находить зоны неэффективности на графике и почему цена часто возвращается их закрывать.',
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
            '@id': 'https://arapovtrade.com/ru/freestudying/imbalance-fvg',
          },
          image: {
            '@type': 'ImageObject',
            url: 'https://arapovtrade.com/assets/img/content/imbalanceandfvg.png',
            width: 1600,
            height: 600,
          },
          articleSection: 'Smart Money',
          keywords:
            'имбаланс, Fair Value Gap, FVG, дисбаланс, зона имбаланса, Smart Money, ордер-блок',
          inLanguage: 'ru',
        },
      ],
    };

    this.addJsonLdSchema(data);
  }
}
