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
