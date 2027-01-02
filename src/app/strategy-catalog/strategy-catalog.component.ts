import {LAB_MODULE_ASSETS} from './lab-module-assets';
import {cachedNumberFormat} from '../servises/cached-number-format';
import { Component, inject, signal, computed, afterNextRender, OnDestroy } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { LibraryArticleComponent } from '../library-article/library-article.component';

import {scheme,theoryDiagram,practiceDiagram,patternDiagram,candlestickDiagram,fibonacciDiagram} from './strategy-diagrams';
import type {StrategyLocalData} from './strategy-local-data';

import {researchAi,researchBacktests,researchLab} from './research-tiles.data';
import {STUDY} from '../practice/bot-backtest/bot-backtest.study';
import {clientLinkFragment,readClientLinkState} from '../servises/client-link-state';
import {practiceToolIntent} from '../practice/practice-deep-link';
type Lang='ru'|'uk'|'en';
const STRATEGY_LEGEND_NAMES:Record<string,Record<Lang,string>>={upper:{ru:'Верхняя граница',uk:'Верхня межа',en:'Upper band'},lower:{ru:'Нижняя граница',uk:'Нижня межа',en:'Lower band'},high20:{ru:'Макс. 20 дней',uk:'Макс. 20 днів',en:'20-day high'},low20:{ru:'Мин. 20 дней',uk:'Мін. 20 днів',en:'20-day low'},Signal:{ru:'Сигнальная',uk:'Сигнальна',en:'Signal'},Histogram:{ru:'Гистограмма',uk:'Гістограма',en:'Histogram'},rsi:{ru:'RSI',uk:'RSI',en:'RSI'},macd:{ru:'MACD',uk:'MACD',en:'MACD'},stoch:{ru:'Stochastic',uk:'Stochastic',en:'Stochastic'},stochrsi:{ru:'Stochastic RSI',uk:'Stochastic RSI',en:'Stochastic RSI'},cci:{ru:'CCI',uk:'CCI',en:'CCI'},dmi:{ru:'DMI / ADX',uk:'DMI / ADX',en:'DMI / ADX'},williams:{ru:'Williams %R',uk:'Williams %R',en:'Williams %R'},ao:{ru:'AO',uk:'AO',en:'AO'}};
const FINAL_ARTICLES={"ru": [{"href": "/ru/freestudying/how-to-filter-false-trading-signals", "title": "Как фильтровать ложные сигналы по направлению тренда"}, {"href": "/ru/freestudying/how-to-trade-trend-pullbacks", "title": "Как торговать откаты по тренду"}, {"href": "/ru/freestudying/how-to-trade-sideways-market", "title": "Как торговать в боковом диапазоне"}, {"href": "/ru/freestudying/how-to-combine-indicators-in-trading-system", "title": "Как объединять индикаторы в торговую систему"}, {"href": "/ru/freestudying/how-leverage-affects-trading-results", "title": "Как кредитное плечо влияет на доходность и просадку"}, {"href": "/ru/freestudying/how-averaging-affects-trading-results", "title": "Как усреднение влияет на торговый результат"}, {"href": "/ru/freestudying/how-to-reenter-after-stop-loss", "title": "Как повторный вход после стоп-лосса влияет на результат"}, {"href": "/ru/freestudying/how-losing-streak-affects-trading-capital", "title": "Как серия убыточных сделок влияет на депозит"}, {"href": "/ru/freestudying/how-to-use-ai-in-trading", "title": "Как использовать ИИ в трейдинге"}], "uk": [{"href": "/uk/freestudying/how-to-filter-false-trading-signals", "title": "Як фільтрувати хибні сигнали за напрямком тренду"}, {"href": "/uk/freestudying/how-to-trade-trend-pullbacks", "title": "Як торгувати відкати за трендом"}, {"href": "/uk/freestudying/how-to-trade-sideways-market", "title": "Як торгувати в боковому діапазоні"}, {"href": "/uk/freestudying/how-to-combine-indicators-in-trading-system", "title": "Як поєднувати індикатори в торгову систему"}, {"href": "/uk/freestudying/how-leverage-affects-trading-results", "title": "Як кредитне плече впливає на дохідність і просідання"}, {"href": "/uk/freestudying/how-averaging-affects-trading-results", "title": "Як усереднення впливає на результат торгівлі"}, {"href": "/uk/freestudying/how-to-reenter-after-stop-loss", "title": "Як повторний вхід після стоп-лоса впливає на результат"}, {"href": "/uk/freestudying/how-losing-streak-affects-trading-capital", "title": "Як серія збиткових угод впливає на торговий капітал"}, {"href": "/uk/freestudying/how-to-use-ai-in-trading", "title": "Як використовувати ШІ в трейдингу"}], "en": [{"href": "/en/freestudying/how-to-filter-false-trading-signals", "title": "How to Filter False Trading Signals by Trend Direction"}, {"href": "/en/freestudying/how-to-trade-trend-pullbacks", "title": "How to Trade Trend Pullbacks"}, {"href": "/en/freestudying/how-to-trade-sideways-market", "title": "How to Trade a Sideways Market"}, {"href": "/en/freestudying/how-to-combine-indicators-in-trading-system", "title": "How to Combine Indicators into a Trading System"}, {"href": "/en/freestudying/how-leverage-affects-trading-results", "title": "How leverage affects returns and drawdown"}, {"href": "/en/freestudying/how-averaging-affects-trading-results", "title": "How averaging affects trading results"}, {"href": "/en/freestudying/how-to-reenter-after-stop-loss", "title": "How Re-entry After a Stop-Loss Affects Trading Results"}, {"href": "/en/freestudying/how-losing-streak-affects-trading-capital", "title": "How a Losing Streak Affects Trading Capital"}, {"href": "/en/freestudying/how-to-use-ai-in-trading", "title": "How to Use AI in Trading"}]} as const;
const RISK_ARTICLES={"ru": [{"href": "/ru/freestudying/how-to-place-stop-loss", "title": "Как устанавливать стоп-лосс в трейдинге"}, {"href": "/ru/freestudying/how-to-choose-take-profit", "title": "Как выбирать тейк-профит в трейдинге"}, {"href": "/ru/freestudying/how-to-manage-a-trade", "title": "Как сопровождать сделку в трейдинге"}, {"href": "/ru/freestudying/how-to-calculate-position-size-and-risk", "title": "Как рассчитывать размер позиции и риск в трейдинге"}], "uk": [{"href": "/uk/freestudying/how-to-place-stop-loss", "title": "Як установлювати стоп-лос у трейдингу"}, {"href": "/uk/freestudying/how-to-choose-take-profit", "title": "Як обирати тейк-профіт у трейдингу"}, {"href": "/uk/freestudying/how-to-manage-a-trade", "title": "Як супроводжувати угоду в трейдингу"}, {"href": "/uk/freestudying/how-to-calculate-position-size-and-risk", "title": "Як розраховувати розмір позиції та ризик у трейдингу"}], "en": [{"href": "/en/freestudying/how-to-place-stop-loss", "title": "How to Place a Stop-Loss in Trading"}, {"href": "/en/freestudying/how-to-choose-take-profit", "title": "How to Choose a Take-Profit in Trading"}, {"href": "/en/freestudying/how-to-manage-a-trade", "title": "How to Manage a Trade"}, {"href": "/en/freestudying/how-to-calculate-position-size-and-risk", "title": "How to Calculate Position Size and Risk in Trading"}]} as const;
const VOLUME_ARTICLES={"ru": [{"href": "/ru/freestudying/how-to-use-trading-volume", "title": "Как использовать торговый объём в трейдинге"}, {"href": "/ru/freestudying/how-to-use-effort-and-result", "title": "Как применять принцип Вайкоффа «усилие и результат»"}, {"href": "/ru/freestudying/how-to-trade-spring-upthrust", "title": "Как торговать Spring и Upthrust по методу Вайкоффа"}], "uk": [{"href": "/uk/freestudying/how-to-use-trading-volume", "title": "Як використовувати торговий обсяг у трейдингу"}, {"href": "/uk/freestudying/how-to-use-effort-and-result", "title": "Як застосовувати принцип Вайкоффа «зусилля та результат»"}, {"href": "/uk/freestudying/how-to-trade-spring-upthrust", "title": "Як торгувати Spring і Upthrust за методом Вайкоффа"}], "en": [{"href": "/en/freestudying/how-to-use-trading-volume", "title": "How to Use Trading Volume in Trading"}, {"href": "/en/freestudying/how-to-use-effort-and-result", "title": "How to Apply Wyckoff’s Effort Versus Result Principle"}, {"href": "/en/freestudying/how-to-trade-spring-upthrust", "title": "How to trade Spring and Upthrust with the Wyckoff method"}]} as const;
const SMART_MONEY_ARTICLES={"ru": [{"href": "/ru/freestudying/how-to-use-liquidity-in-trading", "title": "Как определить и использовать ликвидность в трейдинге"}, {"href": "/ru/freestudying/how-to-trade-liquidity-sweep", "title": "Как торговать снятие ликвидности (Liquidity Sweep)"}, {"href": "/ru/freestudying/how-to-use-order-block", "title": "Как использовать Order Block"}, {"href": "/ru/freestudying/how-to-trade-fair-value-gap", "title": "Как торговать Fair Value Gap (FVG)"}, {"href": "/ru/freestudying/how-to-use-bos-choch", "title": "Как использовать BOS и CHoCH в трейдинге"}], "uk": [{"href": "/uk/freestudying/how-to-use-liquidity-in-trading", "title": "Як визначати й використовувати ліквідність у трейдингу"}, {"href": "/uk/freestudying/how-to-trade-liquidity-sweep", "title": "Як торгувати зняття ліквідності (Liquidity Sweep)"}, {"href": "/uk/freestudying/how-to-use-order-block", "title": "Як використовувати Order Block"}, {"href": "/uk/freestudying/how-to-trade-fair-value-gap", "title": "Як торгувати Fair Value Gap (FVG)"}, {"href": "/uk/freestudying/how-to-use-bos-choch", "title": "Як використовувати BOS і CHoCH у трейдингу"}], "en": [{"href": "/en/freestudying/how-to-use-liquidity-in-trading", "title": "How to Identify and Use Liquidity in Trading"}, {"href": "/en/freestudying/how-to-trade-liquidity-sweep", "title": "How to Trade Liquidity Sweeps"}, {"href": "/en/freestudying/how-to-use-order-block", "title": "How to use Order Block"}, {"href": "/en/freestudying/how-to-trade-fair-value-gap", "title": "How to trade Fair Value Gap (FVG)"}, {"href": "/en/freestudying/how-to-use-bos-choch", "title": "How to Use BOS and CHoCH in Trading"}]} as const;
const APPLIED_ARTICLES={"ru": [{"href": "/ru/freestudying/how-to-use-support-resistance-levels", "title": "Как использовать уровни поддержки и сопротивления"}, {"href": "/ru/freestudying/how-to-trade-with-trend", "title": "Как торговать по тренду"}, {"href": "/ru/freestudying/how-to-trade-breakout", "title": "Как торговать пробой уровня"}, {"href": "/ru/freestudying/how-to-trade-false-breakout", "title": "Как торговать ложный пробой"}, {"href": "/ru/freestudying/how-to-use-level-retest", "title": "Как использовать ретест уровня"}, {"href": "/ru/freestudying/how-to-use-chart-patterns", "title": "Как использовать графические фигуры в трейдинге"}, {"href": "/ru/freestudying/how-to-use-fibonacci-levels", "title": "Как использовать уровни Фибоначчи в трейдинге"}, {"href": "/ru/freestudying/how-to-use-elliott-waves", "title": "Как применять волны Эллиотта в трейдинге"}, {"href": "/ru/freestudying/how-to-use-candlestick-patterns", "title": "Как использовать свечные паттерны"}, {"href": "/ru/freestudying/how-to-use-price-action", "title": "Как использовать Price Action"}], "uk": [{"href": "/uk/freestudying/how-to-use-support-resistance-levels", "title": "Як використовувати рівні підтримки й опору"}, {"href": "/uk/freestudying/how-to-trade-with-trend", "title": "Як торгувати за трендом"}, {"href": "/uk/freestudying/how-to-trade-breakout", "title": "Як торгувати пробій рівня"}, {"href": "/uk/freestudying/how-to-trade-false-breakout", "title": "Як торгувати хибні пробої"}, {"href": "/uk/freestudying/how-to-use-level-retest", "title": "Як використовувати ретест рівня"}, {"href": "/uk/freestudying/how-to-use-chart-patterns", "title": "Як використовувати графічні фігури в трейдингу"}, {"href": "/uk/freestudying/how-to-use-fibonacci-levels", "title": "Як використовувати рівні Фібоначчі в трейдингу"}, {"href": "/uk/freestudying/how-to-use-elliott-waves", "title": "Як застосовувати хвилі Елліотта в трейдингу"}, {"href": "/uk/freestudying/how-to-use-candlestick-patterns", "title": "Як використовувати свічкові патерни"}, {"href": "/uk/freestudying/how-to-use-price-action", "title": "Як використовувати Price Action"}], "en": [{"href": "/en/freestudying/how-to-use-support-resistance-levels", "title": "How to Use Support and Resistance Levels"}, {"href": "/en/freestudying/how-to-trade-with-trend", "title": "How to Trade with the Trend"}, {"href": "/en/freestudying/how-to-trade-breakout", "title": "How to Trade Level Breakouts"}, {"href": "/en/freestudying/how-to-trade-false-breakout", "title": "How to Trade False Breakouts"}, {"href": "/en/freestudying/how-to-use-level-retest", "title": "How to Use Level Retests"}, {"href": "/en/freestudying/how-to-use-chart-patterns", "title": "How to Use Chart Patterns in Trading"}, {"href": "/en/freestudying/how-to-use-fibonacci-levels", "title": "How to Use Fibonacci Levels in Trading"}, {"href": "/en/freestudying/how-to-use-elliott-waves", "title": "How to Apply Elliott Waves in Trading"}, {"href": "/en/freestudying/how-to-use-candlestick-patterns", "title": "How to use candlestick patterns"}, {"href": "/en/freestudying/how-to-use-price-action", "title": "How to use Price Action"}]} as const;
const INDICATOR_RESEARCH: Readonly<Record<string,Readonly<Record<Lang,string>>>> = {"sma": {"ru": "/ru/freestudying/sma-trading-strategy", "uk": "/uk/freestudying/sma-trading-strategy", "en": "/en/freestudying/sma-trading-strategy"}, "rsi": {"ru": "/ru/freestudying/rsi-trading-strategy", "uk": "/uk/freestudying/rsi-trading-strategy", "en": "/en/freestudying/rsi-trading-strategy"}, "macd": {"ru": "/ru/freestudying/macd-trading-strategy", "uk": "/uk/freestudying/macd-trading-strategy", "en": "/en/freestudying/macd-trading-strategy"}, "bb": {"ru": "/ru/freestudying/bollinger-bands-trading-strategy", "uk": "/uk/freestudying/bollinger-bands-trading-strategy", "en": "/en/freestudying/bollinger-bands-trading-strategy"}, "range": {"ru": "/ru/freestudying/donchian-channel-trading-strategy", "uk": "/uk/freestudying/donchian-channel-trading-strategy", "en": "/en/freestudying/donchian-channel-trading-strategy"}, "ema": {"ru": "/ru/freestudying/ema-trading-strategy", "uk": "/uk/freestudying/ema-trading-strategy", "en": "/en/freestudying/ema-trading-strategy"}, "stoch": {"ru": "/ru/freestudying/stochastic-trading-strategy", "uk": "/uk/freestudying/stochastic-trading-strategy", "en": "/en/freestudying/stochastic-trading-strategy"}, "cci": {"ru": "/ru/freestudying/cci-trading-strategy", "uk": "/uk/freestudying/cci-trading-strategy", "en": "/en/freestudying/cci-trading-strategy"}, "dmi": {"ru": "/ru/freestudying/dmi-adx-trading-strategy", "uk": "/uk/freestudying/dmi-adx-trading-strategy", "en": "/en/freestudying/dmi-adx-trading-strategy"}, "supertrend": {"ru": "/ru/freestudying/supertrend-trading-strategy", "uk": "/uk/freestudying/supertrend-trading-strategy", "en": "/en/freestudying/supertrend-trading-strategy"}, "sar": {"ru": "/ru/freestudying/parabolic-sar-trading-strategy", "uk": "/uk/freestudying/parabolic-sar-trading-strategy", "en": "/en/freestudying/parabolic-sar-trading-strategy"}, "ichimoku": {"ru": "/ru/freestudying/ichimoku-trading-strategy", "uk": "/uk/freestudying/ichimoku-trading-strategy", "en": "/en/freestudying/ichimoku-trading-strategy"}, "stochrsi": {"ru": "/ru/freestudying/stochastic-rsi-trading-strategy", "uk": "/uk/freestudying/stochastic-rsi-trading-strategy", "en": "/en/freestudying/stochastic-rsi-trading-strategy"}, "williams": {"ru": "/ru/freestudying/williams-r-trading-strategy", "uk": "/uk/freestudying/williams-r-trading-strategy", "en": "/en/freestudying/williams-r-trading-strategy"}, "ao": {"ru": "/ru/freestudying/awesome-oscillator-trading-strategy", "uk": "/uk/freestudying/awesome-oscillator-trading-strategy", "en": "/en/freestudying/awesome-oscillator-trading-strategy"}};

