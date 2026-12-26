import { ArticleTrainerComponent } from '../../../../../article-trainers/article-trainer.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeUkBlogThirtyFourComponent } from './home-uk-blog-thirty-four.component';

describe('HomeUkBlogThirtyFourComponent', () => {
  let component: HomeUkBlogThirtyFourComponent;
  let fixture: ComponentFixture<HomeUkBlogThirtyFourComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeUkBlogThirtyFourComponent],
      imports: [ArticleTrainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeUkBlogThirtyFourComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    const trainer = fixture.nativeElement.querySelector('app-article-trainer#order-execution-trainer');
    expect(trainer).toBeTruthy();
    expect(trainer.querySelector('.at-toggle').getAttribute('aria-expanded')).toBe('false');
  });
});
