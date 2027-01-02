// V10.1 compact guided sequence, preserving a verifiable action and one new idea per microstep.
const EARLY_GUIDES=(()=>{
 const A=['2020-04-24T11:00','2020-04-24T11:05','2020-04-24T11:10'],P=['2018-03-02','2018-03-13','2018-03-15'],D=['2022-01-24','2022-01-26','2022-01-28','2022-02-02'],B=['2021-08-30','2021-08-31'],F=['2020-01-02','2020-01-07','2020-01-08'];
 const row=(c,tf,d)=>c.bar(tf,d).row,p=(date,price)=>({date,price}),trace=(c,fn)=>c.trace.some(fn);
 const opts=(...a)=>a.map(([value,label])=>({value,label}));
 const capture=(key,field,prompt,hint,expected,teach=false,accept)=>({key,kind:'capture',field,prompt,hint,expected,teach,...(teach?{target:expected}:{}),...(accept?{accept}:{})});
 const FIELD_FEEDBACK={
  structure:'The second high is above the first, and the second low is also higher. This section has an upward structure.',
  comparison:{IMPULSE_LONGER_NO_BREAK:'Price rose by 15.54 USD, then fell by 5.94 USD. The low of 274.44 is above 264.84. This is an observation, not a guarantee of continuation.',SECOND_HIGHER_VOLUME_SMALLER_MOVE:'The second day has more volume but a smaller candle range and price movement. We compare effort and result, rather than predict price.'},
  observation:'The last candle high exceeds the drawn level, its close is below it, and volume increased. Holding above the level is not confirmed.',
  hypothesis:'OHLCV describes prices and volume, not participants’ motives. Opposing supply remains a hypothesis here.',
  nextCheck:'On another rise, check not only the breakout of the previous high but also whether price holds above it.',
  changedFields:'The period changes the number of closes used and the MA line. The candle prices remain unchanged.'
 };
 const field=(key,prompt,hint,expected,options)=>({key,kind:'field',field:key,prompt,hint,expected,options,teach:false,feedback:typeof FIELD_FEEDBACK[key]==='object'?FIELD_FEEDBACK[key][expected]:FIELD_FEEDBACK[key]});
 const act=(key,prompt,hint,target,done,expected)=>({key,kind:'action',prompt,hint,target,done,teach:true,...(expected!==undefined?{expected}:{})});
 const mark=(key,prompt,hint,kind,points)=>({key,kind:'mark',prompt,hint,teach:true,target:'[data-mark="'+kind+'"]',mark:{kind,points}});
 const readout=(key,prompt,hint,expected)=>({key,kind:'readout',field:key,prompt,hint,expected,target:'#readout-'+key,teach:true});
 return {
 T01:c=>[
  capture('find','barId','Find the candle on April 24 at 11:00','M5 means five minutes. The price row shows the opening time. IEX supplies the quotes.',A[0],true),

 ],
 T02:c=>[
  act('bars','Switch the selected 11:00 candle to a bar','Same four prices, different form: opening tick at left, closing tick at right.','#bars',c=>c.mode==='bars'&&trace(c,e=>e.type==='mode'&&e.mode==='bars'&&e.barId===A[0])),
  capture('sameBar','sameBarId','Check the prices of the 11:00 bar','Click the bar. Compare the left and right ticks with the open and close in the price row.',A[0],true)
 ],
 T03:c=>[

  act('M15','Switch timeframe to M15','The 11:00, 11:05 and 11:10 candles form one 15-minute candle. Compare the start and end of the interval.','[data-tf="M15"]',c=>c.tf==='M15'),
  capture('parent','parentId','Find the M15 candle starting at 11:00','The open comes from the first candle; the close comes from the last. Check all three for the high and low.',A[0],true)
 ],
 T04:c=>{const peak=A.map(d=>row(c,'M5',d)).reduce((a,b)=>a[5]>b[5]?a:b)[0];return [

  capture('peak','peakId','Click the candle with the highest volume','Back to M5. Compare the heights of the three highlighted volume bars under the candles.',peak,true)
 ]},
 T05:c=>[
  ...(c.s.structureLessonVersion===2?[act('schemeTrend','Click the second high in the diagram','At a swing high, a rise turns into a fall. In a decline, highs and lows get lower; in a rise, both get higher.','#uspSchemeTrend',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeTrend'))]:[]),
  capture('high1','high1','Find the first high','Find the January 26 high. Price fell after it.',D[1],true),
  capture('high2','high2','Click the second high','Find the February 2 high. Price fell again after it. Compare both highs.',D[3],true),
  mark('line','Connect the two lows with a line','At a swing low, a decline turns into a rise. Start at the first low.','trend',[p(D[0],row(c,'D1',D[0])[3]),p(D[2],row(c,'D1',D[2])[3])]),
  field('structure','Which direction does the marked structure show?','Compare the two marked highs and the two lows.','1',opts(['1','Up'],['-1','Down'],['0','No direction']))
 ],
 T06:c=>[
  capture('low2','low2','Mark the pullback low on March 15','The solid line shows the rise from the March 2 low to the March 13 high. The dashed line shows the pullback. Click the lower wick of the last candle.',P[2],true),
  field('comparison','Compare the impulse and pullback','Compare the rise from 264.84 to 280.38 and the decline to 274.44. Did price reach the start of the rise?','IMPULSE_LONGER_NO_BREAK',opts(['IMPULSE_LONGER_NO_BREAK','Impulse larger, first low not broken'],['PULLBACK_LONGER','Pullback larger than impulse'],['BROKE_FIRST','First low broken']))
 ],
 T07:c=>{const f=c.fixtures.R,ls=f.visits.support,us=f.visits.resistance;const alternative=side=>(ctx,v)=>side.slice(1).some(x=>x.id===v);return[
  ...(c.s.rangeLessonVersion===2?[act('schemeFlat','Click the repeated support touch','Price rebounds upwards from support and downwards from resistance.','#uspSchemeFlat',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeFlat'))]:[]),
  mark('lower','Draw the lower range boundary','Support is an area from which price rebounds upwards.','level',[p(ls[0].id,ls[0].price)]),
  capture('lower2','lowerTouchIds','Find another approach to support','Find August 15: price returned to the support area and rebounded upwards.',ls[1].id,true,alternative(ls)),
  mark('upper','Draw the upper range boundary','At resistance, a rise encounters opposing movement.','level',[p(us[0].id,us[0].price)]),
  capture('upper2','upperTouchIds','Find another approach to resistance','Find August 13: price returned to the resistance area and then declined.',us[1].id,true,alternative(us))
 ]},
 T08:c=>{
  if(![2,3].includes(c.s.uspLessonVersion)){const f=c.fixtures.U,o=f.origin;return[
   mark('old','Mark the previous extremum','The horizontal line shows the previous high.','level',[p(f.priorExtreme.date,f.priorExtreme.price)]),
   capture('break','breakId','Find the first bar to make a new high','Compare its high with the drawn line.',f.breakId,false),
   mark('origin','Outline the base of the impulse','PCL marks the area where the move that broke an extremum began.','zone',[p(o.start,o.low),p(o.end,o.high)])
  ]}
  const f=c.fixtures.U2,o=f.origin;return[
   act('schemeOrigin','Click the last PCL in the diagram','The priority change level (PCL) marks where the move that broke a high or low began. Find the blue area from which price moved to a new low.','#uspSchemeOrigin',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeOrigin')),
   act('schemeRetest','Click the retest location','Price broke the area and returned to it. Check whether price holds above the area.','#uspSchemeRetest',c=>trace(c,e=>e.type==='scheme'&&e.id==='uspSchemeRetest')),
   mark('origin','Find the PCL on actual SPY data','On May 12, a downward wave began that broke the May 4 low. Outline the full range of the May 12 candle.','zone',[p(o.start,o.low),p(o.end,o.high)]),
   capture('break','breakId','Find the first upward breakout of the area','After the May 14 low, find the first candle closing above the area.',f.breakId,true),
   capture('return','retestId','Find the last retest of the PCL','After the May 20 high, look for the last retest of the area with a close above it. The May 22 low is higher than the May 14 low.',f.retest.date,true),
   capture('confirmation','confirmationId','Find the new high after the retest','Which candle first surpassed the May 20 high after the retest? This checks the new upward structure.',f.postHighId,true),
   ...(c.s.uspLessonVersion===3?[
    {key:'counterexample',kind:'custom',action:'usp-counterexample',target:'#next',teach:true,prompt:'Compare with another PCL breakout',hint:'Here price held above the area. Open the second SPY example and check whether it held there.',done:c=>!!c.s.positiveUSP&&c.cutoff===c.fixtures.U2_FAIL.cutoffM5},
    {...field('failedDecision','What if price did not hold above the area?','The circle marks a close above the area. The diamond marks the next close below it. Did the new priority hold?','WAIT',opts(['BUY','Buy immediately after breakout'],['WAIT','Reassess priority; do not buy'])),feedback:'After the first close above the PCL, the next candle closed below the area. Holding is not confirmed; do not enter a buy.'}
   ]:[])
  ]
 },
 T09:c=>[

  mark('line','Draw the previous high level','Use the high of the preceding 12 sessions. Exclude the last candle for now.','level',[p(F[0],row(c,'D1',F[0])[2])]),
  field('observation','What does the last candle show?','Compare the high and close with the line, then the volume with the previous day.','RETURN_VOLUME_UP',opts(['RETURN_VOLUME_UP','Breakout and return; volume increased'],['RETURN_VOLUME_DOWN','Breakout and return; volume declined'],['HELD_ABOVE','Holding above the level']))
 ],
 T10:c=>[
  capture('first','pin1','Select the penultimate daily candle','Assess effort by volume and result by the difference between the candle high and low.',B[0],true),
  capture('second','pin2','Click the second daily candle','Compare the volume and range of the last candle with the previous one.',B[1],true),
  field('comparison','Which candle shows more effort and less result?','The first day is highlighted blue, the second orange. Compare the volumes and candle ranges.','SECOND_HIGHER_VOLUME_SMALLER_MOVE',opts(['SECOND_HIGHER_VOLUME_SMALLER_MOVE','The second'],['FIRST_HIGHER_VOLUME_SMALLER_MOVE','The first'],['SAME','Both are equal']))
 ],
 T11:c=>[
  field('hypothesis','What might high volume with weak movement suggest?','Compare the two highlighted candles: volume increased while the range decreased.', 'hypothesis',opts(['fact','Buyers strengthened the rise'],['hypothesis','Possible opposing supply'],['unverifiable','Volume decreased'])),
  field('nextCheck','What will you check on another rise?','Choose the check for the reaction to the previous high.','break_and_hold_H1',opts(['break_and_hold_H1','Breakout of the high and holding above'],['green','Only a green candle'],['volume','Only an increase in volume']))
 ],
 T12:c=>[
  act('open','Open the indicator list','Click ƒx. The chart currently shows only price and volume.','#fx',c=>c.trace.at(-1)?.type==='modalOpen'&&c.trace.at(-1)?.modal==='indicator'&&!c.s.ind.ma.enabled),
  act('enableMA','Add the moving average MA(10)','Check the box next to MA.','[data-ind="ma"]',c=>c.s.ind.ma.enabled&&c.s.ind.ma.period===10&&c.trace.at(-1)?.type==='indicator'&&c.trace.at(-1)?.id==='ma'&&c.trace.at(-1)?.enabled),
  act('observeMA','Close the list and look at MA(10)','The MA(10) line has appeared, showing the average price over 10 candles.','#modalClose',c=>c.trace.at(-1)?.type==='modalClose'&&c.s.ind.ma.enabled&&c.s.ind.ma.period===10),
  act('reopenMA','Open the MA settings again','Now change the period and compare two averages.','#fx',c=>c.trace.at(-1)?.type==='modalOpen'&&c.trace.at(-1)?.modal==='indicator'&&c.s.ind.ma.enabled&&c.s.ind.ma.period===10),
  act('period','Set the MA period to 20','Replace 10 with 20 in the MA row.','[data-period="ma"]',c=>c.s.ind.ma.enabled&&c.s.ind.ma.period===20&&c.trace.at(-1)?.type==='indicator'&&c.trace.at(-1)?.id==='ma'&&c.trace.at(-1)?.period===20,20),
  act('close','Close the indicator list','Compare MA(20) with the previous MA(10) line.','#modalClose',c=>c.trace.at(-1)?.type==='modalClose'&&c.s.ind.ma.enabled&&c.s.ind.ma.period===20),
  field('changedFields','What changed when the MA period changed?','Compare the line and the prices of the same candle.','window_ma',opts(['window_ma','Calculation window and MA line'],['ohlc','OHLC prices'],['all','Both OHLC and the line'],['none','Nothing']))
 ]
 };
})();

// Exact author-owned teaching diagrams. They are schematic, not IEX quotations.
const MIDDLE_WYCKOFF_SRC='./img/img-626f8ecec34bd07247b5.webp';
const MIDDLE_TOUCH_SRC='./img/img-19da74d76bcf1b4aed85.png';
const MIDDLE_SCHEME=(ctx,point)=>{
 const boxes={wyckoffScheme1:{x:277,y:369,w:122,h:101,label:'1 · Stopping action'},wyckoffScheme2:{x:420,y:320,w:491,h:130,label:'2 · Range'},wyckoffScheme3:{x:889,y:241,w:96,h:99,label:'3 · Breakout'},wyckoffScheme4:{x:1149,y:221,w:112,h:111,label:'4 · Retest'},wyckoffScheme5:{x:1340,y:64,w:236,h:163,label:'5 · Continuation'},entrySchemeMiss:{x:1280,y:496,w:154,h:151,label:'Pullback below the area'}};
 const h=boxes[point];if(!h)return null;const miss=point==='entrySchemeMiss';
 const crops={wyckoffScheme1:[0,215,680,405],wyckoffScheme2:[305,205,730,420],wyckoffScheme3:[590,125,805,455],wyckoffScheme4:[850,110,745,420],wyckoffScheme5:[860,0,740,420],entrySchemeMiss:[770,95,766,700]};return {src:miss?MIDDLE_TOUCH_SRC:MIDDLE_WYCKOFF_SRC,width:miss?1536:1600,height:miss?864:900,hotspot:{id:point,...h},...(innerWidth<1000?{viewBox:crops[point]}:{})};
};
const mgScheme=(key,id,prompt,hint)=>({key,prompt,hint,kind:'action',target:'#'+id,teach:true,done:c=>mgTrace(c,'scheme',e=>e.id===id)});
/* V10: one action at a time for the verified M04–M05 exercises.
   Uses the unchanged V8 MIDDLE_TASKS validators and real IEX fixtures. */
const mgOpts=(pairs)=>pairs.map(([value,label])=>({value:String(value),label}));
const mgRelation=mgOpts([['-1','Lower / smaller'],['0','Equal'],['1','Higher / greater']]);
const mgDecision=mgOpts([['WAIT','Wait'],['PLAN_LONG','Prepare a buy plan'],['PLAN_SHORT','Prepare a sell plan'],['SKIP','Skip']]);
const mgReason=mgOpts([['NO_TOUCH','There was a pullback, but it did not reach the level'],['NO_PULLBACK','Price continued immediately without a pullback'],['OTHER','The pullback reached the level']]);
const mgRatioDecision=mgOpts([['SIZE_CHECK','Proceed to position sizing'],['SKIP','Skip']]);
const mgRatioReason=mgOpts([['NONE','No reason to skip'],['TARGET_TOO_CLOSE','Target is too close'],['OTHER','Other reason']]);
const mgMoneySign=mgOpts([['-1','Negative'],['0','Zero'],['1','Positive']]);
const mgRound=(n,p=2)=>Number(Number(n).toFixed(p));
const mgTrace=(ctx,t,p=()=>true)=>(ctx.s.trace||[]).some(e=>e.type===t&&p(e));
const mgHas=(ctx,field,id,multiple=false)=>multiple?(Array.isArray(ctx.value(field))&&ctx.value(field).includes(id)):ctx.value(field)===id;
const mgCap=(key,field,date,prompt,hint,teach=false,multiple=false)=>({
 key,prompt,hint,kind:'capture',field,expected:date,target:date,teach,multiple,
 done:ctx=>mgHas(ctx,field,date,multiple)
});
const mgFeedback=(key,want)=>{
 const fixed={
 't13-vol':'Volume is lower on the retest. This is an observation, not proof of a reversal.',
 't13-decision':'Wait before breakout from the range: structure is not yet confirmed.',
 't14-p0-decision':'Breakout occurred, but there is no retest yet. Wait.',
 't14-p1-decision':'The pullback is visible. Continuation has yet to be confirmed.',
 't14-p2-decision':'The rise resumed after the pullback. Prepare a buy plan.',
 't17-direction':'Sell produces a positive result before costs when price falls.',
 't18-net-meaning':'The net result equals P/L minus fees for both executions.',
 't19-stop':'324.00 below the pullback low of 324.03: beyond it lies the exit condition.',
 't19-target':'The nearest opposing area is at 328.95. A more distant target does not remove this obstacle.',
 't20-p0-decision':'First section: 4.18 to the target and 0.77 to the stop. More than three times; check the risk.',
 't20-p1-decision':'Distance to target is 1.14 versus 0.53 to the stop: less than three times. Skip entry.'
 };
 if(key==='t15-side')return want==='PLAN_SHORT'?'Price stayed below former support and made a new low. The sell scenario is confirmed.':'The pullback closed above support. Do not consider the sell confirmed.';
 if(key.startsWith('t16-a-'))return 'The close and low of each of the three daily candles are higher than the preceding ones. Price continued rising without a pullback to the level. Wait for a pullback.';
 if(key.startsWith('t16-b-'))return 'The pullback ended at 387.39. The planned entry price of 391.66 was not reached.';
 return fixed[key]||'Correct. Select Next when ready.';
};
const mgField=(key,field,expected,prompt,hint,options,precision)=>({
 key,prompt,hint,kind:'field',field,expected,options,precision,feedback:mgFeedback(key,expected),
 done:ctx=>{
  const want=typeof expected==='function'?expected(ctx):expected,actual=ctx.value(field);
  if(actual==null||actual==='')return false;
  return typeof want==='number'?midEq(actual,want,precision===undefined?.00005:10**(-precision)*.001):String(actual)===String(want);
 }
});
const mgAction=(key,prompt,hint,target,done,teach=true)=>({key,prompt,hint,kind:'action',target,done,teach});
const mgCustom=(key,prompt,hint,action,done,teach=true)=>({key,prompt,hint,kind:'custom',action,target:'[data-action="'+action+'"]',done,teach});
const mgMark=(key,prompt,hint,kind,points,done,teach=true)=>({key,prompt,hint,kind:'mark',target:'#chart',mark:{kind,points},done,teach});
const mgPosition=(ctx,side)=>ctx.positions.find(p=>p.position.side===side)?.position.tradeEpoch??ctx.journal.find(r=>r.side===side)?.id??null;
const mgSelect=(ctx,id)=>id?'[data-select="'+id+'"]':'#positions';
const mgClose=(ctx,id)=>id?'[data-close="'+id+'"]':'#positions';
const mgJournalRow=id=>id?'[data-log-id="'+id+'"]':'#journalBtn';
const mgZone=(z)=>[{date:z.start??z.from,price:z.low??z.lo},{date:z.end??z.to,price:z.high??z.hi}];
const mgBookGross=(ctx,side)=>{const r=ctx.journal.find(t=>t.side===side);return r?(side==='long'?1:-1)*ctx.Core.FREE_NOTIONAL/r.entry*(r.exit-r.entry):NaN};
const mgBookFee=(ctx,side)=>{const r=ctx.journal.find(t=>t.side===side);return r?ctx.Core.FREE_FEE/100*ctx.Core.FREE_NOTIONAL/r.entry*(r.entry+r.exit):NaN};

const MIDDLE_GUIDES={
 T13:ctx=>{const f=midF(ctx,'L0');if(!f)return [];const stop=f.stopEvents[0],retry=f.retry,a=midRow(ctx,stop),b=midRow(ctx,retry);
  return [
   ...(ctx.s.middleTeachingVersion===2?[mgScheme('t13-scheme-1','wyckoffScheme1','1. Find the stopping action in the diagram','The decline stopped. Look for the area where price began ranging.'),
   mgScheme('t13-scheme-2','wyckoffScheme2','2. Find the range in the diagram','Price moves between boundaries. Assess both volume and price movement.')]:[]),
   mgCap('t13-stop','stopId',stop,'Mark the candle where the decline stopped','Click the highlighted candle: wide price range and increased volume.',true),
   mgCap('t13-retry','retestId',retry,'Mark the repeated approach to the area','On December 28, the low was 376.50, above the December 22 low of 374.77. Find the candle making the repeated approach.',true),
   mgMark('t13-zone','Outline the range','Use December 22 through January 5. The December 22 low sets the bottom of the range, and the January 3 high sets the top. Start at the low.','zone',mgZone(f.range),c=>midBox(c,f.range),true),
   mgField('t13-vol','volRelation',midSign(b[5]-a[5]),'Volume: '+a[5].toLocaleString('en-US')+' → '+b[5].toLocaleString('en-US')+'. How did it change?','Compare the volume at the stopping action and on the repeated approach. The second low is higher than the first.',mgRelation),
   mgField('t13-decision','decision','WAIT','What should you do before the range breakout?','Neither breakout nor pullback is confirmed yet.',mgDecision)
  ];
 },
 T14:ctx=>{const f=midF(ctx,'L1'),p=midCompactPhase(ctx);if(!f||p>=3)return [];const stage=p+3,pause=midEnd(ctx,midStageDate(f,stage)),prefix='t14-p'+p+'-';
  const prompts=['A range breakout occurred. What next?','Price retested the boundary. What should you do?','Price resumed rising. What is the plan?'];
  return [
   ...(p===0&&ctx.s.middleTeachingVersion===2?[
    mgScheme('t14-scheme-3','wyckoffScheme3','3. Find the range breakout in the diagram','Price crossed the upper boundary. Now wait for it to return.'),
    mgScheme('t14-scheme-4','wyckoffScheme4','4. Find the boundary retest in the diagram','Price pulled back to former resistance. Check the reaction.'),
    mgScheme('t14-scheme-5','wyckoffScheme5','5. Find the continuation in the diagram','Movement resumed after the pullback. On the actual chart, these candles still need to be revealed.')
   ]:[]),
   mgAction(prefix+'reveal',['Reveal candles after the range',ctx.Core.frameAdvance(ctx.H,'D1',ctx.cutoff,7)<=pause?'Reveal 7 sessions after breakout':'Check the next session','Reveal candles after the retest'][p],'Click the highlighted button. Compare the close with the upper range boundary.',c=>c.Core.frameAdvance(c.H,'D1',c.cutoff,7)<=pause?'#next7':'#next1',c=>c.cutoff===pause,true),
   mgField(prefix+'decision','decision'+stage,p===2?'PLAN_LONG':'WAIT',prompts[p],['January 6 close of 388.01 is above the 386.425 boundary. Only the breakout is visible so far.','January 10 low of 386.28 touched the boundary; the close of 390.60 remained above it. Wait for continuation.','January 11 close of 395.55 is above the previous high of 393.66. The rise continued.'][p],mgDecision)
  ];
 },
 T15:ctx=>{const f=midShortFixture(ctx),strict=ctx.s.shortLessonVersion===2;if(!f)return [];const w=Array.from({length:5},(_,i)=>midStageEvidence(f,i+1)),band=f.support??midRangeLow(f),level=Math.min(...midBand(band)),tol=midMarkTolerance(level,midRangeHigh(f));
  return [

   mgCap('t15-break','breakId',w[2],'Mark the downward breakout','Look for a close below support, then a pullback and continuation of the decline.',true),
   mgMark('t15-support','Draw the former support','Lower range boundary before the breakout.','level',[{date:w[2],price:level}],c=>midLevelIn(c,band,tol),true),
   mgCap('t15-high4','high4',midDay(f.high4??w[3]),'Mark the pullback high',strict?'On March 23, the pullback high of 235.315 stayed below former support at 235.75. Click the pullback high.':'On December 10, price returned above former support. Compare the high and close with the drawn line.',true),
   mgField('t15-side','direction',strict?'PLAN_SHORT':'WAIT',strict?'Which trade should you look for after the pullback?':'What should you do with the sell plan?',strict?'The pullback remained below support at 235.75. Price then made a new low. Which direction is confirmed?':'Price closed above former support. The sell plan requires price to hold below it. Wait for new confirmation or open a trade?',strict?mgOpts([['PLAN_LONG','Look for a buy'],['PLAN_SHORT','Look for a sell'],['WAIT','Direction undetermined']]):mgOpts([['PLAN_LONG','Buy immediately'],['PLAN_SHORT','Sell immediately'],['WAIT','Reassess and wait']]))
  ];
 },
 T16:ctx=>{const p=midCompactPhase(ctx),k=ctx.s.caseOrder?.[p],f=midF(ctx,'N')?.[k];if(!f||p>=2)return [];return [
  ...(p===0&&k==='b'?[mgScheme('t16-scheme-miss','entrySchemeMiss','Compare two pullbacks in the diagram','On the left, price reached the planned entry level; on the right, it stopped short. Click the area on the right.')]:[]),
  mgField('t16-'+k+'-'+p+'-reason','reason',k==='a'?'NO_PULLBACK':'NO_TOUCH',k==='a'?'Why skip a buy after an upward breakout?':'Why was the planned sell at the marked level not entered?',k==='a'?'After the January 3 breakout, compare the last three candles. Did price return to the level or continue rising?':'After the December 15 breakout, compare the December 21 pullback high (387.39) with the planned entry price '+String(f.lowerEdge)+'. Did price reach it?',mgReason)
 ];},
 T17:ctx=>[
  mgField('t17-direction','directionIfFalls','SELL','Which position benefits when price falls?','Recall two trades: a buy and a separate short sell.',mgOpts([['BUY','Buy · buy'],['SELL','Sell · sell']]))
 ],
 T18:ctx=>{const r=midClosed(ctx,'B03');if(!r)return [];return [
  mgAction('t18-open','Open the trade journal','Your closed buy trade is saved there.','#journalBtn',c=>mgTrace(c,'journal'),true),
  {...mgAction('t18-row','Select the closed buy','Click the number of the actual Buy entry.',mgJournalRow(r.id),c=>mgTrace(c,'journalSelect',e=>e.id===r.id),true),field:'tradeId',expected:r.id},
  mgField('t18-net-meaning','netMeaning','FEES','Why is the net result different from the result before costs?','P/L shows the result before costs. Entry and exit fees reduce the result.',mgOpts([['FEES','Due to entry and exit fees'],['BALANCE','Due to the total account balance'],['COLOR','Due to the candle colour']]))
 ];},
 T19:ctx=>{const f=midF(ctx,'P');if(!f)return [];const pivot=midFrameId(f.frame,f.pivot4),side=midPlanSide(f),piv=midFRow(ctx,f,pivot)?.[side==='long'?3:2],targetChoices=[...new Set([...f.targetChoices,...f.visibleZones.map(z=>Number(z.low))])];
  return [
   ...(ctx.s.middleTeachingVersion===2?[mgAction('t19-zoom-near','Zoom in to 15 candles','First find the last pullback point, then widen the history to look for the target.','#zoom15',c=>c.s.zoom===15&&mgTrace(c,'zoom',e=>e.to===15||e.zoom===15),true)]:[]),
   mgCap('t19-pivot','pivot4',pivot,'Mark point 4 · pullback low','On M15 after breakout (3), price pulled back to a low (4), then resumed rising (5). Click low 4.',true),
   mgField('t19-stop','stopId',String(f.stop),'Where should the protective stop go?','Beyond the pullback low '+piv+' USD, not on it.',mgOpts(midPriceOpts(f.stopChoices))),
   ...(ctx.s.middleTeachingVersion===2?[mgAction('t19-zoom-wide','Restore the original 60 candles','The target needs a wider history to reveal opposing areas at previous highs.','#zoomOriginal',c=>c.s.zoom===60&&mgTrace(c,'zoom',e=>e.to===60||e.zoom===60),true)]:[]),
   mgField('t19-target','targetId',String(f.target),'Which target is in the nearest opposing area?','Entry '+f.entry+' USD. Find the nearest opposing area on January 24.',mgOpts(midPriceOpts(targetChoices)))
  ];
 },
 T20:ctx=>{const phase=midCompactPhase(ctx),f=midF(ctx,'P_PAIR'),p=phase===0?ctx.sessions.T19?.plan:midPlanValues(f?.b);if(phase>=2||!p)return [];const {d,g,ready}=midShortRatio(p);
  return [mgField('t20-p'+phase+'-decision','ratioDecision',ready?'SIZE_CHECK':'SKIP','To stop '+mgRound(d,4).toLocaleString('en-US')+', to target '+mgRound(g,4).toLocaleString('en-US')+' USD. Is 1:3 sufficient?','The target must be at least three times the distance to the stop.',mgRatioDecision)];
 }
};

/* Atomic guided flow for the existing V8 validators T21–T28.
   The reference fixture is never substituted for learner form/trace. */
const LATE_GUIDES=(()=>{
 const N=1000,F=.001;
 const round=(v,d=2)=>Math.sign(v)*Math.round((Math.abs(v)+Number.EPSILON)*10**d)/10**d;
 const num=v=>typeof v==='number'?v:Number(String(v??'').trim().replace(/[\s\u00a0\u202f]/g,'').replace(',','.'));
 const equal=(a,b,t=.000001)=>Number.isFinite(num(a))&&Math.abs(num(a)-b)<=t;
 const eqSet=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every(v=>b.includes(v))&&new Set(a).size===a.length;
 const display=(v,d=4)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d});
 const opts=(v)=>v.map(([value,label])=>({value,label}));
 const nopts=(values,unit=' USD')=>[...new Set(values.filter(Number.isFinite))].map(v=>({value:String(v),label:display(v)+unit}));
 const lossOpts=p=>nopts([round(amount(p)*Math.abs(p.E-p.S),2),round(loss(p),2),round(fee(p),2),round(loss(p)+fee(p),2)]);
 const ratioOpts=p=>{const r=Math.abs(p.T-p.E)/Math.abs(p.E-p.S);return nopts([round(1/r,2),3,round(r,2),round(Math.abs(p.T-p.E)-Math.abs(p.E-p.S),2)],'');};
 
 const decisionOpts=opts([['SKIP','Skip'],['SELL','Sell'],['BUY','Buy']]);
 const reasonOpts=opts([['RISK_LIMIT','Loss exceeds the practice limit'],['MISSING_STAGE','Stage incomplete'],['NO_PULLBACK','No retest after breakout'],['NO_TOUCH','Required touch missing'],['INSUFFICIENT','Insufficient data'],['MIN_SIZE','Minimum size is not permitted'],['TARGET_TOO_CLOSE','Target is too close'],['FUNDS','Insufficient available funds'],['READY','All conditions met']]);
 const stageOpts=opts([['INSUFFICIENT','Insufficient data'],['PRESENT','Observed'],['ABSENT','Absent']]);
 const stageNames=['Stopping action','Range','Breakout from range','Retest','Continuation'];
 const reviewOpts=opts([['UNPROTECTED','Future bars revealed without protection'],['MATCH','Plan followed'],['EXTRA_ORDER','Extra order'],['WRONG_SIDE_OR_SIZE','Wrong direction or size'],['UNPLANNED_CHANGE','Unplanned change to a boundary'],['UNPLANNED_EXIT','Unplanned exit']]);
 const exitOpts=opts([['target','Take-profit'],['stop','Stop-loss'],['ambiguous','Both boundaries within one M5 bar'],['manual','Manual exit'],['end','End of history'],['forced','Forced exit']]);
 const diffOpts=opts([['GAP','Executed at the open beyond the boundary'],['TOUCH','Price matched the level'],['AMBIGUOUS','Both boundaries on one M5 bar; result at stop'],['MANUAL','Manual exit'],['OTHER','Other actual execution']]);
 const feedbacks={
   budget:'In this example, the permitted monetary loss is 350 USD.',
   perUnit:'One contract risks 1,500 USD.',
   action:'Even one whole contract exceeds the limit. Skipping keeps risk under control.',
   loss:'Loss from price movement and both fees are included.',
   budgetChoice:'The limit must cover the entire estimated loss, including fees.',
   planStage5:'The continuation candle was confirmed before entry.',
   'lock-plan':'The entry, stop, target and risk plan was saved.',
   'open-one':'A practice position was opened in the selected direction.',
   'select-one':'A specific position is selected: the protective levels apply to it.',
   'stop-atomic':'Stop-loss price accepted. Future candles remain hidden until the target is set.',
   'target-atomic':'Both protective boundaries were set before revealing subsequent candles.',
   'continue-trade':'The position closed automatically at a protective boundary.',
   'journal-open':'Trade journal opened.',
   'journal-row':'The actual closing entry, including fees, is selected.',
   structure:'Visible structure was identified using closed candles.',
   'wave-line':'The first completed swing was marked.',
   'range-zone':'The range boundaries before breakout were marked.',
   'usp-zone':'The area where the impulse breaking the extremum began was marked.',
   stagePins5:'Continuation after the retest was confirmed by a closed candle.',
   decisionReason:'The decision matches the visible structure and plan rules.',
   evidenceRefs:'An actual candle confirming the decision was selected.',
   ratio:'The distance ratio was checked against the minimum requirement of three.',
   stop:'The protective price corresponds to the boundary beyond the retest.',
   target:'The target aligns with the nearest unbroken opposing area.',
   risk:'Total loss includes the price move and fees.',
   'lock-final':'The decision was saved before future candles were revealed.',
   'one-reveal':'The next candle was revealed; no skipped trade was created.',
   priorReason:'The original reason for skipping remains saved regardless of future price.',
   deviation:'Compliance with the plan was checked, not the sign of the result.',
   'journal-filter':'The filter was applied to actual entries.',
   'journal-all':'All results, including losses, were restored to the journal.',
   remaining:'The remaining number of trades to reach 100 comparable trades was calculated.'
 };
 const f=(key,prompt,hint,expected,options,teach=true)=>({key,prompt,hint,feedback:feedbacks[key],kind:'field',field:key,expected,options,teach,done:ctx=>{const want=typeof expected==='function'?expected(ctx):expected,actual=ctx.value(key);return actual!==null&&actual!==undefined&&String(actual).trim()!==''&&(typeof want==='number'?equal(actual,want):String(actual)===String(want));}});
 const a=(key,prompt,hint,target,done,teach=true)=>({key,prompt,hint,feedback:feedbacks[key],kind:'action',target,done,teach});
 const custom=(key,prompt,hint,action,done,teach=true)=>({key,prompt,hint,feedback:feedbacks[key],kind:'custom',action,done,teach,target:teach?'[data-action="'+action+'"]':undefined});
 const cap=(key,prompt,hint,expected,teach=true,multiple=false,index=null,accept=null)=>({key:index===null?key:key+'-'+index,prompt,hint,feedback:feedbacks[key],kind:'capture',field:key,expected,teach,multiple,index,accept,target:teach&&typeof expected==='string'?expected:undefined,done:ctx=>{const v=ctx.value(key);if(multiple){if(!Array.isArray(v))return false;return index!==null?(accept?accept(ctx,v[index]):v[index]===expected):(accept?v.some(x=>accept(ctx,x)):v.includes(expected));}return accept?accept(ctx,v):v===expected;}});
 const mark=(key,prompt,hint,kind,points,teach=false)=>({key,prompt,hint,feedback:feedbacks[key],kind:'mark',mark:{kind,points},teach,target:teach?'#chart':undefined,done:ctx=>ctx.attempt.marks.some(m=>{
   if(m.kind!==kind)return false;
   if(kind==='level')return equal(m.price,points[0].price,.0001);
   if(!m.a||!m.b)return false;
   const matches=(p,d)=>{let b=ctx.bar(ctx.tf,d.date);return !!b&&p.index>=b.start&&p.index<=b.end&&equal(p.price,d.price,.0001);};
   return (matches(m.a,points[0])&&matches(m.b,points[1]))||(matches(m.b,points[0])&&matches(m.a,points[1]));
 })});
 const ev=(ctx,type,p=()=>true)=>ctx.trace.some(e=>e.type===type&&p(e));
 const trade=(ctx,step)=>ctx.journal.find(t=>t.id===ctx.sessions[step]?.openedId);
 const plan=(ctx)=>ctx.sessions.T20?.plan??ctx.sessions.T19?.plan;
 const p22=ctx=>ctx.sessions.T22?.plan??plan(ctx);
 const finalFixture=ctx=>ctx.s.fixture??ctx.sessions.T25?.fixture;
 const finalVariant=ctx=>{let x=finalFixture(ctx);return x?.acceptedVariants?.[ctx.sessions.T25?.snapshot?.variantIndex??0]??x?.variants?.[ctx.sessions.T25?.snapshot?.variantIndex??0]??x;};
 const date=x=>typeof x==='string'?x:x?.date??x?.id??x?.barId;
 const normalized=p=>p?{...p,E:p.E??p.entry,S:p.S??p.stop,T:p.T??p.target}:null;
 const amount=p=>N/p.E;
 const fee=p=>F*amount(p)*(p.E+p.S);
 const loss=p=>amount(p)*Math.abs(p.E-p.S)+fee(p);
 const money=v=>Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+' USD';
 const breakdown=p=>{const gross=amount(p)*Math.abs(p.E-p.S),fees=fee(p),total=loss(p),g=round(gross,2),c=round(fees,2),t=round(total,2);
   // Display the true rounded components without changing the expected answer.
   const digits=round(g+c,2)===t?2:6,fmt=v=>Number(v).toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits})+' USD';
   return {gross,fees,total,hint:'Price-movement loss: '+fmt(gross)+'. Entry and exit fees: '+fmt(fees)+'. Add and round to cents.',explain:'Loss '+fmt(gross)+' + fees '+fmt(fees)+' = '+money(total)+' (to cents).'};
 };
 const sk=(m,explain)=>({...m,skipExplain:explain});
 const terms=p=>'Entry '+display(p.E)+' USD · protection '+display(p.S)+' USD · target '+display(p.T)+' USD.';
 const pDecision=v=>{let d=v?.decision??v?.expectedDecision??(v?.side==='long'?'BUY':v?.side==='short'?'SELL':'SKIP');return d==='PLAN_LONG'?'BUY':d==='PLAN_SHORT'?'SELL':d;};
 const pReason=v=>{let r=v?.reasonId??v?.reason??v?.blocker??(pDecision(v)==='SKIP'?'INSUFFICIENT':'READY');return r==='INSUFFICIENT_DATA'?'INSUFFICIENT':r;};
 const idOf=(ctx,step)=>ctx.sessions[step]?.openedId;
 const sltp=(key,prompt,hint,field,expected,teach=true,options)=>({key,prompt,hint,feedback:feedbacks[key],kind:'sltp',field,expected,teach,options});
 const day=s=>{const d=String(s??'').slice(0,10).split('-');return d.length===3?d[2]+'.'+d[1]:''};
 const episode=v=>{const a=day(v.range?.start??v.cutoff),b=day(v.cutoff);return a===b?'Section '+b+'. ':'Section '+a+'–'+b+'. ';};
 const advanceLabel=(ctx,n)=>ctx.tf==='D1'?n===1?'+1 day':'+7 days':n===1?'+1 candle':'+7 candles';
 const choices=(values)=>Array.isArray(values)&&values.length?values.map(v=>display(v)+' USD').join(' or '):'';
 const savedPrice=(v)=>Number.isFinite(v)?display(v)+' USD':'';
 const selectedPlan=(ctx,p)=>({E:p.E,S:num(ctx.value('stop')),T:num(ctx.value('target'))});
 const hasSelectedPlan=(ctx)=>['stop','target'].every(k=>String(ctx.value(k)??'').trim()!==''&&Number.isFinite(num(ctx.value(k))));
 const decisionHint=(v,p)=>{
   const st=choices(v.stopChoices),tg=choices(v.targetChoices);
   if(!Number.isFinite(p.E)||!st||!tg)return 'Are there enough closed candles for the five stages? No entry without structure and a plan.';
   return 'Entry '+display(p.E)+'. Stop '+v.stopChoices.map(x=>display(x)).join('/')+'. Target '+v.targetChoices.map(x=>display(x)).join('/')+'. Stop beyond the retest; target at least three stop distances away.';
 };
 
 const positionSteps=(ctx,getP,teach=true,locked=true)=>[
   a('open-one','Open one practice position', getP(ctx)?.side==='long'?'The saved plan calls for buying. Click Buy.':'The saved plan calls for selling. Click Sell.', ctx=>getP(ctx)?.side==='long'?'#buy':'#sell',ctx=>!!ctx.s.openedId&&ev(ctx,getP(ctx)?.side==='long'?'buy':'sell'),teach),
   a('select-one','Select your open position','A trade row appeared below the chart. Click the highlighted circle on the left: a checkmark will identify the selected position.',ctx=>'[data-select="'+ctx.s.openedId+'"]',ctx=>ctx.s.selectedPosition===ctx.s.openedId&&ev(ctx,'selectPosition',e=>e.id===ctx.s.openedId),teach),
   sltp('stop-atomic',teach?'Click the stop-loss level':'Set stop-loss',locked&&Number.isFinite(getP(ctx)?.S)?'Stop from the saved plan: '+display(getP(ctx).S)+' USD. '+(teach?'Click the level on the chart or select the price.':'Select this price.'):'The stop sets the protective boundary of the original plan. Future candles are still hidden.','stop',ctx=>getP(ctx)?.S,teach,nopts([getP(ctx)?.E,getP(ctx)?.S,getP(ctx)?.T])),
   sltp('target-atomic',teach?'Click the take-profit level':'Set take-profit',locked&&Number.isFinite(getP(ctx)?.T)?'Target from the saved plan: '+display(getP(ctx).T)+' USD. '+(teach?'Click the level on the chart or select the price.':'Select this price to save both boundaries.'):'The target sets the opposite boundary of the plan. Save both prices after entering it.','target',ctx=>getP(ctx)?.T,teach,nopts([getP(ctx)?.S,getP(ctx)?.E,getP(ctx)?.T]))
 ];
 const unknownExit=()=>[];
 const boundary=(p,t)=>t.reason==='target'?p.T:['stop','ambiguous'].includes(t.reason)?p.S:null;
 const difference=(p,t)=>t.reason==='ambiguous'?'AMBIGUOUS':t.reason==='manual'?'MANUAL':boundary(p,t)===null?'OTHER':equal(t.exit,boundary(p,t))?'TOUCH':'GAP';
 const executionSteps=(ctx,step,getP,teach=true)=>{
   const p=getP(ctx),t=trade(ctx,step),prefix=[
     a('continue-trade','Advance the protected trade','Reveal subsequent candles until stop-loss or take-profit triggers.','#next7',q=>!!trade(q,step),teach)
   ];
   if(!t||!p)return prefix;
   const id=t.id;
   return [...prefix,
     custom('inspect-exit','Reveal the execution moment','Return to the first actual M5 exit candle.','inspect-exit',q=>q.s.inspectCutoff===q.bar('M5',t.exitDate)?.end,teach),
     a('journal-open','Open the trade journal','The journal contains the actual entry, including costs.','#journalBtn',q=>ev(q,'journal'),teach),
     a('journal-row','Select the closed position entry','Find the actual exit of this specific trade.',()=> '[data-log-id="'+id+'"]',q=>ev(q,'journalSelect',e=>e.id===id),teach),
     a('journal-close','Return to the chart','Close the journal while keeping the selected entry.','#modalClose',()=>document.getElementById('modal')?.hidden===true,teach),
     a('tf-m5','Switch to M5','On M5, find the first execution, not a later visible bar.','[data-tf="M5"]',q=>q.tf==='M5',teach),
     cap('exitBar','Identify the actual execution candle','Match the journal time with the first M5 exit candle.',t.exitDate,teach),
     f('tradeId','Match the entry ID','Select the actual closed position, not another trade.',id,opts([[id,t.exitDate+' · '+(t.side==='long'?'Buy':'Sell')]]),teach),
     f('reason','Identify the exit reason','Check SL, TP or both boundaries within one M5 bar; the journal records the actual reason.',t.reason,exitOpts,teach),
     ...(boundary(p,t)!==null?[f('boundary','Identify the original boundary','Use the stop or target price from the saved plan, not the execution price.',boundary(p,t),undefined,teach)]:[]),
     f('actual','Identify the actual exit price','Use the executed trade value from the trade journal.',t.exit,undefined,teach),
     f('difference','Compare the execution and boundary','Check whether it executed at the level, at the open after a gap, or with both boundaries inside one M5 bar.',difference(p,t),diffOpts,teach),
     f('net','State the net result','Result in USD after both fees; a negative result is acceptable.',round(t.net,2),undefined,teach)
   ];
 };
 const zPoint=(z,side)=>({date:side==='start'?z.start:z.end,price:side==='start'?z.low:z.high});
 const dateForLevel=(v,price)=>v?.rows?.find(r=>equal(r[2],price,.0001)||equal(r[3],price,.0001))?.[0]??v?.cutoff;
 const stageData=(v,i)=>{const a=v?.stages??v?.stageEvidence??[];let s=Array.isArray(a)?a[i-1]:a[i];if(typeof s==='string')return {status:'PRESENT',dates:[s]};if(Array.isArray(s))return {status:'PRESENT',dates:s.map(date)};return {status:s?.status??'INSUFFICIENT',dates:(s?.dates??s?.ids??s?.referenceIds??s?.barIds??s?.evidence??[]).map(date)};};
 const finalProof=(ctx,v)=>{
   if(!v)return [];
   const stages=[],waves=(v.waveIds??v.turnIds??v.waves??[]).map(date),points=v.wavePoints??[];
   stages.push(f('structure','Identify the visible structure','Compare the sequence of highs and lows. If history is insufficient, do not guess what comes next.',v.structure==='UNKNOWN'?'INSUFFICIENT':v.structure??v.trend,opts([['DOWN','Downtrend'],['RANGE','Range'],['UP','Uptrend'],['INSUFFICIENT','Insufficient data']]),false));
   waves.forEach((d,i)=>stages.push(cap('waveIds','Mark swing point '+(i+1),'Select the next visible high or low in chronological order; use the actual extremum.',d,false,true,i)));
   if(waves.length>=2){
     const points2=waves.slice(0,2).map((d,i)=>({date:d,price:points[i]?.price??ctx.bar(v.frame??v.tf??ctx.tf,d)?.row[3]}));
     stages.push(mark('wave-line','Join the first two swing points','Draw a line between the actual marked swing points. Clicks refer to time and price.','trend',points2,false));
   }
   if(v.range){
     stages.push(mark('range-low','Mark the lower range boundary','Compare the price reaction to lows in the working area.','level',[{date:dateForLevel(v,v.range.low),price:v.range.low}],false));
     stages.push(mark('range-high','Mark the upper range boundary','Find the level that capped upward movement.','level',[{date:dateForLevel(v,v.range.high),price:v.range.high}],false));
   }
   if(v.usp?.origin&&Number.isFinite(v.usp.origin.low)&&Number.isFinite(v.usp.origin.high))stages.push(mark('usp-zone','Mark the impulse origin area','Show the PCL as the area where the impulse that broke an extremum began.','zone',[zPoint(v.usp.origin,'start'),zPoint(v.usp.origin,'end')],false));
   const extreme=v.usp?.priorExtreme?.price??v.usp?.priorExtreme;
   if(Number.isFinite(extreme))stages.push(mark('usp-level','Mark the previous extremum','Show the price boundary that the impulse subsequently broke.','level',[{date:v.usp?.priorExtreme?.date??dateForLevel(v,extreme),price:extreme}],false));
   for(let i=1;i<=5;i++){
     const sd=stageData(v,i);
     stages.push(f('stage'+i,'Stage '+i+': '+stageNames[i-1],'Determine whether the available history confirms this stage. Do not mistake an assumption for a fact.',sd.status,stageOpts,false));
     if(sd.status==='PRESENT')sd.dates.forEach((d,j)=>stages.push(cap('stagePins'+i,'Mark the evidence: '+stageNames[i-1],'Identify an actual closed candle confirming this stage.',d,false,true,j)));
   }
   const vp=v.volumeComparisons??v.volumePairs;
   if(vp?.length)vp.forEach((p,i)=>{
     let d1=date(p.a??p.refA??p[0]),d2=date(p.b??p.refB??p[1]),r1=ctx.bar(v.frame??v.tf??ctx.tf,d1)?.row,r2=ctx.bar(v.frame??v.tf??ctx.tf,d2)?.row;
     const hint=i===0?'Compare volume at the stopping action and subsequent reaction. If history is limited, use two available consecutive candles.':'Compare volume at the retest and continuation.';
     stages.push(cap('volumePins'+i,'Comparison '+(i+1)+': select the first candle',hint,d1,false,true,0));
     stages.push(cap('volumePins'+i,'Comparison '+(i+1)+': select the second candle',hint,d2,false,true,1));
     stages.push(f('volumeSign'+i,'Compare the two volumes','Check the numerical V value of the first and second candles; compare them in order.',String(Math.sign((r1?.[5]??0)-(r2?.[5]??0))),opts([['0','Equal'],['1','First is greater'],['-1','First is smaller']]),false));
   });else stages.push(f('volumeKnown','Can volume be compared?','Do not substitute unknown data.','INSUFFICIENT',opts([['PRESENT','Comparison possible'],['INSUFFICIENT','Insufficient data']]),false));
   stages.push(custom('snapshot-final','Save the review snapshot','Record the observed history before revealing future candles.','snapshot-final',q=>!!q.s.snapshot,false));
   return stages;
 };
 const ledger=ctx=>{
   const b=ctx.book??{},a=ctx.sessions.T24?.result,r=ctx.sessions.T27?.review,d=ctx.sessions.T26?.decision,
     real=[...(ctx.sessions.T24?.account?.journal??[]),...(ctx.sessions.T27?.account?.journal??[])],
     ids=new Set(real.map(t=>t.id));
   let rows=[...new Map((b.closed??real).filter(t=>ids.has(t.id)).map(t=>[t.id,t])).values()];
   if(rows.length<ids.size)rows=[...new Map(real.map(t=>[t.id,t])).values()];
   rows=rows.map(t=>({...t,meta:t.id===a?.tradeId?a:t.id===r?.tradeId?r:null}));
   const base=a??r,eligible=rows.filter(t=>t.meta?.eligible&&base&&t.meta.planVersion===base.planVersion&&t.meta.symbol===base.symbol&&t.meta.tf===base.tf&&t.meta.execution===base.execution);
   const skips=[...new Map([...(b.skips??[]),...(d?.decision==='SKIP'?[d]:[])].map((q,i)=>{const id=q.id??q.decisionId??(q.taskId??'skip')+'-'+(q.caseId??q.ref??i);return [id,{...q,id}]})).values()];
   const total=rows.reduce((s,t)=>s+t.net,0),avg=eligible.length?eligible.reduce((s,t)=>s+t.net,0)/eligible.length:null;
   return {rows,eligible,skips,total,avg};
 };

 return {
  T21:()=>[
   sk(f('budget','Calculate the monetary limit','The example is 35,000 USD. A maximum loss of 1% is allowed: how much is that in dollars?',350,nopts([35,3500,350,35000])),'1% of 35,000 USD = 350 USD. This is the maximum monetary loss under the practice plan.'),
   sk(f('perUnit','Calculate risk per contract','One point is worth 10 USD. With a 150-point stop, how much will one contract lose?',1500,nopts([1500,150,15,15000])),'150 points × 10 USD = 1,500 USD per contract.'),
   f('action','How many whole contracts are permitted?','Limit: 350 USD. Contract risk: 1,500 USD. Can one whole contract be opened?','SKIP',opts([['SKIP','0: skip trade'],['SEND','1: open trade']]))
  ],
  T22:ctx=>{
   const p=plan(ctx);if(!p)return [];
   let bs=ctx.fixtures.P_RISK??ctx.fixtures.P?.riskBudgets??ctx.fixtures.P?.budgets;
   if(bs?.budgets)bs=bs.budgets;if(bs&&typeof bs==='object'&&!Array.isArray(bs))bs=[bs.ok??bs.pass,bs.low??bs.fail];
   if(!Array.isArray(bs)||bs.length!==2||!bs.every(Number.isFinite)||!bs.some(x=>x>=loss(p))||!bs.some(x=>x<loss(p)))bs=[Math.max(0,Math.floor(loss(p)*50)/100),Math.ceil(loss(p)*150)/100];
   return [
     sk(f('loss','Add the price-movement loss and fees',breakdown(p).hint,round(loss(p),2),lossOpts(p)),breakdown(p).explain),
     f('budgetChoice','Which limit allows the position to open?','Estimated loss '+money(loss(p))+'. Compare it with the two limits: '+money(bs[0])+' and '+money(bs[1])+'.',loss(p)<=bs[0]+1e-8&&loss(p)<=bs[1]+1e-8?'BOTH':loss(p)<=bs[0]+1e-8?'A':loss(p)<=bs[1]+1e-8?'B':'NONE',opts([['A','Only '+display(bs[0],2)+' USD'],['B','Only '+display(bs[1],2)+' USD'],['BOTH','Both limits'],['NONE','Neither']]))
   ];
  },
  T23:ctx=>{
   const p=ctx.sessions.T22?.plan;if(!p)return [];
   return [{...custom('v11-lock-plan','Save the trade plan','TSLA M5 · Buy '+display(p.E)+' USD · stop '+display(p.S)+' USD · target '+display(p.T)+' USD · limit '+money(p.budget)+'. Estimated loss '+money(loss(p))+'.','v11-lock-plan',q=>!!q.s.planLocked,true),feedback:'Plan locked. In the next step, open one practice buy.'}];
  },
  T24:ctx=>[
   {...a('v11-buy','Click Buy','Open one practice buy of TSLA according to the saved plan. Entry price: 296.74 USD.','#buy',q=>!!q.s.openedId&&ev(q,'buy',e=>e.id===q.s.openedId),true),feedback:'Practice buy opened; protection is not yet set.'}
  ],
  T25:ctx=>{
   const p=ctx.sessions.T23?.plan;if(!p)return [];
   return [
    {key:'v11-stop',prompt:'Click the orange stop-loss level',hint:'Stop '+display(p.S)+' USD below the lowest price of the retest. Click the highlighted line.',kind:'sltp',field:'stop',expected:p.S,teach:true,chartOnly:true,feedback:'Stop selected. Now set the target.'},
    {key:'v11-target',prompt:'Click the orange take-profit level',hint:'Target '+display(p.T)+' USD in the nearest opposing area. Click the highlighted line.',kind:'sltp',field:'target',expected:p.T,teach:true,chartOnly:true,feedback:'Stop-loss and take-profit are assigned to the open position.'}
   ];
  },
  T26:ctx=>{
   const tr=ctx.journal.find(x=>x.id===ctx.sessions.T24?.openedId);
   return [{...a('v11-reveal','Reveal 1 or 7 candles at a time','Click +1 or +7. The chart pauses at the candle where stop or target triggers.','#next7',q=>q.journal.some(x=>x.id===q.sessions.T24?.openedId),true),feedback:'Trade closed. Look at the marked exit price.'},
   ...(tr?[sk({...f('exitReason','Which level closed the position?','The actual exit is marked on the chart '+display(tr.exit)+' USD. Net result '+money(tr.net)+'.',tr.reason,opts([['stop','Stop-loss'],['target','Take-profit']]),false),feedback:'Position closed automatically at a protective level.'},'Stop-loss triggered on the highlighted candle, so the position closed at '+display(tr.exit)+' USD.')]:[])];
  },
  T27:ctx=>{
   const t=ctx.journal.find(x=>x.id===ctx.sessions.T24?.openedId);if(!t)return [];
   const p=ctx.sessions.T23?.plan,summary='Entry '+display(t.entry)+'; exit '+display(t.exit)+'; fee '+money(t.fees)+'; net result '+money(t.net)+'.';
   return [
    {...a('v11-journal','Open the trade journal','Click “Trade journal” below the chart. The closed TSLA trade is saved here.','#journalBtn',q=>ev(q,'journal'),true),feedback:'Journal opened.'},
    {...a('v11-journal-row','Click the highlighted trade entry',summary,()=> '[data-log-id="'+t.id+'"]',q=>ev(q,'journalSelect',e=>e.id===t.id),true),feedback:summary},
    sk({...f('process','Did we breach the trading plan?','Planned stop '+display(p?.S)+' USD. Actual exit '+display(t.exit)+' USD, result '+money(t.net)+'.','MATCH',opts([['BROKEN','Yes, a loss means a breach'],['MATCH','No, the trade closed at the planned stop']]),false),feedback:'The stop triggered according to the saved plan.'},'Stop '+display(p?.S)+' USD was set before future candles were revealed; actual exit '+display(t.exit)+' USD. The trade followed the plan despite the loss.')
   ];
  },
  T28:ctx=>{
   const t=ctx.journal.find(x=>x.id===ctx.sessions.T24?.openedId),r=ctx.sessions.T27?.review;if(!t||!r)return [];
   return [{...custom('v11-summary','Complete the trade review','TSLA: one practice trade closed. Net result '+money(t.net)+'. '+(r.eligible?'Plan followed independently.':'Plan reviewed in learning mode.')+' Now continue independent practice in the free simulator.','v11-summary',q=>!!q.s.summaryReady,true),feedback:'Course complete. Now continue independent practice.'}];
  }

 };
})();

/**
 * Beginner tool tour after candle/bar lessons and before analytical exercises.
 * No market forecasts, invented prices, or entry/exit rules.
 * Render only one phase prompt/target at a time. Mark phases are consecutive
 * real terminal actions; don't credit opening the tool without drawing.
 * Relative bar offset is from the last revealed bar (0); resolve to the actual
 * frame row and OHLC field at render time, never to a future bar.
 */
const TOOL_INTRO=[
 {
  id:'G01',title:'Time on the chart',kind:'chart',target:'timeAxis',
  prompt:'Click the highlighted date below',
  theory:'Time moves from left to right. On D1, each candle represents one trading day.',
  hint:'The date is below the volume bars.',
  feedback:'This is the date of the trading day. Use the bottom scale to find the desired period.',
  tf:'D1',sourceRef:'terminal'
 },
 {
  id:'G02',title:'Price scale',kind:'chart',target:'priceAxis',
  prompt:'Click the highlighted price on the right',
  theory:'The vertical scale shows instrument price. SPY is priced in US dollars.',
  hint:'Higher on the scale means a higher price.',
  feedback:'You found the price scale. It helps identify the prices at which trades took place.',
  tf:'D1',sourceRef:'terminal'
 },
 {
  id:'G03',title:'Crosshair and candle data',kind:'chart',target:'volumePin',
  control:'[data-mark="cross"]',mark:'cross',point:{bar:'relative',offset:-4,field:'close'},
  prompt:'Click the highlighted candle',
  theory:'The crosshair selects a period. Its date, four prices and volume appear in the row above the chart. SPY volume here refers to IEX trades.',
  hint:'After selecting, check the top row and the volume bar beneath the selected candle.',
  feedback:'The selected candle shows prices and IEX trading volume.',
  phases:[
   {kind:'control',control:'[data-mark="cross"]',prompt:'Select the crosshair',hint:'This tool has two intersecting lines.'},
   {kind:'chart',target:'volumePin',point:{bar:'relative',offset:-4,field:'close'},prompt:'Click the marked candle',hint:'Check the date, prices and volume in the row above the chart.'}
  ],
  tf:'D1',sourceRef:'terminal'
 },
 {
  id:'G04',title:'Zoom in on the chart',kind:'zoom',
  control:'#zoomIn',controlMobile:'#zoom15',direction:'in',startZoomMobile:30,startZoomDesktop:60,
  prompt:'Zoom in',
  theory:'Zooming in makes candles larger. Fewer candles of the same timeframe remain on screen.',
  hint:'On desktop click “+”; on mobile tap 15.',
  feedback:'Candles became larger, but the data stayed the same.',
  verify:{visibleCount:'decrease',sameCutoff:true,sameTf:true},
  sourceRef:'terminal'
 },
 {
  id:'G05',title:'Zoom out on the chart',kind:'zoom',
  control:'#zoomOut',controlMobile:'#zoom30',direction:'out',
  prompt:'Zoom out',
  theory:'Zooming out lets you see a wider section of the chart.',
  hint:'On desktop click “−”; on mobile tap 30.',
  feedback:'A wider section of the same history is now visible.',
  verify:{visibleCount:'increase',sameCutoff:true,sameTf:true},
  sourceRef:'terminal'
 },
 {
  id:'G06',title:'Horizontal line',kind:'mark',
  control:'[data-mark="level"]',mark:'level',
  points:[{bar:'relative',offset:-6,field:'close'}],
  prompt:'Select the horizontal line',
  theory:'A horizontal line marks the selected price across the chart.',
  hint:'Click the horizontal line icon on the toolbar.',
  feedback:'You marked a price with a horizontal line. It stays at the same price.',
  phases:[
   {kind:'control',control:'[data-mark="level"]',prompt:'Select the horizontal line',hint:'The horizontal line icon is on the left.'},
   {kind:'chart',target:'markPoint',point:0,prompt:'Click the marked point',hint:'The horizontal line passes through this price.'}
  ],
  sourceRef:'pcl'
 },
 {
  id:'G07',title:'Line through two points',kind:'mark',
  control:'[data-mark="trend"]',mark:'trend',
  points:[{bar:'relative',offset:-11,field:'low'},{bar:'relative',offset:-3,field:'close'}],
  prompt:'Select the angled line',
  theory:'An angled line joins two chart points. Each point has a time and a price.',
  hint:'Click the angled line icon on the toolbar.',
  feedback:'You connected two marked chart points.',
  phases:[
   {kind:'control',control:'[data-mark="trend"]',prompt:'Select the angled line',hint:'The angled line icon is on the left.'},
   {kind:'chart',target:'markPoint',point:0,prompt:'Click the first marked point',hint:'This is the start of the line.'},
   {kind:'chart',target:'markPoint',point:1,prompt:'Click the second marked point',hint:'The terminal will join both points.'}
  ],
  sourceRef:'phases'
 },
 {
  id:'G08',title:'Rectangular area',kind:'mark',
  control:'[data-mark="zone"]',mark:'zone',
  points:[{bar:'relative',offset:-10,field:'high'},{bar:'relative',offset:-5,field:'low'}],
  prompt:'Select the rectangular area',
  theory:'A rectangle highlights a chart section between two dates and two prices.',
  hint:'Click the rectangle icon on the toolbar.',
  feedback:'You highlighted a chart section with a rectangle.',
  phases:[
   {kind:'control',control:'[data-mark="zone"]',prompt:'Select the rectangle',hint:'The rectangle icon is on the left.'},
   {kind:'chart',target:'markPoint',point:0,prompt:'Mark the first corner of the rectangle',hint:'Click the orange point.'},
   {kind:'chart',target:'markPoint',point:1,prompt:'Mark the opposite corner',hint:'The two points define the area boundaries.'}
  ],
  sourceRef:'pcl'
 },
 {
  id:'G09',title:'Undo a drawing',kind:'control',
  control:'#undo',event:'undo',
  prompt:'Undo the last rectangle',
  theory:'The undo button removes the last added drawing element.',
  hint:'Click the undo arrow button.',
  feedback:'The last rectangle was removed. Earlier drawings are preserved.',
  verify:{marksDelta:-1,lastMark:'zone',sameCutoff:true},
  sourceRef:'terminal'
 },
 {
  id:'G10',title:'Return to the crosshair',kind:'control',
  control:'[data-mark="cross"]',event:'tool',
  prompt:'Switch back to the crosshair',
  theory:'The selected tool determines what happens when you click the chart. The crosshair shows bar data; drawing tools create markings.',
  hint:'Click the crosshair icon.',
  feedback:'You can now select a bar again without drawing new lines.',
  verify:{draw:'cross',sameCutoff:true},
  sourceRef:'terminal'
 },
 {
  id:'G11',title:'First indicator',kind:'indicator',
  control:'#fx',indicator:'ma',indicatorControl:'[data-ind="ma"]',enabled:true,period:20,
  prompt:'Open the indicator list',
  theory:'The moving average is calculated using closed-bar prices. MA(20) shows the average of 20 bars.',
  hint:'Click ƒx at the top of the toolbar.',
  feedback:'The MA(20) line appeared on the chart. It is calculated from the revealed history. Next, learn to check its values.',
  phases:[
   {kind:'control',control:'#fx',prompt:'Open the indicator list',hint:'Click ƒx in the toolbar.'},
   {kind:'indicator',control:'[data-ind="ma"]',indicator:'ma',enabled:true,prompt:'Enable the moving average (MA)',hint:'Check the box next to MA.'},
   {kind:'control',control:'#modalClose',prompt:'Close the list and look at the line',hint:'An additional line will appear on the chart.'}
  ],
  verify:{indicator:'ma',enabled:true,sameCutoff:true,sameTf:true},
  sourceRef:'indicatorsInTrading'
 }
];


// V11: actual 09.07.2025 TSLA archive; one sequential 1–5 model.
const nMFixture=c=>c.fixtures.P2;
const nMD={stop:'2025-07-09T11:00',rangeStart:'2025-07-09T12:10',rangeEnd:'2025-07-09T14:05',top1:'2025-07-09T12:50',top2:'2025-07-09T14:05',bottom1:'2025-07-09T12:20',bottom2:'2025-07-09T13:30',b3:'2025-07-09T14:10',b4:'2025-07-09T14:15',b5:'2025-07-09T14:20',target:'2025-07-09T10:15'};
const nMExpectedIndex={[nMD.stop]:55722,[nMD.rangeStart]:55736,[nMD.rangeEnd]:55759,[nMD.top1]:55744,[nMD.top2]:55759,[nMD.bottom1]:55738,[nMD.bottom2]:55752,[nMD.b3]:55760,[nMD.b4]:55761,[nMD.b5]:55762,[nMD.target]:55713};
const nMIndex=(f,d)=>{const i=f?.rows?.findIndex(r=>r[0]===d)??-1;return i<0?null:(f.startM5??f.startIndex)+i};
const nMRow=(f,d)=>f?.rows?.find(r=>r[0]===d);
const nMAt=(c,d)=>nMIndex(nMFixture(c),d)===c.cutoff;
const nMTrace=(c,type,p=()=>true)=>c.trace.some(e=>e.type===type&&p(e));
const nMTouch=(c,k,d)=>c.value(k)===d&&nMTrace(c,'capture',e=>e.key===k&&e.barId===d);
const nMFreeze=(c,e)=>!['buy','sell','close','sltp','advance'].includes(e.type)&&!(e.type==='tf'&&e.tf!=='M5')&&e.type!=='symbol';
const nMNoTrades=c=>!c.positions.length&&!c.journal.length&&!c.trace.some(e=>['buy','sell','close','sltp'].includes(e.type));
const nMResult=ok=>({ok:!!ok,...(!ok?{failedId:'sequence'}:{})});
const nMNear=45;
const nMInit=(c,d,zoom=nMNear)=>({symbol:'TSLA',tf:'M5',fixture:'P2',cutoffIndex:nMIndex(nMFixture(c),d),zoom,mode:'candles'});
const nMCarry=(id,zoom=nMNear)=>({carryFrom:id,symbol:'TSLA',tf:'M5',fixture:'P2',zoom,mode:'candles'});
const nMEq=(a,b)=>Number.isFinite(Number(a))&&Number.isFinite(Number(b))&&Math.abs(Number(a)-Number(b))<1e-6;
const nMReal=(c,d)=>{const f=nMFixture(c),r=nMRow(f,d),b=c.bar('M5',d);return !!(r&&b&&nMIndex(f,d)===nMExpectedIndex[d]&&b.end===nMExpectedIndex[d]&&r.length===b.row.length&&r[0]===b.row[0]&&r.slice(1).every((v,i)=>nMEq(v,b.row[i+1])))};
const nMReady=(c,d)=>nMAt(c,d)&&nMReal(c,d)&&c.tf==='M5'&&nMNoTrades(c);
const nMAll=(c,ids)=>ids.every(id=>nMReal(c,id));
const nMProofRange=c=>{
 const f=nMFixture(c),z=f.range,rr=f.rows.filter(r=>r[0]>=nMD.rangeStart&&r[0]<=nMD.rangeEnd),a=nMRow(f,nMD.top1),b=nMRow(f,nMD.top2),lo1=nMRow(f,nMD.bottom1),lo2=nMRow(f,nMD.bottom2);
 return !!(z&&rr.length===24&&z.start===nMD.rangeStart&&z.end===nMD.rangeEnd&&nMEq(Math.min(...rr.map(r=>r[3])),293.94)&&nMEq(Math.max(...rr.map(r=>r[2])),296.14)&&nMEq(z.low,293.94)&&nMEq(z.high,296.14)&&a&&b&&nMEq(a[2],296.14)&&nMEq(b[2],296.14)&&lo1&&lo2&&nMEq(lo1[3],294.40)&&nMEq(lo2[3],293.94)&&nMAll(c,[nMD.stop,nMD.rangeStart,nMD.rangeEnd,nMD.top1,nMD.top2,nMD.bottom1,nMD.bottom2])&&nMEq(nMRow(f,nMD.stop)[3],293.57))
};
const nMAnn=(c,upto=5,levels=false)=>{
 const f=nMFixture(c),ret=[],visible=d=>c.view.some(b=>b.row[0]===d)&&nMIndex(f,d)<=c.cutoff;
 const point=(d,col,label,color)=>{const r=nMRow(f,d);if(visible(d)&&r)ret.push({kind:'point',date:d,price:r[col],label,color})};
 const z=f.range;if(upto>=2&&visible(z.start)&&visible(z.end))ret.push({kind:'zone',start:z.start,end:z.end,low:z.low,high:z.high,label:'2 · Range'});
 if(upto>=1)point(nMD.stop,3,'1 · Stopping');
 if(upto>=2){for(const d of [nMD.top1,nMD.top2])point(d,2,'');for(const d of [nMD.bottom1,nMD.bottom2])point(d,3,'')}
 if(upto>=3)point(nMD.b3,2,'3 · Breakout');
 if(upto>=4)point(nMD.b4,3,'4 · Retest');
 if(upto>=5)point(nMD.b5,2,'5 · Continuation');
 if(levels&&visible(nMD.b5)){ret.push({kind:'level',date:nMD.b5,price:296.01,label:'SL 296.01',color:'#a84d41'},{kind:'level',date:nMD.b5,price:296.74,label:'Entry 296.74',color:'#176f91'})}
 return ret
};
const nMStageAllow=(c,e,end,n=1)=>e.type==='advance'?e.n===n&&e.to===nMIndex(nMFixture(c),end)&&c.cutoff===e.to-1:nMFreeze(c,e);
const nMAct=(key,prompt,hint,target,done)=>({key,prompt,hint,kind:'action',target,teach:true,done});
const nMCap=(key,field,date,prompt,hint)=>({key,prompt,hint,kind:'capture',field,expected:date,target:date,teach:true,done:c=>nMTouch(c,field,date)});
const nMAsk=(key,field,expected,prompt,hint,choices,feedback)=>({key,kind:'field',field,expected,prompt,hint,options:choices.map(([value,label])=>({value:String(value),label})),feedback,teach:false,done:c=>String(c.value(field))===String(expected)});
const nMStageTrace=(c,d)=>nMTrace(c,'advance',e=>e.n===1&&e.from===nMIndex(nMFixture(c),d)-1&&e.to===nMIndex(nMFixture(c),d));
const nMPlan=(c)=>{
 const f=nMFixture(c),E=296.74,S=296.01,T=298.93,pivot=nMRow(f,nMD.b4),qty=1000/E,dist=E-S,gain=T-E,feeRate=.001,fees=qty*(E+S)*feeRate,loss=qty*dist+fees;
 if(!(pivot&&nMEq(pivot[3],296.05)&&S<pivot[3]&&S<E&&T>E&&nMEq(gain,3*dist)&&loss>4&&loss<=5&&nMReal(c,nMD.target)&&nMEq(nMRow(f,nMD.target)[2],T)&&nMEq(nMRow(f,nMD.b5)[4],E)))return null;
 return {id:'P2',symbol:'TSLA',tf:'M5',frame:'M5',side:'long',E,S,T,budget:5,budgets:[4,5],cutoff:55762,stageEvidence:[nMD.stop,nMD.rangeEnd,nMD.b3,nMD.b4,nMD.b5],pivot4:nMD.b4,zoneId:f.targetZone??'target-298.93',version:'v11-ru-1',riskConfirmed:true,riskDistance:dist,rewardDistance:gain,ratio:gain/dist,plannedLoss:loss,feesAtStop:fees,quantity:qty,notional:1000}
};
Object.assign(configs,{
 T17:{
  title:'Five stages of one model',theory:'Stopping, range, breakout, retest and continuation: the author follows this exact sequence. After the breakout, wait for a pullback and continuation.',
  task:'Recall the final check on the author’s diagram.',feedback:'Now let us examine the five stages on the TSLA chart.',
  init(c){return nMInit(c,nMD.rangeEnd)},scheme:(c,point)=>MIDDLE_SCHEME(c,point),allow:nMFreeze,
  validate(c){return nMResult(nMReady(c,nMD.rangeEnd)&&nMTrace(c,'scheme',e=>e.id==='wyckoffScheme5'))}
 },
 T18:{
  title:'Stopping and range on TSLA',theory:'On a separate practice account, we will examine five stages from stopping to continuation. On July 9, 2025, TSLA on M5 stopped at 11:00 before a separate range from 12:10 to 14:05. Two returns to each boundary help identify the range.',
  task:'Mark the stopping point. Look at the range and four touches.',feedback:'Stopping at 293.57; range 293.94–296.14, with separate approaches to both boundaries. Do not open a trade before the breakout.',
  init(c){return nMInit(c,nMD.rangeEnd)},allow:nMFreeze,annotations:c=>nMAnn(c,2),
  validate(c){return nMResult(nMReady(c,nMD.rangeEnd)&&nMTouch(c,'stopEvent',nMD.stop)&&nMProofRange(c))}
 },
 T19:{
  title:'Range breakout',theory:'After stopping and forming a range, wait for a candle to close above the upper boundary. Then check for a return to that boundary.',
  task:'Reveal the next candle. Mark the breakout.',feedback:'14:10 closed at 296.49 above 296.14. Now wait for a retest.',
  init(c){return nMCarry('T18')},allow(c,e){return nMStageAllow(c,e,nMD.b3)},annotations:c=>nMAnn(c,3),
  validate(c){const f=nMFixture(c),r=nMRow(f,nMD.b3);return nMResult(nMReady(c,nMD.b3)&&nMStageTrace(c,nMD.b3)&&nMTouch(c,'breakId',nMD.b3)&&nMEq(r[4],296.49)&&r[4]>296.14)}
 },
 T20:{
  title:'Retest and continuation',theory:'After a breakout, the retest may briefly enter the previous range. Check whether price returns above the boundary and resumes rising; only then evaluate the plan.',
  task:'Reveal the retest and continuation one candle at a time, without looking ahead.',feedback:'14:15 low 296.05, close 296.30 above the boundary. 14:20 close 296.74. You can prepare a long trade plan.',
  init(c){return nMCarry('T19')},annotations:c=>nMAnn(c,5),
  allow(c,e){return c.cutoff<nMExpectedIndex[nMD.b4]?nMStageAllow(c,e,nMD.b4):c.cutoff<nMExpectedIndex[nMD.b5]?nMStageAllow(c,e,nMD.b5):nMFreeze(c,e)},
  validate(c){const f=nMFixture(c),a=nMRow(f,nMD.b4),b=nMRow(f,nMD.b5);return nMResult(nMReady(c,nMD.b5)&&nMTouch(c,'pivot4',nMD.b4)&&nMStageTrace(c,nMD.b4)&&nMStageTrace(c,nMD.b5)&&nMReal(c,nMD.b4)&&nMEq(a[3],296.05)&&nMEq(a[4],296.30)&&a[4]>296.14&&nMEq(b[4],296.74)&&b[4]>a[4]&&c.value('direction')==='PLAN_LONG')}
 },
 T21:{
  title:'Protective stop below the retest',theory:'For a long trade, place the protective stop below the pullback low. Beyond this boundary, the long trade idea is no longer valid.',
  task:'Choose a protective stop for the revealed setup.',feedback:'The 296.01 stop is below the 296.05 pullback low.',
  init(c){return nMCarry('T20')},allow:nMFreeze,annotations(c){const f=nMFixture(c),a=nMAnn(c,5);a.push({kind:'level',date:nMD.b4,price:296.05,label:'Low 4'});return a},
  validate(c){const prior=c.sessions.T20;if(!nMReady(c,nMD.b5)||!prior||prior.form?.pivot4!==nMD.b4||Number(c.value('stopId'))!==296.01)return nMResult(false);c.s.protection={symbol:'TSLA',tf:'M5',pivot4:nMD.b4,S:296.01,cutoff:c.cutoff};return nMResult(true)}
 },
 T22:{
  title:'Target and acceptable risk',theory:'For a long trade, look for the nearest opposing zone. The target must be at least three times the distance to the stop. Calculate the acceptable monetary loss including fees for both sides.',
  task:'Choose the nearest target and an acceptable risk limit.',feedback:'Target 298.93, stop distance 0.73, target distance 2.19 (exactly 3R). Planned loss including fees is USD 4.46: a USD 5 limit is sufficient. Now you can practise execution.',
  init(c){return nMCarry('T21',60)},allow:nMFreeze,
  annotations(c){const f=nMFixture(c),a=nMAnn(c,5,true);if(c.view.some(v=>v.row[0]===nMD.target))a.push({kind:'level',date:nMD.target,price:298.93,label:'Nearest target 298.93'});return a},
  validate(c){const p=nMPlan(c),prior=c.sessions.T21?.protection;if(!nMReady(c,nMD.b5)||!p||prior?.S!==296.01||!nMReal(c,nMD.target)||Number(c.value('targetId'))!==298.93||Number(c.value('budget'))!==5)return nMResult(false);c.s.plan=p;return nMResult(true)}
 }
});
Object.assign(MIDDLE_GUIDES,{
 T17:c=>[mgScheme('n17-scheme','wyckoffScheme5','Recall stage five: continuation','After the breakout and retest, the movement resumed. We will start a separate practice account for TSLA. SPY trades will remain in the journal.')],
 T18:c=>[nMCap('n18-stop','stopEvent',nMD.stop,'Mark the stopping point at 11:00','TSLA is now on a separate practice account. After the low of 293.57, price approached each boundary of the 293.94–296.14 range twice.')],
 T19:c=>[nMAct('n19-reveal','Reveal the next candle','Click +1. Check whether the candle closes above the upper boundary.','#next1',q=>nMAt(q,nMD.b3)&&nMStageTrace(q,nMD.b3)),nMCap('n19-break','breakId',nMD.b3,'Mark the actual breakout','At 14:10 price closed at 296.49, above 296.14. Next stage: return to the boundary.')],
 T20:c=>[nMAct('n20-reveal4','Check the return to the boundary','Click +1 and compare the 14:15 low and close with the 296.14 boundary.','#next1',q=>nMAt(q,nMD.b4)&&nMStageTrace(q,nMD.b4)),nMCap('n20-pivot','pivot4',nMD.b4,'Mark the retest low','Low 296.05, close 296.30 above the previous boundary. Now check whether the rise continues.'),nMAct('n20-reveal5','Reveal the next candle','Click +1. Compare the 14:20 close with the price before the pullback.','#next1',q=>nMAt(q,nMD.b5)&&nMStageTrace(q,nMD.b5)),nMAsk('n20-direction','direction','PLAN_LONG','Which plan can you evaluate now?','After the retest, price closed at 296.74. Let us plan a trade.',[['PLAN_LONG','Long plan'],['PLAN_SHORT','Short plan'],['WAIT','No direction']],'The rise has resumed. Evaluate the stop, target and risk before opening a position.')],
 T21:c=>[nMAsk('n21-stop','stopId','296.01','Where should you place the protective stop?','Retest low: 296.05. Choose a long stop below it.',[['296.01','296.01 USD'],['296.05','296.05 USD']],'296.01 is below the 296.05 low. Actual execution may differ.')],
 T22:c=>[nMAsk('n22-target','targetId','298.93','Where is the nearest long target?','Entry 296.74. Find the nearest previous high on the expanded chart.',[['296.14','296.14 USD'],['298.93','298.93 USD']],'The visible previous high is at 298.93. Target distance 2.19, stop distance 0.73: exactly 3R.'),nMAsk('n22-budget','budget','5','Which loss limit covers the trade risk?','Stop distance 0.73, target distance 2.19 per share (1:3). For a USD 1,000 purchase, the risk including fees is USD 4.46.',[['4','4 USD'],['5','5 USD']],'A USD 5 limit covers USD 4.46; USD 4 does not. The plan is ready for practice execution.')]
});
delete LATE_GUIDES.T21;delete LATE_GUIDES.T22;


// Directly transpiled existing author model; input data unchanged.
const OrderModel=(()=>{const exports={};"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TRAINING_BOOK = void 0;
exports.executeOrder = executeOrder;
exports.TRAINING_BOOK = {
    asks: [{ price: 10010, quantity: 4 }, { price: 10020, quantity: 6 }, { price: 10030, quantity: 10 }],
    bids: [{ price: 9990, quantity: 5 }, { price: 9980, quantity: 9 }, { price: 9970, quantity: 6 }]
};
function executeOrder(book, request) {
    if (!Number.isSafeInteger(request.quantity) || request.quantity <= 0)
        throw new RangeError('Invalid order quantity');
    if (request.type === 'limit' && (!Number.isSafeInteger(request.limitPrice) || request.limitPrice <= 0))
        throw new RangeError('Invalid limit price');
    const normalize = (rows, ascending) => {
        const grouped = new Map();
        for (const l of rows)
            if (Number.isSafeInteger(l.price) && l.price > 0 && Number.isSafeInteger(l.quantity) && l.quantity > 0)
                grouped.set(l.price, (grouped.get(l.price) ?? 0) + l.quantity);
        return Array.from(grouped, ([price, quantity]) => ({ price, quantity })).sort((a, b) => ascending ? a.price - b.price : b.price - a.price);
    };
    const asks = normalize(book.asks, true), bids = normalize(book.bids, false);
    const levels = request.side === 'buy' ? asks : bids;
    const bestPrice = levels[0]?.price ?? null;
    const fills = [];
    let remaining = request.quantity, cost = 0;
    for (const level of levels) {
        if (!remaining)
            break;
        if (request.type === 'limit' && (request.side === 'buy' ? level.price > request.limitPrice : level.price < request.limitPrice))
            break;
        const quantity = Math.min(remaining, level.quantity);
        fills.push({ price: level.price, quantity });
        remaining -= quantity;
        cost += level.price * quantity;
    }
    const filled = request.quantity - remaining, averagePrice = filled ? cost / filled : null;
    const slippage = averagePrice !== null && bestPrice !== null ? (request.side === 'buy' ? averagePrice - bestPrice : bestPrice - averagePrice) : null;
    const resting = request.type === 'limit' ? remaining : 0;
    const limitPrice = request.type === 'limit' ? request.limitPrice : null;
    const consume = (rows) => rows.map(l => ({ price: l.price, quantity: l.quantity - (fills.find(f => f.price === l.price)?.quantity ?? 0) })).filter(l => l.quantity > 0);
    const rest = (rows, ascending) => normalize(resting && limitPrice !== null ? [...rows, { price: limitPrice, quantity: resting }] : rows, ascending);
    const afterBook = request.side === 'buy' ? { asks: consume(asks), bids: rest(bids, false) } : { asks: rest(asks, true), bids: consume(bids) };
    return { side: request.side, type: request.type, requested: request.quantity, fills, filled, remaining, resting, limitPrice, afterBook, averagePrice, bestPrice, slippage,
        status: remaining === 0 ? 'filled' : filled > 0 ? 'partial' : resting > 0 ? 'resting' : 'unfilled' };
}

;return exports})();
const PendingModel=(()=>{const exports={};"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ticks = exports.chart = exports.scenarios = exports.quantity = exports.cap = exports.trigger = exports.limitPrice = exports.orders = void 0;
exports.pendingState = pendingState;
exports.xAt = xAt;
exports.yAt = yAt;
exports.quotePath = quotePath;
exports.orders = ['limit', 'stop', 'stopLimit'];
exports.limitPrice = 98, exports.trigger = 102, exports.cap = 103, exports.quantity = 1;
exports.scenarios = [
    { id: 'A', quotes: [100, 101, 105, 104, 103, 100, 98] },
    { id: 'B', quotes: [100, 101, 105, 106, 104, 107, 108] }
];
/** Discrete displayed Ask quotes, no interpolation across gaps; one unit of
 * liquidity is available at each quote. Buy Stop becomes a market order;
 * Buy Stop Limit becomes a limit order at cap once the trigger is observed. */
function pendingState(order, quotes, through) {
    let status = order === 'limit' ? 'waitingLimit' : 'waitingTrigger';
    let activationStep = null, activationPrice = null, fillStep = null, fillPrice = null;
    for (let i = 0; i <= Math.min(through, quotes.length - 1); i++) {
        const ask = quotes[i];
        if (!Number.isFinite(ask) || ask <= 0)
            throw new RangeError('Invalid Ask quote');
        if (status === 'waitingTrigger' && ask >= exports.trigger) {
            activationStep = i;
            activationPrice = ask;
            status = order === 'stop' ? 'executed' : 'activatedLimit';
        }
        if (status === 'waitingLimit' && ask <= exports.limitPrice || status === 'activatedLimit' && ask <= exports.cap)
            status = 'executed';
        if (status === 'executed') {
            fillStep = i;
            fillPrice = ask;
            break;
        }
    }
    return { status, activationStep, activationPrice, fillStep, fillPrice };
}
exports.chart = { left: 12, right: 304, top: 12, bottom: 152, min: 96, max: 110 };
exports.ticks = [96, 100, 104, 108];
function xAt(index) { return exports.chart.left + (exports.chart.right - exports.chart.left) * index / (exports.scenarios[0].quotes.length - 1); }
function yAt(price) { return exports.chart.bottom - (price - exports.chart.min) * (exports.chart.bottom - exports.chart.top) / (exports.chart.max - exports.chart.min); }
function quotePath(quotes, through) { return quotes.slice(0, through + 1).map((ask, i) => xAt(i) + ',' + yAt(ask)).join(' '); }

;return exports})();
const ORDER_IMAGES=["./img/img-b0b18f295b6e43662ba9.webp", "./img/img-d2e7e99f0b2a811fbb88.webp"];
const ORDER_TOPICS=[
 {id:'O01',title:'Order book: Bid, Ask and spread',theory:'The order book shows available limit buy and sell orders. Bid is the best buy price, Ask is the best sell price. The difference is the spread. Last shows the price of the latest trade.',task:'Examine the author’s order book example.'},
 {id:'O02',title:'Market orders and matching',theory:'A market order executes at available opposing prices. If there is insufficient volume at the best price, the remainder may execute at the next price.',task:'Buy 8 units in the illustrative order book from the author’s practice material.'},
 {id:'O03',title:'Limit order and unfilled quantity',theory:'Buy Limit sets the maximum buy price, while Sell Limit sets the minimum sell price. The matching part may execute immediately, and the unfilled part remains in the order book until opposing volume becomes available.',task:'Set a price limit and compare execution.'},
 {id:'O04',title:'Stop and stop-limit orders',theory:'A stop order first waits for the trigger condition. A Buy Stop above the current price becomes a market order when triggered. A Sell Stop below the current price becomes a market sell order when triggered. A Buy Stop Limit creates a limit order and may remain unfilled.',task:'Compare two orders using the same illustrative quotes from the author’s practice material.'}
];
const orderFreeze=(c,e)=>!['buy','sell','close','sltp','advance'].includes(e.type);
const orderAction=(key,prompt,hint,target,feedback)=>({key,kind:'action',target:'#'+target,prompt,hint,teach:true,feedback,done:c=>c.trace.some(e=>e.type==='scheme'&&e.id===target)});
const orderSvg=(body,w=520,h=320)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"><rect width="'+w+'" height="'+h+'" fill="#ffffff"/>'+body+'</svg>');
const oEsc=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const oFmt=(x,d=2)=>Number(x/100).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const oText=(x,y,t,size=19,color='#193b50',weight=600,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'" text-anchor="'+anchor+'">'+oEsc(t)+'</text>';
const oBox=(x,y,w,h,fill='#eff7fc',stroke='#c4dceb')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="'+fill+'" stroke="'+stroke+'"/>';
const oImage=(img,w,h,view,hot)=>({src:img,width:w,height:h,viewBox:view,hotspot:hot});
const oSpot=(id,x,y,w,h,label)=>({id,x,y,w,h,label});
const oIsSmall=()=>innerWidth<1000;
function oBook(c,p){
 const res=c.s.orderResult,book=res?res.afterBook:OrderModel.TRAINING_BOOK,limit=c.step.id==='O03',chosen=c.s.limitPrice===10010;
 let body=oText(20,26,'Practice order book · '+(res?'after order':'before order'),19);
 body+=oText(20,52,'Sell orders (Ask)',16,'#ac493d');
 const askRows=book.asks.slice().reverse(),bidRows=book.bids;
 for(let i=0;i<3;i++){const a=askRows[i],b=bidRows[i];if(a){body+=oBox(20,62+i*30,220,26,'#fbedeb','#ebc7c2')+oText(35,81+i*30,oFmt(a.price),18,'#983f34')+oText(220,81+i*30,a.quantity+' units',17,'#983f34',600,'end')}
 if(b){body+=oBox(280,62+i*30,220,26,'#edf7f2','#cfebde')+oText(295,81+i*30,oFmt(b.price),18,'#236f55')+oText(480,81+i*30,b.quantity+' units',17,'#236f55',600,'end')}}
 body+=oText(280,52,'Buy orders (Bid)',16,'#287a5b');
 body+=oBox(20,163,480,48,'#eef7fc','#c4dceb')+oText(32,182,(limit?'Buy Limit · 8 units':'Market Buy · 8 units'),17);
 body+=oText(32,201,limit?(chosen?'Limit USD 100.10':'Select price USD 100.10'):'Execution at available prices',14,'#497286');
 body+=oBox(352,171,139,32,res?'#dcece4':'#2f835f',res?'#8cb7a4':'#2f835f')+oText(421,193,res?(res.resting?'Partially filled':'Filled'):'Buy 8',res?.resting?13:16,res?'#22684b':'#ffffff',700,'middle');
 if(res){let y=235;for(const f of res.fills){body+=oText(20,y,f.quantity+' units × '+oFmt(f.price)+' USD',17,'#1d566f');y+=23}
 let result=res.resting?'In order book: '+res.resting+' × '+oFmt(res.limitPrice):'Average price '+oFmt(res.averagePrice)+' USD';body+=oText(270,235,result,16,'#1d566f');if(!res.resting)body+=oText(270,258,'Slippage '+oFmt(res.slippage)+' USD/unit',15,'#a65d11');body+=oText(20,298,'Filled '+res.filled+' of '+res.requested+' · No fees (practice model)',15,'#577789')}
 else body+=oText(20,298,'Practice order book',15,'#577789');
 const hot=p==='orderSchemeLimitPrice'?oSpot(p,20,122,220,26,'Price 100.10'):oSpot(p,352,171,139,32,'Buy 8');
 // TRAINING_BOOK has three asks sorted reverse above; row3 is lowest ask 100.10
 return oImage(orderSvg(body),520,320,[0,0,520,320],hot);
}
function oPending(c,p){
 const scenario=PendingModel.scenarios.find(x=>x.id==='B'),quotes=scenario.quotes,through=c.s.pendingThrough??0,order=c.s.pendingOrder||'stop',state=PendingModel.pendingState(order,quotes,through);
 if(oIsSmall()){
  const W=320,H=268,x=i=>18+i*37,y=v=>154-(v-96)*7.7;
  let body=oText(10,18,'Practice Ask · Scenario B',15)+oText(10,37,'Current: '+quotes[through]+' USD',16,'#176a95',700);
  for(const k of [100,102,103,105,108]){if(k===103&&order==='stop')continue;const yy=y(k),isKey=k===102||k===103,c=k===102?'#a36512':k===103?'#438dad':'#e3edf4';body+='<line x1="18" x2="242" y1="'+yy+'" y2="'+yy+'" stroke="'+c+'" stroke-dasharray="'+(isKey?'4 3':'none')+'"/>';if(isKey){const t=k===102?"Trigger":"Limit",ly=order==='stop'?yy+4:k===102?yy+10:yy-5;body+='<path d="M242 '+yy+'L246 '+(ly-3)+'" stroke="'+c+'" fill="none"/>'+oText(248,ly,t+' '+k,10,c,700)}else if(k!==105)body+=oText(248,yy+4,k,10,'#587687');}
  body+='<polyline points="'+quotes.slice(0,through+1).map((v,i)=>x(i)+','+y(v)).join(' ')+'" stroke="#1579a7" stroke-width="3" fill="none"/>';
  for(let i=0;i<=through;i++) body+='<circle cx="'+x(i)+'" cy="'+y(quotes[i])+'" r="4.5" fill="#1579a7"/>'+oText(x(i),y(quotes[i])-8,quotes[i],12,'#193b50',700,'middle');
  body+=oText(10,173,order==='stop'?'Buy Stop · trigger 102':'Buy Stop Limit · trigger 102, limit 103',14);
  if(state.status==='executed')body+=oText(10,193,'Filled at '+state.fillPrice,15,'#287654',700);
  else if(state.status==='activatedLimit')body+=oText(10,193,'Limit activated. Not filled.',14,'#a36512',700);
  else body+=oText(10,193,'Waiting for trigger',15,'#a36512',700);
  const label=p==='orderSchemeBuyStopLimit'?'Buy Stop Limit':p==='orderSchemeRest'?'Remaining quotes':'Next Ask';
  if(p==='orderSchemePendingReview')body+=oText(10,216,'After activation, all Ask prices are above USD 103.',13,'#31576b');
  else body+=oBox(10,207,300,39,'#2a7a9d','#2a7a9d')+oText(160,232,label,15,'white',700,'middle');
  return oImage(orderSvg(body,W,H),W,H,[0,0,W,H],oSpot(p,10,207,300,39,label));
 }
 let body=oText(20,26,'Practice Ask · Scenario B',20)+oText(20,50,'Current: '+quotes[through]+' USD',20,'#176a95',700);
 const x=i=>35+i*64,y=v=>214-(v-96)*10;
 for(const k of [100,102,103,105,108]){if(k===103&&order==='stop')continue;const yy=y(k),isKey=k===102||k===103,c=k===102?'#a36512':k===103?'#438dad':'#e3edf4';body+='<line x1="35" x2="432" y1="'+yy+'" y2="'+yy+'" stroke="'+c+'" stroke-dasharray="'+(isKey?'5 3':'none')+'"/>';if(isKey){const t=k===102?"Trigger":"Limit",ly=order==='stop'?yy+5:k===102?yy+10:yy-5;body+='<path d="M432 '+yy+'L437 '+(ly-4)+'" stroke="'+c+'" fill="none"/>'+oText(439,ly,t+' '+k,12,c,700)}else if(k!==105)body+=oText(439,yy+5,k,13,'#587687');}
 let pts=quotes.slice(0,through+1).map((v,i)=>x(i)+','+y(v)).join(' ');body+='<polyline points="'+pts+'" stroke="#1579a7" stroke-width="3" fill="none"/>';
 for(let i=0;i<=through;i++)body+='<circle cx="'+x(i)+'" cy="'+y(quotes[i])+'" r="6" fill="#1579a7"/>'+oText(x(i),y(quotes[i])-10,quotes[i],16,'#193b50',700,'middle');
 let activeState=order==='stop'?'Buy Stop · trigger 102':'Buy Stop Limit · trigger 102, limit 103';
 let stateText=state.status==='executed'?'Filled at '+state.fillPrice:state.status==='activatedLimit'?'Limit activated. Not filled.':'Waiting for trigger';
 body+=oText(20,240,activeState,17)+oText(20,264,stateText,17,state.status==='executed'?'#287654':'#a36512');
 const label=p==='orderSchemeBuyStopLimit'?'Buy Stop Limit':p==='orderSchemeRest'?'Remaining quotes':'Next Ask';
 if(p!=='orderSchemePendingReview')body+=oBox(20,274,480,35,'#2a7a9d','#2a7a9d')+oText(260,298,label,18,'white',700,'middle');
 else body+=oText(20,294,'No Ask after activation was ≤ USD 103.',15,'#31576b');
 return oImage(orderSvg(body),520,320,[0,0,520,320],oSpot(p,20,274,480,35,label))
}
// Post-execution observation is based only on the stored author model result.
const orderReview=(key,field,prompt,hint,expected,choices,feedback)=>({
 key,kind:'field',field,prompt,hint,expected,options:choices.map(([value,label])=>({value:String(value),label})),teach:false,feedback,skipExplain:feedback,
 done:c=>!!c.s.orderResult&&String(c.value(field))===String(expected(c))
});
function oBookReview(c){
 const r=c.s.orderResult;if(!r)return null;
 // Desktop retains the original full executed book. On narrow screens the
 // exact same result and post-execution levels are redrawn at readable size.
 if(!oIsSmall())return {...oBook(c,'orderSchemeReview'),readOnly:true};
 const book=r.afterBook,limit=c.step.id==='O03',W=320,H=286;
 let body=oText(12,21,'Order book after order',17,'#193b50',700)+oText(12,42,'Ask · sell',14,'#983f34')+oText(172,42,'Bid · buy',14,'#236f55');
 const asks=book.asks.slice().reverse(),bids=book.bids;
 for(let i=0;i<3;i++){
  const a=asks[i],b=bids[i],y=49+i*23;
  if(a)body+=oBox(12,y,144,20,'#fbedeb','#ebc7c2')+oText(19,y+15,oFmt(a.price),14,'#983f34')+oText(149,y+15,a.quantity+' units',13,'#983f34',600,'end');
  if(b)body+=oBox(172,y,136,20,'#edf7f2','#cfebde')+oText(179,y+15,oFmt(b.price),14,'#236f55')+oText(302,y+15,b.quantity+' units',13,'#236f55',600,'end');
 }
 body+=oBox(12,123,296,44,'#eef7fc','#c4dceb')+oText(22,140,limit?'Buy Limit · 8 units':'Market Buy · 8 units',16)+oText(22,157,'Filled '+r.filled+' of '+r.requested,16,'#22684b',700);
 let y=188;for(const f of r.fills){body+=oText(20,y,f.quantity+' units × '+oFmt(f.price)+' USD',16,'#1d566f');y+=21}
 if(limit){body+=oText(20,234,'Unfilled in order book: '+r.resting+' units',16,'#1d566f',700)+oText(20,254,'Limit '+oFmt(r.limitPrice)+' USD',15,'#1d566f')}
 else{body+=oText(20,234,'Average price '+oFmt(r.averagePrice)+' USD',16,'#1d566f',700)+oText(20,254,'Slippage '+oFmt(r.slippage)+' USD/unit',14,'#a65d11')}
 body+=oText(12,277,'Illustrative model · No fees',13,'#577789');
 return {...oImage(orderSvg(body,W,H),W,H,[0,0,W,H],oSpot('orderSchemeReview',0,0,1,1,'Review execution')),readOnly:true}
}
const orderGuides={
 O01:c=>[
  orderAction('ask','Click the best sell price (Ask)','45 units are offered at 1,440. This is the first opposing price for a market buy.','orderSchemeAsk','The best available Ask price is 1,440.'),
  orderAction('bid','Click the best buy price (Bid)','10 units are wanted at 1,430. The last trade price here is also 1,430.','orderSchemeBid','Spread = 1,440 − 1,430 = 10. Last shows the latest trade price.')
 ],
 O02:c=>[orderAction('marketBuy','Submit Market Buy for 8 units','Only 4 are available at the best price. Buy 8 units against the existing sell orders.','orderSchemeMarket','4 filled at 100.10 and 4 at 100.20. View the result.'),orderReview('marketAverage','marketAverage','At what average price were 8 units bought?','Look at the two execution rows and the average price in the model.',q=>String(q.s.orderResult?.averagePrice??''),[[10010,'100.10 USD'],[10015,'100.15 USD'],[10020,'100.20 USD']],'4 at 100.10 and 4 at 100.20: average 100.15, slippage USD 0.05 per unit.')],
 O03:c=>[
  orderAction('limitPrice','Click 100.10 in Ask','Buy Limit: you cannot buy above the specified price.','orderSchemeLimitPrice','You selected a limit price of USD 100.10.'),
  orderAction('limitBuy','Click “Buy 8”','In the initial order book, only 4 units are available at the limit.','orderSchemeLimitBuy','4 units bought at 100.10. View the result.'),
  orderReview('limitRest','limitRest','How many units remain in our order?','Limit 100.10: buying above this price is not allowed. Look at the executed quantity and the remainder.',q=>String(q.s.orderResult?.resting??''),[[0,'0 units'],[4,'4 units'],[8,'8 units']],'4 of 8 filled; the remaining 4 stay as a limit order at 100.10.')
 ],
 O04:c=>[
  orderAction('stopSchema','Click Buy Stop on the author’s diagram','Buy Stop and Sell Limit are above price. Sell Stop and Buy Limit are below. Stop triggers an order; limit restricts the price.','orderSchemeStop','Stop waits for its trigger; once activated, it becomes a market order.'),
  orderAction('stop1','Reveal the next Ask','Buy Stop triggers when Ask reaches 102 or higher. Ask is currently 100.','orderSchemeStop1','Ask 101: trigger not reached.'),
  orderAction('stop2','Reveal another Ask','Compare the next seller price with the 102 threshold. A market order executes at the available price.','orderSchemeStop2','Ask 105: stop is triggered and the buy is filled at 105, not 102.'),
  orderAction('stopLimit','Repeat with Buy Stop Limit','The threshold is still 102. Once triggered, buying is possible only at 103 or lower.','orderSchemeBuyStopLimit','New order conditions: trigger 102, price limit 103.'),

  orderAction('limit2','Reveal the next Ask','As before, Ask 101 is below 102. What happens if it jumps above the 103 limit?','orderSchemePending2','Ask 105 triggered the order. The buy is not filled: 105 is above the 103 limit.'),
  orderAction('rest','Show the remaining quotes','Check for an opposing price at 103 or lower.','orderSchemeRest','In scenario B no subsequent Ask reached the limit. The order remained unfilled.'),
  {key:'stopLimitReview',kind:'field',field:'stopLimitReview',prompt:'Was the Buy Stop Limit filled?',hint:'Compare quotations after activation with the USD 103 limit.',expected:c=>c.s.stopLimitResult?.fillPrice===null?'no':'yes',options:[{value:'yes',label:'Yes, filled at USD 105'},{value:'no',label:'No, the order was triggered but not filled'}],teach:false,feedback:'The 102 trigger activated the limit order, but no subsequent Ask reached USD 103 or lower. No buy took place.',skipExplain:'The 102 trigger activated the limit order, but no subsequent Ask reached USD 103 or lower. No buy took place.',done:c=>!!c.s.stopLimitResult&&String(c.value('stopLimitReview'))===(c.s.stopLimitResult.fillPrice===null?'no':'yes')}
 ]
};
for(const o of ORDER_TOPICS){
 configs[o.id]={title:o.title,theory:o.theory,task:o.task,init(c){return{cutoffIndex:c.H.frames.D1.find(r=>r.row[0]==='2018-06-25').end,tf:'D1',mode:'candles',zoom:innerWidth<1000?15:60}},
 allow:orderFreeze,feedback:o.id==='O04'?'Subsequent Ask prices did not return to USD 103 or lower. Stop Limit was triggered but not filled. The practice account did not change.':'You completed the author’s practice model. It does not alter real quotations or practice trades in the terminal.',
 scheme(c,p){
 if(o.id==='O01'){
 const view=oIsSmall()?[640,225,1640,1210]:[0,135,2948,1450];
 return oImage(ORDER_IMAGES[0],2948,1658,view,p==='orderSchemeAsk'?oSpot(p,1320,819,840,79,'Ask 1 440'):oSpot(p,708,900,910,82,'Bid 1 430'))
 }
 if(o.id==='O02'||o.id==='O03')return oBook(c,p);
 if(p==='orderSchemeStop')return oImage(ORDER_IMAGES[1],1600,770,oIsSmall()?[275,35,1080,580]:[0,0,1600,770],oSpot(p,286,44,1000,78,'Buy Stop'));
 return oPending(c,p)
 },
 onEvent(c,e){
 if(e.type!=='scheme')return;const k=e.id;
 if(k==='orderSchemeMarket')c.s.orderResult=OrderModel.executeOrder(OrderModel.TRAINING_BOOK,{side:'buy',type:'market',quantity:8});
 if(k==='orderSchemeLimitPrice')c.s.limitPrice=10010;
 if(k==='orderSchemeLimitBuy'&&c.s.limitPrice===10010)c.s.orderResult=OrderModel.executeOrder(OrderModel.TRAINING_BOOK,{side:'buy',type:'limit',quantity:8,limitPrice:c.s.limitPrice});
 if(k==='orderSchemeStop'){c.s.pendingOrder='stop';c.s.pendingThrough=0;}
 if(['orderSchemeStop1','orderSchemeStop2','orderSchemePending1','orderSchemePending2'].includes(k))c.s.pendingThrough=(c.s.pendingThrough||0)+1;
 if(k==='orderSchemeStop2')c.s.stopResult=PendingModel.pendingState('stop',PendingModel.scenarios[1].quotes,c.s.pendingThrough);
 if(k==='orderSchemeBuyStopLimit'){c.s.pendingOrder='stopLimit';c.s.pendingThrough=1;}
 if(k==='orderSchemeRest'){c.s.pendingThrough=PendingModel.scenarios[1].quotes.length-1;c.s.stopLimitResult=PendingModel.pendingState('stopLimit',PendingModel.scenarios[1].quotes,c.s.pendingThrough)}
 },
 validate(c){const q=c.s.orderResult,all=orderGuides[o.id](c).every(m=>m.done(c));let ok=all&&!c.positions.length&&!c.journal.length;
 if(o.id==='O02')ok&&=q?.filled===8&&q?.fills?.[0]?.quantity===4&&q?.fills?.[1]?.quantity===4&&q?.averagePrice===10015&&q?.slippage===5;
 if(o.id==='O03')ok&&=q?.filled===4&&q?.remaining===4&&q?.resting===4&&q?.afterBook?.bids?.some(b=>b.price===10010&&b.quantity===4);
 if(o.id==='O04')ok&&=c.s.stopResult?.activationPrice===105&&c.s.stopResult?.fillPrice===105&&c.s.stopLimitResult?.activationPrice===105&&c.s.stopLimitResult?.fillPrice===null&&c.s.stopLimitResult?.status==='activatedLimit';
 return {ok:!!ok,message:'Complete the indicated actions in the practice model.'}}
 };
}

const studyPlates={"T02":{"src":"./img/img-610ff8b2582e5d4b4225.webp","width":1448,"height":814,"viewBox":[0,0,1448,814],"prompt":"Click the blue bar","hint":"The tick on the left shows the open; the right shows the close. The line ends show the high and low.","feedback":"Now switch the same candle to bar view on the chart.","asset":"course-ohlc-en.webp","hotspot":{"x":219,"y":185,"w":225,"h":495,"label":"Click the blue bar","id":"authorSchemeT02"}},"T04":{"src":"./img/img-5580051549c4b4b85c14.webp","width":1600,"height":900,"viewBox":[0,20,1600,560],"prompt":"Click the group with higher volume","hint":"Compare bars for equal periods. The higher the bar, the more shares changed hands.","feedback":"On the chart, the volume bar sits below its candle.","asset":"course-volume-context-en.webp","hotspot":{"x":866,"y":278,"w":652,"h":229,"label":"Click the group with higher volume","id":"authorSchemeT04"},"mobile":{"prompt":"Click the group with higher volume","hint":"Compare bars for equal periods. The higher the bar, the more shares changed hands.","feedback":"On the chart, the volume bar sits below its candle.","asset":"course-volume-context-en.webp","src":"./img/img-71e7e3cbc370fc269360.webp","width":800,"height":890,"viewBox":[0,0,800,890],"hotspot":{"x":66,"y":593,"w":652,"h":229,"label":"Click the group with higher volume","id":"authorSchemeT04"}}},"T10":{"src":"./img/img-1a68ae18f7adb32adc86.webp","width":1600,"height":900,"viewBox":[0,0,1600,900],"prompt":"Find high volume with weak price movement","hint":"In one example, volume is high but price barely advances. In the other, volume and price both rise.","feedback":"Compare volume and range on two real candles.","asset":"course-effort-result-en.webp","hotspot":{"x":45,"y":285,"w":718,"h":463,"label":"Find high volume with weak price movement","id":"authorSchemeT10"},"mobile":{"prompt":"Find high volume with weak price movement","hint":"In one example, volume is high but price barely advances. In the other, volume and price both rise.","feedback":"Compare volume and range on two real candles.","asset":"course-effort-result-en.webp","src":"./img/img-914bda7a9023545abad3.webp","width":800,"height":1320,"viewBox":[0,0,800,1320],"hotspot":{"x":45,"y":175,"w":718,"h":463,"label":"Find high volume with weak price movement","id":"authorSchemeT10"}}},"B01":{"src":"./img/img-efe5bf7fab66bf580ddf.webp","width":1600,"height":900,"viewBox":[1060,65,540,790],"prompt":"Click the upward arrow","hint":"A buy is called a long position. Rising prices benefit it. A short position works the opposite way.","feedback":"Buy opens a long position. Later we will try Sell.","asset":"course-basic-concepts-en.webp","hotspot":{"x":1095,"y":218,"w":440,"h":300,"label":"Click the upward arrow","id":"authorSchemeB01"}},"T21":{"src":"./img/img-b22832a0a81e93d40f52.webp","width":1600,"height":900,"viewBox":[610,97,990,610],"prompt":"Click the red dashed stop line","hint":"Place the stop below the pullback low. In our TSLA example, entry will follow confirmation of the rise.","feedback":"Check where to place the stop on the TSLA chart.","asset":"course-exits-en.webp","hotspot":{"x":910,"y":492,"w":620,"h":62,"label":"Click the red dashed stop line","id":"authorSchemeT21"}},"T27":{"src":"./img/img-7ac1467ab147f00a53a7.webp","width":1300,"height":626,"viewBox":[0,0,1300,626],"prompt":"Click “Plan vs actual”","hint":"Compare the planned trade conditions with actual execution.","feedback":"Review execution in the journal.","asset":"course-journal-en.webp","hotspot":{"x":392,"y":166,"w":410,"h":290,"label":"Click “Plan vs actual”","id":"authorSchemeT27"}}};
Object.assign(studyPlates.T21.hotspot,{x:910,y:492,w:620,h:62});
studyPlates.T21.viewBox=[610,97,990,610];
// The journal is a complete workflow, not an isolated Plan/Fact panel.
studyPlates.T27.viewBox=[0,0,1300,626];
Object.assign(studyPlates.T27.hotspot,{x:392,y:166,w:410,h:290});
studyPlates.T27.mobile={...studyPlates.T27,viewBox:[382,88,430,382]};
function courseSequence(c,raw){
 const spec=studyPlates[c.step.id];if(!spec)return raw;
 const id=spec.hotspot.id;
 return [{key:id,kind:'action',teach:true,prompt:spec.prompt,hint:spec.hint,target:'#'+id,feedback:spec.feedback,done:q=>q.trace.some(e=>e.type==='scheme'&&e.id===id)},...raw]
}
function createMicroEngine(bridge){
 const C=()=>bridge.ctx(),S=()=>C().s,resolve=(x,c=C())=>typeof x==='function'?x(c):x;
 const defs=()=>({...((typeof EARLY_GUIDES!=='undefined')?EARLY_GUIDES:{}),...((typeof MIDDLE_GUIDES!=='undefined')?MIDDLE_GUIDES:{}),...((typeof LATE_GUIDES!=='undefined')?LATE_GUIDES:{}),...(bridge.extraGuides||{})});
 const plan=()=>{try{return courseSequence(C(),defs()[C().step.id]?.(C())||[])}catch(e){S().microError=e.message;return []}};
 const doneKeys=()=>S().microDone??(S().microDone=[]);
 const current=()=>plan().find(x=>!doneKeys().includes(x.key))||null;
 const pending=()=>S().microPending||null;
 const skipPending=()=>S().microSkipPending||null;
 const markPoints=m=>(resolve(m?.mark?.points)||[]).map(p=>{const bar=C().bar(C().tf,resolve(p.date)),price=resolve(p.price);return {index:bar?.end,price,date:resolve(p.date)}});
 const complexMark=m=>m?.kind==='mark'&&(markPoints(m).length>1||m.teach===false);
 const canSkip=(m=current())=>!!(m&&(m.kind==='field'||complexMark(m)));
 const skipMark=m=>{const pts=markPoints(m);if(!pts.length||pts.some(p=>!Number.isFinite(p.index)||p.index>C().cutoff||!Number.isFinite(p.price)||!C().view.some(b=>b.end===p.index)))return null;
  const a=pts[0],b=pts[1];return m.mark.kind==='level'?{kind:'level',price:a.price}:{kind:m.mark.kind,a:{index:a.index,price:a.price},b:{index:b.index,price:b.price}}};
 function canonical(m){const w=expected(m);if(['number','string'].includes(typeof w)&&equal(w,w,m))return w;
  for(const x of Array.isArray(w)?w:[]){if(equal(x,w,m))return x}
  for(const o of opts(m)){if(equal(o.value,w,m))return o.value}
 }
 function beginSkip(){
  const m=current();if(!canSkip(m)||pending()||skipPending())return false;
  if(complexMark(m)){
   const mark=skipMark(m);if(!mark){fail('The required points must be visible on the chart.');return false}
   const pts=markPoints(m),labels=pts.map(p=>p.date.replace('T',' ')+' · '+Number(p.price).toLocaleString('en-US',{maximumFractionDigits:4})).join(' → ');
   S().microSkipPending={type:'mark',topic:C().step.id,key:m.key,mark,explanation:'The chart shows the markings: '+labels+'.',at:Date.now()};
  }else{
   const want=canonical(m);if(!['number','string'].includes(typeof want)||typeof want==='number'&&!Number.isFinite(want)){fail('Could not verify the review option.');return false}
   const label=opts(m).find(o=>String(o.value)===String(want))?.label??(typeof want==='number'?want.toLocaleString('en-US',{maximumFractionDigits:6}):want);
   const explanation=('Answer: '+label+'. ')+(resolve(m.skipExplain)||resolve(m.feedback)||m.hint||'');
   S().microSkipPending={type:'field',topic:C().step.id,key:m.key,field:m.field,value:typeof want==='number'?String(want):want,explanation,at:Date.now()};
  }
  S().microNotice='';bridge.save();bridge.refresh();return true;
 }
 function finishSkip(){
  const p=skipPending(),m=current();if(!p||!canSkip(m)||p.key!==m.key||p.topic!==C().step.id)return false;
  if(p.type==='mark'){
   const mark=skipMark(m);if(!mark||JSON.stringify(mark)!==JSON.stringify(p.mark)||!bridge.addDemonstratedMark(mark))return false;
  }else{
   if(!equal(p.value,expected(m),m))return false;
   storeField(m,p.value);bridge.commit({type:'input',key:m.field,value:p.value,source:'demonstration',learningSkip:true});
  }
  bridge.recordSkip(p);if(!doneKeys().includes(p.key))doneKeys().push(p.key);
  S().microSkipPending=null;S().microAnswer='';S().microNotice='';S().microMark=null;bridge.save();bridge.refresh();return true;
 }
 const target=m=>resolve(m?.target);
 const expected=m=>resolve(m?.expected);
 const opts=m=>{
  const supplied=resolve(m?.options)||[];if(supplied.length||!m||!['field','sltp'].includes(m.kind))return supplied;
  const want=expected(m);if(typeof want!=='number'||!Number.isFinite(want))return [];
  const decimals=Math.max(0,Math.min(6,((String(want).split('.')[1]||'').length))),scale=10**decimals;
  const delta=Math.max(1/scale,Math.round(Math.abs(want)*.1*scale)/scale);
  const values=[want,Math.round((want+delta)*scale)/scale,Math.round((want+2*delta)*scale)/scale,Math.round((want- delta)*scale)/scale].filter(v=>Number.isFinite(v)&&(want<0||v>=0));
  while(values.length<4)values.push(Math.round((want+delta*(values.length+1))*scale)/scale);
  const unique=[...new Set(values)];const offset=Array.from(m.key).reduce((n,c)=>n+c.charCodeAt(0),0)%unique.length;
  return [...unique.slice(offset),...unique.slice(0,offset)].map(v=>({value:String(v),label:v.toLocaleString('en-US',{maximumFractionDigits:6})}));
 };
 const equal=(a,b,m)=>{if(m.accept)return !!m.accept(C(),a);if(Array.isArray(b))return b.some(x=>String(x)===String(a));if(typeof b==='number'){let n=Number(String(a).replace(/\s/g,'').replace(',','.'));return a!==''&&Number.isFinite(n)&&Math.abs(n-b)<= (m.precision!==undefined?Math.pow(10,-m.precision)*.001:Math.max(.00001,Math.abs(b)*1e-8))}return String(a)===String(b)};
 function storeField(m,v){const c=C();if(!m.field)return;const b=c.s.form[m.field];if(m.multiple)c.s.form[m.field]=[...new Set([...(Array.isArray(b)?b:[]),v])];else c.s.form[m.field]=v;}
 function complete(m,answer){
  if(!m||pending()||skipPending()||doneKeys().includes(m.key))return;
  if(m.field&&answer!==undefined)storeField(m,answer);
  S().microPending={key:m.key,prompt:m.prompt,hint:m.feedback||'Correct. Select Next when ready.',optional:false};S().microMark=null;
  bridge.save();
  // Progress is committed once by the shared feedback timer, including modal actions.
 }
 function advancePending(redraw=true){const p=pending();if(!p)return false;if(!doneKeys().includes(p.key))doneKeys().push(p.key);S().microPending=null;S().microAnswer='';S().microNotice='';S().microMark=null;bridge.save();if(redraw)bridge.refresh();return true}
 function fail(msg){S().microNotice=msg||'Try again. Look at the hint.';bridge.save();bridge.guide()}
 function handlePin(e,m=current()){
  if(!m||m.kind!=='capture'||pending())return;
  const value=e.barId||C().selected();if(!value)return;const want=expected(m);if(want!==undefined&&!equal(value,want,m)){fail((C().mode==='bars'?'You selected a different bar. ':'You selected a different candle. ')+(m.hint||''));return}
  storeField(m,value);bridge.commit({type:'capture',key:m.field,barId:value});complete(m);
 }
 function handleEvent(e,m=current()){
  if(!m||pending()||doneKeys().includes(m.key))return;
  if(m.kind==='capture'&&e.type==='pin'){handlePin(e,m);return}
  if(m.kind==='action'||m.kind==='custom'){
   // A guide completion always follows a real terminal event or committed custom action.
   let pass=false;try{pass=m.done?!!m.done(C()):eventMatches(m,e)}catch{}
   if(pass)complete(m,m.field?expected(m):undefined);
  }
 }
 function eventMatches(m,e){const t=target(m);if(!t)return false;if(t==='#buy')return e.type==='buy';if(t==='#sell')return e.type==='sell';if(t==='#next1'||t==='#next7')return e.type==='advance';if(t==='#bars'||t==='#candles')return e.type==='mode'&&e.mode===t.slice(1);if(t==='#undo')return e.type==='undo';if(t==='#fx')return e.type==='modalOpen'&&e.modal==='indicator';if(t==='#journalBtn')return e.type==='journal';if(t==='#modalClose')return e.type==='modalClose';if(t.includes('data-tf='))return e.type==='tf';if(t.includes('data-mark='))return e.type==='tool';if(t.includes('zoom'))return e.type==='zoom';return false}
 function submit(){
  if(pending()||skipPending())return
  const m=current();if(!m){bridge.validate();return}
  if(m.kind==='field'){
   const raw=S().microAnswer??'',want=expected(m),v=typeof want==='number'?Number(String(raw).replace(/\s/g,'').replace(',','.')):raw;
   if(raw===''||!equal(raw,want,m)){
 const clues={failedDecision:'If price closed below the zone, buyers failed to hold it.',volRelation:'The first number relates to stopping; the second to the return.',decision2:'There is no breakout while price is inside the range.',decision3:'The breakout occurred. Has price returned to the boundary?',decision4:'After the return, check whether movement has resumed.',decision5:'Compare the breakout direction with the movement after the pullback.',direction:C().step.id==='T15'?'Check whether the pullback stayed below former support and whether price made a new low.':'Compare closes before and after the return to 296.14.',reason:m.hint.includes('15.12')?'The pullback is visible on the chart. Compare its high at 387.39 with the 391.66 level.':'Compare the lows and closes of the last three daily candles: they are rising. Was there a pullback to the level?',marketAverage:'Only 4 units were bought at the best price. Account for the price of the other four.',limitRest:'Subtract the quantity bought at 100.10 from 8 units.',stopLimitReview:'Activation creates a limit order. Was there an Ask at or below 103 afterwards?',structure:'If both highs and lows are rising, price is trending upward.',comparison:C().step.id==='T06'?'Compare the vertical distances. Did the pullback reach the start of the rise?':'The bar height shows volume. The distance from low to high shows the candle range.',hypothesis:'High volume and a shorter range indicate opposing selling pressure. Check the price response on the next rise.',nextCheck:'One green candle does not show whether price held above the high.',changedFields:'The period sets the number of closes used to calculate the average. Historical prices do not change.',process:'Compare the actual exit price with the stop in the plan.',observation:'First compare the close with the level. Then compare the height of the latest volume bars.',budget:'The limit must cover the total estimated loss, including fees.',stopId:'For a long trade, the stop must be below the retest low.',targetId:'Find a high above the entry. Look to the left on the chart.'};
 fail((clues[m.key]||clues[m.field]||m.hint||'Check your answer against the chart.')+' Try again.');return}
   storeField(m,typeof want==='number'?String(v):v);bridge.commit({type:'input',key:m.field,value:typeof want==='number'?String(v):v});complete(m);bridge.refresh();
  } else if(m.kind==='custom'){bridge.custom(m.action,m)}
  else if(m.kind==='sltp'){
   const raw=S().microAnswer??'',want=expected(m);if(raw===''||!equal(raw,want,m)){fail('Check the price against the saved plan.');return}
   S().microSLTP??={};S().microSLTP[m.field]=Number(String(raw).replace(',','.'));
   if(S().microSLTP.stop!=null&&S().microSLTP.target!=null){if(!bridge.sltp(S().microSLTP.stop,S().microSLTP.target)){fail('Check the selected position and plan.');return}}
   complete(m);bridge.refresh()
  }
 }
 function markPoint(m,bar,clickPrice,x,y,meta){
  const points=resolve(m.mark?.points)||[];let progress=S().microMark;if(!progress||progress.key!==m.key)progress=S().microMark={key:m.key,points:[]};
  const at=progress.points.length,p=points[at];if(!p){fail('Choose the marked point.');return}
  const frame=C().bar(C().tf,resolve(p.date)),index=frame?.end;if(!frame){fail('The required point is outside the current chart. Restore the original zoom.');return}
  const px=resolve(p.price),span=meta.hi-meta.lo,tol=Math.max(.0001,span*.055),visible=C().view.findIndex(b=>b.end===index);
  if(visible<0||Math.abs(bar.end-index)>0||Math.abs(clickPrice-px)>tol){fail(m.teach?'Click the orange point.':'Check the selected extreme and price.');return}
  progress.points.push({index,price:px});bridge.save();
  if(progress.points.length===points.length){
   const a=progress.points[0],b=progress.points[1],mark=m.mark.kind==='level'?{kind:'level',price:a.price}:{kind:m.mark.kind,a,b};
   if(bridge.addMark(mark)){complete(m);bridge.refresh()}
  } else bridge.refresh()
 }
 function chartHit(bar,clickPrice,x,y,meta){const m=current();if(skipPending())return true;if(!m||pending())return false;
  if(m.kind==='sltp'&&m.teach){const want=expected(m),tol=(meta.hi-meta.lo)*15/Math.max(1,meta.bot-meta.top);
   if(y<meta.top||y>meta.bot||Math.abs(clickPrice-want)>tol){fail('Click the orange level on the chart.');return true}
   S().microAnswer=String(want);bridge.save();submit();return true
  }
  if(m.kind==='mark'){markPoint(m,bar,clickPrice,x,y,meta);return true}
  if(m.kind==='axis'){const t=target(m),ok=t==='timeAxis'?y>=meta.volBot&&y<=meta.height:t==='priceAxis'?x>=meta.right-5&&x<=meta.svgWidth&&y>=meta.top&&y<=meta.bot:false;if(ok){bridge.commit({type:'axis',axis:t});complete(m);bridge.refresh()}else fail('Click the highlighted axis.');return true}
  return false;
 }
 function overlay(meta){
  const m=current();if(!m||pending()||skipPending())return null;let targetDate=null,price=null;
  if(m.kind==='sltp'&&m.teach){const v=expected(m);return Number.isFinite(v)?{level:true,price:v,label:(m.field==='stop'?'Stop-loss ':'Take-profit ')+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:4})}:null}
  if(m.kind==='capture'&&m.teach)targetDate=target(m)||expected(m);
  if(m.kind==='mark'&&m.teach){const points=resolve(m.mark?.points)||[],p=points[S().microMark?.key===m.key?S().microMark.points.length:0];if(p){targetDate=resolve(p.date);price=resolve(p.price)}}
  if(m.kind==='axis')return {axis:target(m)};
  if(!targetDate)return null;let frame=C().bar(C().tf,targetDate),i=C().view.findIndex(b=>b.end===frame?.end);if(i<0)return null;if(C().step.id==='T06')price=C().view[i].row[3];return {index:i,price,label:(C().step.id==='T06'?'Low':resolve(m.label))||({'n18-stop':'Stopping','n19-break':'Breakout','n20-pivot':'Retest'}[m.key])||(m.kind==='mark'?'Point':C().mode==='bars'?'Bar':'Candle')}
 }
 function allow(e){
  if(pending()||skipPending())return false;const m=current();if(!m)return false;if(typeof target(m)==='string'&&target(m).includes('Scheme'))return false;
  if(['buy','sell','advance','close','sltp'].includes(e.type)){
   if(m.kind==='sltp')return e.type==='sltp';
   if(m.kind!=='action')return false;
   const t=target(m)||'';
   if(e.type==='buy')return t==='#buy';if(e.type==='sell')return t==='#sell';if(e.type==='advance')return ['#next1','#next7'].includes(t);if(e.type==='close')return t==='#close'||t.includes('data-close');if(e.type==='sltp')return t.includes('data-sl');
  }
  // Other state-changing actions are only accepted for current microstep.
  if(e.type==='mode')return m.kind==='action'&&target(m)==='#'+e.mode;
  if(e.type==='tf')return m.kind==='action'&&String(target(m)).includes('data-tf');
  if(e.type==='zoom')return m.kind==='action'&&String(target(m)).includes('zoom');
  if(e.type==='indicator')return m.kind==='action'&&(String(target(m)).includes('ind')||String(target(m)).includes('period')||target(m)==='#fx');
  if(e.type==='mark')return m.kind==='mark';
  if(e.type==='undo')return m.kind==='action'&&target(m)==='#undo';
  return true;
 }
 function info(){const m=current(),p=pending(),sk=skipPending();if(sk)return {prompt:'Answer review',hint:sk.explanation,ready:true,key:sk.key,skipped:true};if(p)return {prompt:'Well done!',hint:p.hint,ready:true,key:p.key};if(!m)return {prompt:'Task ready for review',hint:'Let us check all completed actions.',ready:true};let prompt=m.prompt,hint=S().microNotice||m.hint||'';if(m.kind==='mark'&&S().microMark?.key===m.key&&S().microMark.points.length){const pts=resolve(m.mark?.points)||[],a=pts[0],b=pts[S().microMark.points.length];prompt=m.mark?.kind==='zone'?(b?.price>=a?.price?'Mark the upper boundary of the zone':'Mark the lower boundary of the zone'):'Click the second marked point';hint=m.mark?.kind==='zone'&&a?.date===b?.date?'The second point is on the same candle. The first is already marked.':'The first point is already marked on the chart.'}
 return {prompt,hint,m,ready:['field','custom','sltp'].includes(m.kind),error:!!S().microNotice}}
 return {plan,current,pending,skipPending,canSkip,beginSkip,finishSkip,expected,target,opts,complete,advancePending,handleEvent,submit,allow,chartHit,overlay,info,fail};
}
