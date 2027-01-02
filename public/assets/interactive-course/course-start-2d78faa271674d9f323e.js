"use strict";var CourseMarketPack=(()=>{var b=Object.defineProperty;var M=Object.getOwnPropertyDescriptor;var x=Object.getOwnPropertyNames;var C=Object.prototype.hasOwnProperty;var _=(n,e)=>{for(var t in e)b(n,t,{get:e[t],enumerable:!0})},H=(n,e,t,s)=>{if(e&&typeof e=="object"||typeof e=="function")for(let o of x(e))!C.call(n,o)&&o!==t&&b(n,o,{get:()=>e[o],enumerable:!(s=M(e,o))||s.enumerable});return n};var L=n=>H(b({},"__esModule",{value:!0}),n);var P={};_(P,{unpackMarketPack:()=>O});function O(n){let e=n;if(e?.schema!==2)return n;let t=e.cols,s=e.count;if(typeof s!="number"||!Number.isSafeInteger(s)||s<1||s>1e6||!Array.isArray(t)||t.length!==6||t.some(r=>!Array.isArray(r)||r.length!==s))throw Error("Invalid packed historical data");let[o,k,p,y,v,A]=t,d=new Array(s),I=0,w=0;for(let r=0;r<s;r++){let m=o[r],N=k[r],u=p[r],l=y[r],S=v[r],f=A[r];if(!Number.isSafeInteger(m)||!Number.isSafeInteger(N)||!Number.isSafeInteger(u)||!Number.isSafeInteger(l)||!Number.isSafeInteger(S)||!Number.isSafeInteger(f)||m<=0||u<0||l<0||f<=0)throw Error("Invalid packed historical candle");let g=I+m,a=w+N,h=a+u,c=a-l,i=a+S;if(!Number.isSafeInteger(g)||!Number.isSafeInteger(a)||!Number.isSafeInteger(h)||!Number.isSafeInteger(c)||!Number.isSafeInteger(i)||c<=0||c>Math.min(a,i)||h<Math.max(a,i))throw Error("Invalid decoded historical candle");d[r]=[g,a,h,c,i,f],I=g,w=i}let{cols:T,count:j,...E}=e;return{...E,schema:1,rows:d}}return L(P);})();

