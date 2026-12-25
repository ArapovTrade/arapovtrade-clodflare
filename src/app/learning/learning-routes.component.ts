import { CommonModule } from '@angular/common';
import { Component, Input, afterNextRender } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticlesService } from '../servises/articles.service';
import { LearningProgressService } from './learning-progress.service';
import { learningLabels } from './learning-labels';
import { courseChapterTitles, learningRoutes, learningUnitIds, legacyLearningDomains, LearningLanguage, LearningRoute, routeTokens, unitKey, unitTarget } from './learning-routes.data';

@Component({
  selector: 'app-learning-routes',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './learning-routes.component.html',
})
export class LearningRoutesComponent {
  @Input({required: true}) lang!: LearningLanguage;
  @Input() dark = false;
  readonly routes = learningRoutes;
  readonly total = learningUnitIds.size;
  readonly key = unitKey;
  readonly target = unitTarget;
  constructor(readonly progress: LearningProgressService, private readonly articles: ArticlesService) {
    afterNextRender(() => {
      this.progress.init();
      const hash = location.hash;
      if (hash.startsWith('#learning-route-')) this.progress.choose(hash.slice('#learning-route-'.length));
      else if (legacyLearningDomains[hash.slice(1)]) this.progress.choose(legacyLearningDomains[hash.slice(1)]);
    });
  }
  get labels() { return learningLabels[this.lang]; }
  get activeRoute(): LearningRoute { return this.routes.find(route => route.id === this.progress.active()) ?? this.routes[0]; }
  count(route: LearningRoute) { return new Set(routeTokens(route).map(unitKey)).size; }
  done(route: LearningRoute) { return this.progress.routeDone(route); }
  percent(route: LearningRoute) { return Math.round(100 * this.done(route) / this.count(route)); }
  title(token: string): string {
    const target = unitTarget(token);
    if (target.slug === 'freeeducation' && target.fragment) return courseChapterTitles[target.fragment][this.lang];
    const article = this.articles.getArticleByLink(target.slug);
    return (this.lang === 'ru' ? article?.titleRus : this.lang === 'uk' ? article?.titleUkr : article?.titleEn) ?? target.slug;
  }
  firstIncomplete(route: LearningRoute): string {
    const list = routeTokens(route);
    return list.find(token => !this.progress.completed().has(unitKey(token))) ?? list[0];
  }
  choose(route: LearningRoute, event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    this.progress.choose(route.id);
    // A separately opened native fragment must remain accessible without scripts.
    const section = document.getElementById('learning-route-' + route.id);
    if (section instanceof HTMLDetailsElement) section.open = true;
    document.defaultView?.requestAnimationFrame(() => {
      const view = document.defaultView;
      if (!view || !section) return;
      const top = section.getBoundingClientRect().top;
      if (top > view.innerHeight * .65 || top < 0) section.scrollIntoView({block:'start',behavior: view.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    });
  }
  legacyAliases(id: string): string[] { return Object.keys(legacyLearningDomains).filter(alias => legacyLearningDomains[alias] === id); }
  routeHref(id: string) { return '/' + this.lang + '/freestudying/library-knowledge-map#learning-route-' + id; }
}
