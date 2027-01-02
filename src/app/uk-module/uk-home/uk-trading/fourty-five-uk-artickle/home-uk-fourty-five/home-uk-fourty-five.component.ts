import { InteractiveCourseLaunchComponent } from '../../../../../course/interactive-course-launch.component';
import { ResearchLearningListComponent } from '../../../../../learning/research-learning-list.component';
import { PendingPracticeComponent } from '../../../../../course-pending-practice/pending-practice.component';
import { JournalPracticeComponent } from '../../../../../course-journal-practice/journal-practice.component';
import { DemoPracticeComponent } from '../../../../../course-demo-practice/demo-practice.component';
import { VolumePracticeComponent } from '../../../../../course-volume-practice/volume-practice.component';
import { DisciplinePracticeComponent } from '../../../../../course-discipline-practice/discipline-practice.component';
import { TrendPracticeComponent } from '../../../../../course-trend-practice/trend-practice.component';
import { EntryPracticeComponent } from '../../../../../course-entry-practice/entry-practice.component';
import { SmaPracticeComponent } from '../../../../../course-sma-practice/sma-practice.component';
import { MarketPracticeComponent } from '../../../../../course-market-practice/market-practice.component';
import { MicroPracticeComponent } from '../../../../../course-micro-practice/micro-practice.component';
import { ChartReadingTrainerComponent } from '../../../../../chart-reading-trainer/chart-reading-trainer.component';
import { ChartExerciseComponent } from '../../../../../course/chart-exercise.component';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { injectCourseStatic } from '../../../../../course/course-static';
import { appendArticlePageSchema } from '../../../../../servises/article-navigation';
import { openCourseFragment, retryCoursePractice, toggleCourseChapter, toggleCourseModule } from '../../../../../course/course-chapters';
import { libraryProjects } from '../../../../../servises/library-projects';
import { injectArticleNavigation } from '../../../../../servises/article-navigation';
import { courseMetadata } from '../../../../../servises/course-metadata';
import {
  Component,
  OnInit,
  Inject,
  Renderer2,
  DOCUMENT
} from '@angular/core';

import { Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { ArticleSidebarService } from '../../../../../servises/article-sidebar.service';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-home-uk-fourty-five',
    templateUrl: './home-uk-fourty-five.component.render.html',
    styleUrl: './home-uk-fourty-five.component.scss',
    standalone: true,
    imports: [InteractiveCourseLaunchComponent, ResearchLearningListComponent, PendingPracticeComponent, JournalPracticeComponent, DemoPracticeComponent, VolumePracticeComponent, DisciplinePracticeComponent, TrendPracticeComponent, EntryPracticeComponent, SmaPracticeComponent, MarketPracticeComponent, MicroPracticeComponent, ChartReadingTrainerComponent, ChartExerciseComponent, CommonModule, RouterModule]
})
export class HomeUkFourtyFiveComponent implements OnInit {
  readonly navigation = injectArticleNavigation();
  private readonly staticContent = injectCourseStatic('uk');

  constructor(
    private meta: Meta,
    private titleService: Title,
    private route: ActivatedRoute,
    @Inject(DOCUMENT) private document: Document,
    private router: Router,
    private renderer: Renderer2,
    private artickleServ: ArticleSidebarService,
  ) {}


  ukrGroups: any = [];
  grr!: any;


  ngOnInit(): void {
    this.removeSelectedSchemas();
    this.setArticleSchema();

    this.setCourseSchema();



    this.ukrGroups = this.artickleServ.getUkrainianGroups();
    this.grr = this.artickleServ.selectedGroups;
    this.updateArticleCounts();


    this.titleService.setTitle(courseMetadata.uk.title);
    this.meta.updateTag({ name: 'robots', content: 'index, follow' });
    this.meta.updateTag({
      name: 'description',
      content: courseMetadata.uk.description,
    });

    this.meta.updateTag({ name: 'datePublished', content: '2025-01-15' });
    this.meta.updateTag({ name: 'dateModified', content: '2026-12-27' });
    this.meta.updateTag({
      property: 'og:image',
      content: 'https://arapovtrade.com/assets/img/content/freeeducationnew.webp',
    });
    this.meta.updateTag({
      name: 'twitter:image',
      content: `https://arapovtrade.com/assets/img/content/freeeducationnew.webp`,
    });

    this.gerRandom();

    // Populate the server-rendered sidebar before requesting an OnPush refresh.


    this.route.fragment.subscribe((fragment) => {
      if (fragment) {
        this.scrollToFragment(fragment);
      }
    });
  }

  randomArticleRus: any = [];
  gerRandom() {
    this.randomArticleRus = this.artickleServ.getRandomUkArticles();
  }
  scrollToFragment(fragment: string) {
    openCourseFragment(this.document, fragment);
  }
  toggleChapter(fragment: string, event: MouseEvent) {
    toggleCourseChapter(this.document, fragment, event);
  }
  toggleModule(id:string,event:MouseEvent) {
    toggleCourseModule(this.document,id,event);
  }

