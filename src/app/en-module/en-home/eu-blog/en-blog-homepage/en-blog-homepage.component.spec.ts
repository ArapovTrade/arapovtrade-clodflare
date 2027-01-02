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
    expect(fixture.nativeElement.querySelector('app-library-paginator')).not.toBeNull();
  });
  it('uses the title index without changing search results or focus', () => {
    component.searchQuery = 'RSI';
    component.onSearchChange();
    const result = component.displayedArticles.map(article => article.linkUkr);
    expect(result.length).toBeGreaterThan(0);
    component.searchQuery = '  rsi  ';
    component.onSearchChange();
    expect(component.displayedArticles.map(article => article.linkUkr)).toEqual(result);
    expect(component.isFocused).toBeTrue();
    component.searchQuery = '';
    component.onSearchChange();
    expect(component.displayedArticles.length).toBe(component.maxResults);
  });
  it('synchronizes both native search inputs and respects IME composition', () => {
    const inputs = Array.from(fixture.nativeElement.querySelectorAll('.search-input-wrapper input')) as HTMLInputElement[];
    expect(inputs.length).toBe(2);
    inputs[0].value = 'RSI';
    inputs[0].dispatchEvent(new Event('input', {bubbles: true}));
    fixture.detectChanges();
    expect(component.searchQuery).toBe('RSI');
    expect(inputs[1].value).toBe('RSI');
    expect(component.displayedArticles.length).toBeGreaterThan(0);
    inputs[1].value = 'unfinished';
    inputs[1].dispatchEvent(new InputEvent('input', {bubbles: true, isComposing: true}));
    expect(component.searchQuery).toBe('RSI');
    inputs[1].value = '  rsi  ';
    inputs[1].dispatchEvent(new CompositionEvent('compositionend', {bubbles: true}));
    fixture.detectChanges();
    expect(component.searchQuery).toBe('  rsi  ');
    expect(inputs[0].value).toBe('  rsi  ');
    expect(component.displayedArticles.length).toBeGreaterThan(0);
  });

});
