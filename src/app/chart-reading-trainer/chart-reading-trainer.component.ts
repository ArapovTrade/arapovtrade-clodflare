import { ChangeDetectionStrategy, Component, ElementRef, Input, OnDestroy, ViewChild, afterNextRender, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Annotation, Candle, ReadingQuestion, TrainerLang, questionsForTopic, readingChartBounds } from './chart-reading-trainer.data';

const copy = {
 ru:{title:'Тренажёр чтения графика с нуля',practice:'Практика',intro:'Выберите ответ на учебном графике, прочитайте объяснение и переходите к следующему заданию.',topics:['Свечи','Тренд и флет','Максимумы и минимумы','Поддержка и сопротивление','Пробой и возврат к уровню'],topic:'Тема',task:'Задание',of:'из',instruction:'Выберите один ответ.',chart:'Учебный график',units:'Условная шкала',correct:'Верно!',wrong:'Правильный ответ',next:'Следующее задание →',finish:'Посмотреть результат →',reset:'Начать заново',complete:'Практика завершена',again:'Пройти ещё раз',success:'Вы правильно ответили на все вопросы.',partial:'Вы можете повторить задания и закрепить чтение графика.',note:'Учебные схемы, без исторических котировок.',score:'Верные ответы',none:'Для интерактивной проверки необходимо включить JavaScript.'},
 uk:{title:'Тренажер читання графіка з нуля',practice:'Практика',intro:'Оберіть відповідь на навчальному графіку, прочитайте пояснення та переходьте до наступного завдання.',topics:['Свічки','Тренд і флет','Максимуми й мінімуми','Підтримка й опір','Пробій і повернення до рівня'],topic:'Тема',task:'Завдання',of:'з',instruction:'Оберіть одну відповідь.',chart:'Навчальний графік',units:'Умовна шкала',correct:'Правильно!',wrong:'Правильна відповідь',next:'Наступне завдання →',finish:'Переглянути результат →',reset:'Почати знову',complete:'Практику завершено',again:'Пройти ще раз',success:'Ви правильно відповіли на всі запитання.',partial:'Ви можете повторити завдання й закріпити читання графіка.',note:'Навчальні схеми, без історичних котирувань.',score:'Правильні відповіді',none:'Для інтерактивної перевірки потрібно ввімкнути JavaScript.'},
 en:{title:'Chart reading trainer for beginners',practice:'Practice',intro:'Choose an answer on the educational chart, read the explanation, and move to the next question.',topics:['Candles','Trends and ranges','Highs and lows','Support and resistance','Breakouts and returns'],topic:'Topic',task:'Question',of:'of',instruction:'Choose one answer.',chart:'Educational chart',units:'Illustrative scale',correct:'Correct!',wrong:'Correct answer',next:'Next question →',finish:'See results →',reset:'Start again',complete:'Practice complete',again:'Try again',success:'You answered every question correctly.',partial:'You can repeat the questions to reinforce the chart-reading basics.',note:'Educational diagrams, without historical quotes.',score:'Correct answers',none:'Enable JavaScript to use the interactive quiz.'}
} as const;

@Component({
 selector:'app-chart-reading-trainer',
 standalone:true,
 templateUrl:'./chart-reading-trainer.component.html',
 styleUrl:'./chart-reading-trainer.component.scss',
 changeDetection:ChangeDetectionStrategy.OnPush
})
export class ChartReadingTrainerComponent implements OnDestroy {
 @Input() lang:TrainerLang='ru';
 /** A chapter uses its six questions; the library article uses all 30. */
 @Input() topic:number|null=null;

