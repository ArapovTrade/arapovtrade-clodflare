import { TrendPracticeComponent } from '../../../../../course-trend-practice/trend-practice.component';
import { EntryPracticeComponent } from '../../../../../course-entry-practice/entry-practice.component';
import { SmaPracticeComponent } from '../../../../../course-sma-practice/sma-practice.component';
import { MarketPracticeComponent } from '../../../../../course-market-practice/market-practice.component';
import { MicroPracticeComponent } from '../../../../../course-micro-practice/micro-practice.component';
import { ChartReadingTrainerComponent } from '../../../../../chart-reading-trainer/chart-reading-trainer.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartExerciseComponent } from '../../../../../course/chart-exercise.component';

import { HomeEnFourtyFiveComponent } from './home-en-fourty-five.component';

describe('HomeEnFourtyFiveComponent', () => {
  let component: HomeEnFourtyFiveComponent;
  let fixture: ComponentFixture<HomeEnFourtyFiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeEnFourtyFiveComponent],
      imports: [TrendPracticeComponent, EntryPracticeComponent, SmaPracticeComponent, MarketPracticeComponent, MicroPracticeComponent, ChartReadingTrainerComponent, ChartExerciseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeEnFourtyFiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('app-course-chart-exercise').length).toBe(6);
    expect(fixture.nativeElement.querySelectorAll('app-chart-reading-trainer').length).toBe(5);
    expect(fixture.nativeElement.querySelectorAll('app-course-micro-practice').length).toBe(3);
    expect(fixture.nativeElement.querySelectorAll('app-course-market-practice').length).toBe(3);
    expect(fixture.nativeElement.querySelectorAll('app-course-trend-practice').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('app-course-entry-practice').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('app-course-sma-practice').length).toBe(1);
  });
});
