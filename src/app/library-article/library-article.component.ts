import { projectLabels } from '../servises/library-projects';
import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, inject, DOCUMENT } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ArticlesService } from '../servises/articles.service';
import { injectArticleNavigation } from '../servises/article-navigation';
import { ThemeservService } from '../servises/themeserv.service';
import { libraryGroups } from '../servises/library-groups';

const labels = {
  ru: {
    title: 'titleRus', description: 'descrRus', categories: 'groupsRus',
    previous: 'ПРЕДЫДУЩАЯ', next: 'СЛЕДУЮЩАЯ', article: 'СТАТЬЯ', workshopCourse:'К бесплатному курсу', workshopRoutes:'К маршрутам обучения',
    filter: 'Фильтр по категориям', popular: 'Популярное',
    projects: 'Наши проекты доступны каждому желающему',
    choose: 'Выберите интересующую вас тему и начните обучение',
    ...projectLabels.ru,
  },
  uk: {
    title: 'titleUkr', description: 'descrUkr', categories: 'groupsUkr',
    previous: 'ПОПЕРЕДНЯ', next: 'НАСТУПНА', article: 'СТАТТЯ', workshopCourse:'До безкоштовного курсу', workshopRoutes:'До маршрутів навчання',
    filter: 'Фільтр за категоріями', popular: 'Популярне',
    projects: 'Наші проєкти доступні всім охочим',
    choose: 'Вибирайте цікаву вам тему та починайте навчання',
    ...projectLabels.uk,
  },
  en: {
    title: 'titleEn', description: 'descrEn', categories: 'groupsEng',
    previous: 'PREVIOUS', next: 'NEXT', article: 'ARTICLE', workshopCourse:'To the free course', workshopRoutes:'To learning routes',
    filter: 'Filter by category', popular: 'Popular',
    projects: 'Our projects are available to everyone',
    choose: 'Choose a topic that interests you and start learning',
    ...projectLabels.en,
  },
} as const;

@Component({
    selector: 'app-library-article',
    imports: [CommonModule, RouterLink],
    templateUrl: './library-article.component.html',
    styleUrl: './library-article.component.scss'
})
export class LibraryArticleComponent implements OnInit {
  @Input({ required: true }) lang!: keyof typeof labels;
  @Input({ required: true }) published!: string;
  @Input() modified?: string;
  @Input() research = false;
  private readonly document = inject(DOCUMENT);
  private readonly articles = inject(ArticlesService);
  private readonly slug = inject(ActivatedRoute).snapshot.routeConfig!.path!;
  readonly article = this.articles.getArticleByLink(this.slug)!;
  readonly workshop = this.slug === 'trading-practice';
  readonly cover = this.workshop ? '/assets/img/content/trading-practice.svg' : this.article.imgUkr;
  get coverAlt() { return this.slug === 'how-to-use-ai-in-trading' ? { ru:'Голова робота на мягком пастельном фоне, иллюстрация использования ИИ в трейдинге', uk:'Голова робота на м’якому пастельному тлі, ілюстрація використання ШІ в трейдингу', en:'Robot head on a soft pastel background, illustrating AI in trading' }[this.lang] : ''; }
  readonly mobileCover = this.workshop ? this.cover : this.article.imgUkr.replace('/content/', '/covers/896/') + '.webp';
  // Reuse the card sizes on narrow screens. Above the mobile breakpoint
  // the full-size image remains available to high-density screens.
  readonly compactCover = this.article.imgUkr.endsWith('/crypto-pair-guide.webp') || /\/research-[a-z-]+-cover\.webp$/.test(this.article.imgUkr);
  readonly mobileSrcset = this.workshop
    ? this.cover
    : this.compactCover
    ? `${this.mobileCover.replace('/896/', '/544/')} 544w, ${this.mobileCover} 896w`
    : this.mobileCover;
  readonly desktopSrcset = this.workshop
    ? null
    : this.compactCover
    ? `${this.mobileCover} 896w, ${this.article.imgUkr} 1672w`
    : null;
  readonly navigation = injectArticleNavigation();
  readonly dark = toSignal(inject(ThemeservService).getTheme(), { initialValue: false });
  readonly popular = this.articles.getRandomUkArticles();
  readonly selected = this.articles.selectedGroups;
  readonly groups = libraryGroups;
  readonly counts: Record<string, number> = {};

  get text() { return labels[this.lang]; }

  ngOnInit() {
    for (const item of this.articles.ukrArtickles) {
      for (const group of item[this.text.categories]) {
        this.counts[group] = (this.counts[group] ?? 0) + 1;
      }
    }
    // The interactive workshop retains its WebPage schema from the root component.
    if (this.workshop) return;
    const site = 'https://arapovtrade.com';
    const url = site + '/' + this.lang + '/freestudying/' + this.slug;
    const script = this.document.createElement('script');
    script.id = 'library-guide-article';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      '@id': url + '#article',
      url,
      headline: this.article[this.text.title],
      description: this.article[this.text.description],
      datePublished: this.published,
      dateModified: this.modified ?? this.published,
      articleSection: this.article[this.text.categories][0],
      inLanguage: this.lang,
      image: site + (this.research ? (this.lang === 'uk' ? this.article.imgUk ?? this.article.imgUkr : this.lang === 'en' ? this.article.imgEn ?? this.article.imgUkr : this.article.imgUkr) : this.article.imgUkr),
      author: { '@type': 'Person', '@id': site + '/#person', name: 'Igor Arapov', url: site + '/' + this.lang },
      publisher: { '@id': site + '/#organization' },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url, breadcrumb: { '@id': url + '#breadcrumb' } },
    });
    this.document.getElementById(script.id)?.remove();
    this.document.head.appendChild(script);
  }
}
