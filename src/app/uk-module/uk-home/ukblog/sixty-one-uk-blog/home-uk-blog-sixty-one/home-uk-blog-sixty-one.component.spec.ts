import { FaqExplorerComponent } from '../../../../../faq-explorer/faq-explorer.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeUkBlogSixtyOneComponent } from './home-uk-blog-sixty-one.component';

describe('HomeUkBlogSixtyOneComponent', () => {
  let component: HomeUkBlogSixtyOneComponent;
  let fixture: ComponentFixture<HomeUkBlogSixtyOneComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaqExplorerComponent],
      declarations: [HomeUkBlogSixtyOneComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeUkBlogSixtyOneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('.faq-card').length).toBe(0);
    expect(fixture.nativeElement.querySelector('app-faq-explorer input')).toBeTruthy();
  });
});
