import { ArticleVisualPracticeComponent } from '../../../../../article-visual-practice/article-visual-practice.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeEuBlogFiftyTwoComponent } from './home-eu-blog-fifty-two.component';

describe('HomeEuBlogFiftyTwoComponent', () => {
  let component: HomeEuBlogFiftyTwoComponent;
  let fixture: ComponentFixture<HomeEuBlogFiftyTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeEuBlogFiftyTwoComponent],
      imports: [ArticleVisualPracticeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeEuBlogFiftyTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
