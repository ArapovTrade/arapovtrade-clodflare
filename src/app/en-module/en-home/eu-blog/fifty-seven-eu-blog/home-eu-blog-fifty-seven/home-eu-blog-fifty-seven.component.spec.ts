import { ArticleVisualPracticeComponent } from '../../../../../article-visual-practice/article-visual-practice.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeEuBlogFiftySevenComponent } from './home-eu-blog-fifty-seven.component';

describe('HomeEuBlogFiftySevenComponent', () => {
  let component: HomeEuBlogFiftySevenComponent;
  let fixture: ComponentFixture<HomeEuBlogFiftySevenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeEuBlogFiftySevenComponent],
      imports: [ArticleVisualPracticeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeEuBlogFiftySevenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
