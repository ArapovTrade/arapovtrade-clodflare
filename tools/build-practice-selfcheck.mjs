// Generate the self-check bank from the existing course, never from invented answers.
import fs from 'node:fs';
import { parse } from 'parse5';
const data=fs.readFileSync('src/app/learning/learning-routes.data.ts','utf8');
const titles=JSON.parse(data.match(/export const courseChapterTitles: Readonly<Record<string, LocalizedText>> = ([\s\S]*?);\nexport function unitKey/)[1]);
const walk=(n,f)=>{f(n);for(const x of n.childNodes||[])walk(x,f)};
const attrs=n=>Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]));
const text=n=>n.nodeName==='#text'?n.value:(n.childNodes||[]).map(text).join('');
const tidy=n=>text(n).replace(/\s+/g,' ').trim();
const all={};
for(const l of ['ru','uk','en']){
 const file=`src/app/${l}-module/${l}-home/${l}-trading/fourty-five-${l}-artickle/home-${l}-fourty-five/home-${l}-fourty-five.component.html`;
 let current='',counts={};
 walk(parse(fs.readFileSync(file,'utf8')),n=>{
  if(n.tagName==='h2'&&(titles[attrs(n).id]||attrs(n).id==='roadmap'))current=attrs(n).id;
  if(!(attrs(n).class||'').split(' ').includes('course-selfcheck-question'))return;
  if(!current)throw Error('Self-check outside a course chapter');
  const question=n.childNodes.find(x=>x.tagName==='p'),details=n.childNodes.find(x=>x.tagName==='details');
  const answer=details?.childNodes.filter(x=>x.tagName==='p').map(tidy).join(' ');
  if(!question||!answer)throw Error('Invalid question '+current+' '+l);
  const i=counts[current]=(counts[current]||0)+1,id=`self-${current}-${i}`;
  all[id]??={id,chapter:current,question:{},answer:{}};
  all[id].question[l]=tidy(question);all[id].answer[l]=answer;
 });
 if(Object.keys(counts).length!==32||Object.values(counts).some(x=>x!==2))throw Error('Expected 64 questions '+l);
}
// The course preserves the author's voice; the workshop uses neutral instructional wording.
// These adaptations retain the exact course concepts and source anchors.
const l=(ru,uk,en)=>({ru,uk,en});
const neutral={
 'self-indicatorsInTrading-2':{
  question:l('Какую роль играют индикаторы в системе курса?','Яку роль відіграють індикатори в системі курсу?','What role do indicators play in the course system?'),
  answer:l('Вспомогательную. Сначала проверяют структуру, объём и реакцию цены. Индикатор используют, если понятно, какое наблюдение он добавляет.','Допоміжну. Спочатку перевіряють структуру, обсяг і реакцію ціни. Індикатор використовують, якщо зрозуміло, яке спостереження він додає.','Indicators play a supporting role. Check structure, volume and the price reaction first. Use an indicator when it adds a clear observation.')},
 'self-system-1':{question:l('В каком порядке проверяют модели покупки и продажи в системе курса?','У якому порядку перевіряють моделі купівлі та продажу в системі курсу?','In what order are long and short setups checked in the course system?')},
 'self-system-2':{answer:{...all['self-system-2'].answer,en:'The low at point 4 must stay above the low of range 2 in this setup. Then check that price moves back above the PCL and rallies again at point 5.'}},
 'self-howToLeave-1':{
  question:l('Где в системе курса планируют стоп для покупки и продажи?','Де в системі курсу планують стоп для купівлі й продажу?','Where is the stop placed for a long and a short position in the course system?'),
  answer:l('При покупке стоп планируют под минимумом точки 4, если он выше нижней границы диапазона 2. При продаже стоп планируют над максимумом точки 4, если он ниже верхней границы диапазона 2.','Для купівлі мінімум відкату в точці 4 має бути вищим за мінімум діапазону 2. Стоп планують нижче мінімуму в точці 4. Для продажу максимум у точці 4 має бути нижчим за вершини діапазону 2. Стоп планують вище максимуму в точці 4. Вихід ціни за відповідний екстремум скасовує сценарій.','For a long position, the stop is placed below the higher low at point 4. For a short position, it is placed above the lower high. A fall below that low or a rise above that high invalidates the respective setup.')},
 'self-howToLeave-2':{
  question:l('Как в системе курса выбирают цель сделки?','Як у системі курсу вибирають ціль угоди?','How is the trade target chosen in the course system?'),
  answer:l('До входа отмечают ближайшую значимую противоположную зону. Если ближайшее препятствие не оставляет места для выбранного соотношения риска и прибыли, сделку пропускают.','До входу позначають найближчу значущу протилежну зону. Якщо найближча перешкода не залишає місця для вибраного співвідношення ризик/прибуток, угоду пропускають.','Before entering, mark the nearest significant opposing zone. If the nearest obstacle leaves too little room for the chosen risk/reward ratio, skip the trade.')},
 'self-exchange-trade-2':{
  question:l('С чего новичку начать выбор инструмента?','З чого новачку почати вибір інструмента?','How should a beginner choose an instrument?'),
  answer:{...all['self-exchange-trade-2'].answer,ru:'Начните с одного доступного инструмента. Разберитесь в его котировке, размере позиции и расходах, проверьте спецификацию, условия демо и ликвидность.'}},
 'self-demo-2':{
  question:l('Какое начальное задание предусмотрено для практики на демосчёте?','Яке початкове завдання передбачено для демопрактики?','What assignment is set at the start of demo trading?'),
  answer:{...all['self-demo-2'].answer,ru:'Выполните не менее 100 демо-сделок по одинаковым правилам. После этого разберите результат и нарушения, даже если серия закончилась в плюс.'}},
 'self-reversals-2':{answer:l('Цена пробивает УСП вверх. На откате уровень удерживается как поддержка, и формируется более высокий минимум. Затем проверяют, обновила ли цена предыдущий максимум.','Проходження позначеного РЗП, його утримання та підвищення мінімумів. Потім перевіряють, чи оновила ціна попередній максимум.','Price breaks above the marked PCL, the level holds on a retest, and a higher low forms. Then check whether price rises above the previous high.')},
 'self-size-2':{question:l('Лимит риска 350 долларов, риск одного контракта 1 500 долларов. Сколько целых контрактов допустимо открыть?','Ліміт ризику 350 доларів, ризик одного контракту 1 500 доларів. Скільки цілих контрактів допустимо відкрити?','Risk limit $350, risk per contract $1,500. How many whole contracts can be opened?')},
 'self-effort-2':{answer:{...all['self-effort-2'].answer,ru:'Сравните размах бара, цену закрытия и последующее движение. При высоком объёме и слабом продвижении цены проверьте, сдерживают ли движение встречные заявки.'}}
};
for(const [id,override] of Object.entries(neutral)){if(!all[id])throw Error('Missing original self-check '+id);Object.assign(all[id],override);}
fs.writeFileSync('src/app/practice/selfcheck.data.ts',"import { LocalizedText } from '../learning/learning-routes.data';\nexport interface SelfCheck { id: string; chapter: string; question: LocalizedText; answer: LocalizedText; }\n// Derived from the existing course chapters and roadmap; neutral workshop wording. Regenerate with tools/build-practice-selfcheck.mjs.\nexport const selfChecks: readonly SelfCheck[] = "+JSON.stringify(Object.values(all),null,2)+';\n');
console.log('64 original self-checks across 31 course chapters and the roadmap, all three languages');
