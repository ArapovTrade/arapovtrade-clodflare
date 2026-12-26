import { ArticleTrainerComponent } from '../../../../../article-trainers/article-trainer.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeEuBlogThirtyNineComponent } from './home-eu-blog-thirty-nine.component';

describe('HomeEuBlogThirtyNineComponent', () => {
  let component: HomeEuBlogThirtyNineComponent;
  let fixture: ComponentFixture<HomeEuBlogThirtyNineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeEuBlogThirtyNineComponent],
      imports: [ArticleTrainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeEuBlogThirtyNineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    const trainer = fixture.nativeElement.querySelector('app-article-trainer#deposit-trainer');
    expect(trainer).toBeTruthy();
    expect(trainer.querySelector('.at-toggle').getAttribute('aria-expanded')).toBe('false');
  });
});
