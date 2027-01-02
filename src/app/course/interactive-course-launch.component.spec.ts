import { coursePreviewIntent } from './interactive-course-launch.component';

describe('interactive course preview intent', () => {
  it('preserves the highlighted candle and its label on both layouts', () => {
    for (const lang of ['ru','uk','en'] as const) {
      expect(coursePreviewIntent(lang,false,710,330)).toBe('candle');
      expect(coursePreviewIntent(lang,false,750,332)).toBe('candle');
      expect(coursePreviewIntent(lang,true,205,510)).toBe('candle');
      expect(coursePreviewIntent(lang,true,195,220)).toBe('candle');
    }
  });
  it('recognizes the localized skip and author buttons', () => {
    expect(coursePreviewIntent('ru',false,570,19)).toBe('skip');
    expect(coursePreviewIntent('uk',false,580,19)).toBe('skip');
    expect(coursePreviewIntent('en',false,576,19)).toBe('skip');
    expect(coursePreviewIntent('ru',false,1050,250)).toBe('author');
    expect(coursePreviewIntent('uk',false,1050,230)).toBe('author');
    expect(coursePreviewIntent('en',false,1050,210)).toBe('author');
  });
  it('does not implicitly answer from empty, disabled or reset controls', () => {
    expect(coursePreviewIntent('ru',false,440,370)).toBeUndefined();
    expect(coursePreviewIntent('ru',false,660,19)).toBeUndefined();
    expect(coursePreviewIntent('ru',false,85,300)).toBeUndefined();
    expect(coursePreviewIntent('ru',true,40,320)).toBeUndefined();
    expect(coursePreviewIntent('ru',true,350,700)).toBeUndefined();
  });
});
