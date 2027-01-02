import { coursePreviewIntent } from './interactive-course-launch.component';

describe('interactive course preview intent', () => {
  it('preserves the highlighted candle and its label on both layouts', () => {
    for (const lang of ['ru','uk','en'] as const) {
      expect(coursePreviewIntent(lang,false,710,310)).toBe('candle');
      expect(coursePreviewIntent(lang,false,750,310)).toBe('candle');
      expect(coursePreviewIntent(lang,true,205,500)).toBe('candle');
      expect(coursePreviewIntent(lang,true,195,320)).toBe('candle');
    }
  });
  it('recognizes the localized skip and author buttons', () => {
    expect(coursePreviewIntent('ru',false,570,570)).toBe('skip');
    expect(coursePreviewIntent('uk',false,580,570)).toBe('skip');
    expect(coursePreviewIntent('en',false,576,570)).toBe('skip');
    expect(coursePreviewIntent('ru',true,195,648)).toBe('skip');
    expect(coursePreviewIntent('uk',true,195,632)).toBe('skip');
    expect(coursePreviewIntent('en',true,350,19)).toBe('menu');
    expect(coursePreviewIntent('ru',false,1050,245)).toBe('author');
    expect(coursePreviewIntent('uk',false,1050,225)).toBe('author');
    expect(coursePreviewIntent('en',false,1050,205)).toBe('author');
  });
  it('does not implicitly answer from empty, disabled or reset controls', () => {
    expect(coursePreviewIntent('ru',false,440,370)).toBeUndefined();
    expect(coursePreviewIntent('ru',false,660,19)).toBeUndefined();
    expect(coursePreviewIntent('ru',false,85,300)).toBeUndefined();
    expect(coursePreviewIntent('ru',true,40,320)).toBeUndefined();
    expect(coursePreviewIntent('ru',true,350,700)).toBeUndefined();
  });
});
