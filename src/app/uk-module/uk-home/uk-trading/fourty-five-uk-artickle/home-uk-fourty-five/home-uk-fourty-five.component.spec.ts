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
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartExerciseComponent } from '../../../../../course/chart-exercise.component';

import { HomeUkFourtyFiveComponent } from './home-uk-fourty-five.component';

describe('HomeUkFourtyFiveComponent', () => {
  let component: HomeUkFourtyFiveComponent;
  let fixture: ComponentFixture<HomeUkFourtyFiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeUkFourtyFiveComponent],
      imports: [ResearchLearningListComponent, PendingPracticeComponent, JournalPracticeComponent, DemoPracticeComponent, VolumePracticeComponent, DisciplinePracticeComponent, TrendPracticeComponent, EntryPracticeComponent, SmaPracticeComponent, MarketPracticeComponent, MicroPracticeComponent, ChartReadingTrainerComponent, ChartExerciseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeUkFourtyFiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('app-research-learning-list').length).toBe(14);
    expect(fixture.nativeElement.querySelectorAll('app-course-chart-exercise').length).toBe(6);
    expect(fixture.nativeElement.querySelectorAll('app-chart-reading-trainer').length).toBe(5);
    expect(fixture.nativeElement.querySelectorAll('app-course-micro-practice').length).toBe(3);
    expect(fixture.nativeElement.querySelectorAll('app-course-market-practice').length).toBe(3);
    expect(fixture.nativeElement.querySelectorAll('app-course-trend-practice').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('app-course-entry-practice').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('app-course-sma-practice').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('app-course-demo-practice').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('app-course-volume-practice').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('app-course-discipline-practice').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('app-course-pending-practice').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('app-course-journal-practice').length).toBe(1);
  });
});
