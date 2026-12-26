import { ArticleTrainerComponent } from '../../../../../article-trainers/article-trainer.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeEuBlogThirtyFourComponent } from './home-eu-blog-thirty-four.component';

describe('HomeEuBlogThirtyFourComponent', () => {
  let component: HomeEuBlogThirtyFourComponent;
  let fixture: ComponentFixture<HomeEuBlogThirtyFourComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeEuBlogThirtyFourComponent],
      imports: [ArticleTrainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeEuBlogThirtyFourComponent);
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
