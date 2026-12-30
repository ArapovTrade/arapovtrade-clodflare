import {Injectable} from '@angular/core';
import {LibrarySelection} from './library-selection';
import {libraryGroups} from './library-groups';
import {sidebarArticles,sidebarCounts,sidebarPopular} from './article-sidebar.data';
@Injectable({providedIn:'root'})
export class ArticleSidebarService {
 constructor(private readonly selection:LibrarySelection) {}
 readonly ukrArtickles=sidebarArticles;
 getArticleCounts(lang:'ru'|'uk'|'en'):Record<string,number>{return {...sidebarCounts[lang]};}
 get selectedGroups() {return this.selection.selectedGroups;}
 set selectedGroups(groups:string[]) {this.selection.selectedGroups=groups;}
 getUkrainianGroups(){return libraryGroups.map(g=>g.uk);}
 getRussianGroups(){return libraryGroups.map(g=>g.ru);}
 getEnglishGroups(){return libraryGroups.map(g=>g.en);}
 getRandomUkArticles(){return sidebarPopular;}
 getRandomUkArticlesFive(){return sidebarPopular;}
}
