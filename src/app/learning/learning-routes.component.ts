import { researchLearningTopics } from './research-learning.data';
import { ResearchLearningListComponent } from './research-learning-list.component';
import { CommonModule } from '@angular/common';
import { Component, Input, Injector, NgZone, OnDestroy, afterNextRender } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleSidebarService } from '../servises/article-sidebar.service';
import { LearningProgressService } from './learning-progress.service';
import { learningLabels } from './learning-labels';
import { courseChapterTitles, learningRoutes, learningUnitIds, legacyLearningDomains, LearningLanguage, LearningRoute, routeTokens, unitKey, unitTarget } from './learning-routes.data';

@Component({
    selector: 'app-learning-routes',
    imports: [CommonModule, RouterLink, ResearchLearningListComponent],
    templateUrl: './learning-routes.component.html'
})
export class LearningRoutesComponent implements OnDestroy {
  private scrollFrame = 0;
  private scrollCancel?: AbortController;
  private hashChange?: () => void;
  @Input({required: true}) lang!: LearningLanguage;

  readonly routes = learningRoutes;
  readonly total = learningUnitIds.size;
  readonly researchTotal = researchLearningTopics.length;
  get researchProgressLabel() { return {ru:'Практические статьи и стратегии',uk:'Практичні статті та стратегії',en:'Practical articles and strategies'}[this.lang]; }
  readonly key = unitKey;
  readonly target = unitTarget;
  constructor(readonly progress: LearningProgressService, private readonly articles: ArticleSidebarService, private readonly injector: Injector, private readonly zone: NgZone) {
    afterNextRender(() => {
      this.progress.init();
      // Hash-only navigation (bookmarks, browser Back/Forward and direct route
      // references) does not recreate the component. Keep route selection in sync.
      this.hashChange = () => this.zone.run(() => {
        const hash = location.hash;
        if (hash.startsWith('#learning-route-')) this.progress.choose(hash.slice('#learning-route-'.length));
        else if (legacyLearningDomains[hash.slice(1)]) this.progress.choose(legacyLearningDomains[hash.slice(1)]);
      });
      window.addEventListener('hashchange', this.hashChange);
      this.hashChange();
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
    const article = this.articles.ukrArtickles.find(item=>item.linkUkr===target.slug);
    return (this.lang === 'ru' ? article?.titleRus : this.lang === 'uk' ? article?.titleUkr : article?.titleEn) ?? target.slug;
  }
  firstIncomplete(route: LearningRoute): string {
    const list = routeTokens(route);
    return list.find(token => !this.progress.completed().has(unitKey(token))) ?? list[0];
  }
  choose(route: LearningRoute, event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    this.cancelRouteScroll();
    this.progress.choose(route.id);
    // Update the address without triggering a native jump or adding history entries.
    const view = document.defaultView;
    const fragment = '#learning-route-' + route.id;
    if (view && view.location.hash !== fragment) {
      view.history.replaceState(view.history.state, '', view.location.pathname + view.location.search + fragment);
    }
    // Wait for Angular to reveal the chosen route before measuring its position.
    // Scroll the window only; scrollIntoView can jump nested containers in Safari.
    afterNextRender(() => {
      if (this.progress.active() !== route.id) return;
      const section = document.getElementById('learning-route-' + route.id);
      const view = document.defaultView;
      if (!view || !(section instanceof HTMLDetailsElement)) return;
      section.open = true;
      const top = section.getBoundingClientRect().top;
      if (top >= 0 && top <= view.innerHeight * .65) return;
      const start = view.scrollY;
      const end = Math.max(0, start + top - 70);
      if (view.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        // Respect reduced-motion preferences without moving the reader unexpectedly.
        return;
      }
      const controller = this.scrollCancel = new AbortController();
      const cancel = () => this.cancelRouteScroll();
      for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
        view.addEventListener(type, cancel, {passive: true, signal: controller.signal});
      }
      const duration = Math.min(1500, Math.max(700, 300 + Math.abs(end - start) * .9));
      const began = view.performance.now();
      const step = (now: number) => {
        if (controller.signal.aborted) return;
        const elapsed = Math.min(1, (now - began) / duration);
        const ease = elapsed < .5 ? 4 * elapsed ** 3 : 1 - (-2 * elapsed + 2) ** 3 / 2;
        view.scrollTo({top: start + (end - start) * ease, behavior: 'instant'});
        if (elapsed < 1) this.scrollFrame = view.requestAnimationFrame(step);
        else this.cancelRouteScroll();
      };
      this.scrollFrame = view.requestAnimationFrame(step);
    }, {injector: this.injector});
  }
  private cancelRouteScroll() {
    this.scrollCancel?.abort();
    this.scrollCancel = undefined;
    if (this.scrollFrame) document.defaultView?.cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = 0;
  }
  ngOnDestroy() {
    this.cancelRouteScroll();
    if (this.hashChange) document.defaultView?.removeEventListener('hashchange', this.hashChange);
  }
  legacyAliases(id: string): string[] { return Object.keys(legacyLearningDomains).filter(alias => legacyLearningDomains[alias] === id); }
  routeHref(id: string) { return '/' + this.lang + '/freestudying/library-knowledge-map#learning-route-' + id; }
}
