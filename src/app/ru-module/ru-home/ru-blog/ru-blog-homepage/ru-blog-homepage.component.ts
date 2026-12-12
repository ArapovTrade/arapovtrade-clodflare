import {
  AfterViewInit,
  ChangeDetectorRef,
  PLATFORM_ID,
  Inject,
  OnDestroy,
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  HostListener,
} from '@angular/core';
import { MatPaginator, MatPaginatorIntl } from '@angular/material/paginator';
import { PageEvent } from '@angular/material/paginator';
import { ArticlesService } from '../../../../servises/articles.service';
import { NavigationEnd, Router } from '@angular/router';
import { LibraryMetadataService } from '../../../../servises/library-metadata.service';
import { LangService } from '../../../../servises/lang.service';
import { Subscription } from 'rxjs';
declare var AOS: any;
import { ThemeservService } from '../../../../servises/themeserv.service';
import { artickle } from '../../../../servises/articles.service';
import { ActivatedRoute } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
@Component({
  providers: [MatPaginatorIntl],
  selector: 'app-ru-blog-homepage',
  templateUrl: './ru-blog-homepage.component.html',
  styleUrl: './ru-blog-homepage.component.scss',
})
export class RuBlogHomepageComponent implements OnInit {
  @ViewChild('scrollToTop') scrollToTop!: ElementRef;
  @ViewChild(MatPaginator) paginatorr!: MatPaginator;

  constructor(
    private activateRout: ActivatedRoute,
    @Inject(PLATFORM_ID) private platformId: Object,
    private lang: LangService,
    private artickleServ: ArticlesService,
    private paginator: MatPaginatorIntl,
    private cdr: ChangeDetectorRef,
    private themeService: ThemeservService,
    private router: Router,
    private metadata: LibraryMetadataService,
    private eRef: ElementRef,
  ) {
  }

  ngAfterViewInit() {
    setTimeout(() => {
      if (typeof AOS !== 'undefined') {
        AOS.init({
          duration: 1000,
          once: false,
          offset: 100,
        });
      }
    }, 500); // Задержка 0.5s
  }
  isMenuOpen = false;

  openMenu() {
    this.isMenuOpen = true;
  }

  closeMenu() {
    this.isMenuOpen = false;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
    if (this.menuOpen) {
      this.dropdownOpen = false; // Закрываем меню языков, если открываем навигацию
    }
  }
  isDark!: boolean;
  languages = ['ua', 'en', 'ru']; // какие языки нужны
  currentLang = 'ru';
  dropdownOpen = false;
  menuOpen: boolean = false;

