import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LibraryPaginatorComponent, libraryRangeLabel } from './library-paginator.component';

describe('LibraryPaginatorComponent', () => {
  let fixture: ComponentFixture<LibraryPaginatorComponent>;
  let component: LibraryPaginatorComponent;
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [LibraryPaginatorComponent] });
    fixture = TestBed.createComponent(LibraryPaginatorComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('locale', 'ru');
    fixture.componentRef.setInput('length', 137);
    fixture.detectChanges();
  });

  const buttons = () => Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
  it('keeps localized ranges, including empty and final pages', () => {
    expect(libraryRangeLabel('ru', 0, 72, 137)).toBe('1 – 72 из 137');
    expect(libraryRangeLabel('uk', 1, 72, 137)).toBe('73 – 137 з 137');
    expect(libraryRangeLabel('en', 0, 72, 0)).toBe('0 of 0');
  });
  it('emits the previous page index and guards disabled boundaries', () => {
    const emitted = jasmine.createSpy('page');
    component.page.subscribe(emitted);
    expect(buttons()[0].disabled).toBeTrue();
    buttons()[0].click();
    expect(emitted).not.toHaveBeenCalled();
    buttons()[1].click();
    expect(emitted).toHaveBeenCalledOnceWith({ pageIndex: 1, previousPageIndex: 0, pageSize: 72, length: 137 });
    fixture.componentRef.setInput('pageIndex', 1);
    fixture.detectChanges();
    expect(buttons()[1].disabled).toBeTrue();
    buttons()[0].click();
    expect(emitted).toHaveBeenCalledWith({ pageIndex: 0, previousPageIndex: 1, pageSize: 72, length: 137 });
  });
  it('updates accessible labels and disables both controls for empty results', () => {
    fixture.componentRef.setInput('locale', 'en');
    fixture.componentRef.setInput('length', 0);
    fixture.detectChanges();
    expect(buttons().every(b => b.disabled)).toBeTrue();
    expect(buttons()[0].getAttribute('aria-label')).toBe('Previous page');
    expect(buttons()[1].getAttribute('aria-label')).toBe('Next page');
    expect(fixture.nativeElement.querySelector('[role=status]').textContent.trim()).toBe('0 of 0');
  });
});