(function(){
  "use strict";
  var tag=document.currentScript,lang=document.documentElement.lang,root=document.documentElement;
  var copy={
    ru:["Загружаем учебный терминал","Не удалось загрузить терминал. Попробуйте ещё раз.","Повторить загрузку"],
    uk:["Завантажуємо навчальний термінал","Не вдалося завантажити термінал. Спробуйте ще раз.","Повторити завантаження"],
    en:["Loading the practice terminal","The terminal could not load. Try again.","Retry loading"]
  }[lang]||["Loading the practice terminal","The terminal could not load. Try again.","Retry loading"];
  var list=tag.getAttribute("data-runtime").split(","),stage="initial",error=null;
  var nav=document.getElementById("courseNav"),menu=document.getElementById("menu"),menuMarker=document.createComment("course-menu-home"),menuFull=menu?menu.textContent:"",mobile=window.matchMedia("(max-width:999px)");
  if(nav&&nav.parentNode){var anchor=document.querySelector("#terminalMain .footerActions");if(anchor)anchor.after(nav)}
  if(menu&&menu.parentNode){
    menu.parentNode.insertBefore(menuMarker,menu);menu.setAttribute("aria-label",menuFull);
    function placeMenu(){if(mobile.matches){document.querySelector(".page .header").appendChild(menu);menu.textContent=({ru:"☰ Программа",uk:"☰ Програма",en:"☰ Course"})[lang]||"☰ Course"}else if(menuMarker.parentNode){menuMarker.after(menu);menu.textContent=menuFull}}
    placeMenu();if(mobile.addEventListener)mobile.addEventListener("change",placeMenu);else if(mobile.addListener)mobile.addListener(placeMenu);
  }
  // Keep the full date and OHLC row only in lessons that use it, or while a readout button is required.
  var phaseLabel=document.getElementById("phaseLabel"),terminal=document.getElementById("terminalMain");
  function updateStepReadout(){if(!phaseLabel||!terminal)return;var match=phaseLabel.textContent.match(/\d+/);if(match)terminal.dataset.courseStep=match[0]}
  if(phaseLabel&&terminal){new MutationObserver(updateStepReadout).observe(phaseLabel,{childList:true,subtree:true,characterData:true});updateStepReadout()}
  var box=document.createElement("div");
  box.id="course-boot-status";box.setAttribute("role","status");
  var label=document.createElement("p");label.textContent=copy[0]+"…";box.appendChild(label);
  var retry=document.createElement("button");retry.type="button";retry.hidden=true;retry.textContent=copy[2];retry.onclick=function(){location.reload()};box.appendChild(retry);
  document.body.appendChild(box);
  root.dataset.courseBoot="loading";
  function message(type,code){if(parent!==window)parent.postMessage({type:type,code:code||""},location.origin)}
  function listener(e){if(e.error||e.message)error=Error(String(e.message||e.error))}
  window.addEventListener("error",listener);
  function loadScript(file){return new Promise(function(resolve,reject){var s=document.createElement("script");s.src=file;s.async=false;s.onload=function(){if(error)reject(error);else resolve()};s.onerror=function(){reject(Error("SCRIPT"))};document.head.appendChild(s)})}
  function resource(name,packedUrl,jsonUrl,legacy){
    function read(url){return fetch(url,{cache:"force-cache",credentials:"same-origin"}).then(function(r){if(!r.ok)throw Error("HTTP "+r.status);return r.json()}).then(function(data){data=CourseMarketPack.unpackMarketPack(data);if(!data||!Array.isArray(data.rows)||data.rows.length!==(name==="market"?175682:65239))throw Error("DATA");return data})}
    return read(packedUrl).catch(function(){return read(jsonUrl)}).then(function(data){window[name]=data}).catch(function(){return loadScript(legacy)});
  }
  // TSLA is used only in the final practical block. Fetch it once, on demand.
  var tslaPromise=null,tslaReady=false;
  window.ensureCourseTSLA=function(){
    if(tslaReady)return Promise.resolve();
    if(!tslaPromise)tslaPromise=resource("TSLA_PACK","/assets/market-history/tsla-m5-packed-v2-d71326684368f091.json","/assets/market-history/tsla-m5-1dd97b2fa0064a0.json","./history-tsla_pack-5d6265216a278d4544e3.js").then(function(){tslaReady=true}).catch(function(e){tslaPromise=null;throw e});
    return tslaPromise;
  };
  window.loadCourseTSLAForNavigation=function(){
    if(tslaReady)return Promise.resolve(true);
    var labels={ru:["Загружаем график TSLA…","Не удалось загрузить график TSLA.","Повторить загрузку","Вернуться к заданию"],uk:["Завантажуємо графік TSLA…","Не вдалося завантажити графік TSLA.","Повторити завантаження","Повернутися до завдання"],en:["Loading the TSLA chart…","Could not load the TSLA chart.","Retry loading","Return to exercise"]}[lang]||copy;
    return new Promise(function(resolve){
      var overlay=document.createElement("div"),p=document.createElement("p"),again=document.createElement("button"),back=document.createElement("button"),workspace=document.querySelector('.page'),prior=workspace.inert,active=document.activeElement,closed=false;
      overlay.id="course-boot-status";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label",labels[0]);overlay.tabIndex=-1;
      p.setAttribute("role","status");again.type=back.type="button";again.textContent=labels[2];back.textContent=labels[3];overlay.append(p,again,back);workspace.inert=true;document.body.appendChild(overlay);overlay.focus();
      function finish(ok){if(closed)return;closed=true;overlay.remove();workspace.inert=prior;if(!ok&&active&&active.isConnected)active.focus({preventScroll:true});resolve(ok)}
      function run(){p.textContent=labels[0];again.hidden=true;window.ensureCourseTSLA().then(function(){finish(true)},function(){if(closed)return;p.textContent=labels[1];again.hidden=false;again.focus({preventScroll:true})})}
      back.onclick=function(){finish(false)};again.onclick=run;overlay.addEventListener('keydown',function(e){if(e.key==='Escape'){e.stopPropagation();finish(false)}});run();
    });
  };
  // Shared, read-only aggregate. Both the introduction and full course need
  // exactly the same historical SPY arrays; build them once per document.
  var spyHistory=null;
  window.getCourseSPYHistory=function(){return spyHistory||(spyHistory=Core.buildIntradayHistory(window.market,Core.continuousCase))};
  // Course shell is opened only by the learner. Download in parallel, but
  // retain the existing sequence of script evaluation after data is ready.
  list.slice(1).forEach(function(file){var link=document.createElement("link");link.rel="preload";link.as="script";link.href=file;document.head.appendChild(link)});
  Promise.all([
    resource("market","/assets/market-history/spy-m5-2017-2025-packed-v2-c6be4e4d2e3b42e7.json","/assets/market-history/spy-m5-2017-2025-c61d9b45668d504f.json","./history-market-644cfd03eda5bee7fba4.js"),
    loadScript(list[0])
  ]).then(function(){
    stage="runtime";return list.slice(1).reduce(function(prev,file){return prev.then(function(){return loadScript(file)})},Promise.resolve());
  }).then(function(){
    stage="resume-history";return window.courseInitialRender;
  }).then(function(){
    stage="render";var phase=document.getElementById("phaseLabel"),task=document.getElementById("task"),modal=document.getElementById("modalBody");
    if(!phase||!phase.textContent.trim()||!((task&&task.textContent.trim())||(modal&&modal.textContent.trim())))throw Error("EMPTY");
    window.removeEventListener("error",listener);root.dataset.courseBoot="ready";box.remove();message("arapov-course-ready");
  }).catch(function(e){
    root.dataset.courseBoot="error";root.dataset.courseBootError=stage;
    label.textContent=copy[1];retry.hidden=false;message("arapov-course-error",stage);
    console.error("Course startup failed ["+stage+"]",e);
  });
})();