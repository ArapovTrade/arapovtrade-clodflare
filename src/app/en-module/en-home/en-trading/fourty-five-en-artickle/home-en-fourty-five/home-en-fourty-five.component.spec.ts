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
      imports: [ChartReadingTrainerComponent, ChartExerciseComponent]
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
  });
});
