import { ForexLotComponent } from '../../../../../article-trainers/forex-lot/forex-lot.component';
import { ForexSessionsComponent } from '../../../../../article-trainers/forex-sessions/forex-sessions.component';
import { MarketPracticeComponent } from '../../../../../course-market-practice/market-practice.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeEuBlogThirtyOneComponent } from './home-eu-blog-thirty-one.component';

describe('HomeEuBlogThirtyOneComponent', () => {
  let component: HomeEuBlogThirtyOneComponent;
  let fixture: ComponentFixture<HomeEuBlogThirtyOneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeEuBlogThirtyOneComponent],
      imports: [MarketPracticeComponent, ForexSessionsComponent, ForexLotComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeEuBlogThirtyOneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
