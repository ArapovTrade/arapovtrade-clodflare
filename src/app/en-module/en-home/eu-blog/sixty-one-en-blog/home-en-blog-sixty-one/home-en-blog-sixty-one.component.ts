import { FAQ_CATALOG } from '../../../../../faq-explorer/faq-catalog';
import { formatFaqCount } from '../../../../../faq-explorer/faq-search.model';
import { libraryProjects } from '../../../../../servises/library-projects';
import { injectTargetScroll } from '../../../../../servises/target-scroll';
import { injectArticleNavigation } from '../../../../../servises/article-navigation';
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Inject,
  signal,
  DOCUMENT
} from '@angular/core';


import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser'; import { ActivatedRoute } from '@angular/router';
import { ArticleSidebarService } from '../../../../../servises/article-sidebar.service';

@Component({
    selector: 'app-home-en-blog-sixty-one',
    templateUrl: './home-en-blog-sixty-one.component.html',
    styleUrl: './home-en-blog-sixty-one.component.scss',
    standalone: false
})
export class HomeEnBlogSixtyOneComponent {
  readonly navigation = injectArticleNavigation();
  faqCountLabel(id:string) { return formatFaqCount('en', FAQ_CATALOG.en.find(c=>c.id===id)?.count??0); }

  constructor(
    private meta: Meta,
    private titleService: Title,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private artickleServ: ArticleSidebarService,   private route: ActivatedRoute,
    @Inject(DOCUMENT) private document: Document,
  ) {}
  private routerSubscription!: Subscription;


  ukrGroups: any = [];
  grr!: any;
  checkedGroup!: any;
  readonly panelOpenState = signal(false);

  ngOnInit(): void {
    this.removeSelectedSchemas();

    this.ukrGroups = this.artickleServ.getEnglishGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();
    this.checkedGroup = this.artickleServ.selectedGroups;
    this.titleService.setTitle(
      'Trading Q&A — ArapovTrade Library',
    );
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content:
        'Answers to trading questions: exchange mechanics, technical and volume analysis, Wyckoff, Smart Money, risk, and cryptocurrencies. Links to in-depth resources.',
    });
    this.meta.updateTag({ name: 'author', content: 'Igor Arapov' });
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
  readonly projects = libraryProjects('en');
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
    this.articleCounts = this.artickleServ.getArticleCounts('en');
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
}
