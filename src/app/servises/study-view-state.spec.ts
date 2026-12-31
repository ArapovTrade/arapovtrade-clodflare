import { sameStudyView } from './study-view-state';
describe('sameStudyView',()=>{
  const current={url:'https://arapovtrade.com/ru/freestudying/rsi-trading-strategy',mode:'reverse',setting:'1',scale:'85',y:200,open:[true,false],answers:['buy',null]};
  it('skips only identical complete history snapshots',()=>{
    expect(sameStudyView({...current,open:[...current.open],answers:[...current.answers]},current)).toBeTrue();
    for(const changed of [{url:current.url+'#section-2'},{mode:'long'},{setting:'2'},{scale:'45'},{y:201},{open:[false,false]},{answers:['buy','sell']},{answers:['buy']},{model:'0'}])expect(sameStudyView({...current,...changed},current)).toBeFalse();
  });
  it('rejects missing and malformed snapshots',()=>{
    for(const invalid of [null,undefined,{},false,{...current,open:null},{...current,answers:['buy',null,null]}])expect(sameStudyView(invalid,current)).toBeFalse();
  });
  it('compares applied study selectors as well',()=>{
    const view={url:'https://arapovtrade.com/ru/freestudying/how-to-use-liquidity-in-trading',model:'0',mode:'reverse',y:10,open:[true],answers:[null]};
    expect(sameStudyView({...view},view)).toBeTrue();
    expect(sameStudyView({...view,model:'1'},view)).toBeFalse();
  });
});