 @ViewChild('plot',{static:true}) plot?:ElementRef<SVGSVGElement>;
 readonly opened=signal(false);
 readonly index=signal(0);
 readonly answers=signal<Readonly<Record<number,number>>>({});
 readonly finished=signal(false);
 readonly chartWidth=signal(620);
 private doc=inject(DOCUMENT);
 private host=inject<ElementRef<HTMLElement>>(ElementRef);
 private hashListener?:()=>void;
 private resizeObserver?:ResizeObserver;
 constructor(){
  afterNextRender(()=>{
   const view=this.doc.defaultView;
   if(!view)return;
   this.hashListener=()=>{if(this.host.nativeElement.id&&view.location.hash==='#'+this.host.nativeElement.id)this.opened.set(true);};
   view.addEventListener('hashchange',this.hashListener);
   this.hashListener();
   const node=this.plot?.nativeElement;
   if(node&&typeof ResizeObserver!=='undefined'){
    this.resizeObserver=new ResizeObserver(entries=>{
     const w=Math.round(entries[0]?.contentRect.width??0);
     if(w>=200&&w!==this.chartWidth())this.chartWidth.set(w);
    });
    this.resizeObserver.observe(node);
   }
  });
 }
 ngOnDestroy(){
  if(this.hashListener)this.doc.defaultView?.removeEventListener('hashchange',this.hashListener);
  this.resizeObserver?.disconnect();
 }
 get t(){return copy[this.lang];}
 get questions():readonly ReadingQuestion[]{return questionsForTopic(this.topic);}
 get q(){return this.questions[this.index()]??this.questions[0];}
 get current(){return this.q.copy[this.lang];}
 get total(){return this.questions.length;}
 get title(){return this.topic===null?this.t.title:this.t.practice+': '+this.t.topics[this.topic];}
 get answer(){return this.answers()[this.q.id]??null;}
 private resultCache?:{answers:Readonly<Record<number,number>>,topic:number|null,answered:number,score:number};
 private get result(){
  const answers=this.answers(),topic=this.topic;
  if(this.resultCache?.answers!==answers||this.resultCache.topic!==topic){
   let answered=0,score=0;
   for(const q of this.questions){if(answers[q.id]!==undefined)answered++;if(answers[q.id]===q.correct)score++;}
   this.resultCache={answers,topic,answered,score};
  }
  return this.resultCache;
 }
 get answered(){return this.result.answered;}
 get score(){return this.result.score;}
 get progress(){return this.answered/this.total*100;}
 get isCorrect(){return this.answer===this.q.correct;}
 get last(){return this.answered===this.total;}
 get topicIndex(){return this.q.topic;}
 get W(){return this.chartWidth();}
 get H(){return this.W<460?244:296;}
 readonly left=14;
 readonly right=40;
 readonly top=30;
 readonly bottom=23;
 get plotW(){return this.W-this.left-this.right;}
 get plotH(){return this.H-this.top-this.bottom;}
 get bounds(){return readingChartBounds(this.q);}
 X(i:number){return this.left+(i+.5)*this.plotW/this.q.candles.length;}
 Y(v:number){const {lo,hi}=this.bounds;return this.top+(hi-v)/(hi-lo)*this.plotH;}
 get candleW(){return this.q.candles.length===1?Math.min(65,this.plotW*.22):Math.max(4,Math.min(18,this.plotW/this.q.candles.length*.59));}
 get spacing(){return this.plotW/this.q.candles.length;}
 bodyY(c:Candle){return Math.min(this.Y(c[0]),this.Y(c[3]));}
 bodyH(c:Candle){return Math.max(1.6,Math.abs(this.Y(c[0])-this.Y(c[3])));}
 candleClass(c:Candle){return c[3]>=c[0]?'chart-up':'chart-down';}
 lineY(a:Annotation){return a.kind==='level'?this.Y(a.price):0;}
 pointX(a:Annotation){return a.kind==='point'?this.X(a.index):0;}
 pointY(a:Annotation){return a.kind==='point'?this.Y(this.q.candles[a.index][a.side==='high'?1:2]):0;}
 pointLabelY(a:Annotation){return a.kind==='point'?this.pointY(a)+(a.side==='high'?-24:8):0;}
 segmentX(a:Annotation){return a.kind==='segment'?this.X(a.from)-this.spacing/2:0;}
 segmentW(a:Annotation){return a.kind==='segment'?(a.to-a.from+1)*this.spacing:0;}
 candleBoxX(a:Annotation){return a.kind==='candle'||a.kind==='body'?this.X(a.index)-this.candleW/2-5:0;}
 candleBoxY(a:Annotation){if(a.kind==='candle')return this.Y(this.q.candles[a.index][1])-4;if(a.kind==='body')return this.bodyY(this.q.candles[a.index])-4;return 0;}
 candleBoxH(a:Annotation){if(a.kind==='candle')return this.Y(this.q.candles[a.index][2])-this.Y(this.q.candles[a.index][1])+8;if(a.kind==='body')return this.bodyH(this.q.candles[a.index])+8;return 0;}
 path(a:Annotation){return a.kind==='trend'?a.points.map((p,i)=>(i?'L':'M')+' '+this.X(p.index)+' '+this.Y(p.price)).join(' '):'';}
 private markCache?:{question:ReadingQuestion,revealed:boolean,marks:{a:Annotation,correct:boolean}[],segments:{a:Annotation,correct:boolean}[],foreground:{a:Annotation,correct:boolean}[]};
 private get markGroups(){
  const question=this.q,revealed=this.answer!==null;
  if(this.markCache?.question!==question||this.markCache.revealed!==revealed){
   const marks=[...question.before.map(a=>({a,correct:false})),...(revealed?question.after.map(a=>({a,correct:true})):[])];
   this.markCache={question,revealed,marks,segments:marks.filter(x=>x.a.kind==='segment'),foreground:marks.filter(x=>x.a.kind!=='segment')};
  }
  return this.markCache;
 }
 get marks(){return this.markGroups.marks;}
 get segments(){return this.markGroups.segments;}
 get foreground(){return this.markGroups.foreground;}
 toggle(e:Event){this.opened.set((e.currentTarget as HTMLDetailsElement).open);}
 choose(option:number){
  if(this.answer!==null||option<0||option>=this.current.options.length)return;
  const id=this.q.id;this.answers.update(old=>({...old,[id]:option}));
 }
 next(){
  if(this.answer===null)return;
  if(this.answered===this.total){this.finished.set(true);return;}
  if(this.index()+1<this.total){this.index.update(i=>i+1);return;}
  const nextUnanswered=this.questions.findIndex(q=>this.answers()[q.id]===undefined);
  if(nextUnanswered!==-1){this.index.set(nextUnanswered);return;}
  this.finished.set(true);
 }
 jump(e:Event){
  if(this.topic!==null)return;
  const group=Number((e.target as HTMLSelectElement).value);
  const first=this.questions.findIndex(q=>q.topic===group&&this.answers()[q.id]===undefined);
  const fallback=this.questions.findIndex(q=>q.topic===group);
  if(fallback<0)return;
  this.finished.set(false);this.index.set(first>=0?first:fallback);
 }
 reset(){this.answers.set({});this.index.set(0);this.finished.set(false);}
}
