import { ComponentFixture, TestBed, DeferBlockBehavior, DeferBlockState } from '@angular/core/testing';

import { HomeEnFourtyFiveComponent } from './home-en-fourty-five.component';

describe('HomeEnFourtyFiveComponent', () => {
  let component: HomeEnFourtyFiveComponent;
  let fixture: ComponentFixture<HomeEnFourtyFiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeEnFourtyFiveComponent],
      deferBlockBehavior: DeferBlockBehavior.Manual
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeEnFourtyFiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and keep the training widgets deferred until needed', async () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('app-course-entry-practice').length).toBe(0);
    const blocks = await fixture.getDeferBlocks();
    expect(blocks.length).toBe(25);
    for (const block of blocks) await block.render(DeferBlockState.Complete);
    fixture.detectChanges();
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