const BACKTEST_IDS=['practice-bot-backtest','practice-averaging-backtest'] as const;
@Component({
 selector:'app-strategy-catalog',standalone:true,imports:[LibraryArticleComponent,RouterLink],
 templateUrl:'./strategy-catalog.component.html',styleUrl:'./strategy-catalog.component.scss'
})
export class StrategyCatalogComponent implements OnDestroy {
 readonly lang=inject(ActivatedRoute).snapshot.data['strategyLang'] as Lang;
 private readonly localized=inject(ActivatedRoute).snapshot.data['strategyData'] as StrategyLocalData;

 private readonly sanitizer=inject(DomSanitizer);
 private readonly doc=inject(DOCUMENT);
 private cleanupNavigation?:()=>void;
 private handledHash='';
 private savedEntry?:object;
 readonly openDetails=signal<ReadonlySet<string>>(new Set(['strategy-sma']));
 detailOpened(id:string){return this.openDetails().has(id);}
 constructor(){afterNextRender(()=>{
  const win=this.doc.defaultView;if(!win)return;
  const restore=()=>{this.handledHash=win.location.hash;if(!this.restoreNavigation())this.openAnchor();};restore();
  const hashChanged=()=>restore();
  // WebKit can expose the destination history entry before the outgoing
  // document receives pagehide. Only update the exact snapshot we own.
  const save=()=>{
   if(this.savedEntry&&win.history.state?.strategyCatalog===this.savedEntry)this.saveSection(win.scrollY);
  };
  // Native disclosure toggles (mouse, touch and keyboard) and page reloads
  // save only this catalog's history entry, never shared learning storage.
  const toggled=(event:Event)=>{
   const node=event.target as HTMLDetailsElement|null;
   // Bound [open] values also emit toggle during restoration, before the
   // saved viewport is in place. Only a native change needs syncing here.
   if(!node?.matches?.('.strategy-page details.rule[id],.strategy-page details.method-practice[id]')||node.open===this.detailOpened(node.id))return;
   this.openDetails.update(ids=>{const next=new Set(ids);if(node.open)next.add(node.id);else next.delete(node.id);return next;});
   this.saveSection(win.scrollY);
  };
  win.addEventListener('hashchange',hashChanged);win.addEventListener('pagehide',save);
  this.doc.addEventListener('toggle',toggled,true);
  this.cleanupNavigation=()=>{win.removeEventListener('hashchange',hashChanged);win.removeEventListener('pagehide',save);this.doc.removeEventListener('toggle',toggled,true);};
 });}
 ngOnDestroy(){this.cleanupNavigation?.();}
 private detailNodes():HTMLDetailsElement[]{return Array.from(this.doc.querySelectorAll<HTMLDetailsElement>('.strategy-page details.rule[id],.strategy-page details.method-practice[id]'));}
 private restoreNavigation():boolean{
  const win=this.doc.defaultView;if(!win)return false;const old=win.history.state?.strategyCatalog;
  if(old?.path!==win.location.pathname||(old.hash??'')!==win.location.hash||!Number.isInteger(old.section)||old.section< -1||old.section>=this.tabNames.length+4)return false;
  this.savedEntry=old;
  this.section.set(old.section);this.mountResearch(old.section,true);
  if(['all','single','combo'].includes(old.filter))this.filter.set(old.filter);
  if(typeof old.query==='string')this.query.set(old.query);
  if(old.quiz&&typeof old.quiz==='object'){const values:Record<string,{step:number;choice:number|null}>={};for(const id of Object.keys(this.quizzes)){const q=old.quiz[id];if(q&&(q.step===0||q.step===1)&&(q.choice===null||q.choice===0||q.choice===1))values[id]={step:q.step,choice:q.choice};}this.quizState.set(values);}
  if(old.answers&&typeof old.answers==='object'){const values:Record<string,number>={};for(const study of this.studySections)for(const card of study.cards){const key=study.prefix+':'+card.id,v=old.answers[key];if(v===0||v===1)values[key]=v;}this.patternAnswers.set(values);}
  if(Array.isArray(old.openDetails)){const valid=new Set(this.detailNodes().map(e=>e.id));this.openDetails.set(new Set<string>(old.openDetails.filter((id:unknown):id is string=>typeof id==='string'&&valid.has(id))));}
  if(Number.isFinite(old.scrollY)&&old.scrollY>=0)win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>win.scrollTo(0,old.scrollY)));
  return true;
 }
 private openAnchor(){
  const win=this.doc.defaultView;if(!win)return;const anchor=readClientLinkState(win.location.search,win.location.hash).anchor;if(!anchor)return;
  const target=this.doc.getElementById(anchor);const panel=target?.closest<HTMLElement>('.catalog-module');const index=panel?Number(panel.id.slice('catalog-module-'.length)):-1;
  if(!Number.isInteger(index)||index<0||index>=this.tabNames.length+4||!target)return;
  this.section.set(index);this.mountResearch(index,true);if(index===0&&target.closest('.rule[id]')){this.filter.set('all');this.query.set('');}
  const open=new Set(this.openDetails());for(let node:HTMLElement|null=target;node&&node!==panel;node=node.parentElement){if(node.tagName==='DETAILS'&&node.id)open.add(node.id);}this.openDetails.set(open);
  win.requestAnimationFrame(()=>win.requestAnimationFrame(()=>{target.scrollIntoView({block:'start',behavior:'instant'});this.saveSection(win.scrollY);}));
 }
 private saveSection(scrollY?:number){
  const win=this.doc.defaultView;if(!win)return;
  // A route change can briefly leave the old component alive; never write
  // its state to another article, or to an invalid/mismatched hash entry.
  if(!win.location.pathname.endsWith('/freestudying/trading-strategies')||win.location.hash!==this.handledHash)return;
  try{win.history.replaceState({...win.history.state,strategyCatalog:{path:win.location.pathname,hash:win.location.hash,section:this.section(),scrollY,openDetails:[...this.openDetails()],filter:this.filter(),query:this.query(),quiz:this.quizState(),answers:this.patternAnswers()}},'');
   this.savedEntry=win.history.state?.strategyCatalog;
  }catch{/* navigation remains available if history is restricted */}
 }
 toggleSection(index:number,event:MouseEvent){event.preventDefault();if(this.section()===index){this.section.set(-1);this.saveSection();return;}this.setSection(index);}
 setSection(index:number){
  if(!Number.isInteger(index)||index<0||index>=this.tabNames.length+4)return;
  this.section.set(index);this.mountResearch(index);this.saveSection();
  const view=this.doc.defaultView;if(!view)return;
  // Only deliberate tile activation scrolls. History restoration sets the
  // signal directly, so Back/reload retains the recorded position.
  view.requestAnimationFrame(()=>view.requestAnimationFrame(()=>{
   if(this.section()!==index)return;
   const heading=(index<9?this.doc.getElementById('strategy-section-'+index):this.doc.getElementById('catalog-module-'+index))?.querySelector<HTMLElement>('h2');
   if(!heading||!heading.getClientRects().length)return;
   const topBar=Math.max(0,...Array.from(this.doc.querySelectorAll<HTMLElement>('.header,.b-top')).filter(e=>view.getComputedStyle(e).position==='fixed'&&e.getClientRects().length).map(e=>e.getBoundingClientRect().bottom));
   const margin=Math.max(80,topBar+16);
   view.scrollTo({top:Math.max(0,view.scrollY+heading.getBoundingClientRect().top-margin),behavior:view.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }));
 }
 rememberNavigation(event:MouseEvent){const target=event.target as Element|null;const anchor=target?.closest?.('a[href]') as HTMLAnchorElement|null;const win=this.doc.defaultView;if(!win||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(anchor){if(anchor.target!=='_blank'&&anchor.href&&new URL(anchor.href).origin===win.location.origin)this.saveSection(win.scrollY);return;}
  if(target?.closest?.('button,summary,input'))win.requestAnimationFrame(()=>this.saveSection(win.scrollY));
 }

 indicatorResearch(id:string){ return INDICATOR_RESEARCH[id]?.[this.lang]; }
 get indicatorResearchLabel(){return {ru:"Практическая статья: три настройки и бэктест",uk:"Практична стаття: три налаштування та бектест",en:"Practical article: three settings and backtests"}[this.lang];}
 get smartMoneyArticles(){return SMART_MONEY_ARTICLES[this.lang];}
 get smartMoneyTitle(){return {ru:"Практическое применение Smart Money",uk:"Практичне застосування Smart Money",en:"Applying Smart Money in practice"}[this.lang];}
 get volumeArticles(){return VOLUME_ARTICLES[this.lang];}
 get volumeTitle(){return {ru:"Практическое применение объёма и метода Вайкоффа",uk:"Практичне застосування обсягу та методу Вайкоффа",en:"Applying volume and the Wyckoff method in practice"}[this.lang];}
 get riskArticles(){return RISK_ARTICLES[this.lang];}
 get riskTitle(){return {ru:"Управление риском и сопровождение сделок",uk:"Управління ризиком і супровід угод",en:"Risk and trade management in practice"}[this.lang];}
 get finalArticles(){return FINAL_ARTICLES[this.lang];}
 get finalTitle(){return {ru:"Дополнительные практические исследования",uk:"Додаткові практичні дослідження",en:"Further practical trading studies"}[this.lang];}
 get appliedArticles(){return APPLIED_ARTICLES[this.lang];}
 get appliedTitle(){return {ru:"Практическое применение графического анализа",uk:"Практичне застосування графічного аналізу",en:"Applying chart analysis in practice"}[this.lang];}
 get researchLab(){return researchLab[this.lang];}
 get researchAi(){return researchAi[this.lang];}
 get researchBacktests(){return researchBacktests[this.lang];}
 get study(){return STUDY[this.lang];}
 get researchTitle(){return {ru:'Исследования на исторических данных',uk:'Дослідження на історичних даних',en:'Historical data research'}[this.lang];}
 private mountResearch(index:number,explicit=false){
  if(index===9)this.mountSignalLab(explicit);
  if(index===10)this.mountAiTrading();
  if(index===11||index===12)this.mountBacktest(BACKTEST_IDS[index-11],explicit);
 }
 private mountSignalLab(explicit=false){
   const host=this.doc.getElementById('signal-lab-host');if(!host||!this.doc.defaultView)return;
   let lab=host.querySelector('app-signal-lab');const fresh=!lab;if(!lab)lab=this.doc.createElement('app-signal-lab');
   if(lab.getAttribute('lang')!==this.lang)lab.setAttribute('lang',this.lang);
   if(explicit){const intent=practiceToolIntent(this.doc.defaultView?.location.search??'',this.doc.defaultView?.location.hash??'#practice-signal-lab');if(intent?.tile==='practice-signal-lab')lab.setAttribute(intent.attr,intent.value);}if(fresh)host.appendChild(lab);
   if(!this.doc.getElementById('signal-lab-module')){
     const script=this.doc.createElement('script');script.id='signal-lab-module';script.type='module';script.src=LAB_MODULE_ASSETS['signal-lab'];
     script.onerror=()=>script.remove();this.doc.head.appendChild(script);
   }
 }
 private mountAiTrading(){
   const host=this.doc.getElementById('ai-trading-host');if(!host||!this.doc.defaultView)return;
   let lab=host.querySelector('app-ai-trading');if(!lab){lab=this.doc.createElement('app-ai-trading');host.appendChild(lab);}
   lab.setAttribute('lang',this.lang);
   if(!this.doc.getElementById('ai-trading-module')){
     const script=this.doc.createElement('script');script.id='ai-trading-module';script.type='module';script.src=LAB_MODULE_ASSETS['ai-trading'];
     script.onerror=()=>script.remove();this.doc.head.appendChild(script);
   }
 }
 private mountBacktest(id:string,explicit=false){
   const mode=BACKTEST_IDS.includes(id as typeof BACKTEST_IDS[number])?id.split('-')[1]:'';
   if(!mode)return;
   const host=this.doc.getElementById(mode+'-backtest-host');if(!host||!this.doc.defaultView)return;
   let lab=host.querySelector('app-bot-backtest');const fresh=!lab;if(!lab){lab=this.doc.createElement('app-bot-backtest');lab.setAttribute('lang',this.lang);lab.setAttribute('mode',mode);}
   if(explicit){const intent=practiceToolIntent(this.doc.defaultView?.location.search??'',this.doc.defaultView?.location.hash??'#'+id);if(intent?.tile===id){lab.removeAttribute(intent.attr==='data-rule'?'data-view':'data-rule');lab.setAttribute(intent.attr,intent.value);}}if(fresh)host.appendChild(lab);
   if(!this.doc.getElementById('bot-backtest-module')){
     const script=this.doc.createElement('script');script.id='bot-backtest-module';script.type='module';script.src=LAB_MODULE_ASSETS['bot-backtest'];
     script.onerror=()=>script.remove();this.doc.head.appendChild(script);
   }
 }

 readonly t=this.localized.COPY[this.lang]; readonly exit=this.localized.EXIT_COPY[this.lang];
 readonly categoryHref='/'+this.lang+'/freestudying#group-practice-and-strategies';
 readonly section=signal(-1);readonly filter=signal<'all'|'single'|'combo'>('all');readonly query=signal('');
 // Only trusted, generated SVG from the checked-in artifact; never user text or URL input.
 readonly theoryLabels=this.localized.THEORY_LABELS[this.lang];readonly otherTheory=this.localized.OTHER_THEORY;
 readonly theory=this.localized.THEORY.map(x=>({...x,entrySvg:this.sanitizer.bypassSecurityTrustHtml(theoryDiagram(x.id,'entry')),exitSvg:this.sanitizer.bypassSecurityTrustHtml(theoryDiagram(x.id,'exit'))}));
 readonly quizLabels=this.localized.QUIZ_LABELS[this.lang];
 readonly quizzes=Object.fromEntries(Object.entries(this.localized.PRACTICE).map(([id,questions])=>[id,questions.map(q=>({...q,chart:this.sanitizer.bypassSecurityTrustHtml(practiceDiagram(q))}))]));
 readonly quizState=signal<Record<string,{step:number;choice:number|null}>>({});
 quiz(id:string){return this.quizState()[id]??{step:0,choice:null};}
 question(id:string){return this.quizzes[id][this.quiz(id).step];}
 choose(id:string,choice:number){if(choice<0||choice>=this.question(id).choices.length)return;this.quizState.update(s=>({...s,[id]:{...this.quiz(id),choice}}));}
 nextQuiz(id:string){const state=this.quiz(id);if(state.step===0&&state.choice===this.question(id).correct)this.quizState.update(s=>({...s,[id]:{step:1,choice:null}}));}
 resetQuiz(id:string){this.quizState.update(s=>({...s,[id]:{step:0,choice:null}}));}
 readonly studySections=[
  {section:6,prefix:'pattern',slug:'chart-patterns',labels:this.localized.PATTERN_LABELS[this.lang],cards:this.localized.PATTERNS.map(x=>({...x,svg:this.sanitizer.bypassSecurityTrustHtml(patternDiagram(x.chart))}))},
  {section:7,prefix:'candle-pattern',slug:'candlestick-patterns',labels:this.localized.CANDLE_LABELS[this.lang],cards:this.localized.CANDLESTICKS.map(x=>({...x,svg:this.sanitizer.bypassSecurityTrustHtml(candlestickDiagram(x.chart))}))},
  {section:8,prefix:'fib',slug:'fibonacci-levels',labels:this.localized.FIB_LABELS[this.lang],cards:this.localized.FIBONACCI.map(x=>({...x,svg:this.sanitizer.bypassSecurityTrustHtml(fibonacciDiagram(x.chart))}))},
 ];
 readonly patternAnswers=signal<Record<string,number>>({});
 choosePattern(id:string,index:number){if(index===0||index===1)this.patternAnswers.update(s=>({...s,[id]:index}));}
 resetPattern(id:string){this.patternAnswers.update(s=>Object.fromEntries(Object.entries(s).filter(([key])=>key!==id)));}
 readonly tabNames=[...{ru:['Как торговать по индикаторам','Как торговать сеткой и мартингейлом','Как торговать с помощью ботов и ИИ','Как торговать по Smart Money','Как торговать по Price Action','Как торговать по методу Вайкоффа'],uk:['Як торгувати за індикаторами','Як торгувати сіткою та мартингейлом','Як торгувати за допомогою ботів і ШІ','Як торгувати за Smart Money','Як торгувати за Price Action','Як торгувати за методом Вайкоффа'],en:['How to trade with indicators','How to trade with grids and Martingale','How to trade with bots and AI','How to trade with Smart Money','How to trade with Price Action','How to trade using the Wyckoff method']}[this.lang],...this.studySections.map(x=>x.labels.title)];
 readonly tabSubtitles=[...this.t.sub,...this.theory.map(x=>x.subtitle[this.lang]),...this.studySections.map(x=>x.labels.subtitle)];
 readonly icons=this.localized.SECTION_ICONS.map(x=>this.sanitizer.bypassSecurityTrustHtml(x));
 readonly methodIcons=['/assets/img/content/course-module-sliders.svg','/assets/img/content/course-module-target.svg','/assets/img/content/course-module-volume.svg','/assets/img/content/course-module-chart.svg','/assets/img/content/course-module-arrows.svg','/assets/img/content/course-module-sliders.svg'];
 readonly schemes=Object.fromEntries(['grid','martin','bot','ai'].map(k=>[k,this.sanitizer.bypassSecurityTrustHtml(scheme(k))]));
 readonly rows=this.localized.STRATEGIES.map((r,index)=> {
  const rule=[...r.rules[this.lang]];
  const full=(this.localized.FULL_SELL[this.lang] as Record<string,string>)[r.id];if(full)rule[3]=full;
  return {...r,index:index+1,rule,description:(this.localized.DESCRIPTIONS[this.lang] as Record<string,string>)[r.id],buySvg:this.sanitizer.bypassSecurityTrustHtml(r.buy.labels),sellSvg:this.sanitizer.bypassSecurityTrustHtml(r.sell.labels)};
 });
 readonly singles=this.rows.filter(r=>r.group==='single');readonly combinations=this.rows.filter(r=>r.group==='combo');
 private readonly searchByRow=new Map(this.rows.map(r=>[r,[r.id,...r.rule,r.description].join(' ').toLocaleLowerCase()]));
 private readonly normalizedQuery=computed(()=>this.query().trim().toLocaleLowerCase());
 // Query/filter signals are the only reasons to recalculate this static catalogue.
 private readonly visibleRows=computed(()=>{
  const filter=this.filter(),query=this.normalizedQuery();
  const rows=new Set<typeof this.rows[number]>(),counts={single:0,combo:0};
  for(const row of this.rows)if(this.rowMatches(row,filter,query)){rows.add(row);counts[row.group]++;}
  return {rows,counts};
 });
 readonly visibleTotal=computed(()=>this.visibleRows().rows.size);
 readonly groups=[{id:'single',name:this.t.single,rows:this.singles},{id:'combo',name:this.t.combo,rows:this.combinations}] as const;
 private rowMatches(r:typeof this.rows[number],filter:'all'|'single'|'combo',query:string){return (filter==='all'||filter===r.group)&&(!query||(this.searchByRow.get(r)??[r.id,...r.rule,r.description].join(' ').toLocaleLowerCase()).includes(query));}
 matches(r:typeof this.rows[number]){return this.searchByRow.has(r)?this.visibleRows().rows.has(r):this.rowMatches(r,this.filter(),this.normalizedQuery());}
 count(group:typeof this.groups[number]){return this.groups.includes(group)?this.visibleRows().counts[group.id]:group.rows.filter(r=>this.matches(r)).length;}
 setQuery(event:Event){this.query.set((event.target as HTMLInputElement).value);this.saveSection(this.doc.defaultView?.scrollY);}
 percentage(n:number|null,signed=false){return n===null?'—':(signed&&n>0?'+':'')+cachedNumberFormat(this.lang==='en'?'en-US':this.lang,{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)+'%';}
 ratio(n:number,total:number){return total?this.percentage(n/total*100):'—';}
 date(date:string|null){if(!date)return this.t.scheme;const [y,m,d]=date.split('-');return this.lang==='en'?date:d+'.'+m+'.'+y;}
 work(tile:string,param?:{key:'rule'|'view';value:string}){return '/'+this.lang+'/freestudying/trading-strategies'+(param?clientLinkFragment(tile,{[param.key]:param.value}):'#'+tile);}
 theoryHref(slug:string,fragment:string){return '/'+this.lang+'/freestudying/'+slug+(fragment?'#'+fragment:'');}
 legendText(id:string){return STRATEGY_LEGEND_NAMES[id]?.[this.lang]??id;}
 readonly legendLabels={ru:{price:'На цене',levels:'Пунктир — уровни'},uk:{price:'На ціні',levels:'Пунктир — рівні'},en:{price:'On price',levels:'Dashed — levels'}}[this.lang];
 get martinExample(){return {ru:'Открыть пример SMA Long-only (+1,21%)',uk:'Відкрити приклад SMA Long-only (+1,21%)',en:'Open SMA Long-only example (+1.21%)'}[this.lang];}
 get martinRisk(){return {ru:'Среднее рассчитано по 24 отдельным счетам, не по одному бэктесту. В Long/Short без лимита худший результат −40,60%, в 2 из 24 прогонов не хватило капитала.',uk:'Середнє розраховано за 24 окремими рахунками, не за одним бектестом. У Long/Short без ліміту найгірший результат −40,60%, у 2 із 24 прогонів не вистачило капіталу.',en:'The mean is across 24 separate accounts, not one backtest. In Long/Short without a step limit the worst return was −40.60%; 2 of 24 runs could not fund the next entry.'}[this.lang];}
 get sampleNote(){return this.lang==='ru'?'Условия определяются на закрытой свече. Мини-графики показывают первые архивные Buy и Sell, если сигналы были, а не лучшие сделки. Треугольник на свече сигнала; сделка исполняется на следующем открытии.':this.lang==='uk'?'Умови визначаються на закритій свічці. Мініграфіки показують перші архівні Buy і Sell, якщо сигнали були, а не найкращі угоди. Трикутник на свічці сигналу; угода виконується на наступному відкритті.':'Conditions are evaluated on the completed candle. Mini charts show the first archival Buy and Sell, when signals occurred, not the best trades. A triangle marks the signal candle; trade execution is at the next open.';}
 get faqTitle(){return {ru:'Часто задаваемые вопросы',uk:'Поширені запитання',en:'Frequently asked questions'}[this.lang];}
}
