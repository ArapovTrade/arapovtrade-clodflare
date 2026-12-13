import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnBlogHomepageComponent } from './en-blog-homepage.component';

describe('EnBlogHomepageComponent', () => {
  let component: EnBlogHomepageComponent;
  let fixture: ComponentFixture<EnBlogHomepageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EnBlogHomepageComponent],
    })
    .compileComponents();

    fixture = TestBed.createComponent(EnBlogHomepageComponent);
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
