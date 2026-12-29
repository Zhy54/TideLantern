'use strict';
const build=globalThis.HarborBuild||{};
const edition=build.edition||globalThis.HarborEdition?.edition||'full';
const demo=edition==='demo',quote=edition==='quote',full=!demo&&!quote;
const canvasOnly=build.art==='canvas'||quote;
const cardCanvas=window.HarborCardCanvas;
const R=HarborRules,D=HarborData,M=D.METRICS,root=document.querySelector('main'),out=document.querySelector('output');
const embeddedPreview=window.self!==window.top||!!window.labClock;
let prefs={lang:'zh',speed:1,skip:false,reduce:false,muted:false};
if(embeddedPreview)prefs.muted=true;
else try{Object.assign(prefs,JSON.parse(localStorage[quote?'tide13.quote':'tide13']||'{}'))}catch{}
if(build.language||quote)prefs.lang=build.language||'zh';
let s,cfg,initial,ops=[],plans=[],page='',player='',greetOnRoute=false,sel='',dirs={},slot,passed=false,exchange={},show,rate,fromSeason=false,toast;
const t=k=>{
 const parts=(words[k]||String(k)).split('|');
 return parts.length===1?parts[0]:parts[['zh','en','ja'].indexOf(prefs.lang)]||k
};
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const b=(a,label,on=false,cls='')=>'<button data-a="'+a+'" class="'+cls+(on?' on':'')+'">'+label+'</button>';
const go=(a,k=a)=>b(a,t(k),false,'gold');
const row=(...items)=>'<div class="row">'+items.join('')+'</div>';
const choices=(a,list,v)=>row(...list.map(k=>b(a+':'+k,['speed','rate'].includes(a)?k+'×':t(k),Array.isArray(v)?v.includes(k):v===k)));
const head=x=>'<h2>'+x+'</h2>';
function optionalPage(kind,state){
 try{return HarborStory.page(kind,state,prefs.lang)}
 catch(error){
  // Earlier offline editions do not yet publish these two pages.
  if(error instanceof RangeError&&error.message==='Unknown story: '+kind)return null;
  throw error
 }
}
function story(k,p=HarborStory.page(k,s||cfg,prefs.lang)){
 if(!p)return '';
 const catalog=window.HarborArt;
 const paths=canvasOnly?[]:[
  p.storyArt&&(catalog?catalog.story(p.storyArt):'art/story/'+encodeURIComponent(p.storyArt)+'.png'),
  p.art&&(catalog?catalog.exact(p.art,'base'):'art/'+encodeURIComponent(p.art)+'/base.png')
 ];
 const [src,fallback]=paths.filter(path=>typeof path==='string'&&path.trim()&&!unavailable.has(path));
 const art=src?'<img class="storyArt" alt="" src="'+src+'" data-fallback="'+(fallback||'')+'">':'';
 return '<div class="storyScene">'+art+'<div>'+head(p.title)+'<em>'+esc(p.speaker)+'</em><p>'+p.lines.map(esc).join('<br>')+'</p></div></div>'
}
const card=id=>R.cardFor(s||cfg,id), copy=id=>HarborLibrary.text(id,prefs.lang)||card(id),nameOf=id=>copy(id).name;
const sign=v=>v>0?'+'+v:v;
const delta=(obj,arrow=false)=>Object.entries(obj).filter(([,v])=>v).map(([k,v])=>'<span class="'+(v<0?'loss':'gain')+'">'+t(k)+' '+(arrow?(v>0?'↑':'↓'):sign(v))+'</span>').join('  ')||'—';
const easy=()=>s.difficulty==='easy',hard=()=>s.difficulty==='hard';
const canPreview=()=>easy()||(!R.isHarbor(s)&&s.difficulty==='medium');
const expense=obj=>delta(Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,-v])));
const range=p=>'D'+Math.max(1,p.start)+' – '+p.end;
let noticeKind='';
function warn(msg,kind=''){
 noticeKind=kind;out.textContent=msg;clearTimeout(toast);
 toast=setTimeout(()=>{noticeKind='';out.textContent=''},2600)
}
function clearSwapHint(){
 if(noticeKind!=='swap')return;
 clearTimeout(toast);noticeKind='';out.textContent=''
}
function swapHint(){
 return t(exchange.newCard&&!exchange.oldCard?'swapOld':exchange.oldCard&&!exchange.newCard?'swapNew':'swapBoth')
}
function swapStatus(){
 const active=exchange.newCard&&exchange.oldCard?t('swapReady'):swapHint();
 return '<div class="swapStatus" role="status">'+['swapBoth','swapOld','swapNew','swapReady'].map(k=>
 '<span'+(t(k)===active?'':' aria-hidden="true"')+'>'+t(k)+'</span>').join('')+'</div>'
}
function error(r){if(r.code==='SWAP')return warn(swapHint(),'swap');if(r.code==='COLOR_LIMIT')return warn(t('other'));warn(prefs.lang==='zh'?r.message:t('fail'))}
function resetPlan(){raised=-1;fanNodes=[];seats=Array.from({length:10},(_,i)=>i);plans=[];sel='';dirs={};passed=false;exchange={};page=''}
function step(op){
 const r=R.step(s,op);if(!r.ok){error(r);return}
 if(op.type==='draw'){seats.splice(op.index,1);fanNodes.splice(op.index,1)}
 ops.push(op);s=r.state;return r
}
function start(){
 dealt='';
 if(fromSeason){if(!step({type:'season',config:{route:cfg.route,targets:cfg.targets}}))return}
 else {if(!R.validDeck(cfg.deck,cfg.ruleset==='harbor')||!R.validTargets(cfg.targets))return warn(t('deck')+' 12 / '+t('goals'));
 initial=R.clone(cfg);ops=[];s=R.newGame(initial)}
 resetPlan();fromSeason=false;page=s.season===3?'tutorial':''
}
function route(r){cfg.route=r;cfg.targets=R.initialTargets(r,cfg.ruleset==='harbor');cfg.deck=D.ROUTES[r].deck.slice()}
function pick(list,k){if(list.includes(k))list.splice(list.indexOf(k),1);else list.push(k)}
// The plan is committed only after the moving card meets its destination.
let flight=null;
function transaction(play,commit){
 if(flight)return;
 const task=flight={};
 root.inert=true;
 const done=()=>{
  if(flight!==task)return;
  flight=null;root.inert=false;root.classList.remove('dragging','paying');
  commit();render()
 };
 try{
  task.motion=play(done);
  task.motion.finished.then(committed=>{
   if(committed!==false||flight!==task)return;
   flight=null;root.inert=false;root.classList.remove('dragging','paying');render()
  },()=>{})
 }catch(err){
  flight=null;root.inert=false;root.classList.remove('dragging','paying');render();throw err
 }
}
function withdraw(el,commit){
 if(!el||prefs.reduce){commit();render();return}
 transaction(done=>{
  const anim=el.animate([{translate:'0 0',opacity:1},{translate:'0 24px',opacity:0}],{duration:190,easing:'ease-in',fill:'forwards'});
  anim.onfinish=done;return anim
 },commit)
}
function plan(a,drag=false,sourceSnapshot=null){
 const p=R.prepare(s,[...plans,a]);
 if(!p.ok){error(p);if(drag){root.classList.remove('dragging');render()}return}
 const renew=a.type==='renew',dest=root.querySelectorAll('.slots button')[a.slot];
 const commit=()=>{plans.push(a);sel='';page=''};
 if(a.type==='retire')return withdraw(dest.querySelector('.token'),commit);
 const source=root.querySelector('.stage .tarot')||root.querySelector('.hand.on');
 const target=renew?dest.querySelector('.tarot'):dest;
 const motion=window.HarborCardMotion;
 if(!source||!target||!motion||prefs.reduce){
  root.classList.remove('dragging');commit();render();return
 }
 // Capture the live transforms before clearing drag feedback.
 const start=sourceSnapshot||motion.capture(source),end=motion.capture(target);
 root.classList.add('paying');
 transaction(done=>motion.play({source:start,target:end,renew,drag,speed:prefs.speed,
  reducedMotion:prefs.reduce,onFinish:done}),commit)
}
function place(i){if(sel)plan({type:'place',slot:i,card:sel,dir:dirs[sel]||0});else warn(t('help'))}
// Present dated membership changes only. No draw order, thresholds or hidden offers.
function commissionList(where){
 const last=s.history.at(-1)?.day;
 const groups=[];
 for(const change of s.stage?.changes||[]){
  if(where!=='archive'&&change.day!==last)continue;
  const buckets=new Map();
  for(const kind of ['entered','exited']){
   for(const id of change[kind]){
    const entry=card(id);
    if(!entry)continue;
    const gate=entry[kind==='entered'?'enter':'exit'];
    const afterWin=change.added.includes('won')&&[gate].flat().includes('won');
    if(afterWin&&s.mode!=='endless')continue;
    const source=afterWin?'endless':change.source;
    if(where==='day'&&source!=='day'||where==='later'&&source==='day')continue;
    if(!buckets.has(source))buckets.set(source,{day:change.day,source,entered:[],exited:[]});
    buckets.get(source)[kind].push(esc(nameOf(id)));
   }
  }
  groups.push(...buckets.values())
 }
 if(!groups.length)return '';
 const body=groups.map(g=>'<section><strong>D'+g.day+' · '+t(g.source==='day'?'result':g.source)+'</strong>'+
  ['entered','exited'].map(k=>g[k].length?'<div><b>'+t(k)+'</b>　'+g[k].sort((a,b)=>a.localeCompare(b,prefs.lang)).join(' · ')+'</div>':'').join('')+'</section>').join('');
 return '<details class="commissions"><summary>'+t('commissions')+'</summary>'+body+'<small>'+t('availability')+'</small></details>'
}
const fx=window.HarborFoley?.create(),music=null;
fx?.setMuted(!!prefs.muted);
function soundOptions(){
 const m=music?.getState();
 return row(b('muted',(prefs.muted?'○ ':'✓ ')+t('foley'),!prefs.muted),
 m?b('music',(m.muted?'○ ':'✓ ')+t('music'),!m.muted):'',
 m?'<label>'+t('volume')+' <input type="range" id="volume" min="0" max="100" value="'+Math.round(m.volume*100)+'"></label>':'',
 !m||m.available?'':'<small>'+t('silent')+'</small>')
}
let evening;
function finish(){fx?.stop();show=null;page='result';render()}
function settle(trusted){
 const before=R.prepare(s,plans);if(!before.ok)return error(before);
 const r=step({type:'day',actions:plans});if(!r)return;
 root.style.setProperty('--ledger-height',root.querySelector('footer').offsetHeight+'px');
 evening={...before.state,values:r.record.values};
 resetPlan();
 if(prefs.skip)return finish();
 if(trusted&&!prefs.muted&&!embeddedPreview)fx?.unlock();
 const batches=[],tail=[];
 for(const l of r.record.ledger){
  if(l.kind!=='project'){tail.push(l);continue}
  let g=batches.at(-1);
  if(!g||(!g.events.some(e=>e.serial===l.serial)&&g.events.length>=(hard()?4:1)))batches.push(g={events:[],lines:[]});
  if(!g.events.some(e=>e.serial===l.serial))g.events.push({...before.state.slots[l.slot],slot:l.slot,tag:card(l.id).tag});
  g.lines.push(l)
 }
 batches.push({events:[],lines:tail});
 const timed=HarborScene.schedule(batches);
 show={state:before.state,batches:timed,total:timed.length,time:0,last:performance.now(),record:r.record};
 rate=prefs.speed;advance()
}
function advance(){
 const g=show.batches.shift();if(!g)return finish();
 Object.assign(show,g,{time:0});
 for(const l of g.lines)show.state.values[l.metric]+=l.amount;
 if(!show.batches.length)show.state.values=show.record.values;
 fx?.begin(show.events,{state:show.state,rate,muted:!!prefs.muted,skip:prefs.skip,hard:hard()});
 render()
}
function lines(ls){return ls.map(l=>{
 const why=(l.causes||(!R.isHarbor(s)&&l.id==='merchant'?[...(l.add?['pilot']:[]),...(l.multNum>1?['warehouse']:[])]:[]))?.map(c=>c==='order'?t(c):nameOf(c)).join(' + ');
 return '<div>'+(l.id?nameOf(l.id):t(l.kind))+' · '+delta({[l.metric]:l.amount},!easy())+
 (easy()&&(why||l.add||l.multNum!==l.multDen)?' ('+(why||'')+' ('+l.base+' '+sign(l.add)+') × '+l.multNum+'/'+l.multDen+')':'')+'</div>'
}).join('')}
const versionLabel=esc(build.label||'');
function menu(){
 const games=full?go('play','fullPlay')+b('demo',t('standard')):go('demo',demo?'demoPlay':'standard');
 return '<canvas id="sea"></canvas><aside><img width="88" src="lantern.svg"><h1>'+t('title')+'</h1>'+games+
 b('settings',t('settings'))+b('about',t('about'))+'<small>'+versionLabel+'</small></aside>'
}
let aboutFrom='', settingsFrom='';
function credits(){
 return head(t('about'))+'<div tabindex="0" class="credits"><strong>'+t('title')+' · '+versionLabel+'</strong>'+
 '<p>'+t('canvasCredit')+'</p><p>'+t('systemCredit')+'</p></div>'+go('back')
}
function beginSetup(ruleset){
 if(!full)ruleset='standard';
 cfg={season:build.season??(ruleset==='standard'?0:3),campaign:build.campaign??!demo,difficulty:build.difficulty||'easy',ruleset,seed:String(Date.now())};
 route('service');page='setup'
}
function options(){
 return head(t('settings'))+(quote?'':choices('lang',['zh','en','ja'],prefs.lang))+head(t('speed'))+choices('speed',[0.5,1,2,4],prefs.speed)+
 row(...['skip','reduce'].map(k=>b(k,(prefs[k]?'✓ ':'○ ')+t(k),prefs[k])))+
 soundOptions()+
 row(b('about',t('about')))+
 (s?'<p>'+t(s.difficulty)+' · '+t(s.route)+' · '+t('seed')+' · '+esc(s.seed)+'</p>'+row(b('export',t('export')),b('restartConfirm',t('again')),b('leave',t('home'))):'')+go('back')
}
function setup(){
 const h=cfg.ruleset==='harbor';
 return head(t(full?'play':demo?'demoPlay':'standard'))+(full?choices('ruleset',['harbor','standard'],cfg.ruleset):'')+
 (demo?'<div class="demoGuide"><b>'+t('demoGuide')+'</b><p>'+t('demoDeck')+'</p>'+t('demoAction')+
 (cfg.difficulty==='hard'?'':' '+t(cfg.difficulty==='medium'?'demoTrend':'demoForecast'))+'</div>':choices('season',[...(h?[3]:[]),0,1,2],cfg.season))+
 (demo||cfg.season===3?'':choices('mode',['campaign','single'],cfg.campaign?'campaign':'single'))+
 choices('difficulty',['easy','medium','hard'],cfg.difficulty)+
 row('<label for="seed">'+t('seed')+'</label>','<input id="seed" maxlength="64" value="'+esc(cfg.seed)+'">')+
 row(b('home',t('back')),go('setupNext','next'))
}
function routePanel(){
 const opening=optionalPage('seasonOpening',{...s,...cfg});
 return (opening?story('seasonOpening',opening):cfg.season===0?story('route'):head(t(cfg.season)))+choices('route',fromSeason&&s.season===1?[s.route]:['service','trade'],cfg.route)+head(t('goals'))+
 choices('target',cfg.ruleset==='harbor'?R.groups[cfg.route]:M,cfg.targets)+
 row(b(fromSeason?'back':'setup',t('back')),go(fromSeason?'start':'deck',fromSeason?'next':'deck'))
}
function describe(id){
 const c=copy(id);
 return '<details><summary>'+c.name+'</summary><p>'+c.lore+'</p>'+card(id).variants.map((a,i)=>'<div>'+arrows[i]+' '+(c.titles?.[i]||a.title)+' · '+(cfg.difficulty==='hard'?'':t('cost')+' '+expense(a.cost)+' / '+t('daily')+' '+delta(a.effect,cfg.difficulty==='medium'))+'</div>').join('')+'</details>'
}
function inspect(ids){return '<details class="inspect"><summary>'+t('inspect')+'</summary>'+ids.map(describe).join('')+'</details>'}
function deckList(list,key,v){
 return '<div class="list">'+list.map(id=>b(key+':'+id,nameOf(id),v.includes(id))).join('')+'</div>'
}
function timeline(){
 return window.HarborTimeline?'<canvas id="timeline" role="img" aria-label="'+t('timeline')+'"></canvas>':''
}
function panel(){
 const reg=HarborVoices.register(prefs.lang,player);
 switch(page){
 case 'about':return credits();
 case 'settings':return options();
 case 'setup':return setup();
 case 'register':return story('opening')+head(reg.speaker)+'<p><label for="player">'+reg.question+'</label></p><input id="player" maxlength="24" placeholder="'+reg.placeholder+'">'+row(b('anon',reg.skip),b('sign',reg.sign,false,'gold'));
 case 'intro':return '<p>'+esc(reg.line)+'</p>'+story('tutorial')+row(b('summer',t('summer')),go('start','3'));
 case 'route':return (greetOnRoute&&!fromSeason?'<p class="greeting">'+esc(reg.line)+'</p>':'')+routePanel();
 case 'deck':return head(t('deck')+' · '+cfg.deck.length+'/12')+deckList((cfg.ruleset==='harbor'?R.harborCards:D.CARDS).filter(c=>!c.once).map(c=>c.id),'toggle',cfg.deck)+inspect((cfg.ruleset==='harbor'?R.harborCards:D.CARDS).filter(c=>!c.once).map(c=>c.id))+row(b('routePanel',t('back')),go('start','play'));
 case 'tutorial':return story('tutorial')+'<p>'+t('help')+'</p>'+go('back','next');
 case 'restartConfirm':return head(t('again')+'?')+row(b('settings',t('back')),go('again'));
 case 'leave':return head(t('leave'))+row(b('back',t('back')),go('home'));
 case 'peek':return detail(R.publicView(s).peek.card);
 case 'draw':return backs();
 case 'card':return detail(sel);
 case 'project':return detail(R.prepare(s,plans).state.slots[slot].id,true);
 case 'preview':{
  const forecast=R.preview(s,plans);
  if(!forecast.ok)return go('back');
  return head(t('preview'))+t('cost')+' '+expense(forecast.fees)+
   forecast.days.map(d=>'<details><summary>D'+d.day+' · '+delta(d.actual,!easy())+'</summary>'+lines(d.ledger)+'</details>').join('')+timeline()+go('back')
 }
 case 'calendar':return '<canvas id="cal"></canvas>'+row(...s.weather.slice(s.day-1,Math.min(s.day+2,s.deadline)).map((w,i)=>'D'+(s.day+i)+' · '+t(w)))+timeline()+commissionList('archive')+inspect(s.deck)+go('back');
 case 'weekly':return story('weekly')+go('continue','next');
 case 'result':{
 const rec=s.history.at(-1),v=HarborVoices.reply(s,prefs.lang,player);
 return '<section>'+head('D'+rec.day+' · '+t('result'))+ (hard()?row(...M.map(k=>t(k)+' '+rec.values[k])):delta(Object.fromEntries(M.map(k=>[k,rec.actual[k]-rec.fees[k]])),!easy()))+
 (easy()?'<details><summary>'+t('cost')+' '+expense(rec.fees)+'</summary>'+lines(rec.ledger)+'</details>':'')+commissionList('day')+'</section><section>'+
 (v?'<blockquote>'+v.speaker+' · '+v.place+'<p>'+esc(v.line)+'</p></blockquote>':'')+
 (s.mode==='grace'&&rec.day===R.seasons[s.season].days?story('grace'):'')+'</section>'+go('continue','next')}
 case 'supply':{
 const p=R.isHarbor(s)?HarborStory.page('milestone',s,prefs.lang):null;
 return (p?story('milestone',p)+row(...p.choices.map(c=>b('reward:'+c.id,c.label+(hard()?'':' '+delta(c.reward,!easy())),exchange.choiceId===c.id))):'')+
 commissionList('later')+head(t('supply')+' · '+t('swap'))+deckList(s.supply,'newCard',[exchange.newCard])+deckList(s.deck,'oldCard',[exchange.oldCard])+inspect([...s.supply,...s.deck])+swapStatus()+row(b('keep',t('keep')),go('swap','next'))}
 case 'end':return (s.mode==='endless'?head(t('endless')+' · '+s.day+'/'+s.deadline):'')+story(s.result.prologue?'springEnd':s.result.win?'victory':'defeat')+
 commissionList('later')+(R.continueFree(s).ok?story('endless'):'')+row(R.nextSeason(s).ok?go('seasonNext','season'):'',R.continueFree(s).ok?b('free',t('endless')):'',b('export',t('export')),demo?go('again'):'',b('home',t('home')))
 }
}
function counts(){
 const v=R.publicView(s);
 return t('takes')+' '+(3-s.drawn.length)+'/3'+(easy()?'　'+t('peeks')+' '+v.peeksLeft+'/3':'')
}
let raised=-1,dealt='',fanNodes=[],seats=[];
function backs(tucked=false){
 const choices=R.publicView(s).backs;
 const selected=choices[raised]?.canDraw;
 const fan=choices.map(({tag,canDraw},i)=>{
  const offset=seats[i]-4.5;
  return '<button data-a="raise:'+i+'" data-seat="'+seats[i]+'" style="--i:'+offset+';--tilt:'+offset*2+'deg;--dip:'+offset*offset*.08+'em" aria-label="'+(seats[i]+1)+' · '+t(tag)+'" aria-pressed="'+(i===raised)+'" '+(canDraw?'':'disabled')+'>'+(cardCanvas?cardCanvas.back(tag):'<img draggable="false" src="art/backs/01-'+tag+'.png" alt="">')+'</button>'
 }).join('');
 if(tucked)return '<div class="fan tucked"'+(page==='peek'||s.drawn.length===3?' inert':'')+'>'+fan+'</div>';
 return '<div class="deal"><div class="drawInfo">'+counts()+'<br>'+t('colors')+(choices.some(c=>!c.canDraw)?' · '+t('other'):'')+'</div>'+
 '<div class="fan">'+fan+'</div><div class="drawActions">'+
 (selected?(choices[raised].canPeek?b('peek:'+raised,t('peek')):'')+go('flip:'+raised,'take'):'<span>'+t(choices.some(c=>c.canPeek)?'chooseBack':'takeOnly')+'</span>')+
 b('pass',t('pass'))+b('back',t('back'))+'</div></div>'
}
function dealAnimation(){
 const key=s.seed+'|'+s.season+'|'+s.day+'|'+ops.filter(x=>x.type==='season').length;
 if(dealt===key)return;
 dealt=key;
 if(!prefs.reduce)root.querySelectorAll('.fan button').forEach((el,i)=>{
  el.animate([{opacity:0,translate:'-38px 32px'},{opacity:1,translate:'0 0'}],{duration:390,delay:i*54,fill:'backwards',easing:'ease-out'})
 })
}
const arrows=['↑','→','↓','←'];
// Only face illustrations use the paper edge. Missing files leave a plain paper field.
const unavailable=window.HarborArt?.unavailable||new Set();
root.addEventListener('error',e=>{
 if(!e.target.matches?.('.illustration,.storyArt'))return;
 if(e.target.dataset.fallback){
  unavailable.add(e.target.getAttribute('src'));
  e.target.src=e.target.dataset.fallback;
  delete e.target.dataset.fallback;
  return
 }
 unavailable.add(e.target.getAttribute('src'));e.target.remove()
},true);
function picture(id,dir='base',mini=false){
 if(canvasOnly)return cardCanvas?.face(id,dir,mini,card(id).tag)||'';
 const path=window.HarborArt?.card(id,dir)??(id==='dock'?'art/dock/'+(dir??'base')+'.png':'');
 if(!path||unavailable.has(path))return '';
 if(cardCanvas)return cardCanvas.face(id,dir,mini,card(id).tag);
 const base=window.HarborArt?.exact(id);
 const fallback=base&&path!==base?' data-fallback="'+base+'"':'';
 return '<img draggable="false" alt="" class="illustration'+(mini?' thumbnail':'')+'" src="'+path+'"'+fallback+'>'
}
const tabletop=()=>['card','peek','project','draw'].includes(page);
const engraving=`<svg class="engraving" aria-hidden="true" viewBox="0 0 200 300" preserveAspectRatio="none">
 <path fill="#123b49" d="M0 0H200V63L178 54H22L0 63Z"/>
 <path fill="#943c2c" d="M0 267Q28 254 58 267T124 267T200 267V300H0Z"/>
 <g fill="none" stroke="#bb8943" stroke-width="1.4">
 <rect x="5" y="5" width="190" height="290" rx="10"/>
 <path d="M11 70V228L24 240H176L189 228V70L176 60H24ZM15 77V221L26 235H174L185 221V77L174 65H26Z"/>
 <path d="M7 40Q31 40 31 7M169 7Q169 40 193 40M8 253Q36 254 37 294M163 294Q164 254 192 253"/>
 <path d="M5 87L13 96L5 105L13 114L5 123L13 132L5 141L13 150L5 159L13 168L5 177L13 186L5 195L13 204L5 213M195 87L187 96L195 105L187 114L195 123L187 132L195 141L187 150L195 159L187 168L195 177L187 186L195 195L187 204L195 213"/>
 </g>
 <g fill="none" stroke="#f3ce82" stroke-width="1.4">
 <path d="M5 60L22 50H69Q100 61 131 50H178L195 60M35 12H78M122 12H165M20 279Q39 268 60 278T104 278T150 278T180 278"/>
 <path d="M14 289Q39 277 54 287T101 287T145 287T186 287"/>
 <circle cx="100" cy="18" r="14"/>
 </g>
 <g fill="#f9d58d">
 <path d="M100 4L92 14H108ZM95 15H105V20H95ZM96 21H104L107 30H93ZM91 15L43 21L91 19ZM109 15L157 21L109 19Z"/>
 <path d="M37 12L41 17L37 22L33 17ZM163 12L167 17L163 22L159 17Z"/>
 </g></svg>`;
