import { ChangeDetectionStrategy, Component, Input, afterNextRender, inject } from '@angular/core';
import { clientLinkFragment } from '../servises/client-link-state';
import { LearningProgressService } from './learning-progress.service';
import { LearningLanguage, unitKey } from './learning-routes.data';
import { researchForChapter, researchForRoute, ResearchLearningTopic } from './research-learning.data';

const copy = {
  ru:{ heading:'Практические статьи и стратегии', note:'Дополнительная практика: отметки об изучении сохраняются отдельно от глав курса и заданий маршрута.', studied:'Изучена', unread:'Не изучена' },
  uk:{ heading:'Практичні статті та стратегії', note:'Додаткова практика: позначки про вивчення зберігаються окремо від розділів курсу й завдань маршруту.', studied:'Вивчено', unread:'Не вивчено' },
  en:{ heading:'Practical articles and strategies', note:'Optional practice: reading marks are saved separately from course chapters and route exercises.', studied:'Studied', unread:'Not studied' }
} as const;

@Component({
  selector:'app-research-learning-list',
  standalone:true,
  changeDetection:ChangeDetectionStrategy.OnPush,
  template:`
  @if (topics.length) {
    <details class="research-learning-list">
      <summary>
        <strong>{{text.heading}}</strong>
        <span class="research-learning-count" aria-live="polite">{{progress.ready() ? done + ' / ' + topics.length : topics.length}}</span>
      </summary>
      <p class="research-learning-note">{{text.note}}</p>
      <ul class="research-learning-units">
        @for (topic of topics; track topic.slug) {
          <li>
            <a [attr.href]="href(topic)" [class.research-learning-done]="completed(topic)">
              <span class="research-learning-symbol" role="img" [hidden]="!progress.ready()" [attr.aria-label]="completed(topic) ? text.studied : text.unread">{{completed(topic) ? '✓' : '○'}}</span>
              <span>{{topic.title[lang]}}</span>
            </a>
          </li>
        }
      </ul>
    </details>
  }
  `,
  styleUrl:'./research-learning-list.component.scss',
})
export class ResearchLearningListComponent {
  @Input({required:true}) lang!: LearningLanguage;
  @Input() routeId?: string;
  @Input() chapter?: string;
  @Input() context:'route'|'practice'|'course'='route';
  readonly progress=inject(LearningProgressService);
  constructor() { afterNextRender(()=>this.progress.init()); }

  get text() { return copy[this.lang]; }
  get topics():readonly ResearchLearningTopic[] {
    return this.chapter ? researchForChapter(this.chapter) : this.routeId ? researchForRoute(this.routeId) : [];
  }
  get done():number { return this.topics.filter(topic=>this.completed(topic)).length; }
  completed(topic:ResearchLearningTopic):boolean {
    return this.progress.completed().has(unitKey(topic.slug));
  }
  href(topic:ResearchLearningTopic):string {
    const active=this.progress.active();
    const candidate=this.routeId??active;
    const route=topic.routes.includes(candidate)?candidate:topic.routes[0];
    const values:Record<string,string>={learningRoute:route};
    if(this.context==='practice')values['learningFrom']='practice';
    else if(this.context==='route')values['learningFrom']='route-research';
    return '/'+this.lang+'/freestudying/'+topic.slug+clientLinkFragment('learning-context',values);
  }
}
