import {HomeJournalComponent} from '../../../../home-trainer/home-journal.component';
import {HomeTrainerComponent} from '../../../../home-trainer/home-trainer.component';
import { libraryProjects } from '../../../../servises/library-projects';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { LibraryPaginatorComponent, LibraryPageEvent } from '../../../../library-paginator/library-paginator.component';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CATALOGUE_DATA, LocalCatalogue, CatalogueEntry } from '../../../../servises/local-catalogue';
import { catalogueData } from '../../../../servises/catalogue-ru.data';
import { LangService } from '../../../../servises/lang.service';
import { injectLibraryPosition } from '../../../../servises/library-catalog';
import { injectLibraryFilter } from '../../../../servises/library-filter';
import { libraryGroups, libraryGroupFromFragment } from '../../../../servises/library-groups';
import { libraryPageIndex } from '../../../../servises/library-fragments';
import { LibraryMetadataService } from '../../../../servises/library-metadata.service';
import { LibrarySidebarDirective } from '../../../../servises/library-sidebar.directive';
import { injectTargetScroll } from '../../../../servises/target-scroll';


@Component({
    imports: [HomeJournalComponent, HomeTrainerComponent, CommonModule, RouterModule, LibraryPaginatorComponent, LibrarySidebarDirective],
    providers: [LocalCatalogue, {provide:CATALOGUE_DATA,useValue:catalogueData}],
    selector: 'app-ru-blog-homepage',
    templateUrl: './ru-blog-homepage.component.html',
    styleUrls: ['./ru-blog-homepage.component.scss', '../../../../home-trainer/home-trainer-layout.scss']
})
export class RuBlogHomepageComponent implements OnInit {
  private readonly libraryFilter = injectLibraryFilter('ru');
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
    private lang: LangService,
    private artickleServ: LocalCatalogue,
    private router: Router,
    private metadata: LibraryMetadataService,
  ) {
  }






  menuOpen: boolean = false;

  filteredArticles: CatalogueEntry[] = [];
  rusGroups: any = [];
  ngOnInit(): void {


    this.metadata.show('ru',this.artickleServ.entries);
    this.lang.setNumber(2);

    this.rusGroups = this.artickleServ.categories;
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


  readonly projects = libraryProjects('ru');

  grr!: any;


  private applyGroup(group?: string, page = 0) {
    this.artickleServ.selectedGroups = group ? [group] : [];
    this.grr = this.artickleServ.selectedGroups;
    this.filteredArticles = this.artickleServ.filtered();
    this.currentPage = page * this.pageSize < this.filteredArticles.length ? page : 0;

  }

  currentPage = 0;
  pageSize = 72;
  onPageChange(event: LibraryPageEvent) {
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


  ngOnDestroy() {
    this.metadata.clear();
    // Отписка от подписок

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

  // Search is a plain text filter, not a submitted Angular form. Keep both
  // responsive inputs synchronized without loading the forms package.
  onSearchInput(event: Event) {
    if ((event as InputEvent).isComposing) return;
    this.searchQuery = (event.target as HTMLInputElement).value;
    this.onSearchChange();
  }

  onSearchChange() {
    this.isFocused = true;
    this.displayedArticles = this.artickleServ.searchTitles(this.searchQuery,this.maxResults);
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
