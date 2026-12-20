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

  it('renders all article links and shows only the current page with scripting', () => {
    const links = fixture.nativeElement.querySelectorAll('.free-courses_item_img a[href]');
    const count = component.filteredArticles.length;
    expect(count).toBeGreaterThan(component.pageSize);
    expect(links.length).toBe(count);
    const onPage = () => fixture.nativeElement.querySelectorAll(
      '.item-flex > :not(.off-page) .free-courses_item_img a[href]',
    ).length;
    expect(onPage()).toBe(component.pageSize);

    component.currentPage = 1;
    fixture.detectChanges();
    expect(onPage()).toBe(Math.min(count - component.pageSize, component.pageSize));
    expect(fixture.nativeElement.querySelectorAll('.free-courses_item_img a[href]').length).toBe(count);
    expect(fixture.nativeElement.querySelector('mat-paginator')).not.toBeNull();
  });
});
