import { MicroPracticeComponent } from '../../../../../course-micro-practice/micro-practice.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeUkBlogFourtyComponent } from './home-uk-blog-fourty.component';

describe('HomeUkBlogFourtyComponent', () => {
  let component: HomeUkBlogFourtyComponent;
  let fixture: ComponentFixture<HomeUkBlogFourtyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeUkBlogFourtyComponent],
      imports: [MicroPracticeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeUkBlogFourtyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
