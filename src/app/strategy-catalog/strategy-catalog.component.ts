import { Component, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { LibraryArticleComponent } from '../library-article/library-article.component';
import { ThemeservService } from '../servises/themeserv.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { COPY, EXIT_COPY, DESCRIPTIONS, FULL_SELL, SECTION_ICONS, scheme } from './strategy-catalog.copy';
import { STRATEGIES } from './strategy-catalog.data';
import { THEORY, THEORY_LABELS, OTHER_THEORY, theoryDiagram } from './strategy-theory.data';
import { ArticleVisualPracticeComponent } from '../article-visual-practice/article-visual-practice.component';
import { EntryPracticeComponent } from '../course-entry-practice/entry-practice.component';

type Lang='ru'|'uk'|'en';
@Component({
 selector:'app-strategy-catalog',standalone:true,imports:[LibraryArticleComponent,RouterLink,ArticleVisualPracticeComponent,EntryPracticeComponent],
 templateUrl:'./strategy-catalog.component.html',styleUrl:'./strategy-catalog.component.scss'
})
export class StrategyCatalogComponent {
 readonly lang=inject(ActivatedRoute).snapshot.data['strategyLang'] as Lang;
 readonly dark=toSignal(inject(ThemeservService).getTheme(),{initialValue:false});
 private readonly sanitizer=inject(DomSanitizer);
 readonly t=COPY[this.lang]; readonly exit=EXIT_COPY[this.lang];
 readonly categoryHref='/'+this.lang+'/freestudying#group-trade-examples';
 readonly section=signal(0);readonly filter=signal<'all'|'single'|'combo'>('all');readonly query=signal('');
 // Only trusted, generated SVG from the checked-in artifact; never user text or URL input.
 readonly theoryLabels=THEORY_LABELS[this.lang];readonly otherTheory=OTHER_THEORY;
 readonly theory=THEORY.map(x=>({...x,entrySvg:this.sanitizer.bypassSecurityTrustHtml(theoryDiagram(x.id,'entry')),exitSvg:this.sanitizer.bypassSecurityTrustHtml(theoryDiagram(x.id,'exit'))}));
 readonly tabNames=[...this.t.tabs,...this.theory.map(x=>x.title[this.lang])];
 readonly tabSubtitles=[...this.t.sub,...this.theory.map(x=>x.subtitle[this.lang])];
 readonly icons=SECTION_ICONS.map(x=>this.sanitizer.bypassSecurityTrustHtml(x));
 readonly methodIcons=['/assets/img/content/course-module-sliders.svg','/assets/img/content/course-module-target.svg','/assets/img/content/course-module-volume.svg'];
 readonly schemes=Object.fromEntries(['grid','martin','bot','ai'].map(k=>[k,this.sanitizer.bypassSecurityTrustHtml(scheme(k))]));
 readonly rows=STRATEGIES.map((r,index)=> {
  const rule=[...r.rules[this.lang]];
  const full=(FULL_SELL[this.lang] as Record<string,string>)[r.id];if(full)rule[3]=full;
  return {...r,index:index+1,rule,description:(DESCRIPTIONS[this.lang] as Record<string,string>)[r.id],buySvg:this.sanitizer.bypassSecurityTrustHtml(r.buy.svg),sellSvg:this.sanitizer.bypassSecurityTrustHtml(r.sell.svg)};
 });
 readonly singles=this.rows.filter(r=>r.group==='single');readonly combinations=this.rows.filter(r=>r.group==='combo');
 readonly visibleTotal=computed(()=>this.rows.filter(r=>this.matches(r)).length);
 readonly groups=[{id:'single',name:this.t.single,rows:this.singles},{id:'combo',name:this.t.combo,rows:this.combinations}] as const;
 matches(r:typeof this.rows[number]){return (this.filter()==='all'||this.filter()===r.group)&&(!this.query().trim()||[r.id,...r.rule,r.description].join(' ').toLocaleLowerCase().includes(this.query().trim().toLocaleLowerCase()));}
 count(group:typeof this.groups[number]){return group.rows.filter(r=>this.matches(r)).length;}
 setQuery(event:Event){this.query.set((event.target as HTMLInputElement).value);}
 percentage(n:number|null,signed=false){return n===null?'—':(signed&&n>0?'+':'')+n.toLocaleString(this.lang==='en'?'en-US':this.lang,{minimumFractionDigits:2,maximumFractionDigits:2})+'%';}
 ratio(n:number,total:number){return total?this.percentage(n/total*100):'—';}
 date(date:string|null){if(!date)return this.t.scheme;const [y,m,d]=date.split('-');return this.lang==='en'?date:d+'.'+m+'.'+y;}
 work(tile:string,param?:{key:'rule'|'view';value:string}){return '/'+this.lang+'/freestudying/trading-practice'+(param?'?'+param.key+'='+encodeURIComponent(param.value):'')+'#'+tile;}
 theoryHref(slug:string,fragment:string){return '/'+this.lang+'/freestudying/'+slug+'#'+fragment;}
 get sampleNote(){return this.lang==='ru'?'Условия определяются на закрытой свече. Мини-графики показывают первые реальные Buy и Sell по каждому правилу, а не лучшие сделки.':this.lang==='uk'?'Умови визначаються на закритій свічці. Мініграфіки показують перші реальні Buy і Sell за кожним правилом, а не найкращі угоди.':'Conditions are evaluated on the completed candle. Mini charts show the first actual Buy and Sell for each rule, not the best trades.';}
 get faqTitle(){return {ru:'Часто задаваемые вопросы',uk:'Поширені запитання',en:'Frequently asked questions'}[this.lang];}
}
