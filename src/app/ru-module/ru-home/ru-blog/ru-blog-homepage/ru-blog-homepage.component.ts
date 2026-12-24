import { libraryProjects } from '../../../../servises/library-projects';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { artickle, ArticlesService } from '../../../../servises/articles.service';
import { LangService } from '../../../../servises/lang.service';
import { injectLibraryPosition, normalizeLibrarySearch } from '../../../../servises/library-catalog';
import { injectLibraryFilter } from '../../../../servises/library-filter';
import { libraryGroups, libraryGroupFromFragment } from '../../../../servises/library-groups';
import { libraryPageIndex } from '../../../../servises/library-fragments';
import { LibraryMetadataService } from '../../../../servises/library-metadata.service';
import { LibrarySidebarDirective } from '../../../../servises/library-sidebar.directive';
import { injectTargetScroll } from '../../../../servises/target-scroll';
import { ThemeservService } from '../../../../servises/themeserv.service';

declare var AOS: any;

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, MatPaginatorModule, LibrarySidebarDirective],
  providers: [MatPaginatorIntl],
  selector: 'app-ru-blog-homepage',
  templateUrl: './ru-blog-homepage.component.html',
  styleUrl: './ru-blog-homepage.component.scss',
})
export class RuBlogHomepageComponent implements OnInit {
  private readonly libraryFilter = injectLibraryFilter('ru');
  private readonly restorePosition = injectLibraryPosition(() => this.currentPage);
  readonly onGroupChange = this.libraryFilter.onGroupChange;
  readonly categoryAnchors = libraryGroups;
  private readonly scrollToTarget = injectTargetScroll();
  protected readonly covers = this.artickleServ.libraryCovers('ru');

  constructor(
    private activateRout: ActivatedRoute,
    private lang: LangService,
    private artickleServ: ArticlesService,
    private paginator: MatPaginatorIntl,
    private cdr: ChangeDetectorRef,
    private themeService: ThemeservService,
    private router: Router,
    private metadata: LibraryMetadataService,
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

  filteredArticles: artickle[] = [];
  rusGroups: any = [];
  ngOnInit(): void {
    this.themeSubscription = this.themeService.getTheme().subscribe((data) => {
      this.isDark = data;
      this.cdr.detectChanges();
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
    let previousGroup: string | undefined;
    this.libraryFilter.selection$.subscribe(([group, fragment]) => {
      const page = group ? undefined : libraryPageIndex(fragment);
      const restoredPage = fragment && page === undefined ? undefined : this.restorePosition();
      this.applyGroup(group, restoredPage ?? page ?? 0);
      if (page !== undefined && restoredPage === undefined) this.scrollToTarget('scrollToTop');
      if (restoredPage === undefined && group !== previousGroup && !fragment) {
        this.scrollToTarget('scrollToTop');
      }
      previousGroup = group;
    });
    this.updateArticleCounts();
    this.gerRandom();
  }

  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.getRandomUkArticlesFive();
  }

  hoveredIndex: number | null = null;

  readonly projects = libraryProjects('ru');

  grr!: any;
  checkedGroup!: any;

  private applyGroup(group?: string, page = 0) {
    this.artickleServ.selectedGroups = group ? [group] : [];
    this.grr = this.artickleServ.selectedGroups;
    this.filteredArticles = this.artickleServ.russianssArticles();
    this.currentPage = page * this.pageSize < this.filteredArticles.length ? page : 0;
    this.checkedGroup = this.artickleServ.selectedGroups;
  }

  currentPage = 0;
  pageSize = 72;
  onPageChange(event: PageEvent) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    void this.router.navigate([], {
      relativeTo: this.activateRout,
      fragment: libraryGroupFromFragment(this.activateRout.snapshot.fragment)
        ? (this.activateRout.snapshot.fragment ?? undefined) : this.currentPage ? 'page-' + (this.currentPage + 1) : undefined,
      queryParamsHandling: 'preserve',
      replaceUrl: true,
    });
    this.scrollToTarget('scrollToTop');
  }
  navigateToStudy() {
    this.router.navigateByUrl('/ru/studying');
  }

  private themeSubscription!: Subscription;
  ngOnDestroy() {
    this.metadata.clear();
    // Отписка от подписок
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
  closeNavigation(): void {
    this.menuOpen = false;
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
    const query = normalizeLibrarySearch(this.searchQuery);
    const filtered = this.artickleServ.ukrArtickles.filter((a) =>
      normalizeLibrarySearch(a.titleRus).includes(query),
    );
    this.displayedArticles = filtered.slice(0, this.maxResults);
  }

  groupsMenuOpen = false;

  closeGroupsMenu(trigger: HTMLButtonElement) {
    this.groupsMenuOpen = false;
    trigger.focus({ preventScroll: true });
  }

  onGroupsFocusOut(event: FocusEvent) {
    if (event.relatedTarget instanceof Node && !(event.currentTarget as HTMLElement).contains(event.relatedTarget)) {
      this.groupsMenuOpen = false;
    }
  }
}
