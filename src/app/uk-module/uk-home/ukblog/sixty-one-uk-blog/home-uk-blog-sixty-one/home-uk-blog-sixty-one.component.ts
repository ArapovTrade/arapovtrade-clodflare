import { FAQ_CATALOG } from '../../../../../faq-explorer/faq-catalog';
import { formatFaqCount } from '../../../../../faq-explorer/faq-search.model';
import { libraryProjects } from '../../../../../servises/library-projects';
import { injectTargetScroll } from '../../../../../servises/target-scroll';
import { injectArticleNavigation } from '../../../../../servises/article-navigation';
import {
  Component,
  OnInit,
  Inject,
  signal,
  DOCUMENT
} from '@angular/core';


import { Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ArticleSidebarService } from '../../../../../servises/article-sidebar.service';

@Component({
    selector: 'app-home-uk-blog-sixty-one',
    templateUrl: './home-uk-blog-sixty-one.component.html',
    styleUrl: './home-uk-blog-sixty-one.component.scss',
    standalone: false
})
export class HomeUkBlogSixtyOneComponent {
  readonly navigation = injectArticleNavigation();
  faqCountLabel(id:string) { return formatFaqCount('uk', FAQ_CATALOG.uk.find(c=>c.id===id)?.count??0); }

  constructor(
    private meta: Meta,
    private titleService: Title,
    private router: Router,
    private artickleServ: ArticleSidebarService,
    private route: ActivatedRoute,
    @Inject(DOCUMENT) private document: Document,
  ) {}


  ukrGroups: any = [];
  grr!: any;
  checkedGroup!: any;

  readonly panelOpenState = signal(false);

  ngOnInit(): void {
    this.removeSelectedSchemas();



    this.ukrGroups = this.artickleServ.getUkrainianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;
    this.titleService.setTitle(
      'Запитання та відповіді з трейдингу — бібліотека ArapovTrade',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Відповіді на питання про трейдинг: пристрій біржі, технічний та об’ємний аналіз, Вайкофф, Smart Money, ризик та криптовалюти. Посилання на детальні матеріали.',
    });

    this.meta.updateTag({ name: 'datePublished', content: '2026-10-04' });
    this.meta.updateTag({ name: 'dateModified', content: '2026-12-30' });
    this.meta.updateTag({
      property: 'og:image',
      content: 'https://arapovtrade.com/assets/img/content/trading-faq.jpg',
    });

    this.gerRandom();
    this.route.fragment.subscribe((fragment) => {
      if (fragment) {
        this.scrollToFragment(fragment);
      }
    });
  }
  readonly scrollToFragment = injectTargetScroll(50);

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
}
