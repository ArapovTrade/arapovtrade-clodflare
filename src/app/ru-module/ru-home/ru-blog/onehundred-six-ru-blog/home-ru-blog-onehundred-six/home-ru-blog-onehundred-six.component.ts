import { appendArticlePageSchema } from '../../../../../servises/article-navigation';
import { libraryProjects } from '../../../../../servises/library-projects';
import { injectArticleNavigation } from '../../../../../servises/article-navigation';
import { aboutMetadata } from '../../../../../servises/about-metadata';
import {
  Component,
  OnInit,
  Inject,
  Renderer2,
  DOCUMENT
} from '@angular/core';

import { Meta, Title } from '@angular/platform-browser';
import { ArticleSidebarService } from '../../../../../servises/article-sidebar.service';


import { Subscription } from 'rxjs';
import { ActivatedRoute} from '@angular/router';
import { injectTargetScroll } from '../../../../../servises/target-scroll';

@Component({
    selector: 'app-home-ru-blog-onehundred-six',
    templateUrl: './home-ru-blog-onehundred-six.component.html',
    styleUrl: '../../../../../styles/articles/about.scss',
    standalone: false
})
export class HomeRuBlogOnehundredSixComponent implements OnInit {
  readonly navigation = injectArticleNavigation();
  readonly scrollToFragment = injectTargetScroll(50);
  private fragmentSubscription?: Subscription;

  constructor(
    private meta: Meta,
    private titleService: Title,
    private artickleServ: ArticleSidebarService,
    private route: ActivatedRoute,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
  ) {}



  ukrGroups: any = [];
  grr!: any;
  checkedGroup!: any;


  ngOnInit(): void {
    this.fragmentSubscription = this.route.fragment.subscribe(fragment => {
      if (fragment) this.scrollToFragment(fragment);
    });
    this.removeSelectedSchemas();
    this.setArticleSchema();

    this.titleService.setTitle(aboutMetadata.ru.title);
    this.meta.updateTag({
      name: 'description',
      content: aboutMetadata.ru.description,
    });



    this.ukrGroups = this.artickleServ.getRussianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;

    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.gerRandom();
  }
  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.getRandomUkArticles();
  }

  hoveredIndex: number | null = null;

  readonly projects = libraryProjects('ru');

  ngOnDestroy() {
    this.fragmentSubscription?.unsubscribe();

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
      'AboutPage',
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



  // ============================================================
  //  ARTICLE
  // ============================================================
  private setArticleSchema(): void {
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          dateModified: '2026-12-17',
          url: 'https://arapovtrade.com/ru/freestudying/about',
          name: 'Про ArapovTrade',
          headline: aboutMetadata.ru.title,
          description: aboutMetadata.ru.description,
          inLanguage: 'ru',
          mainEntity: {
            '@type': 'EducationalOrganization',
            '@id': 'https://arapovtrade.com/#organization',
          },
          author: {
            '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/ru',
          },
        },
      ],
    };

    appendArticlePageSchema(this.document, this.renderer, data);
  }
}
