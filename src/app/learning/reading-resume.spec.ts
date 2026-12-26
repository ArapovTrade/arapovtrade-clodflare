import { parseReadingState, readingHref, sectionCount } from './reading-resume';

describe('Reading continuation', () => {
  const article={slug:'imbalance-fvg',fragment:'topic-03',title:'FVG',section:'Boundaries'};
  it('preserves a separate known reading spot for each language',()=>{
    const course={slug:'freeeducation',fragment:'terminal',title:'Course',section:'Terminal'};
    expect(parseReadingState(JSON.stringify({ru:article,en:course}))).toEqual({ru:article,en:course});
    expect(readingHref('ru',article)).toBe('/ru/freestudying/imbalance-fvg#topic-03');
    expect(readingHref('en',course)).toBe('/en/freestudying/freeeducation#terminal');
  });
  it('rejects malformed data, unknown material IDs and arbitrary URLs/fragments',()=>{
    expect(parseReadingState(null)).toEqual({});
    expect(parseReadingState('broken')).toEqual({});
    for(const spot of [
      {...article,slug:'https://example.com'}, {...article,slug:'../main'},
      {...article,fragment:'//example.com'}, {...article,fragment:'<img>'},
      {...article,title:''}, {...article,section:null},
      {...article,slug:'freeeducation',fragment:'not-a-chapter'},
    ]) expect(parseReadingState(JSON.stringify({ru:spot}))).toEqual({});
  });
  it('keeps a valid article-only spot without inventing a section',()=>{
    const spot={...article,fragment:'',section:''};
    expect(parseReadingState(JSON.stringify({uk:spot}))).toEqual({uk:spot});
    expect(readingHref('uk',spot)).toBe('/uk/freestudying/imbalance-fvg');
  });
  it('uses correct section counts on all three languages',()=>{
    expect([1,2,5,11,21].map(n=>sectionCount('ru',n))).toEqual(['1 раздел','2 раздела','5 разделов','11 разделов','21 раздел']);
    expect([1,3,14].map(n=>sectionCount('uk',n))).toEqual(['1 розділ','3 розділи','14 розділів']);
    expect([1,2].map(n=>sectionCount('en',n))).toEqual(['1 section','2 sections']);
  });
});
