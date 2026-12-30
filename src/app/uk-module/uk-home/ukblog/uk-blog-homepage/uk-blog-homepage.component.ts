import { libraryProjects } from '../../../../servises/library-projects';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CATALOGUE_DATA, LocalCatalogue, CatalogueEntry } from '../../../../servises/local-catalogue';
import { catalogueData } from '../../../../servises/catalogue-uk.data';
import { LangService } from '../../../../servises/lang.service';
import { injectLibraryPosition, normalizeLibrarySearch } from '../../../../servises/library-catalog';
import { injectLibraryFilter } from '../../../../servises/library-filter';
import { libraryGroups, libraryGroupFromFragment } from '../../../../servises/library-groups';
import { libraryPageIndex } from '../../../../servises/library-fragments';
import { LibraryMetadataService } from '../../../../servises/library-metadata.service';
import { LibrarySidebarDirective } from '../../../../servises/library-sidebar.directive';
import { injectTargetScroll } from '../../../../servises/target-scroll';


@Component({
    imports: [CommonModule, RouterModule, FormsModule, MatPaginatorModule, LibrarySidebarDirective],
    providers: [MatPaginatorIntl, LocalCatalogue, {provide:CATALOGUE_DATA,useValue:catalogueData}],
    selector: 'app-uk-blog-homepage',
    templateUrl: './uk-blog-homepage.component.html',
    styleUrl: './uk-blog-homepage.component.scss'
})
export class UkBlogHomepageComponent implements OnInit {
  private readonly libraryFilter = injectLibraryFilter('uk');
  private readonly restorePosition = injectLibraryPosition(() => ({
    page: this.currentPage,
    query: this.searchQuery,
    searchOpen: this.isFocused,
  }));
  readonly onGroupChange = this.libraryFilter.onGroupChange;
  readonly categoryAnchors = libraryGroups;
  private readonly scrollToTarget = injectTargetScroll();
  protected readonly covers = this.artickleServ.covers;

  constructor(
    private activateRout: ActivatedRoute,
    private artickleServ: LocalCatalogue,
    private router: Router,
    private metadata: LibraryMetadataService,
    private paginator: MatPaginatorIntl,
    private lang: LangService,
  ) {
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

  languages = ['ua', 'en', 'ru']; // какие языки нужны
  currentLang = 'ua';
  dropdownOpen = false;
  menuOpen: boolean = false;

  filteredArticles: CatalogueEntry[] = [];
  ukrGroups: any = [];
  ngOnInit(): void {


    this.metadata.show('uk',this.artickleServ.entries);
    this.paginator.itemsPerPageLabel = '';
    this.paginator.previousPageLabel = 'Попередня сторінка';
    this.paginator.nextPageLabel = 'Наступна сторінка';
    this.paginator.getRangeLabel = (page, size, total) => {
      const start = page * size;
      return total && size
        ? `${start + 1} – ${Math.min(start + size, total)} з ${total}`
        : `0 з ${total}`;
    };
    this.lang.setNumber(1);
    this.ukrGroups = this.artickleServ.categories;
    let previousGroup: string | undefined;
    this.libraryFilter.selection$.subscribe(([group, fragment]) => {
      const page = group ? undefined : libraryPageIndex(fragment);
      const restored = fragment && page === undefined ? undefined : this.restorePosition();
      this.applyGroup(group, restored?.page ?? page ?? 0);
      if (restored) {
        this.searchQuery = restored.query;
        if (this.searchQuery) {
          this.onSearchChange();
          this.isFocused = restored.searchOpen;
        } else {
          this.isFocused = false;
          this.displayedArticles = [];
        }
      }
      if (page !== undefined && restored === undefined) this.scrollToTarget('scrollToTop');
      if (restored === undefined && group !== previousGroup && !fragment) {
        this.scrollToTarget('scrollToTop');
      }
      previousGroup = group;
    });
    this.updateArticleCounts();
    this.gerRandom();
  }
  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.popular;
  }

  hoveredIndex: number | null = null;

  readonly projects = libraryProjects('uk');

  grr!: any;
  checkedGroup!: any;

  private applyGroup(group?: string, page = 0) {
    this.artickleServ.selectedGroups = group ? [group] : [];
    this.grr = this.artickleServ.selectedGroups;
    this.filteredArticles = this.artickleServ.filtered();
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
    this.router.navigateByUrl('/uk/studying');
  }

  ngOnDestroy() {
    this.metadata.clear();
    // Отписка от подписок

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
    this.articleCounts=this.artickleServ.articleCounts();
  }

  isFocused = false;
  displayedArticles: CatalogueEntry[] = [];
  maxResults = 5;
  searchQuery: string = '';

  onFocus() {
    this.isFocused = true;

    // Показываем 5 случайных статей при фокусе, если инпут пуст
    if (!this.searchQuery) {
      const shuffled = [...this.artickleServ.entries].sort(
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
    const filtered = this.artickleServ.entries.filter((a) =>
      normalizeLibrarySearch(a.title).includes(query),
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
