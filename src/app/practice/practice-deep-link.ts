import {readClientLinkState} from '../servises/client-link-state';
import { INDICATORS, COMBINATIONS, type LabKind } from './signal-lab/signal-lab.model';
export type PracticeToolIntent = { tile:'practice-signal-lab'|'practice-bot-backtest'; attr:'data-rule'; value:LabKind } | { tile:'practice-bot-backtest'|'practice-averaging-backtest'; attr:'data-view'; value:string };
const kinds:readonly string[]=[...INDICATORS,...COMBINATIONS];
// A catalogue link is an explicit, allowlisted intent. Never interpret a
// malformed URL as data or persist it as the learner's manual selection.
export function practiceToolIntent(search:string,hash:string):PracticeToolIntent|null{
 const state=readClientLinkState(search,hash),q=state.params,rules=q.getAll('rule'),views=q.getAll('view');
 hash='#'+state.anchor;
 if(rules.length===1&&views.length===0&&kinds.includes(rules[0])){
  if(hash==='#practice-signal-lab'||hash==='#practice-bot-backtest')return {tile:hash.slice(1) as 'practice-signal-lab'|'practice-bot-backtest',attr:'data-rule',value:rules[0] as LabKind};
 }
 if(views.length===1&&rules.length===0){
  const v=views[0];
  if(hash==='#practice-bot-backtest'&&(v==='ai'||v==='indicators'))return {tile:'practice-bot-backtest',attr:'data-view',value:v};
  if(hash==='#practice-averaging-backtest'&&['grid-limited','grid-unlimited','martin-limited','martin-unlimited'].includes(v))return {tile:'practice-averaging-backtest',attr:'data-view',value:v};
 }
 return null;
}
