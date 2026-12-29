import { ForexLotComponent } from '../../../../../article-trainers/forex-lot/forex-lot.component';
import { ForexSessionsComponent } from '../../../../../article-trainers/forex-sessions/forex-sessions.component';
import { MarketPracticeComponent } from '../../../../../course-market-practice/market-practice.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeRuBlogThirtyOneComponent } from './home-ru-blog-thirty-one.component';

describe('HomeRuBlogThirtyOneComponent', () => {
  let component: HomeRuBlogThirtyOneComponent;
  let fixture: ComponentFixture<HomeRuBlogThirtyOneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeRuBlogThirtyOneComponent],
      imports: [MarketPracticeComponent, ForexSessionsComponent, ForexLotComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeRuBlogThirtyOneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
