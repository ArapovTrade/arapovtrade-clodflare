import { Component, ChangeDetectionStrategy, ElementRef, Input, afterNextRender, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Area, ChartPoint, ExerciseId, ExerciseLang, chartExercises, matchedPointFlags, scorePoints, pointMatches } from './chart-exercise.data';

const frameMentions: Partial<Record<ExerciseId, Record<ExerciseLang, string>>> = {
 range:{ru:'авторском кадре',uk:'авторському кадрі',en:'author’s frame'},
 priority:{ru:'Позднее автор отметил',uk:'Пізніше автор позначив',en:'The author later marked'},
 reversal:{ru:'на кадре',uk:'на кадрі',en:'in the frame'},
 'level-return':{ru:'На следующем кадре',uk:'На наступному кадрі',en:'In the next frame'},
 'wyckoff-evidence':{ru:'на следующем кадре',uk:'На наступному кадрі',en:'In the next frame'}
};
const ui = {
 ru:{practice:'Практика',source:'Авторский разбор',initial:'Исходный кадр',author:'Авторская разметка',check:'Проверить',reset:'Начать заново',my:'Мои отметки',show:'Авторский кадр',correct:'Верно',review:'Сравните с авторским разбором',points:'Совпадений с выбранными областями',approx:'Допустимо небольшое отклонение от уровня или точки.',keys:'Для отметки можно использовать стрелки клавиатуры и Enter.',select:'Выберите один ответ.',selected:'Отмечено',sourceNote:'Архивный кадр TradingView из авторского обзора. Масштаб на другом кадре может отличаться.',frame:'Кадр',correctArea:'Область авторского решения'},
 uk:{practice:'Практика',source:'Авторський розбір',initial:'Вихідний кадр',author:'Авторська розмітка',check:'Перевірити',reset:'Почати знову',my:'Мої позначки',show:'Авторський кадр',correct:'Правильно',review:'Порівняйте з авторським розбором',points:'Збігів із вибраними областями',approx:'Допустиме невелике відхилення від рівня або точки.',keys:'Для позначки можна використати стрілки клавіатури та Enter.',select:'Оберіть одну відповідь.',selected:'Позначено',sourceNote:'Архівний кадр TradingView із авторського огляду. Масштаб іншого кадру може відрізнятися.',frame:'Кадр',correctArea:'Область авторського рішення'},
 en:{practice:'Practice',source:'Author’s review',initial:'Starting frame',author:'Author’s annotations',check:'Check',reset:'Start again',my:'My marks',show:'Author’s frame',correct:'Correct',review:'Compare with the author’s review',points:'Matches with the reference areas',approx:'A small deviation from the reference level or point is acceptable.',keys:'Use arrow keys and Enter to place a mark with the keyboard.',select:'Choose one answer.',selected:'Marked',sourceNote:'Archived TradingView frame from the author’s review. The other frame may use a different scale.',frame:'Frame',correctArea:'Author’s reference area'}
} as const;

@Component({
 selector:'app-course-chart-exercise',
 standalone:true,
 imports:[CommonModule],
 templateUrl:'./chart-exercise.component.html',
 styleUrl:'./chart-exercise.component.scss',
 changeDetection:ChangeDetectionStrategy.OnPush
})
export class ChartExerciseComponent {
 @Input({required:true}) exerciseId!:ExerciseId;
 @Input() lang:ExerciseLang='ru';
 @Input() dark=false;

 readonly opened=signal(false);
 constructor(){
  const host=inject<ElementRef<HTMLElement>>(ElementRef);
  // A native summary click can precede hydration. Its toggle event has already fired.
  afterNextRender(()=>{
   if(host.nativeElement.querySelector('details.chart-exercise[open]'))this.opened.set(true);
  });
 }
 readonly selected=signal<ChartPoint[]>([]);
 readonly option=signal<number|null>(null);
 readonly checked=signal(false);
 readonly showAuthor=signal(false);
 readonly cursor=signal<ChartPoint|null>(null);
 readonly zoomed=signal(false);
 readonly editIndex=signal<number|null>(null);
 get markHint(){return this.lang==='ru'?'Отметьте две точки на графике. Порядок любой.':this.lang==='uk'?'Позначте дві точки на графіку. Порядок довільний.':'Mark two points on the chart, in either order.';}
 get zoomLabel(){return this.lang==='ru'?'Увеличить':this.lang==='uk'?'Збільшити':'Zoom in';}
 get zoomOutLabel(){return this.lang==='ru'?'Уменьшить':this.lang==='uk'?'Зменшити':'Zoom out';}
 get editLabel(){return this.lang==='ru'?'Переместить':this.lang==='uk'?'Перемістити':'Move';}
 get selectedLabel(){return this.lang==='ru'?'Ваш ответ':this.lang==='uk'?'Ваша відповідь':'Your answer';}
 get correctLabel(){return this.lang==='ru'?'Верный ответ':this.lang==='uk'?'Правильна відповідь':'Correct answer';}
 get range(){return this.exerciseId==='range';}
 get cropLeft(){return this.exercise.initial.crop[0];}
 get cropRight(){return this.cropLeft+this.exercise.initial.crop[2];}
 markLabel(i:number,p:ChartPoint){return this.isCorrect(i,p)?this.areas.find(a=>pointMatches(a,p))?.label[this.lang]??'':'';}