  filteredArticles: any = [];
  rusGroups: any = [];
  ngOnInit(): void {
    this.themeSubscription = this.themeService.getTheme().subscribe((data) => {
      this.isDark = data;
      this.cdr.detectChanges();
    });

    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        if (typeof window !== 'undefined') {
          window.scrollTo(0, 0);
        }
      }
    });
    this.metadata.show('ru');
    this.lang.setNumber(2);
    this.paginator.itemsPerPageLabel = '';
    this.paginator.previousPageLabel = 'Предыдущая страница';
    this.paginator.nextPageLabel = 'Следующая страница';
    this.paginator.getRangeLabel = (page, size, total) => {
      const start = page * size;
      return total && size
        ? `${start + 1} – ${Math.min(start + size, total)} из ${total}`
        : `0 из ${total}`;
    };

    this.rusGroups = this.artickleServ.getRussianGroups();
    this.activateRout.queryParamMap.subscribe(params => {
      const group = this.artickleServ.localizedGroup(params.get('group'), this.rusGroups);
      this.applyGroup(group);
      if (group && isPlatformBrowser(this.platformId)) {
        setTimeout(() => this.moveToTheTop(), 500);
      }
    });
    this.updateArticleCounts();
    this.gerRandom();
  }

  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.getRandomUkArticlesFive();
  }

  hoveredIndex: number | null = null;

  projects = [
    { title: 'Книги по трейдингу', link: 'https://arapovtrade.com/ru/books' },
    {
      title: 'Профессиональные курсы',
      link: 'https://arapovtrade.com/ru/studying',
    },
    {
      title: 'Базовый курс',
      link: 'https://arapovtrade.com/ru/freestudying/freeeducation',
    },
  ];

  grr!: any;
  checkedGroup!: any;


  onGroupChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    const group = this.artickleServ.selectedGroups.includes(value) ? null : value;
    this.router.navigate([], {
      relativeTo: this.activateRout,
      queryParams: { group },
      queryParamsHandling: 'merge',
    });
  }

  private applyGroup(group?: string) {
    this.artickleServ.selectedGroups = group ? [group] : [];
    this.grr = this.artickleServ.selectedGroups;
    this.filteredArticles = this.artickleServ.russianssArticles();
    this.currentPage = 0;
    this.paginatorr?.firstPage();
    this.updatePaginatedArticles();
  }

  paginatedArticles = []; // Статьи для отображения на текущей странице
  currentPage = 0;
  pageSize = 72;
  onPageChange(event: PageEvent) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedArticles();

    const topPosition = this.scrollToTop.nativeElement.offsetTop;
    window.scrollTo({
      top: topPosition,
      behavior: 'smooth',
    });
    this.moveToTheTop();
  }
  updatePaginatedArticles() {
    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedArticles = this.filteredArticles.slice(startIndex, endIndex);
    this.checkedGroup = this.artickleServ.selectedGroups;
  }
  navigateToStudy() {
    this.router.navigateByUrl('/ru/studying');
  }

  private routerSubscription!: Subscription;
  private themeSubscription!: Subscription;
  ngOnDestroy() {
    this.metadata.clear();
    // Отписка от подписок
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    if (this.themeSubscription) {
      this.themeSubscription.unsubscribe();
    }
  }
  hovered: string | null = null;
  toggleTheme() {
    this.isDark = !this.isDark;
    this.themeService.setTheme(this.isDark);

    this.refreshAOS();
  }
  refreshAOS() {
    if (typeof AOS !== 'undefined') {
      setTimeout(() => {
        AOS.refresh(); // Обновление позиций AOS
        this.cdr.detectChanges(); // Принудительное обнаружение изменений
      }, 100); // Задержка для синхронизации
    } else {
      console.warn('AOS is not defined, refresh skipped');
    }
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }
  selectLang(lang: string) {
    this.currentLang = lang;

    this.dropdownOpen = false;
  }
  navigateTo(path: string) {
    this.router.navigate([path]);
  }

  articleCounts: { [key: string]: number } = {};
  updateArticleCounts() {
    this.articleCounts = {}; // очищаем

    this.artickleServ.ukrArtickles.forEach((article) => {
      // article.groupsUkr — это массив, например ['Програмування', 'Маркетинг']
      article.groupsRus.forEach((group) => {
        if (!this.articleCounts[group]) {
          this.articleCounts[group] = 1;
        } else {
          this.articleCounts[group]++;
        }
      });
    });
  }
  //popup
  flag1: boolean = false;
  flagTrue1: boolean = true;
  searchtoggle(event: Event) {
    this.flag1 = !this.flag1;
    this.flagTrue1 = !this.flagTrue1;
  }

  isFocused = false;
  displayedArticles: artickle[] = [];
  maxResults = 5;
  searchQuery: string = '';

  onFocus() {
    this.isFocused = true;

    // Показываем 5 случайных статей при фокусе, если инпут пуст
    if (!this.searchQuery) {
      const shuffled = [...this.artickleServ.ukrArtickles].sort(
        () => Math.random() - 0.5,
      );
      this.displayedArticles = shuffled.slice(0, this.maxResults);
    }
  }

  onSearchFocusOut(event: FocusEvent) {
    const container = event.currentTarget as HTMLElement;
    if (event.relatedTarget instanceof Node && container.contains(event.relatedTarget)) return;
    this.isFocused = false;
  }

  dismissSearch(event: Event) {
    const container = event.currentTarget as HTMLElement;
    container.querySelector('input')?.focus();
    this.isFocused = false;
  }

  onSearchChange() {
    this.isFocused = true;
    // Логика асинхронного поиска
    const filtered = this.artickleServ.ukrArtickles.filter((a) =>
      a.titleRus.toLowerCase().includes(this.searchQuery.toLowerCase()),
    );
    this.displayedArticles = filtered.slice(0, this.maxResults);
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
}
