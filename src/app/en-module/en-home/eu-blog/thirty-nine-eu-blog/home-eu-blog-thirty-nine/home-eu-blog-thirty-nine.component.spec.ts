import { DepositRecoveryComponent } from '../../../../../article-trainers/deposit-recovery/deposit-recovery.component';
import { ArticleTrainerComponent } from '../../../../../article-trainers/article-trainer.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeEuBlogThirtyNineComponent } from './home-eu-blog-thirty-nine.component';

describe('HomeEuBlogThirtyNineComponent', () => {
  let component: HomeEuBlogThirtyNineComponent;
  let fixture: ComponentFixture<HomeEuBlogThirtyNineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeEuBlogThirtyNineComponent],
      imports: [DepositRecoveryComponent, ArticleTrainerComponent]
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
    const recovery = fixture.nativeElement.querySelector('app-deposit-recovery');
    expect(recovery).toBeTruthy();
    expect(recovery.querySelector('input').value).toBe('10000');
    expect(recovery.querySelector('.emphasis dd').textContent).toContain('25%');
  });
});
