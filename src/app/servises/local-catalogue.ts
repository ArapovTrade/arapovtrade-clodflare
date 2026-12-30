import { Injectable, InjectionToken, inject } from '@angular/core';
import { LibrarySelection } from './library-selection';
import { createLibraryTitleSearch } from './library-catalog';

export interface CatalogueEntry {
  linkUkr: string;
  title: string;
  groups: string[];
  image: string;
  sidebarSrcset?: string;
}
export interface CatalogueCover {src:string;thumbnail:string;srcset:string}
export interface CatalogueData {
  entries: CatalogueEntry[];
  popular: CatalogueEntry[];
  categories: string[];
  covers: Record<string,CatalogueCover>;
  counts: Record<string,number>;
}
export const CATALOGUE_DATA = new InjectionToken<CatalogueData>('localized library catalogue');

@Injectable()
export class LocalCatalogue {
  private readonly selection=inject(LibrarySelection);
  private readonly data=inject(CATALOGUE_DATA);
  readonly entries=this.data.entries;
  readonly searchTitles=createLibraryTitleSearch(this.entries);
  readonly popular=this.data.popular;
  readonly categories=this.data.categories;
  readonly covers=this.data.covers;
  get selectedGroups(){return this.selection.selectedGroups}
  set selectedGroups(value:string[]){this.selection.selectedGroups=value}
  filtered(){
    if(!this.selectedGroups.length)return this.entries;
    return this.entries.filter(article=>article.groups.some(group=>this.selectedGroups.includes(group)));
  }
  articleCounts(){return {...this.data.counts}}
}
