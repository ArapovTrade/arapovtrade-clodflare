import { parsePracticeView } from './practice-view-state';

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