  // Вызывай этот метод при клике на ссылку
  retryPractice(fragment: string): void {
    retryCoursePractice(this.document, fragment);
  }

  navigateTo(fragment: string, event?: MouseEvent) {
    if (
      event &&
      (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
    ) {
      return;
    }
    event?.preventDefault();
    this.router
      .navigate([], {
        fragment,
        // Это заставляет Angular эмитить событие даже если fragment тот же
        onSameUrlNavigation: 'reload',
      })
      .then(() => {
        this.scrollToFragment(fragment);
      });
  }


  readonly projects = libraryProjects('uk');



  // navigateTo(path: string) {
  //   this.router.navigate([path]);
  // }

  articleCounts: { [key: string]: number } = {};
  updateArticleCounts() {
    this.articleCounts = this.artickleServ.getArticleCounts('uk');
  }

  moveToTheTop() {
    const element = document.getElementById('scrollToTop');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }


  private removeSelectedSchemas(): void {
    const typesToRemove = [
      'Article',
      'FAQPage',
      'HowTo',
      'DefinedTermSet',
      'Person',
      'VideoObject',
      'EducationalOccupationalProgram',

      'Course', // NEW (Organization сюда НЕ добавлять)
    ];

    const scripts = this.document.querySelectorAll(
      'script[type="application/ld+json"]',
    );
    scripts.forEach((script) => {
      try {
        const json = JSON.parse(script.textContent || '{}');
        const candidates =
          json['@graph'] ?? (Array.isArray(json) ? json : [json]);
        const shouldRemove = candidates.some(
          (entry: any) =>
            entry['@type'] && typesToRemove.includes(entry['@type']),
        );
        if (shouldRemove) script.remove();
      } catch {
        /* ignore invalid */
      }
    });
  }



  // ============================================================
  //  ARTICLE
  // ============================================================
  private setArticleSchema(): void {
    appendArticlePageSchema(this.document, this.renderer, {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': 'https://arapovtrade.com/uk/freestudying/freeeducation#article',
          inLanguage: 'uk',
          headline:
            'Безкоштовний курс з трейдингу для початківців - Ігор Арапов',
          description: courseMetadata.uk.description,
          datePublished: '2025-01-15T00:00:00+02:00',
          dateModified: '2026-12-27T00:00:00+02:00',
          author: {
            '@type': 'Person',
            '@id': 'https://arapovtrade.com/#person',
            name: 'Igor Arapov',
            url: 'https://arapovtrade.com/uk',
          },
          publisher: { '@id': 'https://arapovtrade.com/#organization' },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': 'https://arapovtrade.com/uk/freestudying/freeeducation',
          },
          image: {
            '@type': 'ImageObject',
            url: 'https://arapovtrade.com/assets/img/content/freeeducationnew.webp',
          },
          articleSection: 'Навчання трейдингу',
          keywords: [
            'безкоштовний курс трейдингу',
            'навчання трейдингу з нуля',
            'трейдинг для початківців',
            'технічний аналіз',
            'Smart Money',
            'об’ємний аналіз',
          ],
           
        },
      ],
    });
  }
// COURSE

private setCourseSchema(): void {
  appendArticlePageSchema(this.document, this.renderer, {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Course',
        '@id':
          'https://arapovtrade.com/uk/freestudying/freeeducation#course',

        name:
          'Безкоштовний курс з трейдингу для початківців',

        description: courseMetadata.uk.description,

        url:
          'https://arapovtrade.com/uk/freestudying/freeeducation',

        inLanguage: 'uk-UA',

        provider: {
          '@id': 'https://arapovtrade.com/#organization',
        },

        author: {
          '@id': 'https://arapovtrade.com/#person',
        },

        educationalLevel: 'Beginner',

        teaches: [
          'Financial Markets',
          'Exchange Market Structure',
          'Technical Analysis',
          'Volume Analysis',
          'Wyckoff Method',
          'Smart Money Concepts',
          'Risk Management',
          'Money Management',
          'Trading Psychology',
          'Trading System Development',
        ],

        about: [
          {
            '@type': 'Thing',
            name: 'Trading Education',
          },
          {
            '@type': 'Thing',
            name: 'Financial Markets',
          },
          {
            '@type': 'Thing',
            name: 'Technical Analysis',
          },
          {
            '@type': 'Thing',
            name: 'Volume Analysis',
          },
          {
            '@type': 'Thing',
            name: 'Risk Management',
          },
        ],

        hasCourseInstance: {
          '@type': 'CourseInstance',

          courseMode: 'online',

          instructor: {
            '@id': 'https://arapovtrade.com/#person',
          },
        },

        isPartOf: {
          '@id': 'https://arapovtrade.com/#website',
        },
      },
    ],
  });
}
}
