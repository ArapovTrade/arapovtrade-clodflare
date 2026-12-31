import { parseReadingState, readReadingStorage, createReadingSpotReader, readingHref, sectionCount, READING_RESUME_KEY, READING_RESUME_LOCALE_PREFIX } from './reading-resume';

describe('Reading continuation', () => {
  const article={slug:'imbalance-fvg',fragment:'topic-03',title:'FVG',section:'Boundaries'};
  it('preserves a separate known reading spot for each language',()=>{
    const course={slug:'freeeducation',fragment:'terminal',title:'Course',section:'Terminal'};
    expect(parseReadingState(JSON.stringify({ru:article,en:course}))).toEqual({ru:article,en:course});
    expect(readingHref('ru',article)).toBe('/ru/freestudying/imbalance-fvg#topic-03');
    expect(readingHref('en',course)).toBe('/en/freestudying/freeeducation#terminal');
  });
  it('includes optional practical article reading positions without changing progress counts',()=>{
    const applied={slug:'how-to-use-ai-in-trading',fragment:'topic-01',title:'AI in trading',section:'Chart analysis'};
    expect(parseReadingState(JSON.stringify({en:applied}))).toEqual({en:applied});
    expect(readingHref('en',applied)).toBe('/en/freestudying/how-to-use-ai-in-trading#topic-01');
  });
  it('retains disjoint language updates even if the legacy aggregate is stale',()=>{
    const uk={...article,title:'FVG українською'}, en={...article,title:'FVG in English'};
    const store=new Map<string,string>([[READING_RESUME_KEY,JSON.stringify({ru:article})],
      [READING_RESUME_LOCALE_PREFIX+'uk',JSON.stringify({uk})],
      [READING_RESUME_LOCALE_PREFIX+'en',JSON.stringify({en})]]);
    expect(readReadingStorage({getItem:key=>store.get(key)??null})).toEqual({ru:article,uk,en});
    store.set(READING_RESUME_KEY,JSON.stringify({en}));
    expect(readReadingStorage({getItem:key=>store.get(key)??null})).toEqual({uk,en});
  });
  it('reads only the active locale and skips reparsing unchanged values',()=>{
    const store=new Map<string,string>();
    const localeKey=READING_RESUME_LOCALE_PREFIX+'ru';
    const ru={...article}, uk={...article,title:'FVG українською'};
    store.set(READING_RESUME_KEY,JSON.stringify({ru,uk}));
    store.set(localeKey,JSON.stringify({ru}));
    const getItem=jasmine.createSpy('getItem').and.callFake((key:string)=>store.get(key)??null);
    const read=createReadingSpotReader();
    const parse=spyOn(JSON,'parse').and.callThrough();
    expect(read({getItem},'ru')).toEqual(ru);
    getItem.calls.reset();parse.calls.reset();
    for(let i=0;i<100;i++)expect(read({getItem},'ru')).toEqual(ru);
    expect(getItem.calls.count()).toBe(100);
    expect(getItem).toHaveBeenCalledWith(localeKey);
    expect(parse).not.toHaveBeenCalled();
    const changed={...ru,fragment:'topic-04',section:'Another section'};
    store.set(localeKey,JSON.stringify({ru:changed}));
    expect(read({getItem},'ru')).toEqual(changed);
    expect(parse.calls.count()).toBe(1);
    store.delete(localeKey);
    expect(read({getItem},'ru')).toEqual(ru);
    store.set(localeKey,'invalid');
    expect(read({getItem},'ru')).toEqual(ru);
    expect(read({getItem},'uk')).toEqual(uk);
    store.clear();
    expect(read({getItem},'ru')).toBeUndefined();
  });
  it('matches the full reader for valid, corrupt, absent and legacy values',()=>{
    const read=createReadingSpotReader(), store=new Map<string,string>();
    const source={getItem:(key:string)=>store.get(key)??null};
    const lang=['ru','uk','en'] as const;
    const different={...article,fragment:'topic-04',section:'Updated'};
    for(const legacy of [null,'invalid',JSON.stringify({ru:article,uk:article,en:different})]){
      if(legacy===null)store.delete(READING_RESUME_KEY);else store.set(READING_RESUME_KEY,legacy);
      for(const raw of [null,'broken',JSON.stringify({ru:different}),JSON.stringify({ru:{...article,slug:'bad'}})]){
        if(raw===null)store.delete(READING_RESUME_LOCALE_PREFIX+'ru');else store.set(READING_RESUME_LOCALE_PREFIX+'ru',raw);
        for(const l of lang)expect(read(source,l)).toEqual(readReadingStorage(source)[l]);
      }
    }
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
