import { ArticleTrainerComponent } from '../../../../../article-trainers/article-trainer.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeRuBlogThirtyFourComponent } from './home-ru-blog-thirty-four.component';

describe('HomeRuBlogThirtyFourComponent', () => {
  let component: HomeRuBlogThirtyFourComponent;
  let fixture: ComponentFixture<HomeRuBlogThirtyFourComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeRuBlogThirtyFourComponent],
      imports: [ArticleTrainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeRuBlogThirtyFourComponent);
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
