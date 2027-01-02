import { practiceToolIntent } from './practice-deep-link';
import { INDICATORS, COMBINATIONS } from './signal-lab/signal-lab.model';
describe('catalogue deep links',()=>{
 it('allows every one of the 24 rules for signal direction and closed-trade test only',()=>{
  for(const id of [...INDICATORS,...COMBINATIONS])for(const tile of ['practice-signal-lab','practice-bot-backtest'] as const){
   expect(practiceToolIntent('?rule='+id,'#'+tile)).toEqual({tile,attr:'data-rule',value:id});
  }
 });
 it('allows only exact subtype views of the correct tile',()=>{
  for(const id of ['ai','indicators'])expect(practiceToolIntent('?view='+id,'#practice-bot-backtest')?.value).toBe(id);
  for(const id of ['grid-limited','grid-unlimited','martin-limited','martin-unlimited'])expect(practiceToolIntent('?view='+id,'#practice-averaging-backtest')?.value).toBe(id);
 });
 it('ignores malformed, duplicate, conflicting and unrelated intent',()=>{
  for(const search of ['?rule=x','?rule=sma&rule=rsi','?view=ai&rule=sma','?view=grid-limited','?rule=%3Cscript%3E','?view=ai&view=ai'])expect(practiceToolIntent(search,'#practice-signal-lab')).toBeNull();
  expect(practiceToolIntent('?rule=sma','#practice-ai-trading')).toBeNull();
  expect(practiceToolIntent('','#practice-bot-backtest')).toBeNull();
 });
});

describe('Crawl-safe strategy links',()=>{
 it('selects the same instrument from a fragment and rejects duplicate values',()=>{
 expect(practiceToolIntent('','#practice-signal-lab?rule=sma')).toEqual({tile:'practice-signal-lab',attr:'data-rule',value:'sma'});
 expect(practiceToolIntent('','#practice-averaging-backtest?view=grid-limited')?.value).toBe('grid-limited');
 expect(practiceToolIntent('','#practice-bot-backtest?view=ai')?.value).toBe('ai');
 expect(practiceToolIntent('','#practice-signal-lab?rule=sma&rule=rsi')).toBeNull();
 });
});
