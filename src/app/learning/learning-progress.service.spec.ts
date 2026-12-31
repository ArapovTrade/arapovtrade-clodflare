import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { NgZone } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LearningProgressService, LEARNING_STORAGE_KEY, LEARNING_FIELD_PREFIX, readLearningStorage, APPLIED_STUDY_STORAGE_PREFIX, appliedStudyStorageKey, parseLearningState } from './learning-progress.service';
import { researchLearningTopics, researchTopicSlugs } from './research-learning.data';
import { courseChapterIds, learningRoutes, routeTokens, unitKey, unitTarget } from './learning-routes.data';
import { articleCompletionAnchor, placeArticleCompletion, courseProgramHref, learningReturnHref, learningContinueLink, installLearningControls } from './learning-controls';

describe('Learning progress', () => {
  const clear = () => {
    localStorage.removeItem(LEARNING_STORAGE_KEY);
    for(const key of Object.keys(localStorage))if(key.startsWith(LEARNING_FIELD_PREFIX))localStorage.removeItem(key);
    for (const slug of researchTopicSlugs) localStorage.removeItem(appliedStudyStorageKey(slug));
  };
  beforeEach(clear);
  afterEach(clear);

  it('suspends storage observation outside the library and reloads current progress when returning', () => {
    const service = TestBed.inject(LearningProgressService);
    service.init();
    service.toggle('article:chart-reading');
    service.suspend();
    expect(service.ready()).toBeFalse();
    localStorage.setItem(LEARNING_FIELD_PREFIX+'unit:article:risk-management','1');
    window.dispatchEvent(new StorageEvent('storage',{key:LEARNING_FIELD_PREFIX+'unit:article:risk-management',newValue:'1'}));
    expect(service.completed().has('article:risk-management')).toBeFalse();
    service.init();
    expect(service.ready()).toBeTrue();
    expect(service.completed().has('article:chart-reading')).toBeTrue();
    expect(service.completed().has('article:risk-management')).toBeTrue();
    service.destroy();
  });

  it('merges independent theory fields despite an older aggregate snapshot',()=>{
    localStorage.setItem(LEARNING_STORAGE_KEY,JSON.stringify({completed:['article:chart-reading','article:solana-guide'],active:'beginner'}));
    localStorage.setItem(LEARNING_FIELD_PREFIX+'unit:article:chart-reading','0');
    localStorage.setItem(LEARNING_FIELD_PREFIX+'unit:article:risk-management','1');
    localStorage.setItem(LEARNING_FIELD_PREFIX+'active','price');
    localStorage.setItem(LEARNING_FIELD_PREFIX+'unit:unknown','1');
    expect(readLearningStorage(localStorage)).toEqual({completed:['article:risk-management','article:solana-guide'],active:'price'});
    localStorage.setItem(LEARNING_STORAGE_KEY,JSON.stringify({completed:['article:chart-reading','article:solana-guide'],active:'beginner'}));
    expect(readLearningStorage(localStorage)).toEqual({completed:['article:risk-management','article:solana-guide'],active:'price'});
  });

  it('keeps a theory mark locally and retries the unsaved field when storage recovers',()=>{
    const service=TestBed.inject(LearningProgressService);service.init();
    const write=spyOn(Storage.prototype,'setItem').and.throwError('blocked');
    service.toggle('article:chart-reading');
    expect(service.completed().has('article:chart-reading')).toBeTrue();expect(service.persistent()).toBeFalse();
    write.and.callThrough();
    service.toggle('article:risk-management');
    expect(readLearningStorage(localStorage).completed).toEqual(['article:chart-reading','article:risk-management']);
    expect(service.persistent()).toBeTrue();service.destroy();
  });

  it('uses one authoritative scan on a theory change and retains unseen concurrent fields',()=>{
    const service=TestBed.inject(LearningProgressService);service.init();
    localStorage.setItem(LEARNING_FIELD_PREFIX+'unit:article:risk-management','1');
    const get=spyOn(Storage.prototype,'getItem').and.callThrough();
    service.toggle('article:chart-reading');
    expect(service.completed().has('article:chart-reading')).toBeTrue();
    expect(service.completed().has('article:risk-management')).toBeTrue();
    expect(get.calls.allArgs().filter(([k])=>k===LEARNING_FIELD_PREFIX+'unit:article:risk-management').length).toBe(1);
    expect(get.calls.allArgs().filter(([k])=>k===LEARNING_STORAGE_KEY).length).toBe(2);
    service.destroy();
  });

  it('recovers readable concurrent fields when a write fails and preserves pending edits',()=>{
    const service=TestBed.inject(LearningProgressService);service.init();
    localStorage.setItem(LEARNING_FIELD_PREFIX+'unit:article:risk-management','1');
    const write=spyOn(Storage.prototype,'setItem').and.throwError('blocked');
    service.toggle('article:chart-reading');
    expect(service.completed().has('article:chart-reading')).toBeTrue();
    expect(service.completed().has('article:risk-management')).toBeTrue();
    expect(service.persistent()).toBeFalse();
    write.and.callThrough();
    service.toggle('course:start');
    expect(readLearningStorage(localStorage).completed).toEqual(['article:chart-reading','article:risk-management','course:start']);
    service.destroy();
  });

  it('reads just the changed practical key and ignores stale or forged event values',()=>{
    const [first,second]=researchLearningTopics;
    localStorage.setItem(appliedStudyStorageKey(first.slug),'1');
    const service=new LearningProgressService(document,TestBed.inject(NgZone));service.init();
    const event=(e:StorageEvent)=>(service as any).storageListener(e);
    localStorage.setItem(appliedStudyStorageKey(second.slug),'1');
    const get=spyOn(Storage.prototype,'getItem').and.callThrough();
    event(new StorageEvent('storage',{key:appliedStudyStorageKey(second.slug),newValue:'0'}));
    expect(get.calls.allArgs()).toEqual([[appliedStudyStorageKey(second.slug)]]);
    expect(service.appliedDone()).toBe(2);
    localStorage.removeItem(appliedStudyStorageKey(second.slug));
    get.calls.reset();
    event(new StorageEvent('storage',{key:appliedStudyStorageKey(second.slug),newValue:'1'}));
    expect(get.calls.allArgs()).toEqual([[appliedStudyStorageKey(second.slug)]]);
    expect(service.completed().has('article:'+first.slug)).toBeTrue();
    expect(service.appliedDone()).toBe(1);
    get.calls.reset();
    event(new StorageEvent('storage',{key:APPLIED_STUDY_STORAGE_PREFIX+'invalid',newValue:'1'}));
    expect(get).not.toHaveBeenCalled();expect(service.appliedDone()).toBe(1);
    service.destroy();
  });

  it('keeps simultaneous subjects, course marks and applied study marks in their own stores',()=>{
    const [first,second]=researchLearningTopics;
    const zone=TestBed.inject(NgZone),a=new LearningProgressService(document,zone),b=new LearningProgressService(document,zone);
    a.init();b.init();
    a.toggle('course:start');b.toggle('article:chart-reading');
    a.toggle('article:'+first.slug);b.toggle('article:'+second.slug);
    expect(readLearningStorage(localStorage).completed).toEqual(['article:chart-reading','course:start']);
    expect(localStorage.getItem(appliedStudyStorageKey(first.slug))).toBe('1');
    expect(localStorage.getItem(appliedStudyStorageKey(second.slug))).toBe('1');
    window.dispatchEvent(new StorageEvent('storage',{key:LEARNING_FIELD_PREFIX+'unit:article:chart-reading',newValue:'1'}));
    window.dispatchEvent(new StorageEvent('storage',{key:appliedStudyStorageKey(second.slug),newValue:'1'}));
    expect(a.totalDone()).toBe(2);expect(b.totalDone()).toBe(2);
    expect(a.appliedDone()).toBe(2);expect(b.appliedDone()).toBe(2);
    expect(courseChapterIds.size).toBe(32);expect(researchTopicSlugs.size).toBe(46);
    a.destroy();b.destroy();
  });

  it('discards unknown and duplicate keys and malformed data', () => {
    expect(parseLearningState('{')).toEqual({completed: [],active:'beginner'});
    expect(parseLearningState(JSON.stringify({completed:['article:chart-reading','article:chart-reading','untrusted',42],active:'invalid'})))
      .toEqual({completed:['article:chart-reading'],active:'beginner'});
  });

  it('places completion immediately before the FAQ block in all three languages', () => {
    for (const name of ['Часто задаваемые вопросы', 'Частые вопросы', 'Часті запитання', 'Поширені запитання', 'Frequently Asked Questions']) {
      const article = document.createElement('article');
      article.innerHTML = '<p>Theory</p><section><h2>' + name + '</h2><p>Question</p></section><h2>Author</h2>';
      expect(articleCompletionAnchor(article)).toBe(article.querySelector('section'));
      article.innerHTML = '<p>Theory</p><h2>' + name + '</h2><p>Question</p><h2>Author</h2>';
      expect(articleCompletionAnchor(article)).toBe(article.querySelector('h2'));
    }
  });

  it('places completion immediately after practice and before FAQ and author', () => {
    for (const nested of [false,true]) {
      const article=document.createElement('article');
      const practice='<app-article-visual-practice data-article-completion-practice=""></app-article-visual-practice>';
      article.innerHTML=nested?'<section><p>Theory</p>'+practice+'<h2>Часто задаваемые вопросы</h2><p>FAQ</p></section><p>Author</p>':'<p>Theory</p>'+practice+'<section><h2>Часто задаваемые вопросы</h2><p>FAQ</p></section><p>Author</p>';
      const host=article.querySelector('[data-article-completion-practice]');
      const marker=document.createElement('div');
      placeArticleCompletion(article,marker);
      expect(host?.nextElementSibling).toBe(marker);
      const faq=article.querySelector('h2')!;
      expect(marker.compareDocumentPosition(faq)&Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('provides a separate course syllabus destination and selected route destination', () => {
    expect(learningReturnHref('ru','course:start','beginner')).toBe('/ru/freestudying/library-knowledge-map#learning-route-beginner');
    expect(courseProgramHref('ru')).toBe('/ru/freestudying/freeeducation#course-contents');
    expect(courseProgramHref('en')).toBe('/en/freestudying/freeeducation#course-contents');
    expect(courseProgramHref('uk')).toBe('/uk/freestudying/freeeducation#course-contents');
    expect(learningReturnHref('en','article:chart-reading','price')).toBe('/en/freestudying/library-knowledge-map#learning-route-price');
    expect(learningReturnHref('uk','article:chart-reading','beginner')).toBe('/uk/freestudying/library-knowledge-map#learning-route-beginner');
    expect(learningReturnHref('ru','course:start','crypto')).toBe('/ru/freestudying/library-knowledge-map#learning-routes');
    expect(learningReturnHref('ru','article:chart-reading','crypto')).toBe('/ru/freestudying/library-knowledge-map#learning-routes');
  });

  it('keeps optional articles in the library without requiring them to finish a route', () => {
    const service=TestBed.inject(LearningProgressService);
    const crypto=learningRoutes.find(route=>route.id==='crypto')!;
    service.init();
    service.toggle('article:solana-guide');
    expect(service.totalDone()).toBe(1);
    expect(service.routeDone(crypto)).toBe(0);
    expect(learningReturnHref('uk','article:solana-guide','crypto')).toContain('#learning-route-crypto');
    service.destroy();
  });

  it('recognises both risk-management anchors as the same article', () => {
    const service=TestBed.inject(LearningProgressService);
    service.init();
    service.toggle('article:risk-management');
    expect(service.totalDone()).toBe(1);
    for (const id of ['system','risk']) {
      expect(service.routeDone(learningRoutes.find(route=>route.id===id)!)).toBe(1);
    }
    service.destroy();
  });

  it('counts shared articles once overall and in each applicable route', () => {
    const service=TestBed.inject(LearningProgressService);
    service.init();
    service.toggle('article:chart-reading');
    expect(service.totalDone()).toBe(1);
    expect(service.routeDone(learningRoutes.find(route=>route.id==='beginner')!)).toBe(1);
    expect(service.routeDone(learningRoutes.find(route=>route.id==='price')!)).toBe(1);
    service.choose('price');
    const saved=parseLearningState(localStorage.getItem(LEARNING_STORAGE_KEY));
    expect(saved).toEqual({completed:['article:chart-reading'],active:'price'});
    service.toggle('article:chart-reading');
    expect(service.totalDone()).toBe(0);
    service.destroy();
  });

  it('keeps practical article completion outside the old theory and 32-chapter count', () => {
    const legacy = JSON.stringify({completed:['course:start','article:chart-reading'],active:'price'});
    localStorage.setItem(LEARNING_STORAGE_KEY,legacy);
    const service=TestBed.inject(LearningProgressService);
    service.init();
    const slug=researchLearningTopics[0].slug;
    service.toggle('article:'+slug);
    expect(service.completed().has('article:'+slug)).toBeTrue();
    expect(service.appliedDone()).toBe(1);
    expect(service.totalDone()).toBe(2);
    expect(courseChapterIds.size).toBe(32);
    expect(localStorage.getItem(LEARNING_STORAGE_KEY)).toBe(legacy);
    expect(localStorage.getItem(appliedStudyStorageKey(slug))).toBe('1');
    service.toggle('article:'+slug);
    expect(service.appliedDone()).toBe(0);
    expect(localStorage.getItem(appliedStudyStorageKey(slug))).toBeNull();
    service.destroy();
  });

  it('merges independent article marks from two stale tabs without overwriting the old record', () => {
    const [first,second]=researchLearningTopics;
    const zone=TestBed.inject(NgZone);
    const a=new LearningProgressService(document,zone);
    const b=new LearningProgressService(document,zone);
    a.init();b.init();
    a.toggle('article:'+first.slug);
    b.toggle('article:'+second.slug);
    expect(localStorage.getItem(appliedStudyStorageKey(first.slug))).toBe('1');
    expect(localStorage.getItem(appliedStudyStorageKey(second.slug))).toBe('1');
    window.dispatchEvent(new StorageEvent('storage',{key:appliedStudyStorageKey(second.slug),newValue:'1'}));
    expect(a.appliedDone()).toBe(2);expect(b.appliedDone()).toBe(2);
    a.toggle('article:'+first.slug);
    expect(localStorage.getItem(appliedStudyStorageKey(first.slug))).toBeNull();
    expect(localStorage.getItem(appliedStudyStorageKey(second.slug))).toBe('1');
    expect(b.totalDone()).toBe(0);
    expect(localStorage.getItem(LEARNING_STORAGE_KEY)).toBeNull();
    a.destroy();b.destroy();
  });

  it('ignores forged article keys and restores legitimate practical marks on reload', () => {
    const slug=researchLearningTopics[0].slug;
    localStorage.setItem(appliedStudyStorageKey(slug),'1');
    const invalid=APPLIED_STUDY_STORAGE_PREFIX+'unknown-article';
    localStorage.setItem(invalid,'1');
    try {
      const service=TestBed.inject(LearningProgressService);service.init();
      expect(service.appliedDone()).toBe(1);
      expect(service.completed().has('article:unknown-article')).toBeFalse();
      service.toggle('article:unknown-article');
      expect(service.appliedDone()).toBe(1);
      service.destroy();
    } finally {localStorage.removeItem(invalid);}
  });

  it('returns a practical article to its validated originating route or relevant default across locales', () => {
    const topic=researchLearningTopics.find(item=>item.routes.length>1)!;
    const key='article:'+topic.slug;
    const [first,second]=topic.routes;
    for (const lang of ['ru','uk','en'] as const) {
      expect(learningReturnHref(lang,key,first,second)).toBe('/'+lang+'/freestudying/library-knowledge-map#learning-route-'+second);
      expect(learningReturnHref(lang,key,first,second,'practice')).toBe('/'+lang+'/freestudying/trading-practice#practice-route-'+second);
      expect(learningReturnHref(lang,key,'invalid','https://example.com','practice')).toBe('/'+lang+'/freestudying/library-knowledge-map#learning-route-'+first);
      expect(courseProgramHref(lang)).toBe('/'+lang+'/freestudying/freeeducation#course-contents');
    }
  });
});


describe('Explicit learning route continuation', () => {
  it('follows every required material in all ten routes, preserves origin and does not force optional modules', () => {
    for (const lang of ['ru','uk','en'] as const) {
      for (const route of learningRoutes) {
        const sequence = routeTokens(route);
        for (let i=0;i<sequence.length;i++) {
          const current=unitKey(sequence[i]);
          const result=learningContinueLink(lang,current,route.id,'route');
          expect(result).not.toBeNull();
          if(i===sequence.length-1) {
            expect(result).toEqual({href:'/'+lang+'/freestudying/library-knowledge-map#learning-route-'+route.id,last:true});
          } else {
            const target=unitTarget(sequence[i+1]);
            const url=new URL(result!.href,'https://arapovtrade.com');
            expect(url.pathname).toBe('/'+lang+'/freestudying/'+target.slug);
            expect(url.searchParams.get('learningRoute')).toBe(route.id);
            expect(url.searchParams.get('learningFrom')).toBe('route');
            expect(decodeURIComponent(url.hash.slice(1))).toBe(target.fragment??'');
            expect(result!.last).toBeFalse();
          }
        }
      }
    }
  });
  it('does not show a forced next chapter for a normal course visit or foreign route context', () => {
    expect(learningContinueLink('ru','course:start',null,null)).toBeNull();
    expect(learningContinueLink('ru','course:start','beginner','practice')).toBeNull();
    expect(learningContinueLink('ru','course:start','crypto','route')).toBeNull();
    expect(learningContinueLink('ru','course:start','https://example.com','route')).toBeNull();
    expect(learningReturnHref('ru','article:chart-reading','beginner','price')).toBe('/ru/freestudying/library-knowledge-map#learning-route-price');
  });
});

describe('Course control refresh', () => {
  it('reuses the progress snapshot, counts all 32 chapters once, and updates every module and button', () => {
    const doc = document.implementation.createHTMLDocument('Course');
    const callbacks: FrameRequestCallback[] = [];
    const view = {
      location:{pathname:'/ru/freestudying/freeeducation',search:''},
      requestAnimationFrame:(callback:FrameRequestCallback) => callbacks.push(callback),
      cancelAnimationFrame:() => {}
    };
    Object.defineProperty(doc, 'defaultView', {value:view});
    const ids=[...courseChapterIds];
    doc.body.innerHTML = '<main lang="ru"><article>' +
      '<div data-course-progress><span data-course-overall></span><i data-course-overall-bar></i></div>' +
      Array.from({length:8},(_,i)=>'<section data-course-module><span data-module-progress></span><div data-module-track><i data-module-bar></i></div>'+
        ids.slice(i*4,i*4+4).map(id=>'<details class="course-chapter" data-course-part="'+id+'"><summary><h2 id="'+id+'">'+id+'</h2></summary><div class="course-chapter-body"><nav class="course-return-nav"><a data-course-program-return></a><a data-course-route-return></a></nav></div></details>').join('')+'</section>').join('') +
      '</article></main>';
    const completed = new Set(ids.slice(0,7).map(id=>'course:'+id));
    const has=spyOn(completed,'has').and.callThrough();
    const events=new Subject<unknown>();
    let refresh:()=>void=()=>{};
    const snapshot=jasmine.createSpy('completed').and.returnValue(completed);
    const progress={
      completed:snapshot,active:()=> 'beginner',totalDone:()=>completed.size,appliedDone:()=>0,persistent:()=>true,
      subscribe:(callback:()=>void)=>{refresh=callback;return ()=>{};},toggle:()=>{}
    } as unknown as LearningProgressService;
    const stop=installLearningControls(doc,{events} as unknown as Router,progress);
    while(callbacks.length)callbacks.shift()!(0);
    expect(doc.querySelectorAll('[data-learning-control]').length).toBe(32);
    expect(doc.querySelector('[data-course-overall]')?.textContent).toBe('7 / 32');
    expect([...doc.querySelectorAll('[data-module-progress]')].map(n=>n.textContent)).toEqual(['4 / 4','3 / 4','0 / 4','0 / 4','0 / 4','0 / 4','0 / 4','0 / 4']);
    expect([...doc.querySelectorAll('.learning-mark-total')].every(n=>n.textContent==='7 / 32')).toBeTrue();
    const firstButtonText=doc.querySelector('.learning-button')?.firstChild;
    const firstTotalText=doc.querySelector('.learning-mark-total')?.firstChild;
    const firstLinkText=doc.querySelector('[data-course-route-return]')?.firstChild;
    const firstButton=doc.querySelector<HTMLButtonElement>('.learning-button')!;
    const firstMap=doc.querySelector<HTMLAnchorElement>('[data-course-route-return]')!;
    const buttonClosest=spyOn(firstButton,'closest').and.callThrough();
    const mapAttributes=spyOn(firstMap,'getAttribute').and.callThrough();
    const globalQueries=spyOn(doc,'querySelectorAll').and.callThrough();
    refresh();
    expect(globalQueries).not.toHaveBeenCalled();
    expect(buttonClosest).not.toHaveBeenCalled();
    expect(mapAttributes).not.toHaveBeenCalled();
    // Unchanged state must not replace text nodes or repeatedly announce progress.
    expect(doc.querySelector('.learning-button')?.firstChild).toBe(firstButtonText ?? null);
    expect(doc.querySelector('.learning-mark-total')?.firstChild).toBe(firstTotalText ?? null);
    expect(doc.querySelector('[data-course-route-return]')?.firstChild).toBe(firstLinkText ?? null);
    completed.add('course:'+ids[7]);has.calls.reset();snapshot.calls.reset();refresh();
    expect(doc.querySelector('[data-course-overall]')?.textContent).toBe('8 / 32');
    expect(doc.querySelectorAll('button[aria-pressed="true"]').length).toBe(8);
    expect([...doc.querySelectorAll('.learning-mark-total')].every(n=>n.textContent==='8 / 32')).toBeTrue();
    expect(has.calls.count()).toBe(96); // 32 totals + 32 buttons + 32 module chapters.
    expect(snapshot).toHaveBeenCalledTimes(1);
    expect(mapAttributes).not.toHaveBeenCalled();
    view.location.search='?learningRoute=beginner&learningFrom=route';
    refresh();
    expect(mapAttributes).toHaveBeenCalledWith('href');
    const expected=learningContinueLink('ru','course:'+ids[0],'beginner','route');
    const firstNext=doc.querySelector<HTMLAnchorElement>('[data-learning-route-next]')!;
    expect(firstNext.hidden).toBe(!expected);
    expect(firstNext.getAttribute('href')).toBe(expected?.href??null);
    view.location.search='';
    refresh();
    expect(firstNext.hidden).toBeTrue();
    expect(firstNext.getAttribute('href')).toBeNull();
    stop();events.complete();
  });
  it('reuses route counts until the completed snapshot changes, then updates every affected route',()=>{
    const service=TestBed.inject(LearningProgressService);
    service.init();
    const route=learningRoutes.find(r=>r.id==='beginner')!;
    const initial=service.routeDone(route);
    const before=(service as any).routeCounts.get(route);
    for(let i=0;i<20;i++)expect(service.routeDone(route)).toBe(initial);
    expect((service as any).routeCounts.get(route)).toBe(before);
    service.toggle('article:chart-reading');
    expect(service.routeDone(route)).toBe(initial+1);
    expect((service as any).routeCounts.get(route)).not.toBe(before);
    service.toggle('article:chart-reading');
    expect(service.routeDone(route)).toBe(initial);
    service.destroy();
  });

});