function paperCard(id,d,mini=false){
 const dir=d??0;
 return '<div class="tarot'+(mini?' mini':'')+'" style="--angle:'+dir*90+'deg;--facing:'+dir*90+'deg">'+(cardCanvas?cardCanvas.body(id,card(id).tag):engraving)+
 '<strong>'+nameOf(id)+'</strong><div class="window">'+picture(id,d)+'</div>'+
 '<b class="caption">'+(copy(id).titles?.[dir]||card(id).variants[dir].title)+'</b>'+
 (mini||page==='project'?'':[0,1,2,3].map(i=>'<i tabindex="0" class="corner c'+i+'" title="'+t('twist')+'"><svg viewBox="0 0 24 24"><path d="M7 7L2 2V22H22L17 17"/></svg></i>').join(''))+
 (mini||page!=='card'?'':[0,1,2,3].map(i=>'<i tabindex="0" class="push edge'+i+'" title="'+t('push')+'"></i>').join(''))+'</div>'
}
function linkNote(id,dir,v){
 if(!easy())return '';
 const harbor=R.isHarbor(s);
 if(id==='dock')return harbor&&dir===2?t('linkDock'):'';
 if(id==='pilot')return t(dir===2?'noPilot':'linkPilot');
 if(id==='warehouse')return t(dir===2?'noWarehouse':'linkWarehouse');
 if(id==='merchant')return dir===2?'':t(harbor?'linkShipPort':'linkShip');
 return copy(id).notes?.[dir]||(prefs.lang==='zh'?v.note:'')
}
function policyNote(policy,id,dir){
 if(!policy)return '';
 if(prefs.lang==='zh')return policy.reason;
 const specific=projectNotes[id]?.[dir];
 return specific?specific[prefs.lang==='ja'?1:0]:t('why_'+policy.commitment)
}
function seasonNotice(project,v){
 if(R.isHarbor(s)||project.end<=s.deadline)return '';
 const days=s.deadline-project.start+1;
 const paid=!hard()&&Object.values(v.cost).some(value=>value>0);
 const tip=days<=0?t(paid?'beyondSeason':'noSeason'):t(days===1?'oneSeason':'partialSeason').replace('{n}',days);
 return '<span class="seasonNotice">'+tip+'</span>'
}
function cardInfo(id,d,p){
 const dir=d??0,v=card(id).variants[dir],c=copy(id),note=linkNote(id,dir,v);
 const project=p||R.createProject(id,dir,s.day,0,s);
 return '<strong>'+arrows[dir]+' '+t(['agree','revA','reject','revB'][dir])+' · '+(c.titles?.[dir]||v.title)+'</strong>'+
 '<div>'+range(project)+'</div>'+(p?'':seasonNotice(project,v))+
 (hard()?'':'<div>'+t('cost')+' '+expense(v.cost)+'</div><div>'+t('daily')+' '+delta(v.effect,!easy())+'</div>')+
 (note?'<div>'+esc(note)+'</div>':'')
}
function projectReason(options,key,p){
 const item=options[key],policy=options.policy;
 if(item.allowed)return '';
 // A temporary block can precede a permanent direction rule in the engine.
 if(key==='renew'&&policy?.renewable===false&&['PENDING','FIXED','GRACE'].includes(item.code)){
  return item.code==='PENDING'?t('fixedPending'):t('r_FIXED')
 }
 if(item.code==='COMMITTED'){
  const rule=policy?.retire==='never'?t('stop_never'):t('r_COMMITTED');
  if(easy())return rule+' · '+policyNote(policy,p?.id,p?.dir);
  return rule
 }
 return words['r_'+item.code]?t('r_'+item.code):t('fail')
}
const spendDay=id=>t('spendDay').replace('{card}',nameOf(id));
function projectControls(p,options){
 if(p.placed===s.day)return row(b('cancelPlace',t('undo')),b('back',t('back')));
 const {renew,retire,phase}=options;
 const reasons=new Set([projectReason(options,'renew',p),projectReason(options,'retire',p)]);
 if(options.policy&&!options.policy.renewable&&retire.allowed&&easy())reasons.add(policyNote(options.policy,p.id,p.dir));
 if(retire.allowed)reasons.add(t('noRefund'));
 if(renew.allowed&&!sel)reasons.add(t('renewHint'));
 if(renew.allowed&&R.isHarbor(s)&&p.end>=s.deadline)reasons.add(t('lateDay'));
 const stop=phase==='pending'?'cancelFuture':'retire';
 if(renew.allowed&&sel)reasons.add(t(p.end===s.day?'lastDay':'earlyDay'));
 return '<div class="policy">'+[...reasons].filter(Boolean).map(esc).join('<br>')+'</div>'+
  row(retire.allowed?b('retire',t(stop)):'',sel&&renew.allowed?b('renew',esc(spendDay(sel)),false,'gold'):'',b('back',t('back')))
}
function directionInfo(id,d){
 const hint=page==='peek'?counts()+' · '+t('twist'):t('turnHelp');
 if(!R.isHarbor(s))return hint;
 const policy=R.directionRights(id,d??0);
 return '<details class="policy"><summary>'+hint+' · '+t('rights')+'</summary>'+t(policy.renewable?'allowDay':'fixedDay')+' · '+t('stop_'+policy.retire)+
  (easy()?'<br>'+esc(policyNote(policy,id,d??0)):'')+'</details>'
}
function detail(id,project=false){
 const p=project?R.prepare(s,plans).state.slots[slot]:null,d=p?.dir??dirs[id];
 const options=project?R.projectOptions(s,slot,plans,sel||null):null;
 const actions=project?projectControls(p,options):
 page==='peek'?row(b('return',t('return')),go('flip:'+R.publicView(s).peek.index,'accept')):
 row(b('base',t('original')),b('auto',t('auto')),R.isHarbor(s)?b('discard',t('discard')):'',b('back',t('back')));
 const paying=project&&sel&&options.renew.allowed;
 const turns=project?'':'<div class="turns">'+[0,2,3,1].map(i=>b('dir:'+i,t(['up','right','down','left'][i]),d===i)).join('')+'</div>';
 const lore='<p>'+copy(id).lore+'</p>';
 const gesture=project?'':'<div class="gesture">'+directionInfo(id,d)+'</div>';
 const paired=!project&&R.isHarbor(s);
 return '<section class="notes'+(project?' projectNotes':'')+'"><div class="noteHead"><b>'+nameOf(id)+'</b>'+turns+'</div>'+
 (paired?'<div class="decision">'+lore+gesture+'</div>':project?'':lore)+
 '<div class="terms">'+cardInfo(id,d,p)+'</div>'+(paired?'':gesture)+
 actions+(project?lore:'')+'</section><div class="stage">'+(paying?paperCard(sel,dirs[sel]):paperCard(id,d))+'</div>'
}
function board(){
 const a=show?.state||(page==='result'&&evening)||R.prepare(s,plans).state||s;
 const hand=s.hand.filter(id=>!plans.some(x=>x.card===id));
 return '<header>'+b('calendar',t(a.season)+' · '+a.day+'/'+a.deadline+(a.mode==='normal'?'':' '+t(a.mode))+(a.won?' ✦ '+t('locked'):'')+'<small>'+t(a.weather[a.day-1])+'</small>','','date')+
 '<section class="meters">'+[['money','works'],['stock','trust'],['sail','order']].map(pair=>
 '<section class="metricPair">'+pair.map(k=>'<div data-metric="'+k+'" style="--ink:'+D.COLORS[M.indexOf(k)]+'"><span>'+t(k)+'</span><span>'+
 (a.goals[k]?'✦ ':'')+'<strong>'+a.values[k]+'</strong>'+(a.goals[k]?' / '+a.goals[k]:'')+'</span></div>').join('')+'</section>').join('')+'</section>'+b('settings','⚙<span class="sr">'+t('settings')+'</span>')+'</header><div class="harbor"><canvas id="sea"></canvas>'+(tabletop()?panel():'')+(['peek','card'].includes(page)&&R.isHarbor(s)&&!passed?backs(true):'')+'</div>'+
 (!show&&!page&&s.phase==='plan'?commissionList('later'):'')+
 '<footer><div class="slots">'+a.slots.map((p,i)=>b('slot:'+i,'<small>'+String(i+1).padStart(2,'0')+'</small> '+(p?'<span class="token">'+paperCard(p.id,p.dir,true)+'</span>'+arrows[p.dir]+nameOf(p.id)+'<br>'+range(p)+(p.renewed?' ↻':''):'＋'),show?.events.some(e=>e.slot===i),p?(p.start>a.day?'pending':'active'):'')).join('')+'</div>'+
 (show?'<section class="playing">'+(hard()?show.events.map(e=>nameOf(e.id)).join(' · ')||t('upkeep'):lines(show.lines))+row(choices('rate',[0.5,1,2,4],rate),b('muted',(prefs.muted?'○ ':'✓ ')+t('foley'),!prefs.muted),go('finish','skip'))+'</section>':
 '<nav>'+(R.isHarbor(s)&&s.drawn.length<3&&!passed?b('draw',t('draw')+' · '+t('takes')+' '+(3-s.drawn.length),false,'pile'):'')+
 '<section>'+row(...hand.map(id=>b('card:'+id,picture(id,dirs[id],true)+arrows[dirs[id]||0]+nameOf(id),id===sel,'hand')))+(!hand.length&&R.isHarbor(s)&&!passed&&s.drawn.length<3?t('help'):'')+'</section>'+
 row(b('undo',t('undo')),canPreview()?b('preview',t('preview')):'',go('end'))+'</nav>')+'</footer>'
}
function render(){
 root.classList.toggle('night',!!show||page==='result');
 root.classList.toggle('report',page==='result');
 const sea=document.getElementById('sea');
 const focus=document.activeElement?.dataset?.a;
 const supplyScroll=root.querySelector('.paper.supply')?.scrollTop;
 document.documentElement.lang=prefs.lang;document.title=t('title');
 root.innerHTML=(s?board():menu())+
 (page&&!tabletop()?'<div class="shade"><section class="paper '+page+'">'+panel()+'</section></div>':'');
 if(sea)root.querySelector('#sea').replaceWith(sea);
 if(page==='supply'&&supplyScroll)root.querySelector('.paper.supply').scrollTop=supplyScroll;
 for(const el of root.querySelectorAll('main > :not(.shade)'))el.inert=!!page&&!tabletop();
 // Reuse the same buttons and original images, shifting only the taken index.
 root.querySelectorAll('.fan button').forEach((fresh,i)=>{
  const prior=fanNodes[i];
  if(!prior){fanNodes[i]=fresh;return}
  prior.classList.remove('pulling');
  for(const key of ['style','aria-pressed','aria-label','data-a'])prior.setAttribute(key,fresh.getAttribute(key));
  prior.disabled=fresh.disabled;
  fresh.replaceWith(prior)
 });
 for(const button of root.querySelectorAll('.turns button'))button.setAttribute('aria-pressed',button.classList.contains('on'));
 if(root.querySelector('.fan')){
  dealAnimation();
  if(page==='peek')fanNodes[R.publicView(s).peek.index].style.visibility='hidden'
 }
 if(page==='peek'){
  root.querySelector('footer').inert=true;root.querySelector('header').inert=true;
  for(const el of root.querySelectorAll('header button,footer button'))el.disabled=true
 }

 if(page==='about')root.querySelector('.credits').focus({preventScroll:true});
 if(focus&&document.activeElement===document.body){
 const el=[...root.querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.a===focus&&!b.closest('[inert]'));
 if(el)el.focus({preventScroll:true})
 }
 paint(performance.now())
}
function canvas(id,fn){
 const el=document.getElementById(id);if(!el)return;
 const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;
 const scale=Math.min(devicePixelRatio,2);
 if(el.width!==Math.round(w*scale)||el.height!==Math.round(h*scale)){el.width=Math.round(w*scale);el.height=Math.round(h*scale)}
 const ctx=el.getContext('2d');ctx.setTransform(scale,0,0,scale,0,0);ctx.save();fn(ctx,{x:0,y:0,w,h});ctx.restore()
}
function paint(now,sceneOnly=false){
 last=now=Math.max(last,now);
 canvas('sea',(ctx,rect)=>{
 const state=show?.state||(page==='result'&&evening)||s||{season:3};
 const opts={reducedMotion:prefs.reduce};
 const progress=show?Math.min(1,show.time/1800):0;
 if(show)opts.nightProgress=HarborScene.lightAt(show,progress);
 else if(page==='result')opts.nightProgress=1;
 HarborScene.draw(ctx,rect,state,now/1000,opts);
 if(show&&!prefs.reduce)HarborScene.effects?.(ctx,rect,state,show.events,progress)
 });
 if(!sceneOnly){
  const band=document.getElementById('timeline');
  if(band){
   const options={lang:prefs.lang,width:band.clientWidth};
   band.style.height=HarborTimeline.measure(s,plans,options)+'px';
   canvas('timeline',(ctx,r)=>HarborTimeline.paint(ctx,r,s,plans,options))
  }
 }
 if(!sceneOnly&&page==='calendar')canvas('cal',(ctx,r)=>HarborCalendar.paint(ctx,r,{...R.dateFor(s),day:s.day,season:R.seasons[s.season].id,lang:prefs.lang,mode:s.mode}))
}
let last=0;
function frame(now){
 if(show){
  show.time+=Math.max(0,now-show.last)*rate;show.last=Math.max(show.last,now);
  fx?.tick(Math.min(1,show.time/1800),rate);
  if(show.time>=1800)advance()
 }
 if(now-last>40&&!prefs.reduce)paint(now,true)
 requestAnimationFrame(frame)
}
function download(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({config:initial,operations:ops},null,2)],{type:'application/json'}));a.download='tide-'+s.day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function act(key,trusted=false){
 if(flight)return;
 finishTurn();
 const [k,x]=key.split(':');
 if(show&&!['rate','finish','muted'].includes(k))return;
 if(hold)return;
 if(k==='preview'&&(!s||!canPreview()))return;
 if(page==='peek'&&!['base','dir','twist','flip','return','undo'].includes(k))return;
 if(k==='end'&&((page&&!tabletop())||s?.phase!=='plan'))return;
 switch(k){
 case 'play':case 'demo':beginSetup(k==='demo'?'standard':'harbor');break;
 case 'settings':if(page!=='restartConfirm')settingsFrom=page;page='settings';break;
 case 'about':aboutFrom=page;page='about';break;
 case 'back':page=page==='about'?aboutFrom:page==='settings'?settingsFrom:fromSeason?'end':'';break;
 case 'home':music?.stop();s=null;player='';greetOnRoute=false;fromSeason=false;resetPlan();break;
 case 'manual':page=fromSeason?'end':'';break;
 case 'lang':if(quote)return;prefs.lang=x;break;
 case 'speed':prefs.speed=+x;break;
 case 'skip':case 'reduce':prefs[k]=!prefs[k];if(k==='skip'&&prefs.skip)fx?.stop();break;
 case 'season':if(demo||quote&&+x===3)return;cfg.season=+x;if(+x===3)cfg.campaign=true;break;
 case 'mode':if(demo)return;cfg.campaign=x==='campaign';break;
 case 'ruleset':if(!full)return;cfg.ruleset=x;if(x==='standard'&&cfg.season===3)cfg.season=0;route(cfg.route);break;
 case 'difficulty':cfg.difficulty=x;break;
 case 'setupNext':greetOnRoute=false;page=cfg.ruleset==='harbor'?'register':'route';break;
 case 'anon':case 'sign':greetOnRoute=cfg.season!==3;player=k==='anon'?'':document.getElementById('player').value.trim();page=cfg.season===3?'intro':'route';break;
 case 'summer':cfg.season=0;page='route';break;
 case 'routePanel':page='route';break;
 case 'route':route(x);break;
 case 'target':pick(cfg.targets,x);if(cfg.targets.length>2)cfg.targets.shift();break;
 case 'deck':if(cfg.targets.length!==2)return warn(t('goals'));page='deck';break;
 case 'toggle':pick(cfg.deck,x);break;
 case 'start':
  start();
  if(s&&trusted&&!embeddedPreview){
   if(music?.getState().started)music.setScene(s.season,s.mode);
   else music?.start(s.season,s.mode)
  }
  break;
 case 'music':music?.setMuted(!music.getState().muted);break;
 case 'muted':prefs.muted=!prefs.muted;if(trusted&&show&&!prefs.muted)fx?.unlock();fx?.setMuted(prefs.muted);break;
 case 'again':
  dealt='';s=R.newGame(initial);ops=[];resetPlan();
  // An explicit restart opens a new listening session, even for the same seed.
  if(trusted&&!embeddedPreview&&music?.getState().started){
   music.stop();
   music.start(s.season,s.mode)
  }
  break;
 case 'export':return download();
 case 'raise':raised=+x;page='draw';break;
 case 'peek':if(step({type:'peek',index:+x}))page='peek';break;
 case 'return':{
  const peek=R.publicView(s).peek;
  if(step({type:'return'})){
   delete dirs[peek.card];page='draw';render();
   const el=root.querySelector('[data-a="raise:'+peek.index+'"]');
   el.focus({preventScroll:true});
  }
  return
 }
 case 'flip':{const r=step({type:'draw',index:+x});if(r){raised=-1;sel=r.card;page='card'}break}
 case 'pass':passed=true;page='';break;
 case 'card':sel=x;page='card';break;
 case 'base':delete dirs[page==='peek'?R.publicView(s).peek.card:sel];break;
 case 'dir':{
  const id=page==='peek'?R.publicView(s).peek.card:sel;
  const d=+x;
  settleTurn({el:root.querySelector('.stage .tarot'),id,dir:dirs[id],a:(dirs[id]??0)*90},d);return
 }
 case 'slot':slot=+x;if(R.prepare(s,plans).state.slots[slot])page='project';else return place(slot);break;
 case 'auto':{const r=R.autoPlace(s,plans,sel,dirs[sel]||0);if(r.ok)return plan(r.action);else error(r);break}
 case 'discard':return withdraw(root.querySelector('.stage .tarot'),()=>{if(step({type:'discard',card:sel})){sel='';page=''}});
 case 'renew':case 'retire':{
  const options=R.projectOptions(s,slot,plans,sel||null);
  if(!options[k].allowed)return warn(projectReason(options,k));
  if(k==='renew'&&!sel)return warn(t('renewHint'));
  return plan(k==='renew'?{type:k,slot,card:sel}:{type:k,slot})
 }
 case 'cancelPlace':sel=plans.splice(plans.findIndex(a=>a.slot===slot&&a.type==='place'),1)[0].card;page='card';break;
 case 'undo':if(page==='peek')return act('return');sel=plans.pop()?.card||'';page=sel?'card':'';break;
 case 'end':return settle(trusted);
 case 'finish':return finish();
 case 'rate':rate=+x;break;
 case 'continue':
  if(page==='result'&&s.mode==='endless'&&optionalPage('weekly',s)){page='weekly';break}
  page=s.phase==='plan'?(s.season===3&&s.day<=3?'tutorial':''):s.phase;break;
 case 'reward':exchange.choiceId=x;break;
 case 'newCard':case 'oldCard':exchange[k]=x;clearSwapHint();break;
 case 'keep':case 'swap':if(k==='swap'&&(!exchange.newCard||!exchange.oldCard))return warn(swapHint(),'swap');if(step({type:'supply',...(k==='keep'?{choiceId:exchange.choiceId}:exchange)})){clearSwapHint();resetPlan();if(s.phase==='end')page='end'};break;
 case 'free':
  if(step({type:'endless'})){
   page=s.phase==='supply'?'supply':'';
   if(s.mode==='endless'&&music?.getState().started)music.setScene(s.season,s.mode)
  }
  break;
 case 'seasonNext':cfg=R.clone(initial);cfg.season=(s.season+1)%4;route(s.route);fromSeason=true;page='route';break;
 default:page=k
 }
 if(!embeddedPreview)try{localStorage[quote?'tide13.quote':'tide13']=JSON.stringify(prefs)}catch{}
 render()
}
root.onclick=e=>{
 if(blockClick&&e.detail){blockClick=false;return}
 activateButton(e.target.closest('button'),e)
};
function activateButton(el,e){
 if(!el||flight||el.matches(':disabled,[inert],[inert] *'))return;
 const key=el.dataset.a;
 const origin=root.querySelector('.deal [aria-pressed="true"]')?.getBoundingClientRect();
 act(key,e.isTrusted);
 if(!prefs.reduce){
  if(/^(peek|flip|card):/.test(key)&&!(key.startsWith('flip:')&&!origin))lift(origin);
 }
};
root.oninput=e=>{if(e.target.id==='volume')music?.setVolume(e.target.valueAsNumber/100);if(e.target.id==='seed')cfg.seed=e.target.value};
let hold=null,blockClick=false,fanDrag=null,tap=null;
// After a flick Chromium can omit the next compatibility click. A touch tap
// owns one action on release. Mouse and keyboard keep native click handling.
function finishTap(e){
 const press=tap;
 if(!press||press.pointer!==e.pointerId)return;
 tap=null;blockClick=true;
 if(press.moved||!press.el.isConnected||!e.isPrimary)return;
 const hit=document.elementFromPoint(e.clientX,e.clientY);
 if(press.el.contains(hit))activateButton(press.el,e)
}
function fanIntent(e){
 const f=fanDrag,dx=e.clientX-f.x,dy=e.clientY-f.y;
 if(!f.moved&&Math.hypot(dx,dy)<7)return;
 f.moved=true;
 f.el.classList.add('pulling');
 f.el.style.translate=dx+'px '+dy+'px';
 const threshold=Math.max(26,Math.min(46,f.height*.2));
 f.action=Math.abs(dy)>=threshold&&Math.abs(dy)>.55*Math.abs(dx)?dy<0?'peek':'flip':'';
 const enabled=f.action==='peek'?f.back.canPeek:f.action==='flip'&&f.back.canDraw;
 f.hint.textContent=f.action?(enabled?(f.action==='peek'?'↑ '+t('peek'):'↓ '+t('take')):t('noPeek')):t('cancel');
 f.hint.hidden=false
}
function finishFan(e,cancel=false){
 const f=fanDrag;
 if(!f||e&&e.pointerId!==undefined&&f.pointer!==e.pointerId)return;
 fanDrag=null;f.hint.remove();f.el.classList.remove('pulling');
 const pos=f.el.getBoundingClientRect();f.el.style.removeProperty('translate');
 if(!f.moved&&!cancel)return;
 blockClick=true;
 if(cancel||!f.action)return;
 if(f.action==='peek'&&!f.back.canPeek){warn(t('noPeek'));return}
 if(!f.back.canDraw)return;
 raised=f.index;act(f.action+':'+f.index);
 lift(pos)
}
function lift(origin){
 if(prefs.reduce)return;
 const stage=root.querySelector('.stage');
 if(!stage)return;
 const r=stage.getBoundingClientRect();
 const from=origin?(origin.x+origin.width/2-r.x)+'px '+(origin.y+origin.height/2-r.y)+'px':'0 24px';
 stage.animate([{opacity:.6,translate:from,scale:'.76'},{opacity:1,translate:'0 0',scale:'1'}],{duration:340,easing:'ease-out'})
}
const arrowKeys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
const quadrant=a=>((Math.round(a/90)%4)+4)%4;
function orient(el,a){el.style.setProperty('--angle',a+'deg')}
let turning=null;
function finishTurn(){
 if(!turning)return;
 const {el,d,id}=turning;turning=null;
 if(!el.isConnected)return;
 const win=el.querySelector('.window');
 for(const animation of win.getAnimations())animation.cancel();
 orient(el,(d??0)*90);el.style.setProperty('--facing',(d??0)*90+'deg');
 win.innerHTML=picture(id,d);
 el.querySelector('.caption').textContent=copy(id).titles?.[d??0]||card(id).variants[d??0].title;
 const gesture=root.querySelector('.gesture'),expanded=gesture.querySelector('details')?.open;
 root.querySelector('.terms').innerHTML=cardInfo(id,d);
 gesture.innerHTML=directionInfo(id,d);
 if(expanded){
  gesture.querySelector('details').open=true;
  gesture.parentElement.scrollTop=0
 }
 root.querySelector('.terms').scrollTop=0;
 for(const button of root.querySelectorAll('.turns button')){
  const active=button.dataset.a==='dir:'+d;
  button.classList.toggle('on',active);button.setAttribute('aria-pressed',active)
 }
 const thumb=root.querySelector('.hand.on');
 if(thumb&&page==='card')thumb.innerHTML=picture(id,d,true)+arrows[d??0]+nameOf(id)
}
function settleTurn(h,d){
 const {el,id,a}=h;
 el.classList.remove('gripped');
 if(d!==undefined)dirs[id]=d;
 const target=d??0;
 const diff=((target*90-a)%360+540)%360-180;
 const changed=h.dir!==d;
 const task=turning={el,id,d};
 if(prefs.reduce){finishTurn();return}
 const start=performance.now(),win=el.querySelector('.window');
 function tween(now){
  if(turning!==task||!el.isConnected)return;
  const duration=h.pointer!=null?205:Math.abs(diff)>90?640:465;
  const p=Math.min(1,Math.max(0,(now-start)/duration));
  orient(el,a+diff*(h.pointer!=null?1-(1-p)**3:p*p*(3-2*p)));
  if(p<1){requestAnimationFrame(tween);return}
  if(!changed){turning=null;orient(el,target*90);return}
  const fade=win.animate([{opacity:1},{opacity:0}],{duration:245,fill:'forwards'});
  fade.onfinish=()=>{
   if(turning!==task||!el.isConnected)return;
   finishTurn();
   win.animate([{opacity:0},{opacity:1}],{duration:340,easing:'ease-out'})
  }
 }
 requestAnimationFrame(tween)
}
function hit(x,y){
 const el=document.elementFromPoint(x,y)?.closest('.slots button');
 if(!el)return null;
 const i=+el.dataset.a.split(':')[1];
 if(!hold.slots[i])return {el,i,type:'place'};
 if(hold.options[i].renew.allowed)return {el,i,type:'renew'};
 return null
}
// Isolate only the moving card from page layout, including its return journey.
function floatCard(el,cx,cy){
 const stage=el.closest('.stage');
 stage.getAnimations().forEach(anim=>anim.cancel());
 stage.style.cssText='position:fixed;left:0;top:0';
 const origin=stage.getBoundingClientRect();
 stage.style.left=cx-origin.x+'px';
 stage.style.top=cy-origin.y+'px';
 return stage
}
function cancelGrip(){
 if(!hold)return;
 const h=hold;
 const noteOffset=h.note&&getComputedStyle(h.note).translate;
 hold=null;blockClick=true;root.classList.remove('dragging');
 if(!h.push){settleTurn(h,h.dir);return}
 render();
 const el=root.querySelector('.stage .tarot');
 if(!el||prefs.reduce)return;
 const stage=floatCard(el,h.cx,h.cy);
 stage.classList.add('returning');
 if(noteOffset&&noteOffset!=='none')root.querySelector('.notes')?.animate([{translate:noteOffset},{translate:'none'}],{duration:210,easing:'ease-out'});
 el.animate([{translate:h.el.style.translate||'none'},{translate:'none'}],{duration:210,easing:'ease-out'}).onfinish=()=>{
  stage.classList.remove('returning');
  if(hold?.el!==el)stage.removeAttribute('style')
 };

}
root.ondragstart=e=>e.preventDefault();
root.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||hold||flight)return;
 blockClick=false;tap=null;
 if(e.pointerType==='touch'){
  const el=e.target.closest('button:enabled');
  if(el)tap={pointer:e.pointerId,el,x:e.clientX,y:e.clientY}
 }
 if(show)return;
 finishTurn();
 const back=e.target.closest('.fan:not([inert]) button:enabled');
 if(back){
  const index=+back.dataset.a.split(':')[1];
  const hint=document.createElement('div');hint.className='intent';hint.hidden=true;root.append(hint);
  fanDrag={pointer:e.pointerId,el:back,index,back:R.publicView(s).backs[index],x:e.clientX,y:e.clientY,height:back.offsetHeight,hint};
  back.setPointerCapture(e.pointerId);return
 }
 const grip=e.target.closest('.corner,.push');if(!grip)return;
 e.preventDefault();
 const el=grip.closest('.tarot'),r=el.getBoundingClientRect();
 const id=page==='peek'?R.publicView(s).peek.card:sel;
 const cx=r.x+r.width/2,cy=r.y+r.height/2;
 const push=grip.classList.contains('push');
 hold={el,id,dir:dirs[id],push,cx,cy,w:r.width,h:r.height,pointer:e.pointerId,x:e.clientX,y:e.clientY,
  a:parseFloat(el.style.getPropertyValue('--angle')),last:Math.atan2(e.clientY-cy,e.clientX-cx)};
 grip.setPointerCapture(e.pointerId);el.classList.add('gripped');blockClick=true;
 if(push){
  hold.options=s.slots.map((_,i)=>R.projectOptions(s,i,plans,id));
  floatCard(el,cx,cy);
  hold.slots=R.prepare(s,plans).state.slots;
  hold.note=root.querySelector('.notes');
  const area=hold.note.getBoundingClientRect();
  const top=Math.max(root.querySelector('header').getBoundingClientRect().bottom,...Array.from(root.querySelectorAll('.fan button'),b=>b.getBoundingClientRect().bottom));
  hold.room=Math.max(0,area.top-top-12);
  hold.clearance=Math.max(0,area.bottom-r.top+10);
  root.classList.add('dragging');
  root.querySelectorAll('.slots button').forEach((button,i)=>{
   if(hold.options[i].renew.allowed)button.classList.add('renewable')
  })
 }
};
// Ease the paper inward before the viewport edge. Hit testing stays at the pointer.
function dragAxis(start,delta,size,extent){
 const limit=Math.max(0,(extent-size)/2-4);
 const center=start+delta-extent/2;
 const amount=Math.abs(center);
 // Track exactly until the last few pixels of legal travel. The pointer
 // still addresses the true berth when the paper has no room to follow.
 const soft=Math.min(limit,8);
 if(!soft)return extent/2-start;
 const excess=amount-(limit-soft);
 if(excess<=0)return delta;
 const clamped=limit-soft*Math.exp(-excess/soft);
 return extent/2+Math.sign(center)*clamped-start
}
root.onpointermove=e=>{
 if(tap?.pointer===e.pointerId&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10)tap.moved=true;
 if(fanDrag?.pointer===e.pointerId){fanIntent(e);return}
 const h=hold;if(!h||h.pointer!==e.pointerId)return;
 const {clientX:x,clientY:y}=e;
 if(!h.moved&&Math.hypot(x-h.x,y-h.y)<5)return;
 if(!h.moved&&h.push)h.note.classList.add('docked');
 h.moved=true;
 if(h.push){
  const dx=dragAxis(h.cx,x-h.x,h.w,document.documentElement.clientWidth);
  const dy=dragAxis(h.cy,y-h.y,h.h,innerHeight);
  // Split the vertical clearance between the moving card and its notes.
  // Tie both positions to the same pointer sample, even on a fast diagonal drag.
  const rise=Math.min(h.room,h.clearance*.55,Math.max(0,dy)*1.25);
  h.note.style.setProperty('--lift',rise+'px');
  h.el.style.translate=dx+'px '+dy+'px';
  root.querySelector('.target')?.classList.remove('target');
  const dest=hit(x,y);
  dest?.el.classList.add('target');
  if(dest?.type==='renew'){
   if(!h.hint){
    h.hint=document.createElement('div');h.hint.className='renewCost';h.hint.role='status';
    h.hint.textContent=spendDay(h.id);root.append(h.hint)
   }
  }else if(h.hint){h.hint.remove();h.hint=null}
 }else{
  if(Math.hypot(x-h.cx,y-h.cy)<12)return;
  const theta=Math.atan2(y-h.cy,x-h.cx);
  h.a+=Math.atan2(Math.sin(theta-h.last),Math.cos(theta-h.last))*180/Math.PI;
  h.last=theta;orient(h.el,h.a)
 }
};
root.onpointerup=e=>{
 if(fanDrag?.pointer===e.pointerId){
  const moved=fanDrag.moved;
  finishFan(e);
  if(moved)tap=null;else finishTap(e);
  return
 }
 if(tap?.pointer===e.pointerId){finishTap(e);return}
 const h=hold;if(!h||h.pointer!==e.pointerId)return;
 const dest=h.push&&hit(e.clientX,e.clientY);
 if(h.push&&(!dest||!h.moved)){
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.slots button');
  if(target&&h.moved){
   const i=+target.dataset.a.split(':')[1];
   warn(h.slots[i]?.placed===s.day?t('r_DRAFT'):projectReason(h.options[i],'renew'))
  }
  cancelGrip();return
 }
 h.hint?.remove();
 const source=h.push&&!prefs.reduce?window.HarborCardMotion?.capture(h.el):null;
 hold=null;
 if(!h.push){
  const d=quadrant(h.a);settleTurn(h,d===0&&h.dir===undefined&&Math.abs(h.a)<45?undefined:d);return
 }
 const {i,type}=dest,action={type,slot:i,card:h.id};
 if(type==='place')action.dir=h.dir??0;
 plan(action,true,source)
};
root.onpointercancel=e=>{
 if(tap?.pointer===e.pointerId){tap=null;blockClick=true}
 finishFan(e,true);if(hold?.pointer===e.pointerId)cancelGrip()
};
root.onlostpointercapture=e=>{if(tap?.pointer===e.pointerId)tap=null;finishFan(e,true);if(hold?.pointer===e.pointerId)cancelGrip()};
window.addEventListener('blur',()=>{tap=null;finishFan(null,true);cancelGrip()});
document.addEventListener('keydown',e=>{
 if(flight){if(e.key==='Escape')flight.motion?.finish();return}
 if(tap&&e.key==='Escape'){tap=null;blockClick=true}
 if(fanDrag){if(e.key==='Escape')finishFan(null,true);e.preventDefault();return}
 if(hold){if(e.key==='Escape')cancelGrip();e.preventDefault();return}
 if(page==='peek'&&(e.key==='Escape'||(e.ctrlKey&&e.key.toLowerCase()==='z'))){e.preventDefault();act('return');return}
 if(e.key==='Escape'&&root.querySelector('[data-a="back"]'))act('back');
 if(['peek','card'].includes(page)&&arrowKeys.includes(e.key)){
  e.preventDefault();act('dir:'+arrowKeys.indexOf(e.key))
 }
});
window.onresize=()=>paint(performance.now());
window.addEventListener('pagehide',()=>fx?.stop());
cardCanvas?.mount(document,{edition:canvasOnly?'quote':'full'});
globalThis.HarborFonts?.onChange(()=>paint(performance.now()));
beginSetup('standard');
render();requestAnimationFrame(frame)
