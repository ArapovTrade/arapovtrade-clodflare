import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UkBlogHomepageComponent } from './uk-blog-homepage.component';

describe('UkBlogHomepageComponent', () => {
  let component: UkBlogHomepageComponent;
  let fixture: ComponentFixture<UkBlogHomepageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UkBlogHomepageComponent],
    })
    .compileComponents();

    fixture = TestBed.createComponent(UkBlogHomepageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the first catalogue page with article links and a paginator', () => {
    const links = fixture.nativeElement.querySelectorAll('.free-courses_item_img a[href]');
    expect(links.length).toBeGreaterThan(0);
    expect(links.length).toBe(component.paginatedArticles.length);
    expect(fixture.nativeElement.querySelector('mat-paginator')).not.toBeNull();
  });
});
