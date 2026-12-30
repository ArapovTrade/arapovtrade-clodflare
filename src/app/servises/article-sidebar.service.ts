import {Injectable} from '@angular/core';
import type {artickle} from './articles.service';
import {LibrarySelection} from './library-selection';
import {libraryGroups} from './library-groups';
import {sidebarArticles,sidebarPopular} from './article-sidebar.data';
export type SidebarArticle = Omit<artickle,'descrUkr'|'descrRus'|'descrEn'|'realTitleRus'|'realTitleUkr'|'realTitleEn'>;
@Injectable({providedIn:'root'})
export class ArticleSidebarService {
 constructor(private readonly selection:LibrarySelection) {}
 readonly ukrArtickles=sidebarArticles;
 get selectedGroups() {return this.selection.selectedGroups;}
 set selectedGroups(groups:string[]) {this.selection.selectedGroups=groups;}
 getUkrainianGroups(){return libraryGroups.map(g=>g.uk);}
 getRussianGroups(){return libraryGroups.map(g=>g.ru);}
 getEnglishGroups(){return libraryGroups.map(g=>g.en);}
 getRandomUkArticles(){return sidebarPopular;}
 getRandomUkArticlesFive(){return sidebarPopular;}
}