 get exercise(){return chartExercises[this.exerciseId];}
 get text(){return this.exercise.copy[this.lang];}
 get labels(){return ui[this.lang];}
 get chartId(){return 'course-exercise-'+this.exerciseId+'-chart';}
 get chartHref(){return '/'+this.lang+'/freestudying/freeeducation#'+this.exercise.chapter;}
 get explanationLink(){
  const phrase=frameMentions[this.exerciseId]?.[this.lang];
  const explanation=this.text.explanation;
  const i=phrase?explanation.indexOf(phrase):-1;
  return i>=0&&phrase ? {before:explanation.slice(0,i),link:phrase,after:explanation.slice(i+phrase.length)} : {before:explanation+' ',link:this.labels.show,after:'.'};
 }
 openFrame(event:MouseEvent,figure:HTMLElement,author:boolean){
  event.preventDefault();
  this.showAuthor.set(author);
  requestAnimationFrame(()=>figure.scrollIntoView({block:'start',behavior:'smooth'}));
 }
 get frame(){return this.showAuthor()?this.exercise.author:this.exercise.initial;}
 get viewBox(){return this.frame.crop.join(' ');}
 get imageHref(){return '/assets/tv/moments/'+this.frame.file;}
 get areas(){return this.exercise.areas??[];}
 get step(){return Math.min(this.selected().length,this.areas.length-1);}
 get ready(){return this.areas.length ? this.selected().length===this.areas.length : this.option()!==null;}
 get score(){return scorePoints(this.areas,this.selected());}
 get correct(){return this.areas.length?this.score===this.areas.length:this.option()===this.exercise.correct;}

 toggle(event:Event) {
  this.opened.set((event.currentTarget as HTMLDetailsElement).open);
 }
 choose(index:number){
  if(!this.checked()&&index>=0&&index<(this.text.options?.length??0))this.option.set(index);
 }
 private place(point:ChartPoint){
  if(this.checked()||this.showAuthor()||!this.areas.length)return;
  const [x,y,w,h]=this.exercise.initial.crop;
  if(!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<x||point.x>x+w||point.y<y||point.y>y+h)return;
  const edit=this.editIndex();
  this.selected.update(old=>edit!==null?old.map((p,i)=>i===edit?point:p):old.length<this.areas.length?[...old,point]:old);
  this.editIndex.set(null);
  this.cursor.set(null);
 }
 tap(event:MouseEvent){
  if(this.checked()||!this.areas.length)return;
  const svg=event.currentTarget as SVGSVGElement;
  const matrix=svg.getScreenCTM();
  if(!matrix)return;
  const point=svg.createSVGPoint(); point.x=event.clientX; point.y=event.clientY;
  const p=point.matrixTransform(matrix.inverse());
  this.place({x:p.x,y:p.y});
 }
 keyboard(event:KeyboardEvent){
  if(this.checked()||!this.areas.length)return;
  const [x,y,w,h]=this.exercise.initial.crop;
  const p=this.cursor()??{x:x+w/2,y:y+h/2};
  const delta=event.shiftKey?20:5;
  if(event.key==='Enter'||event.key===' '){event.preventDefault();this.place(p);return;}
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
  event.preventDefault();
  this.cursor.set({x:Math.min(x+w,Math.max(x,p.x+(event.key==='ArrowRight'?delta:event.key==='ArrowLeft'?-delta:0))),y:Math.min(y+h,Math.max(y,p.y+(event.key==='ArrowDown'?delta:event.key==='ArrowUp'?-delta:0)))});
 }
 isCorrect(index:number,point:ChartPoint){return !!matchedPointFlags(this.areas,this.selected())[index];}
 check(){if(this.ready){this.checked.set(true);this.cursor.set(null);this.editIndex.set(null);}}
 reset(){this.selected.set([]);this.option.set(null);this.checked.set(false);this.showAuthor.set(false);this.cursor.set(null);this.editIndex.set(null);this.zoomed.set(false);}
}
