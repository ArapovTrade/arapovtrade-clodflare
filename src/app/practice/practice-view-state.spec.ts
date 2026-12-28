import { parsePracticeView, practiceReloadState, suppressPracticeReloadAnchor } from './practice-view-state';

describe('Workshop reload view state',()=>{
  const view={hash:'#practice-free-analysis',y:1791,tile:'practice-free-analysis',group:null,route:'markets',mode:'practice',index:2};
  it('preserves a valid saved view including explicit closed cards and top position',()=>{
    expect(parsePracticeView(JSON.stringify(view),view.hash)).toEqual(view as any);
    expect(parsePracticeView(JSON.stringify({...view,y:0,tile:null}),view.hash)?.tile).toBeNull();
  });
  it('restores the new deal builder without confusing it with the terminal',()=>{
    const builder={...view,hash:'#practice-deal-builder',tile:'practice-deal-builder'};
    expect(parsePracticeView(JSON.stringify(builder),builder.hash)).toEqual(builder as any);
  });
  it('migrates the old replay tile to the unified terminal without changing the saved hash or scroll',()=>{
    const old={...view,hash:'#historical-replay',tile:'practice-replay-workshop'};
    expect(parsePracticeView(JSON.stringify(old),old.hash)).toEqual({...old,tile:'practice-free-analysis'} as any);
  });
  it('rejects a different hash, invalid scroll coordinates, route, card, mode and index',()=>{
    expect(parsePracticeView(JSON.stringify(view),'')).toBeNull();
    for(const bad of [{y:-1},{y:Infinity},{y:1e9},{tile:'other'},{route:'https://external'},{group:'<x>'},{mode:'other'},{index:-1},{index:200}]){
      expect(parsePracticeView(JSON.stringify({...view,...bad}),view.hash)).toBeNull();
    }
    expect(parsePracticeView('invalid',view.hash)).toBeNull();
  });
});

describe('Return to a catalogue exercise',()=>{
  const hash='#practice-catalog-group-course';
  const state={hash,y:2501,tile:'practice-material-catalog',group:'course',route:'markets',mode:'practice',index:2};
  function doc(type:string,record:unknown=state):Document{
    return {defaultView:{
      location:{pathname:'/ru/freestudying/trading-practice',hash},
      performance:{getEntriesByType:()=>[{type}]},
      history:{state:{practiceReturn:JSON.stringify(record)}}
    }} as unknown as Document;
  }
  it('restores the saved scroll on Back and skips the group anchor',()=>{
    const page=doc('back_forward');
    expect(practiceReloadState(page)?.y).toBe(2501);
    expect(suppressPracticeReloadAnchor(page,hash.slice(1))).toBeTrue();
    expect(suppressPracticeReloadAnchor(page,'practice-free-analysis')).toBeFalse();
  });
  it('leaves a direct link, an unrelated entry and invalid data alone',()=>{
    expect(practiceReloadState(doc('navigate'))).toBeNull();
    for(const record of [null,{...state,y:-1},{...state,hash:'#other'},{...state,group:'indicators'},{...state,tile:'practice-free-analysis'}]){
      expect(practiceReloadState(doc('back_forward',record))).toBeNull();
    }
  });
});

describe('Return from the theory link of a workshop task',()=>{
  const hash='#practice-topic-markets';
  function doc(mode:string,route='markets',type='back_forward'):Document{
    const record={hash,y:2092,tile:'practice-route-workshop',group:null,route,mode,index:2,selfOpen:mode==='self'};
    return {defaultView:{
      location:{pathname:'/uk/freestudying/trading-practice',hash},
      performance:{getEntriesByType:()=>[{type}]},
      history:{state:{practiceReturn:JSON.stringify(record)}}
    }} as unknown as Document;
  }
  it('restores task or self-check and leaves direct links alone',()=>{
    for(const mode of ['practice','self'] as const){
      const page=doc(mode);
      const active=practiceReloadState(page);
      expect(active?.index).toBe(2);
      expect(active?.mode).toBe(mode);
      expect(active?.selfOpen).toBe(mode==='self');
      expect(suppressPracticeReloadAnchor(page,hash.slice(1))).toBeTrue();
    }
    expect(practiceReloadState(doc('self','beginner'))).toBeNull();
    expect(practiceReloadState(doc('practice','markets','navigate'))).toBeNull();
  });
});
