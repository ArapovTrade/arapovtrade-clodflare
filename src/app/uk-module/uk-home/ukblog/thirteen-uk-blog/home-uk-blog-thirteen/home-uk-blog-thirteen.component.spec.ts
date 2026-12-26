import { ArticleTrainerComponent } from '../../../../../article-trainers/article-trainer.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeUkBlogThirteenComponent } from './home-uk-blog-thirteen.component';

describe('HomeUkBlogThirteenComponent', () => {
  let component: HomeUkBlogThirteenComponent;
  let fixture: ComponentFixture<HomeUkBlogThirteenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeUkBlogThirteenComponent],
      imports: [ArticleTrainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeUkBlogThirteenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    const trainer = fixture.nativeElement.querySelector('app-article-trainer#leverage-trainer');
    expect(trainer).toBeTruthy();
    expect(trainer.querySelector('.at-toggle').getAttribute('aria-expanded')).toBe('false');
  });
});
