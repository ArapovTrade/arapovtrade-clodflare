import {clientLinkFragment,readClientLinkState} from './client-link-state';
describe('Crawl-safe client navigation fragments',()=>{
  it('keeps all context in a browser-only fragment',()=>{
    const hash=clientLinkFragment('learning-context',{learningRoute:'risk',learningFrom:'route-research'});
    const url=new URL('/uk/freestudying/how-to-place-stop-loss'+hash,'https://arapovtrade.com');
    expect(url.search).toBe('');
    const result=readClientLinkState(url.search,url.hash);
    expect(result.anchor).toBe('learning-context');
    expect(result.params.get('learningRoute')).toBe('risk');
    expect(result.params.get('learningFrom')).toBe('route-research');
  });
  it('retains original anchors and explicit legacy query values',()=>{
    const result=readClientLinkState('?topic=indicators','#question-f001?topic=crypto-mechanics');
    expect(result.anchor).toBe('question-f001');
    expect(result.params.get('topic')).toBe('indicators');
    expect(readClientLinkState('','#topic-03').anchor).toBe('topic-03');
  });
  it('keeps duplicate parameters available for validation',()=>{
    expect(readClientLinkState('','#practice-signal-lab?rule=sma&rule=rsi').params.getAll('rule')).toEqual(['sma','rsi']);
  });
});
