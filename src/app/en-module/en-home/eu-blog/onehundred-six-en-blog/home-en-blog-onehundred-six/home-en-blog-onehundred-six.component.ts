import { libraryProjects } from '../../../../../servises/library-projects';
import { injectArticleNavigation } from '../../../../../servises/article-navigation';
import { aboutMetadata } from '../../../../../servises/about-metadata';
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


import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { injectTargetScroll } from '../../../../../servises/target-scroll';

@Component({
    selector: 'app-home-en-blog-onehundred-six',
    templateUrl: './home-en-blog-onehundred-six.component.html',
    styleUrl: '../../../../../styles/articles/about.scss',
    standalone: false
})
export class HomeEnBlogOnehundredSixComponent implements OnInit {
  readonly navigation = injectArticleNavigation();
  readonly scrollToFragment = injectTargetScroll(50);
  private fragmentSubscription?: Subscription;

  constructor(
    private meta: Meta,
    private titleService: Title,
    private artickleServ: ArticleSidebarService,
    private router: Router,
    private route: ActivatedRoute,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
  ) {}



  ukrGroups: any = [];
  grr!: any;
  checkedGroup!: any;

  readonly panelOpenState = signal(false);

  ngOnInit(): void {
    this.fragmentSubscription = this.route.fragment.subscribe(fragment => {
      if (fragment) this.scrollToFragment(fragment);
    });
    this.removeSelectedSchemas();
    this.setArticleSchema();



    this.ukrGroups = this.artickleServ.getEnglishGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;

    this.titleService.setTitle(aboutMetadata.en.title);

    this.meta.updateTag({ name: 'robots', content: 'index, follow' });

    this.meta.updateTag({
      name: 'description',
      content: aboutMetadata.en.description,
    });

    this.gerRandom();
  }
  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.getRandomUkArticles();
  }

  hoveredIndex: number | null = null;

  readonly projects = libraryProjects('en');

  ngOnDestroy() {
    this.fragmentSubscription?.unsubscribe();

  }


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
          '@type': 'AboutPage',
          dateModified: '2026-12-17',
          url: 'https://arapovtrade.com/en/freestudying/about',
          name: 'About ArapovTrade',
          headline: aboutMetadata.en.title,
          description: aboutMetadata.en.description,
          inLanguage: 'en',
          mainEntity: {
            '@type': 'EducationalOrganization',
            '@id': 'https://arapovtrade.com/#organization',
          },
          author: {
            '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/en',
          },
        },
      ],
    };

    this.addJsonLdSchema(data);
  }
}
