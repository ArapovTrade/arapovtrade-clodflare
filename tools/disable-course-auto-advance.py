# Preserve feedback and progression; only the learner can navigate to the next action.
from pathlib import Path
import json,re,hashlib,sys
d=Path('public/assets/interactive-course');m=json.loads((d/'course-manifest.json').read_text())
if m['mobileLayout']['revision']=='parallel-runtime-manual-next':
 print('Explicit navigation already generated');sys.exit(0)
assert m['mobileLayout']['revision']=='stable-feedback-parallel-runtime'
copy={
'ru':dict(next='Дальше →',correct='✓ Верно',review='Ответ разобран',saved='Задание сохранено',finished='Начало пройдено ✓',wait='Выполните выделенное действие'),
'uk':dict(next='Далі →',correct='✓ Правильно',review='Відповідь розібрано',saved='Завдання збережено',finished='Вступ пройдено ✓',wait='Виконайте виділену дію'),
'en':dict(next='Next →',correct='✓ Correct',review='Answer reviewed',saved='Exercise saved',finished='Introduction complete ✓',wait='Complete the highlighted action')}
def put(lang,s):
 b=s.encode();name='runtime-'+lang+'-'+hashlib.sha256(b).hexdigest()[:20]+'.js';p=d/name
 if p.exists():assert p.read_bytes()==b
 else:p.write_bytes(b)
 return name,len(b)
def replace_once(s,old,new):
 assert s.count(old)==1,(old[:100],s.count(old));return s.replace(old,new)
def line_replace(s,prefix,new):
 lines=s.splitlines(keepends=True);idx=[i for i,x in enumerate(lines) if x.lstrip().startswith(prefix)]
 assert len(idx)==1,(prefix,len(idx))
 lines[idx[0]]=new+'\n';return ''.join(lines)
for l,c in copy.items():
 f=d/(l+'.html');html=f.read_text();files=re.search('data-runtime="([^"]+)"',html)[1].split(',');loc=m['locales'][l]
 for i in [2,3,4]:
  old=files[i].removeprefix('./');s=(d/old).read_text()
  if i==2:
   hints={'ru':('Верно. Следующий шаг…','Верно. Нажмите «Дальше».'),'uk':('Правильно. Наступний крок…','Правильно. Натисніть «Далі».'),'en':('Correct. Next step…','Correct. Select Next when ready.')}
   a,b=hints[l];assert s.count(a)==2;s=s.replace(a,b)
  elif i==3:
   # Credit the correct action immediately, but never advance the lesson automatically.
   s=replace_once(s,'function renderInstruction(){syncCourseNavigation','function renderInstruction(){creditIntro();syncCourseNavigation')
   s=line_replace(s,"$('next').textContent=state.finished?",f" $('next').textContent=state.finished?{json.dumps(c['finished'],ensure_ascii=False)}:state.done?{json.dumps(c['correct'],ensure_ascii=False)}:{json.dumps(c['wait'],ensure_ascii=False)};$('next').setAttribute('aria-disabled','true');$('next').disabled=true;$('next').classList.toggle('auto-success',state.done);")
   s=line_replace(s,'function scheduleIntro()', 'function scheduleIntro(){/* Feedback stays until the learner chooses Next. */}')
   s=line_replace(s,'function advanceIntro()', 'function advanceIntro(){/* Navigation is handled only by the explicit course button. */}')
  else:
   s=replace_once(s," syncCourseNavigation((!!store.checked[id()]||!!store.done[id()]&&!!store.read[id()])&&!topicSkipped(id()));\n",'')
   s=replace_once(s,'manual=!!p?.optional,withReview=','manual=!!p,withReview=')
   s=replace_once(s,' const offerSkip=',' if(store.done[id()]&&creditTopic())renderSidebar();\n syncCourseNavigation(!historyNavigationPending&&!!(p||sk||store.checked[id()]||store.done[id()]&&store.read[id()]));\n const offerSkip=')
   # Keep the confirmation control from masquerading as an automatic next action.
   line=next(x for x in s.splitlines() if x.lstrip().startswith("$('next').textContent=store.checked"))
   rest=line[line.index(':!m?'):] # original translated unanswered-action labels
   s=line_replace(s,"$('next').textContent=store.checked",f" $('next').textContent=store.checked[id()]?{json.dumps(c['saved'],ensure_ascii=False)}:sk||withReview?{json.dumps(c['review'],ensure_ascii=False)}:success?{json.dumps(c['correct'],ensure_ascii=False)}"+rest)
   s=line_replace(s,"$('next').disabled=!!store.checked"," $('next').disabled=!!(store.checked[id()]||sk||success)||(!m&&validationTried!==session)||!!(m&&(!i.ready||(['field','sltp'].includes(m.kind)&&!String(session.microAnswer??'').trim())));")
   s=line_replace(s,'function scheduleAdvance()',"""function scheduleAdvance(){if(!step||!session||historyNavigationPending||store.checked[id()]||store.done[id()]||micro.pending()||micro.skipPending()||micro.current()||validationTried===session)return;const s=session,topic=id(),token='validate:'+topic;if(advanceToken===token)return;cancelAdvance();advanceToken=token;advanceTimer=setTimeout(()=>{advanceTimer=null;advanceToken=null;if(session!==s||id()!==topic||store.checked[topic])return;validationTried=s;validate()},0)}""")
   s=line_replace(s,'function navigateCourse(action)',"""function navigateCourse(action){if(historyNavigationPending)return;if(action==='next'){if(Date.now()<nextBlockedUntil)return;const sk=micro.skipPending(),p=micro.pending();if(sk){nextBlockedUntil=Date.now()+300;micro.finishSkip();placeMobileNext();return}if(p){advanceCurrentFeedback(p,true);return}creditTopic();if(!store.checked[id()])return;}else creditTopic();cancelAdvance();const i=store.step;if(action==='skip'&&!store.checked[id()])CourseNav.skip(i+8);""")
   s=line_replace(s,"$('next').onclick=()=>{if(Date.now()", " $('next').onclick=()=>{if(Date.now()<nextBlockedUntil||store.checked[id()]||store.done[id()]||micro.skipPending()||micro.pending())return;micro.submit();placeMobileNext()};")
   s=replace_once(s,'&&(courseComplete()||CourseNav.end),link=','&&CourseNav.end,link=')
   # Old automatic completion is no longer invoked.
   s=line_replace(s,'function confirmStep()', 'function confirmStep(){/* Lesson navigation is now explicit. */}')
  new,lenb=put(l,s);html=html.replace(files[i],'./'+new);loc['uniqueBytes']+=lenb-loc['references'][old];del loc['references'][old];loc['references'][new]=lenb
 f.write_text(html);loc['shellBytes']=len(html.encode())
m['mobileLayout']['revision']='parallel-runtime-manual-next'
m['mobileLayout']['feedback']='correct answer and review remain until explicit Next; no auto-advance; completed credit saved'
(d/'course-manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
print('patched all 3 languages')
