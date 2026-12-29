import { ForexLotComponent } from '../../../../../article-trainers/forex-lot/forex-lot.component';
import { ForexSessionsComponent } from '../../../../../article-trainers/forex-sessions/forex-sessions.component';
import { MarketPracticeComponent } from '../../../../../course-market-practice/market-practice.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeUkBlogThirtyOneComponent } from './home-uk-blog-thirty-one.component';

describe('HomeUkBlogThirtyOneComponent', () => {
  let component: HomeUkBlogThirtyOneComponent;
  let fixture: ComponentFixture<HomeUkBlogThirtyOneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeUkBlogThirtyOneComponent],
      imports: [MarketPracticeComponent, ForexSessionsComponent, ForexLotComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeUkBlogThirtyOneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
