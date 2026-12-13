import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RuBlogHomepageComponent } from './ru-blog-homepage.component';

describe('RuBlogHomepageComponent', () => {
  let component: RuBlogHomepageComponent;
  let fixture: ComponentFixture<RuBlogHomepageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RuBlogHomepageComponent],
    })
    .compileComponents();

    fixture = TestBed.createComponent(RuBlogHomepageComponent);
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
