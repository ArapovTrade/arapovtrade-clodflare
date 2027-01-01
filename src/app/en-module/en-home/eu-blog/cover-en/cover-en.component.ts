import { injectTargetScroll } from '../../../../servises/target-scroll';
import { currentLibraryFragment, libraryPageIndex, translatedFragment, isReplayFragment } from '../../../../servises/library-fragments';
import { ContactDialogService } from '../../../../servises/contact-dialog.service';
import { Component, Inject, OnDestroy, OnInit, DOCUMENT } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LangService } from '../../../../servises/lang.service';
import { ServLangueageService } from '../../../../servises/serv-langueage.service';
import { Subject } from 'rxjs';

import { MetaservService } from '../../../../servises/metaserv.service';
 import { takeUntil } from 'rxjs/operators';

@Component({
    selector: 'app-cover-en',
    templateUrl: './cover-en.component.html',
    styleUrl: './cover-en.component.scss',
    standalone: false
})
export class CoverEnComponent implements OnInit, OnDestroy {

dropdownOpen = false;
  checkLang!: number;
  private destroy$ = new Subject<void>(); // Объект для JSON-LD
   

   
  constructor( readonly contactDialog: ContactDialogService, private router: Router,
      private route: ActivatedRoute,
      private lan: LangService,
      private languageService: ServLangueageService,
      @Inject(DOCUMENT) private document: Document,
      private metaTegServ: MetaservService
  ) {}

  get terminalFooter():boolean {
    const path=this.router.url.split(/[?#]/,1)[0].replace(/\/$/,'');
    return path==='/en/freestudying'||path==='/en/freestudying/trading-practice';
  }

  languageFragment(lang: string): string | undefined {
    const fragment = currentLibraryFragment(this.document.location, this.route.snapshot.fragment);
    return translatedFragment(fragment, 'en', lang, this.router.url);
  }

  languagePath(lang: string): string {
    return this.router.url.split(/[?#]/, 1)[0].replace(/^\/(uk|ru|en)\//, '/' + lang + '/');
  }

  menuOpen: boolean = false;

  languages = ['ua', 'en', 'ru']; // какие языки нужны
  currentLang = 'en';
  toggleMenu() {
    this.menuOpen = !this.menuOpen;
    if (this.menuOpen) {
      this.dropdownOpen = false; // Закрываем меню языков, если открываем навигацию
    }
  }

  setUkraine() {
    this.lan.setNumber(1);
  }
  setRussian() {
    this.lan.setNumber(2);
  }
  setEnglish() {
    this.lan.setNumber(3);
  }

 //popup


  ngOnInit(): void {
this.metaTegServ.addOrganizationSchema();
      this.languageService.languageCode$.pipe(takeUntil(this.destroy$)).subscribe((code) => {
        this.checkLang = code;

      });
    this.route.fragment.pipe(takeUntil(this.destroy$)).subscribe((fragment) => {
      if (fragment && libraryPageIndex(fragment) === undefined && !isReplayFragment(fragment)) {
        this.scrollToFragment(fragment);
      }
    });
  }
  readonly scrollToFragment = injectTargetScroll(80);
    ngOnDestroy() {
      this.destroy$.next();
      this.destroy$.complete();

    }

  closeNavigation(): void {
    this.menuOpen = false;
  }
  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }
  selectLang(lang: string) {
    this.currentLang = lang;

    this.dropdownOpen = false;

     
  }
}
