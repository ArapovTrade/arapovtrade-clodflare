import { createPracticeViewSaver, practiceScrollY, parsePracticeView, practiceReloadState, suppressPracticeReloadAnchor } from './practice-view-state';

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


describe('Workshop view-state scheduling',()=>{
  function fixture(){
    let id=0,enabled=true,y=0;
    const timers=new Map<number,()=>void>(),frames=new Map<number,FrameRequestCallback>();
    const view={
      setTimeout:(cb:()=>void,delay:number)=>{expect(delay).toBe(160);timers.set(++id,cb);return id;},
      clearTimeout:(n:number)=>timers.delete(n),
      requestAnimationFrame:(cb:FrameRequestCallback)=>{frames.set(++id,cb);return id;},
      cancelAnimationFrame:(n:number)=>frames.delete(n),
    } as unknown as Pick<Window,'setTimeout'|'clearTimeout'|'requestAnimationFrame'|'cancelAnimationFrame'>;
    const saved:number[]=[];
    const saver=createPracticeViewSaver(view,()=>saved.push(y),()=>enabled);
    const tickTimer=()=>{const batch=[...timers.values()];timers.clear();batch.forEach(cb=>cb());};
    const tickFrame=()=>{const batch=[...frames.values()];frames.clear();batch.forEach(cb=>cb(0));};
    return {saver,timers,frames,saved,tickTimer,tickFrame,position:(v:number)=>y=v,enable:(v:boolean)=>enabled=v};
  }
  it('coalesces scrolls and saves the latest position, not the first event',()=>{
    const f=fixture();
    for(let i=0;i<60;i++){f.position(i);f.saver.scroll();}
    expect(f.timers.size).toBe(1);expect(f.frames.size).toBe(0);expect(f.saved).toEqual([]);
    f.tickTimer();expect(f.frames.size).toBe(1);f.position(60);f.tickFrame();expect(f.saved).toEqual([60]);
    f.position(61);f.saver.scroll();f.tickTimer();f.tickFrame();expect(f.saved).toEqual([60,61]);
  });
  it('uses the next frame for discrete changes and cancels the delayed scroll save',()=>{
    const f=fixture();
    f.saver.scroll();f.position(7);f.saver.schedule();f.saver.schedule();
    expect(f.timers.size).toBe(0);expect(f.frames.size).toBe(1);f.tickFrame();expect(f.saved).toEqual([7]);
  });
  it('flushes exactly the current position on hide or immediate reload and stops pending callbacks',()=>{
    const f=fixture();
    f.saver.scroll();f.position(99);f.saver.flush();expect(f.saved).toEqual([99]);
    f.tickFrame();f.tickTimer();expect(f.saved).toEqual([99]);
    f.saver.schedule();f.position(105);f.saver.flush();expect(f.saved).toEqual([99,105]);
    f.tickFrame();expect(f.saved).toEqual([99,105]);
  });
  it('does not save during restore or after teardown',()=>{
    const f=fixture();f.enable(false);f.saver.scroll();f.saver.schedule();f.saver.flush();expect(f.saved).toEqual([]);expect(f.timers.size).toBe(0);
    f.enable(true);f.saver.scroll();f.enable(false);f.tickTimer();f.tickFrame();expect(f.saved).toEqual([]);
  });
  it('avoids a DOM query when the terminal has not frozen body scrolling',()=>{
    const query=jasmine.createSpy('querySelector').and.returnValue({});
    const doc={defaultView:{scrollY:42},body:{style:{position:'',top:''}},querySelector:query} as unknown as Document;
    expect(practiceScrollY(doc)).toBe(42);expect(query).not.toHaveBeenCalled();
    doc.body.style.position='fixed';doc.body.style.top='-734px';expect(practiceScrollY(doc)).toBe(734);expect(query).toHaveBeenCalledTimes(1);
  });
});
