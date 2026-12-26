import { MarketPracticeComponent } from '../../../../../course-market-practice/market-practice.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeEnBlogTwentyThreeComponent } from './home-en-blog-twenty-three.component';

describe('HomeEnBlogTwentyThreeComponent', () => {
  let component: HomeEnBlogTwentyThreeComponent;
  let fixture: ComponentFixture<HomeEnBlogTwentyThreeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeEnBlogTwentyThreeComponent],
      imports: [MarketPracticeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeEnBlogTwentyThreeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
