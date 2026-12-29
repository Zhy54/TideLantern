// Full edition only. Language is a view preference, never a game operation.
globalThis.HarborLanguage=(()=>{
 const names={zh:'简体中文',en:'English',ja:'日本語'};
 const valid=key=>Object.hasOwn(names,key);
 function start(fallback,embedded){
  const explicit=new URLSearchParams(location.hash.slice(1)).get('lang')||new URLSearchParams(location.search).get('lang');
  const lang=valid(explicit)?explicit:valid(fallback)?fallback:'zh';
  if(!embedded&&valid(explicit))remember(lang);
  return lang
 }
 function remember(lang){
  try{
   const prefs=JSON.parse(localStorage.tide13||'{}');
   localStorage.tide13=JSON.stringify({...prefs,lang})
  }catch{}
  // Only replace a language fragment; preserve the file path, mode and trial links.
  if(location.hash.startsWith('#lang=')||(!location.hash&&new URLSearchParams(location.search).has('lang'))){
   try{history.replaceState(history.state,'','#lang='+lang)}catch{}
  }
 }
 function picker(root,lang,change){
  const label=({zh:'语言',en:'Language',ja:'言語'})[lang];
  const control=document.createElement('button');
  control.type='button';control.className='languagePick';control.textContent='文Aa';
  control.setAttribute('aria-label',label+' · '+names[lang]);
  control.setAttribute('aria-haspopup','dialog');
  // Consume the entire gesture before the table can start a drag or a touch action.
  const stop=e=>e.stopPropagation();
  control.onpointerdown=stop;
  control.onclick=e=>{
   stop(e);
   const panel=document.createElement('dialog');
   panel.className='languagePanel';panel.setAttribute('aria-label',label);
   for(const [key,name] of Object.entries(names)){
    const choice=document.createElement('button');
    choice.type='button';choice.lang=key;choice.textContent=name;
    choice.setAttribute('aria-pressed',String(key===lang));
    choice.autofocus=key===lang;
    panel.append(choice)
   }
   function close(){
    panel.close();panel.remove();
    control.focus({preventScroll:true})
   }
   panel.onpointerdown=stop;
   panel.onkeydown=event=>{
    stop(event);
    if(event.key==='Escape'){event.preventDefault();close()}
   };
   panel.oncancel=event=>{event.preventDefault();close()};
   panel.onclick=event=>{
    stop(event);
    const next=event.target.closest('button')?.lang;
    close();
    if(next&&next!==lang)change(next)
   };
   root.append(panel);panel.showModal()
  };
  return control
 }
 function mount(root,lang,gear,change){
  const paper=root.querySelector('.paper');
  if(gear)gear.title=gear.querySelector('.sr')?.textContent||gear.textContent;
  if(paper?.classList.contains('settings')){
   for(const button of paper.querySelectorAll('[data-a^="lang:"]')){
    const key=button.dataset.a.slice(5);
    button.lang=key;button.textContent=names[key];
    button.setAttribute('aria-pressed',String(key===lang))
   }
   return
  }
  const control=picker(root,lang,change);
  if(paper){
   const rules=paper.querySelector('.setupBar [data-a="setupBook"]');
   if(rules){
    const group=document.createElement('span');group.className='setupLanguage';
    rules.replaceWith(group);group.append(control,rules);return
   }
   const setup=paper.querySelector('[data-a="settings"]');
   if(setup){setup.before(control);return}
   const section=paper.querySelector('.sheetBody,.deckOptions')||paper;
   if(paper.classList.contains('result')){
    const next=paper.querySelector('[data-a="continue"]');
    const stack=document.createElement('div');stack.className='languageNext';
    next.replaceWith(stack);stack.append(control,next);return
   }
   const line=document.createElement('div');line.className='languageBar';
   line.append(control);section.prepend(line);return
  }
  if(gear){
   if(gear.parentElement.tagName==='HEADER'){
    const group=document.createElement('span');group.className='languageTools';
    gear.replaceWith(group);group.append(gear)
   }
   control.disabled=root.classList.contains('night');
   gear.before(control);return
  }
  root.querySelector('aside h1')?.after(control)
 }
 // The localized DOM is rebuilt on a switch. Keep draft text out of storage.
 const scrollable='.paper,.sheetBody,.noteBody,.deckOptions,.setupRead,.result section,.credits,.priorities,aside';
 function capture(root){
  const opened=[...root.querySelectorAll('details')].map(d=>d.open);
  const scroll=[...root.querySelectorAll(scrollable)].map(el=>el.scrollTop);
  const input=root.querySelector('#player,#classicName,#seed');
  const value=input?.value,id=input?.id;
  const focus=document.activeElement?.matches('.languagePick');
  return ()=>{
   if(id&&document.getElementById(id))document.getElementById(id).value=value;
   root.querySelectorAll('details').forEach((el,i)=>{el.open=!!opened[i]});
   root.querySelectorAll(scrollable).forEach((el,i)=>{el.scrollTop=scroll[i]||0});
   if(focus)root.querySelector('.languagePick')?.focus({preventScroll:true});
   root.querySelector('.noteBody')?.onscroll?.()
  }
 }
 return {start,remember,valid,mount,capture}
})();
