'use strict';
const build=globalThis.HarborBuild||{};
const edition=build.edition||globalThis.HarborEdition?.edition||'full';
const demo=edition==='demo',quote=edition==='quote',full=!demo&&!quote;
const canvasOnly=build.art==='canvas'||quote;
const tools=full&&build.tools!==false;
const cardCanvas=window.HarborCardCanvas;
const R=HarborRules,D=HarborData,M=D.METRICS,root=document.querySelector('main'),out=document.querySelector('output');
const embeddedPreview=window.self!==window.top||!!window.labClock;
let prefs={lang:'zh',speed:1,skip:false,reduce:false,muted:false};
if(embeddedPreview)prefs.muted=true;
else try{Object.assign(prefs,JSON.parse(localStorage[quote?'tide13.quote':'tide13']||'{}'))}catch{}
if(build.language||quote)prefs.lang=build.language||'zh';
const languageUI=full?window.HarborLanguage:null;
if(languageUI)prefs.lang=languageUI.start(prefs.lang,embeddedPreview);
let s,cfg,initial,ops=[],receipts=[],plans=[],page='',player='',greetOnRoute=false,sel='',dirs={},slot,exchange={},show,rate,fromSeason=false,toast;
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
function panorama(key,focus=''){
 if(!globalThis.StandardStoryArt||!key)return '';
 // The painted edition has separate outcome files. Canvas reads the outcome from state.result.
 if(key.endsWith('-win')||key.endsWith('-loss'))key=key.split('-')[0]+'-close';
 return '<canvas class="storyArt" id="panorama" data-scene="'+esc(key)+'" data-focus="'+esc(focus)+'" aria-hidden="true"></canvas>'
}
function supplyMemo(){
 const {last,tally,source,reaction,line,key,heading,day}=HarborStory.classicMemo(s,prefs.lang);
 const action=last&&(copy(last.card).titles?.[last.dir]||card(last.card).variants[last.dir].title);
 const detail=last?'<p><small>'+esc(source+' · D'+day+' · '+nameOf(last.card)+' '+arrows[last.dir]+' '+action)+'</small><br>'+esc(reaction)+'</p>':'';
 const days='D'+s.history.slice(-4)[0].day+'–'+s.history.at(-1).day;
 const body=head(t('supply')+' · '+t('swap'))+detail+
  '<p><small>'+esc(heading)+'</small><br>'+esc(line)+'</p><small>'+days+' · '+esc(tally)+'</small>';
 return R.isHarbor(s)?'<div>'+body+'</div>':'<div class="storyScene supplyScene">'+panorama('supply',key)+'<div>'+body+'</div></div>'
}
function story(k,p=HarborStory.page(k,s||cfg,prefs.lang),format=esc){
 if(!p)return '';
 const catalog=window.HarborArt;
 const paths=canvasOnly?[]:[
  p.storyArt&&(catalog?catalog.story(p.storyArt):'art/story/'+encodeURIComponent(p.storyArt)+'.webp'),
  p.art&&(catalog?catalog.exact(p.art,'base'):'art/'+encodeURIComponent(p.art)+'/base.webp')
 ];
 const [src,fallback]=paths.filter(path=>typeof path==='string'&&path.trim()&&!unavailable.has(path));
 let art=src?'<img class="storyArt" alt="" src="'+src+'" data-fallback="'+(fallback||'')+'">':panorama(k==='classicOpening'?'deed':p.storyArt);
 if(full&&src&&p.lines.length===3&&(k==='victory'||k==='defeat')){
  art='<div class="storyPair">'+art+panorama('quay',s.route)+'</div>'
 }
 const deed=k==='classicOpening'&&prefs.lang==='zh';
 const lines=p.lines.length===3&&(k==='victory'||k==='defeat')&&s.mode!=='endless'
  ?p.lines.map(line=>'<span class="victoryLine">'+esc(line)+'</span>').join('')
  :deed?p.lines.map(line=>line.split(/(?=一座废港)/u).map(part=>
   esc(part).replace(/[^，。！？]+[，。！？]*」?/gu,'<span class="deedPhrase">$&</span>')).join('')).join('<br>')
  :p.lines.map(format).join('<br>');
 const byline=k==='classicOpening'?'':'<em>'+esc(p.speaker)+'</em>';
 return '<div class="storyScene">'+art+'<div>'+head(p.title)+byline+'<p>'+lines+'</p></div></div>'
}
const card=id=>R.cardFor(s||cfg,id);
const copy=id=>HarborLibrary.text(id,prefs.lang,show?.table||show?.state||(page==='result'&&evening)||s)||card(id);
const nameOf=id=>copy(id).name;
const sign=v=>v>0?'+'+v:v;
const delta=(obj,arrow=false)=>Object.entries(obj).filter(([,v])=>v).map(([k,v])=>'<span class="'+(v<0?'loss':'gain')+'">'+t(k)+' '+(arrow?(v>0?'↑':'↓'):sign(v))+'</span>').join('  ')||'—';
const easy=()=>s.difficulty==='easy',hard=()=>s.difficulty==='hard';
const canPreview=()=>easy()||(!R.isHarbor(s)&&s.difficulty==='medium');
// Show both legs, even if different orders affect the same reserve.
function immediate(fees={},gains={}){
 const spans=[];
 for(const k of M){
  if(fees[k])spans.push(delta({[k]:-fees[k]}));
  if(gains[k])spans.push(delta({[k]:gains[k]}))
 }
 const label=page==='result'&&R.isHarbor(s)&&easy()?t('entryDetail')+' · ':'';
 return label+t('now')+' '+(spans.join(' ')||'—')
}
function onPlacement(id,dir,v,state=s||cfg){
 const change=R.immediateDelta?.(state,id,dir);
 return change?t('now')+' '+delta(Object.fromEntries(M.map(k=>[k,change[k]]))):immediate(v.cost,R.immediateFor?.(state,id,dir))
}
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
function error(r){if(r.code==='SWAP')return warn(swapHint(),'swap');if(r.code==='COLOR_LIMIT')return warn(t('other'));if(r.code==='EXPIRED')return warn(t('lateOrder'));warn(prefs.lang==='zh'?r.message:t('fail'))}
function resetPlan(){window.HarborCardMotion?.cancelAll();raised=-1;fanNodes=[];seats=Array.from({length:10},(_,i)=>i);plans=[];sel='';dirs={};slot=undefined;exchange={};page=''}
function step(op){
 if(op.type==='discard'||op.type==='pass')return warn(t('mustAssign'));
 const r=R.step(s,op);if(!r.ok){error(r);return}
 if(op.type==='draw'){seats.splice(op.index,1);fanNodes.splice(op.index,1)}
 if(!embeddedPreview&&(op.type==='day'||op.type==='supply')&&r.state.phase==='end')
  HarborSeasonAccess.settle(r.state,initial,[...ops,op]);
 // Capture the actual confirmed day before moving on. Preview, playback and undo never enter step().
 const receipt=HarborPlayLog.receipt(s,r);
 receipts.push(receipt);ops.push(op);s=r.state;
 if(op.type==='day'||op.type==='supply'||op.type==='endless')queueHand(s);
 return r
}
// Hard commits spent cards, not independent retirements. Restoring a project
// must never displace a card subsequently played in the same berth.
function undoIndex(){
 if(!hard())return plans.length-1;
 return plans.findLastIndex(a=>a.type==='retire'&&!plans.some(b=>b.slot===a.slot&&b.type==='place'))
}
function undoButton(){
 if(!hard())return b('undo',t('undo'));
 const i=undoIndex();
 return i<0?'':b('undoRetire',t('restoreJob').replace('{n}',plans[i].slot+1))
}
function undoPlan(key){
 if(page==='peek')return act('return');
 if(!s||s.phase!=='plan'||(page&&!tabletop()))return;
 if(hard()&&key!=='undoRetire')return warn(t('committedCard'));
 const i=key==='cancelPlace'?plans.findIndex(a=>a.slot===slot&&a.type==='place'):undoIndex();
 if(i<0||key==='undoRetire'&&plans[i].type!=='retire')return warn(t('nothingToUndo'));
 const next=plans.slice(),[removed]=next.splice(i,1);
 const checked=R.prepare(s,next);
 if(!checked.ok&&next.some(a=>a.type==='instant'))return warn(t('undoInstantFirst'));
 if(!checked.ok)return error(checked);
 window.HarborCardMotion?.cancelAll();
 plans=next;raised=-1;sel=removed.card||sel;page=sel?'card':'';render()
}
function start(){
 if(!cfg||!seasonOpen(cfg.ruleset,cfg.season))return warn(setupText('lockedSeason'));
 if(fromSeason&&(!s||s.ruleset!==cfg.ruleset||cfg.season!==(s.season+1)%4))return;
 if(!fromSeason&&s)return;
 if(!fromSeason&&cfg.ruleset==='standard'&&!classicAllowed(cfg.seed,cfg.deck))return warn(setupText('swapLimit'));
 dealt='';
 if(fromSeason){if(!step({type:'season',config:{route:cfg.route,targets:cfg.targets}}))return}
 else {if(!R.validDeck(cfg.deck,R.isHarbor(cfg)))return warn(R.isHarbor(cfg)?t('deckMinimum'):t('deck')+' 12');
 if(!R.validTargets(cfg.targets))return warn(t('goals'));
 initial=R.clone(cfg);ops=[];receipts=[];s=R.newGame(initial)}
 resetPlan();queueHand(s);fromSeason=false;openingPlans.clear();return true
}
function classicOpening(seed){return R.classicOpening(seed)}
function classicAllowed(seed,deck){
 if(!R.validDeck(deck,false))return false;
 const original=classicOpening(seed);
 return deck.filter(id=>!original.includes(id)).length<=3
}
function route(r){
 const harbor=R.isHarbor(cfg);
 cfg.route=r;cfg.targets=R.initialTargets(r,harbor);
 if(harbor)cfg.deck=D.ROUTES[r].deck.slice();
 else if(!classicAllowed(cfg.seed,cfg.deck))cfg.deck=classicOpening(cfg.seed)
}
function pick(list,k){if(list.includes(k))list.splice(list.indexOf(k),1);else list.push(k)}
// Capture the paper while mounted. Only the validated plan changes the board.
function plan(a,drag=false,replace=false){
 const batch=replace?[{type:'retire',slot:a.slot},a]:[a];
 const p=R.prepare(s,[...plans,...batch]);
 root.classList.remove('dragging');
 if(!p.ok){error(p);if(drag)render();return}
 const motion=window.HarborCardMotion;
 const paper=root.querySelector('.stage .tarot');
 if((a.type==='retire'||replace)&&!prefs.reduce)motion?.withdraw(root.querySelectorAll('.slots button')[a.slot].querySelector('.token .tarot'));
 if(a.type==='instant'&&paper&&!prefs.reduce)motion?.withdraw(paper);
 const source=paper&&motion&&!prefs.reduce&&['place','renew'].includes(a.type)?motion.capture(paper):null;
 plans.push(...batch);
 if(a.type!=='retire')sel='';
 page=sel?'card':'';render();
 if(a.type==='instant')return warn(t('instantDone'));
 const target=root.querySelectorAll('.slots button')[a.slot]?.querySelector('.token .tarot');
 if(source&&target)motion.play({source,target,renew:a.type==='renew',drag,speed:prefs.speed})
}
// Local guidance expires with the rendered table. Never replace or clear
// errors, supply feedback or save notices in the shared status output.
let tableHintTimer;
function tableHint(anchor,cls,key){
 if(!anchor)return;
 clearTimeout(tableHintTimer);
 root.querySelector('.placeHint,.lookHint')?.remove();
 const hint=document.createElement('span');
 hint.className=cls;hint.role='status';anchor.append(hint);
 hint.textContent=t(key);
 tableHintTimer=setTimeout(()=>hint.remove(),2000)
}
function place(i){
 if(sel)return plan({type:'place',slot:i,card:sel,dir:dirs[sel]||0});
 const key=root.querySelector('.rack .hand')?'pickHandFirst':
  root.querySelector('.fan button:enabled')?'pickFanFirst':'handEmpty';
 tableHint(root.querySelector('[data-a="slot:'+i+'"]'),'placeHint',key)
}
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
const fx=window.HarborFoley?.create(),music=build.music===false||quote?null:window.HarborMusic;
fx?.setMuted(!!prefs.muted);
function soundOptions(){
 const m=music?.getState();
 return row(b('muted',(prefs.muted?'○ ':'✓ ')+t('foley'),!prefs.muted),
 m?b('music',(m.muted?'○ ':'✓ ')+t('music'),!m.muted):'',
 m?'<label>'+t('volume')+' <input type="range" id="volume" min="0" max="100" value="'+Math.round(m.volume*100)+'"></label>':'',
 !m||m.available?'':'<small>'+t('silent')+'</small>')
}
let waitingHand=null,dealing=null;
function queueHand(state){
 waitingHand=state?.ruleset==='standard'&&state.phase==='plan'&&state.hand.length===3?state:null
}
let evening,lastDay;
function depleted(){return s?.phase==='end'&&s.result?.reason==='depleted'&&s.result.win===false}
function finish(){
 const restore=show?.restore;
 fx?.stop();root.classList.remove('delegating');show=null;
 page=depleted()?'end':'result';render();restore?.()
}
function playbackBeat(group,state){
 const link=group.lines.some(l=>l.kind==='chain'||l.causes?.length||l.add||l.multNum!==l.multDen);
 const tutorial=state.season===3&&state.day<=3;
 const fresh=group.events.some(e=>e.start===state.day);
 const idle=group.lines.every(l=>!l.amount);
 // Keep a full beat for the prologue. A group never reveals which member linked.
 const duration=tutorial?1800:hard()?1350:link?1450:idle?400:
  !group.events.length?1000:fresh?960:600;
 return {duration,highlight:!hard()&&link}
}
// Draws and turns leave the opening balances and slots untouched. Copy just
// this day, including supply already received, before clearing the real rack.
function captureDay(before,{record,prepared}){
 const {season,day,ruleset,route,difficulty,mode,phase,deadline,weather,goals,won,stage}=before;
 const scene={season,day,ruleset,route,difficulty,mode,phase,deadline,weather,goals,won,stage};
 const opening={...scene,values:before.values,slots:before.slots,hand:before.hand,
  backs:R.drawView(before).backs,seats,facing:dirs};
 const ready={...scene,values:prepared.values,slots:prepared.slots};
 // Transactions are in berth order. Match by card, not by their position
 // among the system's orders. Retired berths can be reused later in the day.
 const manual={values:{...before.values},slots:before.slots.slice(),fees:R.empty(),gains:R.empty()};
 for(const a of record.manualActions){
  if(a.slot!=null)manual.slots[a.slot]=a.type==='retire'?null:prepared.slots[a.slot];
  const entry=record.transactions.find(x=>x.id===a.card);
  if(!entry)continue;
  for(const k of M){
   const fee=entry.fees[k]||0,gain=entry.gains[k]||0;
   manual.fees[k]+=fee;
   manual.gains[k]+=gain;
   manual.values[k]+=gain-fee
  }
 }
 return R.clone({opening,manual,ready,record})
}
function settle(trusted){
 const before=s;
 const r=step({type:'day',actions:plans});if(!r)return;
 lastDay=captureDay(before,r);
 root.style.setProperty('--ledger-height',root.querySelector('footer').offsetHeight+'px');
 evening={...lastDay.ready,values:lastDay.record.values};
 resetPlan();
 if(prefs.skip)return finish();
 playDay(trusted)
}
function replayButton(){return lastDay?b('replayDay',t('replayDay')):''}
function replayDay(trusted){
 if(!lastDay||show||!(page==='result'||page==='end'&&depleted()))return;
 const panel='.paper :is(.sheetBody,section)',scroll=[...root.querySelectorAll(panel)].map(el=>el.scrollTop);
 const opened=[...root.querySelectorAll('.paper details')].map(el=>el.open);
 page='';
 playDay(trusted,()=>{
  root.querySelectorAll('.paper details').forEach((el,i)=>{el.open=opened[i]});
  root.querySelectorAll(panel).forEach((el,i)=>{el.scrollTop=scroll[i]})
 })
}
function playDay(trusted,restore){
 if(trusted&&!prefs.muted&&!embeddedPreview)fx?.unlock();
 const {ready,record,opening}=lastDay,state=R.clone(ready);
 const batches=[],tail=[];
 for(const l of record.ledger){
  if(l.kind!=='project'){tail.push(l);continue}
  let g=batches.at(-1);
  if(!g||(!g.events.some(e=>e.serial===l.serial)&&g.events.length>=(hard()?4:1)))batches.push(g={events:[],lines:[]});
  if(!g.events.some(e=>e.serial===l.serial))g.events.push({...state.slots[l.slot],slot:l.slot,tag:card(l.id).tag});
  g.lines.push(l)
 }
 batches.push({events:[],lines:tail});
 const timed=HarborScene.schedule(batches);
 show={state,batches:timed,total:timed.length,time:0,last:performance.now(),record,restore};
 // Preserve paid costs and immediate gains. The scene can follow every beat,
 // but a pair of meter readings must not reveal a hidden project's amounts.
 if(!easy())show.paidBoard={...state,values:{...state.values}};
 rate=prefs.speed;
 if(restore){
  show.table=R.clone(opening);
  render()
 }else if(!prefs.reduce&&record.auto.length)startDuty();
 else advance()
}
function startDuty(){
 const {opening,manual}=lastDay,summary=[];
 // Keep both legs visible even if a fee and a gain offset one another.
 if(show.table&&!hard())for(const k of M){
  for(const n of [-manual.fees[k],manual.gains[k]]){
   if(n)summary.push(t(k)+' '+(easy()?sign(n):n>0?'↑':'↓'))
  }
 }
 show.duty=HarborDutyMotion.start({root,record:show.record,state:show.state,facing:opening.facing,
  replay:show.table,manual,summary:summary.join(' · '),slotContent,reduced:prefs.reduce,canvasOnly,paperCard,handContent,
  nameOf,choice:dutyChoice,describe:dutyDescription,t,lang:prefs.lang,
  controls:choices('rate',[0.5,1,2,4],rate)+go('finish','skip')});
 scheduleFrame()
}
function advance(){
 const g=show.batches.shift();if(!g)return finish();
 Object.assign(show,g,playbackBeat(g,show.state),{time:0});
 for(const l of g.lines)show.state.values[l.metric]+=l.amount;
 if(!show.batches.length)show.state.values={...show.record.values};
 fx?.begin(show.events,{state:show.state,rate,muted:!!prefs.muted,skip:false,hard:hard()});
 render()
}
function supportJobs(a){
 return a.sources.map(id=>esc(nameOf(id))+' '+arrows[a.dir]).join(t('jointOr'))
}
// Fixed examples only. Use the current edition's names, never the player's hand.
function providerNote(id,dir,state,listing=false){
 if(dir!==0||state.difficulty!=='easy')return '';
 if(!R.isHarbor(state)){
  const job={clinic:'rescue',pilot:'dock',tower:'breakwater',dock:'tower'}[id];
  if(!job)return '';
  const byGain=new Map();
  R.cardFor(state,job).variants.forEach(({support},d)=>{
   if(support?.dir!==dir||!support.sources.includes(id))return;
   const gain=t(support.metric)+' '+sign(support.amount);
   if(!byGain.has(gain))byGain.set(gain,[]);
   byGain.get(gain).push(arrows[d])
  });
  if(!byGain.size)return '';
  const gains=[...byGain].map(([gain,directions])=>directions.join(t('jointOr'))+' '+gain);
  // Live cards already show the merchant payment through linkNote.
  const ship=listing&&id==='pilot'?'<div>'+esc(t('linkPilot'))+'</div>':'';
  return '<div class="providerNote">'+t('classicProvider').replace('{job}',esc(nameOf(job)))+' · '+gains.join(' · ')+'</div>'+ship
 }
 if(!full)return '';
 const materials=id==='tower'||id==='warehouse';
 if(!materials&&id!=='clinic'&&id!=='patrol')return '';
 const examples=materials?[['dock',3],['clinic',1]]:[['market',1],['breakwater',3]];
 const jobs=examples.map(([job,d])=>esc(nameOf(job))+' '+arrows[d]).join(t('jointOr'));
 return '<div class="providerNote">'+t(materials?'provideWorks':'provideTrust').replace('{jobs}',jobs)+'</div>'
}
function supportNote(v,difficulty){
 const a=v.support;
 if(!a||difficulty==='hard')return '';
 const medium=difficulty==='medium';
 const when=medium?t('jointGain'):t('jointDay').replace('{jobs}',supportJobs(a));
 const once=!medium&&a.sources.length>1?' ('+t('jointOnce')+')':'';
 return '<div>'+when+' · '+delta({[a.metric]:a.amount},medium)+once+'</div>'
}
function lines(ls){return ls.map(l=>{
 if(l.support){
  if(!easy()&&!l.amount)return '';
  const link=l.add?l.causes.map(id=>esc(nameOf(id))+' '+arrows[l.support.dir]).join(' + ')+' · '+l.base+' '+sign(l.add):
    t('jointMissing').replace('{jobs}',supportJobs(l.support));
  return '<div>'+nameOf(l.id)+' · '+(l.amount?delta({[l.metric]:l.amount},!easy()):t(l.metric)+' 0')+
    (easy()?' ('+link+')':'')+'</div>'
 }
 const why=(l.causes||(!R.isHarbor(s)&&l.id==='merchant'?[...(l.add?['pilot']:[]),...(l.multNum>1?['warehouse']:[])]:[]))?.map(c=>c==='order'?t(c):nameOf(c)).join(' + ');
 if(easy()&&R.isHarbor(s)&&ls===s.history?.at(-1)?.ledger){
  const payment=postedPayment(l);
  if(payment)return payment;
 }
 return '<div>'+(l.id?nameOf(l.id):t(l.kind))+' · '+delta({[l.metric]:l.amount},!easy())+
 (easy()&&(why||l.add||l.multNum!==l.multDen)?' ('+(why||'')+' ('+l.base+' '+sign(l.add)+') × '+l.multNum+'/'+l.multDen+')':'')+'</div>'
}).join('')}
// Read the posted entry, including its actual factors. Never try plays from the hand.
function postedPayment(l){
 if(l.kind!=='project'||l.metric!=='money'||!['merchant','market'].includes(l.id)&&!l.causes?.includes('order'))return '';
 const has=id=>l.causes?.includes(id);
 const parts=[t('entryBase')+' '+l.base];
 if(has('pilot'))parts.push(nameOf('pilot')+' +'+(l.add+Number(has('order'))));
 if(has('merchant'))parts.push(nameOf('merchant')+' +1');
 if(has('order'))parts.push(t('order')+' < 5 −1');
 if(has('warehouse')){
  // Each warehouse contributes a factor of three to the recorded numerator.
  for(let n=l.multNum;n>1;n/=3)parts.push(nameOf('warehouse')+' ×1.5');
 }
 if(has('dock'))parts.push(t('entryLimit')+' ×0.5');
 const gross=(l.base+l.add)*l.multNum/l.multDen;
 if(gross!==l.amount)parts.push(gross+' · '+t('entryTrunc'));
 parts.push(String(l.amount));
 const refused=l.id==='merchant'&&s.history.some(r=>r.transactions?.some(a=>a.serial===l.serial&&a.id===l.id&&a.dir===2));
 return '<div>'+esc(nameOf(l.id)+' · '+t('money')+' '+sign(l.amount))+
  '<br>'+esc(parts.join(' → '))+(refused?'<br>'+esc(t('shipRefused')):'')+'</div>'
}
const versionLabel=esc(build.label||'');
const openingLanguages=[['zh','简体中文'],['en','English'],['ja','日本語']];
let choosingLanguage=false;
function menu(){
 const sea='<canvas id="sea"></canvas>';
 const title='<div class="openingTitle"><img width="58" src="lantern.svg" alt=""><h1>'+t('title')+'</h1></div>';
 if(choosingLanguage)return sea+'<aside class="openingLanguages">'+title+'<div class="openingChoices">'+
  openingLanguages.map(([lang,name],i)=>'<button lang="'+lang+'" data-a="lang:'+lang+'" data-hotkey="'+(i+1)+
   '" aria-keyshortcuts="'+(i+1)+'">'+name+'</button>').join('')+'</div></aside>';
 const game=(action,id)=>b(action,
  '<span class="openingHand" aria-hidden="true">'+Array.from({length:id==='harbor'?10:3},
   (_,i)=>'<i style="--index:'+i+'">'+cardCanvas.back(i%2?'community':'commerce')+'</i>').join('')+'</span>'+
  '<span class="openingName">'+setupText(id)+'</span>'+
  '<span class="openingIntro">'+setupPhrases(setupText(id+'Intro'))+'</span>'+
  '<span class="openingGoal">'+setupPhrases(setupText(id+'Goals'))+'</span>',false,'openingChoice');
 const choices=quote?
  '<div class="openingClassic">'+b('demo',t('menuEnter'))+b('settings',t('settings'))+b('about',t('menuInfo'))+'</div>':
  '<div class="openingModes">'+(demo?go('demo','demoPlay'):game('demo','standard')+game('play','harbor'))+'</div>'+
  '<div class="openingTools">'+loadButton()+b('settings',t('settings'))+
  b('about',setupText('menuAbout'))+'</div>';
 return sea+'<aside id="openingMenu" class="openingMenu"'+(page?' inert':'')+'>'+title+choices+
  '<small>'+versionLabel+'</small></aside>'+
  (!demo&&!page?'<button class="openingView" data-a="menuView" aria-controls="openingMenu" aria-expanded="true"><span>'+setupText('hideMenu')+'</span></button>':'')
}
function toggleOpeningMenu(){
 const button=root.querySelector('.openingView');
 if(!button||page||s)return;
 root.querySelector('.languagePanel[open]')?.click();
 const panel=root.querySelector('.openingMenu');
 if(!panel.hidden)watchPortIdle(button);
 panel.hidden=panel.inert=!panel.hidden;
 if(!panel.hidden)stopPortIdle?.();
 button.querySelector('span').textContent=setupText(panel.hidden?'showMenu':'hideMenu');
 button.setAttribute('aria-expanded',String(!panel.hidden));
 if(panel.hidden)button.setAttribute('aria-keyshortcuts','Escape');
 else button.removeAttribute('aria-keyshortcuts');
 button.focus({preventScroll:true});decorateFastFocus()
}
let aboutFrom='', settingsFrom='';
let restoreSettingsView,restoreAboutView;
function rememberAboutOrigin(){
 const origin=root.querySelector('.paper.settings,.openingMenu:not([inert])');
 const opened=[...origin.querySelectorAll('details')].map(el=>el.open),top=origin.scrollTop;
 return ()=>{
  const target=root.querySelector('.paper.settings,.openingMenu:not([inert])');
  target.querySelectorAll('details').forEach((el,i)=>{el.open=!!opened[i]});
  target.scrollTop=top;
  keyButton('about')?.focus({preventScroll:true})
 }
}
function musicCredit(){
 if(!music)return '';
 const tracks=Object.values(window.HarborPlaylist||{}).flat(Infinity).filter(path=>typeof path==='string');
 const albums=[['enchanted-valley','Enchanted Valley'],['burnout','Burnout']]
  .filter(([dir])=>tracks.some(path=>path.split('/').includes(dir)))
  .map(([,name])=>prefs.lang==='zh'?'《'+name+'》':prefs.lang==='ja'?'『'+name+'』':name);
 return albums.length?'<p>'+t('soundCredit').replace('{albums}',albums.join(t('albumJoin')))+'</p>':''
}
function credits(){
 const embedded=build.embeddedFonts&&Array.from(document.fonts||[]).some(face=>face.family.includes('Harbor MiSans'));
 return head(t('about'))+'<div tabindex="0" class="credits"><strong>'+t('title')+' · '+versionLabel+'</strong>'+
 (demo?'':'<p><a class="labLink playtestGuide" target="_blank" rel="noopener" href="../PLAYTEST.html?from=game#lang='+prefs.lang+'">'+
  ({zh:'试玩说明',en:'Playtest guide',ja:'試遊ガイド'})[prefs.lang]+' ↗</a></p>')+
 '<p>'+t(quote?'canvasCredit':'teamCredit')+'</p><p>'+t(embedded?'typeCredit':'systemCredit')+'</p>'+
 (embedded?
 '<p>'+t('fontDetail')+'</p><p class="row">'+
 [['NOTICE.txt','MiSans ©'],['MiSans字体知识产权许可协议.pdf',t('fontLicense')],['OFL.txt','SIL OFL 1.1']].map(([file,label])=>
 '<a class="labLink" href="fonts/'+encodeURIComponent(file)+'" target="_blank" rel="noopener">'+label+' ↗</a>').join('')+'</p>':'')+
 musicCredit()+'</div>'+go('back')
}
// Practice always leads into a campaign. Do not overwrite the player's normal-season choice.
let regularCampaign=true;
// These are UI drafts, never part of the engine config, save or seed stream.
const openingPlans=new Map();
function firstSeason(mode){return mode==='standard'?0:3}
function seasonOpen(mode,index){
 return (mode==='standard'&&index!==3||full&&mode==='harbor')&&[0,1,2,3].includes(index)&&
  (window.HarborProgress?.available(mode,index)??index===firstSeason(mode))
}
function recommendedSeason(mode){
 const index=window.HarborProgress?.recommended(mode);
 return seasonOpen(mode,index)?index:firstSeason(mode)
}
function openingValid(){
 return R.validTargets(cfg.targets)&&R.validDeck(cfg.deck,R.isHarbor(cfg))&&
  (R.isHarbor(cfg)?cfg.targets.every(k=>R.groups[cfg.route].includes(k)):classicAllowed(cfg.seed,cfg.deck))
}
function rememberOpening(){
 if(cfg.season!==3&&openingValid()){
  const {route,targets,deck}=cfg;
  openingPlans.set(cfg.ruleset,{route,targets:targets.slice(),deck:deck.slice()})
 }
}
function applyOpening(){
 const saved=cfg.season!==3&&openingPlans.get(cfg.ruleset);
 if(saved){Object.assign(cfg,R.clone(saved));return}
 // The other mode's twelve cards are never a classic roll, even if most match.
 cfg.deck=cfg.ruleset==='standard'?classicOpening(cfg.seed):D.ROUTES.service.deck.slice();
 route('service')
}
function changeOpeningSeed(seed){
 if(page!=='setup'||s||fromSeason||cfg.seed===seed)return;
 cfg.seed=seed;
 const draft=openingPlans.get('standard');
 if(!draft&&cfg.ruleset!=='standard')return;
 const deck=classicOpening(seed);
 if(draft)draft.deck=deck.slice();
 if(cfg.ruleset==='standard'){cfg.deck=deck;clearOpeningPick()}
}
function setupSeason(index){
 if(cfg.season!==3)regularCampaign=cfg.campaign;
 cfg.season=index;
 cfg.campaign=index===3||regularCampaign
}
// The menu already draws both backs. Warm only the two public starting
// projects shared by both tables, never the offer or a speculative deal.
const openingImages=[];
function releaseOpeningImages(){
 for(const img of openingImages)img.removeAttribute?.('src');
 openingImages.length=0
}
function warmOpening(){
 if(!full||canvasOnly||embeddedPreview||typeof Image!=='function')return;
 releaseOpeningImages();
 const art=window.HarborArt;
 for(const src of [art?.card('buoy',2),art?.card('tower',1)]){
  if(!src)continue;
  const img=new Image();openingImages.push(img);img.src=src;
  img.decode?.().catch(()=>{})
 }
}
function beginSetup(ruleset,trusted=false){
 openingPlans.clear();fromSeason=false;player='';
 regularCampaign=build.campaign??!demo;
 if(!full)ruleset='standard';
 cfg={season:recommendedSeason(ruleset),campaign:regularCampaign,difficulty:build.difficulty||'easy',ruleset,seed:String(Date.now())};
 if(full&&ruleset==='harbor'&&trusted&&!embeddedPreview)music?.start(cfg.season,'normal');
 warmOpening();
 applyOpening();page='setup'
}
function nextOpening(){
 if(!s||page!=='end'||!R.nextSeason(s).ok)return false;
 const season=(s.season+1)%4;
 if(!seasonOpen(s.ruleset,season))return false;
 cfg={...R.clone(initial),ruleset:s.ruleset,season,campaign:s.campaign,difficulty:s.difficulty};
 if(s.season===3)route('service');
 else Object.assign(cfg,{route:s.route,targets:s.targets.slice(),deck:(s.won?.deck||s.deck).slice()});
 fromSeason=true;greetOnRoute=false;
 return true
}
function randomDuty(state){
 return ['standard','harbor'].includes(state.ruleset)
}
function endButton(count){
 const draws=R.isHarbor(s)?3-s.drawn.length:0;
 return '<button class="gold" data-a="end" aria-describedby="dutyCount">'+t('end')+'</button>'+
  '<small id="dutyCount" role="status">'+HarborDutyMotion.counts(prefs.lang,draws,count+draws)+'</small>'
}
function dutyChoice(id,dir){return copy(id).titles?.[dir]||card(id).variants[dir].title}
function dutyParts({card:id,type,slot,dir,removed,renewed,gains}){
 const where=slot==null?'':'#'+(slot+1);
 if(type==='renew')return ['↻ '+where+' '+t('randomRenew')+' '+nameOf(renewed)];
 const direction=arrows[dir]+' '+t(['up','right','down','left'][dir]);
 const parts=[direction+' · '+dutyChoice(id,dir)+(where?' → '+where:'')];
 if(type==='replace')parts.push(t('randomSwap')+' '+nameOf(removed));
 if(type==='instant')parts.push(t('dutyInstant'));
 const gain=dir===2&&M.filter(k=>gains?.[k]).map(k=>t(k)+' '+(hard()?'↑':sign(gains[k]))).join(' ');
 if(gain)parts.push((type==='instant'?'':t('now')+' ')+gain);
 return parts
}
function dutyDescription(a){return dutyParts(a).join(' · ')}
function dutyReport(record,forecast=false){
 const line=(a,draw)=>[draw&&HarborDutyMotion.drawLabel(prefs.lang,draw.position),nameOf(a.card),...dutyParts(a)]
  .filter(Boolean).map(part=>'<span>'+esc(part)+'</span>').join(' ');
 const manual=(record.manualActions||[]).filter(a=>a.type==='instant').map(a=>{
  const entry=record.transactions.find(x=>x.type==='instant'&&x.id===a.card);
  return line({...a,gains:entry.gains})
 });
 const rows=(record.auto||[]).map(a=>line(a,record.autoDraws?.find(x=>x.card===a.card)));
 const report=(title,items)=>items.length?'<div class="dutyReport">'+title+'<div>'+items.join('</div><div>')+'</div></div>':'';
 return report(t('dutyPersonal'),manual)+
  report(forecast?t('randomForecast'):HarborDutyMotion.title(prefs.lang),rows)
}
function controls(){
 const state=s||(settingsFrom==='setup'?cfg:null);
 const setup=[],table=['keyboardTable'];
 if(!demo&&(state||!full))setup.push(state&&R.isHarbor(state)?'keyboardSeasonsHarbor':'keyboardSeasons');
 setup.push('keyboardSetup');
 if(!demo&&state?.season<2)setup.push('keyboardMode');
 if(!demo&&state&&state.season!==3)setup.push('keyboardCustomize');
 if(!state)table.push('keyboardUndo');
 if(!state||state.difficulty==='easy'||!R.isHarbor(state)&&state.difficulty==='medium')table.push('keyboardPreview');
 table.push('keyboardFinish');
 const keys=['controlThree',setup];
 if(!demo&&(state?!R.isHarbor(state):!full))keys.push('keyboardOpening');
 keys.push(table);
 if(state?R.isHarbor(state):full)keys.push(state?'keyboardTake':'keyboardFan');
 if(state&&R.isHarbor(state)){
  keys.push('controlDraw');
  if(state.difficulty==='easy')keys.push('springPeek');
 }
 keys.push('controlTurn','controlPlace','controlUndo');
 if(!state||state.difficulty==='hard')keys.push('controlLock');
 else keys.push('controlReplan');
 keys.push('controlDown','budgetHelp','controlOrders','controlInstant');
 return '<details class="controls"><summary>'+t('controls')+'</summary>'+
  keys.map(k=>'<p>'+[k].flat().map(t).join(' · ')+'</p>').join('')+'</details>'+
  (state?'<details class="controls"><summary>'+setupText('rules')+'</summary>'+openingRules(state)+'</details>':'')
}
const localText=k=>HarborSave.text(k,prefs.lang);
const loadButton=()=>demo?'':b('load',localText('load'));
const saveButton=()=>demo?'':b('save',localText('save'));
const splitRestart=()=>ops.some(o=>o.type==='season');
function retryButton(){
 return b(s.result?.win||splitRestart()?'restartConfirm':'again',localText('retry'),false,'gold')
}
let fileFrom='',pendingSave=null;
function filePanel(){
 const retry=page==='restartConfirm',split=retry&&splitRestart(),state=retry?s:pendingSave.state;
 return head(localText(retry?'retry':'resume'))+
 '<p>'+setupText(state.ruleset)+' · '+t(state.season)+' · D'+(retry?1:state.day)+' · '+t(state.difficulty)+' · '+t('seed')+' '+esc(state.seed)+'</p>'+
 (split?'<p>'+localText('scope')+'</p>':'')+
 (retry&&(s.won||s.result?.win)?'<p>'+localText('win')+'</p>':'')+
 (s?'<p>'+localText('replace')+'</p>':'')+
 row(b('back',t('back')),s?saveButton():'',split?b('againSeason',localText('season')):'',
 b(retry?'again':'resume',localText(retry?split?'all':'retry':'resume'),false,'gold'))
}
// A single optional preset for extended play, leaving the two existing controls independent.
function quickPlayButton(){
 const on=!!prefs.quickBefore;
 return '<button data-a="quickPlay" class="'+(on?'on':'')+'" aria-pressed="'+on+'">'+t(on?'restorePlayback':'quickPlay')+'</button>';
}
function toggleQuickPlay(){
 if(prefs.quickBefore){
  prefs.skip=!!prefs.quickBefore.skip;prefs.reduce=!!prefs.quickBefore.reduce;
  delete prefs.quickBefore
 }else{
  prefs.quickBefore={skip:prefs.skip,reduce:prefs.reduce};
  prefs.skip=prefs.reduce=true;fx?.stop()
 }
}
function options(){
 const switches=['skip','reduce'].map(k=>'<button data-a="'+k+'" class="'+(prefs[k]?'on':'')+'" aria-pressed="'+!!prefs[k]+'">'+
  '<span aria-hidden="true">'+(prefs[k]?'✓':'○')+'</span>&nbsp;'+t(k)+'</button>');
 return head(t('settings'))+'<div class="playbackPrefs">'+row(quickPlayButton(),...switches)+
  head(t('speed'))+choices('speed',[0.5,1,2,4],prefs.speed)+'</div>'+
 (quote?'':choices('lang',['zh','en','ja'],prefs.lang))+summerLesson(s)+
 soundOptions()+controls()+
 row(b('about',t('about')),tools?'<a class="labLink" href="animation-lab.html" target="_blank" rel="noopener">'+t('lab')+' ↗</a>':'')+
 (demo?'':row(s?saveButton():'',loadButton())+'<small>'+localText('help')+'</small>')+
 (s?'<p>'+t(s.difficulty)+' · '+t(s.route)+' · '+t('seed')+' · '+esc(s.seed)+'</p>'+row(b('export',t('export')),b('restartConfirm',localText('retry')),b('leave',t('home'))):'')+row(go('back'))
}
function setupText(key){return HarborSetupCopy.label(key,prefs.lang)}
function setupPhrases(text){return text.split('~').map(line=>'<span>'+esc(line)+'</span>').join('')}
function setupGroup(key,label,list,value,description){
 const buttons=list.map(id=>{
  const name=key==='ruleset'?setupText(id):t(id);
  const season=key==='season',locked=season&&!seasonOpen(cfg.ruleset,id);
  const clear=season&&window.HarborProgress?.completed(cfg.ruleset,id);
  const state=locked?setupText('unlock'+id):clear?setupText('clear'):'';
  return '<button data-a="'+key+':'+id+'" aria-pressed="'+(value===id)+'" class="'+
   (value===id?'on':'')+'" aria-describedby="'+description+'"'+(locked?' disabled':'')+
   (state?' aria-label="'+esc(name+' · '+state)+'"':'')+'>'+
   (locked?'<i class="setupLock" aria-hidden="true"></i>':clear?'<span aria-hidden="true">✓ </span>':'')+esc(name)+'</button>'
 });
 return '<div role="group" aria-label="'+t(label)+'" class="row">'+buttons.join('')+'</div>'
}
function openingRules(state,expanded=false){
 const guide=HarborSetupCopy.describe(state,prefs.lang);
 const sentence=line=>prefs.lang==='en'?esc(line):line.split(/(?<=[、，。！？])/u)
  .map(part=>'<span>'+esc(part)+'</span>').join('');
 const sections=guide.chapters.map(({title,items},index)=>
  '<details class="setupChapter"'+(expanded&&index===0?' open':'')+'><summary>'+esc(title)+'</summary>'+
  items.map(({heading,lines})=>'<h3>'+esc(heading)+'</h3>'+
   lines.map(line=>'<p>'+sentence(line)+'</p>').join('')).join('')+'</details>').join('');
 const where=[setupText(state.ruleset),t(state.season),state.season<2?t(state.campaign?'campaign':'single'):'',t(state.difficulty)];
 return '<div class="setupRules"><b>'+esc(where.filter(Boolean).join(' · '))+'</b>'+sections+'</div>'
}
function setupBook(){
 return head(setupText('rules'))+'<div class="setupPages" tabindex="0">'+openingRules(cfg,true)+'</div>'+go('back')
}
function setup(){
 const h=cfg.ruleset==='harbor',guide=HarborSetupCopy.describe(cfg,prefs.lang);
 const phrases=setupPhrases;
 // Measure the changing lines in their own cells at the current width and font.
 // Only the selected wording is exposed to players and assistive technology.
 const variants=(id,value,list)=>'<div class="setupVariants">'+
  [...new Set([value,...list])].map((text,i)=>'<p'+(i?' inert aria-hidden="true"':id?' id="'+id+'"':'')+'>'+
   phrases(text)+'</p>').join('')+'</div>';
 const hintsFor=key=>guide.layout[key]||[];
 const field=(label,buttons,hints)=>'<div class="setupField">'+(label?'<strong>'+t(label)+'</strong>':'')+buttons+
  (hints?'<div class="setupHint" aria-live="polite" aria-atomic="true">'+
   Object.entries(hints).map(([id,text])=>variants(id,text,hintsFor(id))).join('')+'</div>':'')+'</div>';
 const portrait='<div class="setupPort"><canvas id="setupArt" aria-hidden="true"></canvas>'+
  '<div id="seasonGuide" aria-live="polite"><strong>'+t(cfg.season)+'</strong><b>'+esc(guide.days)+'</b>'+
   variants('',guide.mood,guide.layout.moods)+'</div></div>';
 const heading='<div class="setupBar">'+head(demo?t('demoPlay'):guide.title)+b('setupBook',guide.rules)+'</div>';
 const firstStep='<div class="setupHint"><p id="typeGuide">'+phrases(guide.type)+'</p></div>';
 const stages=h?[3,0,1,2]:[0,1,2];
 const locked=stages.find(i=>!seasonOpen(cfg.ruleset,i));
 const season=demo?'':field('setupSeason',setupGroup('season','setupSeason',stages,cfg.season,'seasonGuide'),
  locked===undefined?null:{unlockGuide:setupText('unlock'+locked)});
 const length=demo?'<p class="setupClassic">'+t('demoGuide')+'</p>':field('setupMode',cfg.season<2?
  setupGroup('mode','setupMode',['campaign','single'],cfg.campaign?'campaign':'single','lengthGuide'):'',{lengthGuide:guide.length});
 // Each alternative sizes the same grid cell. Only the current one is visible and accessible.
 const levels=['easy','medium','hard'];
 const cell=([name,...variants])=>'<div class="setupLine">'+(name?'<span>'+esc(name)+'</span>':'')+
  '<div class="setupVariants">'+variants.map((text,i)=>'<p'+(variants.length>1&&levels[i]!==cfg.difficulty?' inert aria-hidden="true"':'')+'>'+
  phrases(text)+'</p>').join('')+'</div></div>';
 const difficulty='<div class="setupField"><strong>'+t('setupLevel')+'</strong>'+
  setupGroup('difficulty','setupLevel',levels,cfg.difficulty,'levelGuide')+'</div>'+
  '<div id="levelGuide" aria-live="polite" aria-atomic="true">'+guide.rows.map(cell).join('')+'</div>';
 const spring=cfg.season===3;
 const targets=t(cfg.route)+' · '+cfg.targets.map(k=>t(k)).join(prefs.lang==='en'?' / ':'、');
 const plan=demo?'':'<div class="setupOffer"><div class="setupPlan"'+(spring?' inert aria-hidden="true"':'')+'>'+
  '<div class="setupHint"><p>'+esc(targets)+'</p><p>'+esc(setupText(h?'harborPlan':'standardPlan'))+'</p></div>'+
  (spring?'<span>'+setupText('customize')+'</span>':b('customize',setupText('customize')))+
  (cfg.route!=='service'?b('offerPlan',setupText('offerPlan')):'')+'</div>'+
  (spring?'<div class="setupHint"><p>'+esc(setupText('springPlan'))+'</p></div>':'')+'</div>';
 return heading+'<div class="setupRead" tabindex="0" role="region" aria-label="'+esc(guide.title)+'">'+
  '<div class="setupChoices">'+firstStep+season+portrait+length+'</div><div class="setupLevel">'+difficulty+plan+'</div></div>'+
  '<div class="setupFoot">'+row('<label for="seed">'+t('seed')+'</label>','<input id="seed" maxlength="64" value="'+esc(cfg.seed)+'">',
   '<button data-a="randomSeed" aria-controls="seed" aria-label="'+esc(setupText(h?'randomHarbor':'randomClassic'))+'">'+setupText('randomSeed')+'</button>')+
  row(b('home',t('back')),loadButton(),b('settings',t('settings')),b('setupNext',setupText('launch'),false,'gold'))+'</div>'
}
function paintSetupPort(){
 if(page!=='setup')return;
 canvas('setupArt',(ctx,{w,h})=>{
  const height=h*1.45,width=Math.max(w*1.1,height*1.4);
  const rect={x:w*.76-width*.7,y:-h*.1,w:width,h:height};
  const weather=['晴朗','浅雾','飘雪','春雨'][cfg.season];
  HarborScene.draw(ctx,rect,{season:cfg.season,weather:[weather]},0,{reducedMotion:true,nightProgress:.05});
 })
}

function firstDeed(){
 return !demo&&!fromSeason&&cfg.ruleset==='standard'&&!prefs.deedRead
}
function signature(){
 const reg=HarborVoices.register(prefs.lang,player);
 return '<div class="signature">'+row(
  '<label for="classicName">'+t('nameTag')+'</label>',
  '<input id="classicName" maxlength="24" autocomplete="off" placeholder="'+esc(reg.placeholder)+'" value="'+esc(player)+'">',
  b('deed',HarborStory.page(R.isHarbor(cfg)?'opening':'classicOpening',cfg,prefs.lang).title))+'</div>'+
  '<div class="deedCopy" hidden>'+story(R.isHarbor(cfg)?'opening':'classicOpening')+'</div>'
}
function firstPlayKeys(state){
 const spring=state.season===3;
 const start=spring?['springTake',...(state.difficulty==='easy'?['springPeek']:[]),'freshHand']:['classicHand'];
 const forecast=state.difficulty==='easy'||(!R.isHarbor(state)&&state.difficulty==='medium');
 return [...start,'springTurn',...(spring?['springExtend']:[]),state.difficulty==='hard'?'controlLock':'controlReplan',
  ...(forecast?['lessonForecast']:[]),'playEnd']
}
function classicLessonKeys(state){
 const moves=firstPlayKeys(state);
 return state.season===0?['summerJobs','summerTry',...moves,'summerLink']:moves
}
function summerLesson(state){
 if(demo||state?.ruleset!=='standard'||state.season!==0)return '';
 const lines=classicLessonKeys(state).map(k=>'<p>'+esc(t(k))+'</p>').join('');
 if(page==='settings')return '<details class="arrival summerLesson"><summary>'+t('summerNote')+'</summary>'+lines+'</details>';
 return '<section class="arrival summerLesson"><b>'+t('summerNote')+'</b>'+lines+'</section>'
}
function seasonLetter(){
 const p=optionalPage('seasonOpening',cfg);
 if(!p)return '';
 const reg=HarborVoices.register(prefs.lang,player);
 return '<section class="arrival openingLetter"><b>'+esc(p.title)+' · '+esc(reg.speaker)+'</b><p>'+
  [reg.line,...p.lines].map(esc).join('<br>')+'</p></section>'
}
const planNames=items=>items.map(item=>'<span class="planName">'+esc(item)+'</span>').join(prefs.lang==='en'?', ':'、');
function routePanel(){
 const harbor=R.isHarbor(cfg),locked=fromSeason&&s.season===1;
 const carries=fromSeason&&s.season!==3;
 const goals=harbor?R.groups[cfg.route]:M;
 const routes=locked?[s.route]:['service','trade'];
 const recommended=R.initialTargets(cfg.route,harbor);
 const other=cfg.route==='service'?'trade':'service';
 const distinct=D.ROUTES[cfg.route].deck.filter(id=>!D.ROUTES[other].deck.includes(id));
 const hint=locked?t('lockedRoute'):carries?t('keepJobs'):harbor?
  t('routeJobs')+' · '+planNames(distinct.map(nameOf))+'<br>'+t('portPicks'):t('sameHand');
 const enabled=R.validTargets(cfg.targets);
 const trio=keys=>'<div class="targetTrio">'+keys.map(k=>b('target:'+k,t(k),cfg.targets.includes(k))).join('')+'</div>';
 return (fromSeason?seasonLetter():'')+'<div class="routeFoot planChoices">'+head(t(locked?cfg.season:'pickPlan'))+'<div class="priorities">'+
  choices('route',routes,cfg.route)+
  '<div class="planHint"><b>'+t('routeFocus')+' · '+planNames(recommended.map(t))+'</b><br>'+hint+'</div>'+
  head(t('goals'))+'<div class="row targetList">'+trio(goals.slice(0,3))+(goals.length>3?trio(goals.slice(3)):'')+'</div>'+
  '<div class="planHint" role="status"><b>'+t('personalGoals')+' · '+(planNames(cfg.targets.map(t))||'—')+'</b><br>'+
  t(enabled?'goalTip':'goals')+'</div></div>'+(fromSeason?'':signature())+'</div>'+
  row(b('back',t('back')),planButton(fromSeason?'start':'deck',fromSeason?'next':'pickCards',enabled))
}
function planButton(action,key,enabled){
 return '<button class="gold" data-a="'+action+'"'+(enabled?'':' disabled')+'>'+t(key)+'</button>'
}
function describe(id){
 const c=copy(id);
 return '<details><summary>'+c.name+'</summary><p>'+c.lore+'</p>'+card(id).variants.map((a,i)=>'<div>'+arrows[i]+' '+(c.titles?.[i]||a.title)+' · '+(cfg.difficulty==='hard'?'':onPlacement(id,i,a,cfg)+' / '+t('daily')+' '+delta(a.effect,cfg.difficulty==='medium'))+supportNote(a,cfg.difficulty)+providerNote(id,i,cfg,true)+'</div>').join('')+'</details>'
}
function inspect(ids){return '<details class="inspect"><summary>'+t('inspect')+'</summary>'+ids.map(describe).join('')+'</details>'}
function deckList(list,key,v){
 return '<div class="list">'+list.map(id=>b(key+':'+id,nameOf(id),v.includes(id))).join('')+'</div>'
}
// Only completed swaps enter cfg. A highlighted card is a UI selection.
const openingKeys='1234567890qwertyuiop';
let outgoing='',swapMessage='',lastSwap=null;
let openingConfirmView;
function clearOpeningPick(){outgoing='';swapMessage='';lastSwap=null}
function toggleOpening(id){
 if(R.isHarbor(cfg)){
  if(R.canBuild(card(id)))pick(cfg.deck,id);
  return
 }
 swapMessage='';lastSwap=null;
 if(cfg.deck.includes(id)){outgoing=outgoing===id?'':id;return}
 if(!outgoing){swapMessage='chooseOld';return}
 const i=cfg.deck.indexOf(outgoing),next=cfg.deck.slice();
 if(i<0)return clearOpeningPick();
 const originalIndex=classicOpening(cfg.seed).indexOf(id);
 // Give a returning original its own position, even after a crossed swap.
 if(originalIndex>=0){next[i]=next[originalIndex];next[originalIndex]=id}
 else next[i]=id;
 if(!classicAllowed(cfg.seed,next)){swapMessage='swapCap';return}
 cfg.deck=next;lastSwap=[outgoing,id];outgoing=''
}
function classicDeck(){
 const original=classicOpening(cfg.seed);
 const changed=cfg.deck.filter(id=>!original.includes(id));
 // The pool's catalogue order is independent of the ordered playable deck.
 const list='<div class="list openingGrid">'+D.CARDS.map((c,i)=>{
  const id=c.id,inside=cfg.deck.includes(id),pending=id===outgoing;
  const badgeKey=pending?'pendingRemove':original.includes(id)===inside?'':inside?'changedCards':'removedCards';
  const badge=badgeKey?'<small class="swapBadge">'+t(badgeKey)+'</small>':'';
  const key=openingKeys[i].toUpperCase();
  return '<button data-a="toggle:'+id+'" data-opening-key="'+key+'" class="'+(pending?'outgoing':inside?'on':'')+'" aria-pressed="'+(inside&&!pending)+'">'+
   esc(nameOf(id))+badge+'</button>'
 }).join('')+'</div>';
 const status=swapMessage?t(swapMessage):outgoing?t('replaceNow').replace('{card}',esc(nameOf(outgoing))):
  lastSwap?lastSwap.map(id=>esc(nameOf(id))).join(' → '):changed.length?planNames(changed.map(nameOf)):'';
 const instructions=['classicDays','dailyDeal','replaceHint','swapSteps'].map(key=>
  '<span>'+t(key).replace('，','，</span><span>')+'</span>').join('<br>');
 return seasonLetter()+'<div class="planHint swapSteps">'+instructions+'</div>'+
  '<h3 class="deckHeading">'+t('inDeck')+' · '+(outgoing?11:12)+'/12 · '+t('reserveCards')+' · '+(outgoing?9:8)+'</h3>'+list+
  summerLesson(cfg)+inspect(D.CARDS.map(c=>c.id))+
  '<div class="deckStatus openingStatus"><div role="status"><b>'+t('changedCards')+' '+changed.length+'/3</b>'+
  (status?' · '+status:'')+'</div>'+row(b('routePanel',t('back')),
  outgoing?b('cancelOpening',t('undoSwap')):changed.length?b('resetOpening',t('restoreCards')):'<button disabled>'+t('restoreCards')+'</button>',
  planButton('start','play',!outgoing&&classicAllowed(cfg.seed,cfg.deck)))+'</div>'
}
function openingDeck(){
 if(!R.isHarbor(cfg))return classicDeck();
 const valid=R.validDeck(cfg.deck,true),missing=12-cfg.deck.length;
 const status=missing?t(missing>0?'needCards':'dropCards').replace('{n}',Math.abs(missing)):valid?'':t('needBasics');
 const actions=row(b('routePanel',t('back')),b('resetOpening',t('restoreCards')),planButton('start','play',valid));
 const title=head(t('openingCards')+' · '+cfg.deck.length+'/12');
 const cards=R.harborCards.filter(R.canBuild),basic=cards.filter(R.openingCard);
 const selected=basic.filter(c=>cfg.deck.includes(c.id));
 const busy=c=>c.id==='tower'||c.id==='buoy';
 const count=selected.filter(c=>!busy(c)).length;
 function option(c){
  const notes=[];
  if(busy(c))notes.push(t('foundingJob'));
  if(c.exit)notes.push(t('stageBefore').replace('{m}',t(c.exit)));
  if(c.enter)notes.push(c.enter==='single'?t('stageSingle'):c.enter==='two'?t('stageTwo'):t('stageAfter').replace('{m}',t(c.enter)));
  for(const [key,sign] of [['min','≥'],['max','≤']]){
   for(const [metric,n] of Object.entries(c[key]||{}))notes.push(t(metric)+' '+sign+' '+n)
  }
  return b('toggle:'+c.id,nameOf(c.id)+(notes.length?'<small>'+notes.join(' · ')+'</small>':''),cfg.deck.includes(c.id))
 }
 const won=R.harborCards.filter(c=>c.enter==='won');
 return '<section class="deckOptions" tabindex="0">'+seasonLetter()+
  '<div class="planHint">'+t('portHand')+'<br>'+t('portEdit')+'</div>'+t('stageGuide')+
  '<h3>'+t('basicJobs')+'</h3><div class="list">'+basic.map(option).join('')+'</div>'+
  '<h3>'+t('laterJobs')+'</h3><div class="list">'+cards.filter(c=>!R.openingCard(c)).map(option).join('')+'</div>'+
  '<details class="inspect afterWin"><summary>'+t('freeJobs')+' · '+won.length+'</summary>'+won.map(c=>describe(c.id)).join('')+'</details>'+
  inspect(cards.map(c=>c.id))+'</section>'+
  '<div class="deckStatus openingStatus">'+title+'<div role="status">'+t('basicJobs')+' '+selected.length+' · '+t('firstDraw')+' '+count+
  (status?'<br><b>'+status+'</b>':'')+'</div>'+actions+'</div>'
}
let timelineModel;
function timeline(forecast){
 timelineModel=window.HarborTimeline?.model(s,plans,{lang:prefs.lang,forecast,calendarOnly:!forecast});
 const note=!R.isHarbor(s)?'':s.mode==='grace'?'graceCap':s.mode==='endless'?'freeCap':s.season===3?'crossSpring':'crossTerm';
 return (note?'<p class="termNote">'+t(note).replace('{end}',s.deadline)+'</p>':'')+
  (window.HarborTimeline?'<canvas id="timeline" role="img" aria-label="'+t('timeline')+'"></canvas>':'')
}
// Read the completed season snapshots, never the free-play totals or a speculative plan.
function campaignReview(){
 if(!s.campaign||s.season===3||!s.result||s.result.prologue||
    (s.result.win&&s.season<2)||(!s.past.length&&initial?.season===2))return '';
 const current={season:s.season,route:s.route,result:s.won?
  {day:s.won.day,win:true,checks:s.won.checks}:s.result};
 const reports=[...s.past,current];
 const wins=reports.filter(r=>r.result.win===true).length;
 const checks=reports.flatMap(r=>r.result.checks);
 const met=checks.filter(c=>c.pass).length;
 const finished=wins===reports.length;
 const note=finished?(reports.length===3?'reviewComplete':'reviewShort'):s.result.reason==='depleted'?'reviewDepleted':'reviewStopped';
 const count=t('reviewCounts').replace('{won}',wins).replace('{seasons}',reports.length)
  .replace('{met}',met).replace('{targets}',checks.length);
 const items=reports.map(({season,route,result})=>{
  const goals=result.checks.map(c=>'<li><span>'+t(c.metric)+' <small class="'+(c.pass?'gain':'loss')+'">'+(c.pass?'✓':'×')+' '+sign(c.value-c.goal)+
   '</small></span><span><b>'+c.value+'</b> / '+c.goal+'</span></li>').join('');
  return '<li class="reviewSeason"><div class="reviewSeasonHead"><b>'+t(season)+'</b><span>'+t(route)+' · D'+result.day+
   ' · '+t(result.win?'reviewWin':'reviewLoss')+'</span></div><ul class="reviewGoals">'+goals+'</ul></li>';
 }).join('');
 return '<section class="campaignReview" aria-label="'+esc(t('reviewTitle'))+'">'+head(t('reviewTitle'))+
  '<p class="reviewCounts">'+esc(count)+'</p><p>'+esc(t(note))+'</p><ol class="reviewSeasons">'+items+'</ol>'+
  (s.won&&s.mode==='endless'?'<p class="reviewNote">'+esc(t('reviewLocked'))+'</p>':'')+'</section>';
}
function depletionEnd(){
 const rec=s.history.at(-1);
 const totals=M.map(k=>'<span>'+t(k)+' <b>'+rec.values[k]+'</b></span>').join('');
 const changes=hard()?'':delta(rec.net,!easy())+'<br>'+immediate(rec.fees,rec.gains)+lines(rec.ledger);
 return story('defeat')+dutyReport(rec)+'<details class="closingBooks"><summary>D'+rec.day+' · '+t(hard()?'closingTotals':'result')+
  ' · '+t('money')+' 0 · '+t('stock')+' 0</summary><div class="row">'+totals+'</div>'+
  changes+commissionList('day')+'</details>'+campaignReview()+
  row(replayButton(),retryButton(),saveButton(),b('export',t('export')),b('home',t('home')))
}
function panel(){
 const reg=HarborVoices.register(prefs.lang,player);
 switch(page){
 case 'about':return credits();
 case 'settings':return options();
 case 'setup':return setup();
 case 'setupBook':return setupBook();
 case 'register':return story('opening')+head(reg.speaker)+'<p><label for="player">'+reg.question+'</label></p>'+
 row('<input id="player" maxlength="24" autocomplete="off" placeholder="'+reg.placeholder+'">',b('anon',reg.skip),b('sign',reg.sign,false,'gold'));
 case 'intro':return '<p>'+esc(reg.line)+'</p>'+story('tutorial')+row(b('summer',t('summer')),go('start','3'));
 case 'route':return (greetOnRoute&&!fromSeason?'<p class="greeting">'+esc(reg.line)+'</p>':'')+routePanel();
 case 'deck':return openingDeck();
 case 'openingConfirm':return head(t('openingConfirm'))+'<p>'+t('openingConfirmHint')+'</p>'+row(b('cancelOpeningConfirm',t('openingContinue')),b('confirmOpening',t('play'),false,'gold'));
 case 'tutorial':return story('tutorial')+springTips()+go('back','next');
 case 'restartConfirm':case 'loadConfirm':return filePanel();
 case 'leave':return head(t('leave'))+row(b('back',t('back')),go('home'));
 case 'peek':return detail(R.drawView(s).peek.card);
 case 'draw':return '';
 case 'card':return detail(sel);
 case 'project':return detail(R.prepare(s,plans).state.slots[slot].id,true);
 case 'preview':{
  const forecast=R.preview(s,plans);
  if(!forecast.ok)return go('back');
  const pending=forecast.pendingDraws?HarborDutyMotion.preview(prefs.lang,forecast.pendingDraws):'';
  return head(t('preview'))+'<p>'+t('forecastScope')+' '+pending+'</p>'+immediate(forecast.fees,forecast.gains)+dutyReport(forecast,true)+
   forecast.days.map(d=>'<details><summary>D'+d.day+' · '+delta(d.actual,!easy())+'</summary>'+lines(d.ledger)+'</details>'+
    (d.reason==='depleted'?'<p class="survival">D'+d.day+' · '+t('depletionForecast')+'</p>':'')).join('')+timeline(forecast)+go('back')
 }
 case 'calendar':return '<canvas id="cal"></canvas>'+row(...s.weather.slice(s.day-1,Math.min(s.day+2,s.deadline)).map((w,i)=>'D'+(s.day+i)+' · '+t(w)))+timeline()+row(b('readLetter',HarborStory.deskNote(s,prefs.lang).title))+commissionList('archive')+inspect(s.deck)+go('back');
 case 'weekly':case 'winterCoda':return story(page)+go('continue','next');
 case 'result':{
 const rec=s.history.at(-1),v=HarborVoices.reply(s,prefs.lang,player);
 const reply=v&&esc(v.line);
 return '<section>'+head('D'+rec.day+' · '+t(hard()?'closingTotals':'result'))+ (hard()?row(...M.map(k=>t(k)+' '+rec.values[k])):delta(rec.net??Object.fromEntries(M.map(k=>[k,rec.actual[k]-rec.fees[k]+(rec.gains?.[k]||0)])),!easy()))+
 dutyReport(rec)+(!hard()?'<details><summary>'+(easy()?immediate(rec.fees,rec.gains):t('dayLines'))+'</summary>'+lines(rec.ledger)+'</details>':'')+commissionList('day')+'</section><section>'+
 (v?'<blockquote>'+v.speaker+' · '+v.place+'<p>'+
  (prefs.lang==='zh'?reply.replace(/[^，。！？；]+[，。！？；]*/gu,'<span>$&</span>'):reply)+'</p></blockquote>':'')+
 (s.mode==='grace'&&rec.day===R.seasons[s.season].days?story('grace'):'')+'</section>'+
 '<div class="row dayActions">'+go('continue','next')+replayButton()+'</div>'}
 case 'supply':{
 const p=R.isHarbor(s)?HarborStory.page('milestone',s,prefs.lang):null;
 return (p?story('milestone',p)+row(...p.choices.map(c=>b('reward:'+c.id,c.label+(hard()?'':' '+delta(c.reward,!easy())),exchange.choiceId===c.id))):'')+
 commissionList('later')+supplyMemo()+deckList(s.supply,'newCard',[exchange.newCard])+deckList(s.deck,'oldCard',[exchange.oldCard])+inspect([...s.supply,...s.deck])+swapStatus()+row(saveButton(),b('keep',t('keep')),go('swap','next'))}
 case 'end':return depleted()?depletionEnd():(s.mode==='endless'?head(t('endless')+' · '+s.day+'/'+s.deadline):'')+story(s.result.prologue?'springEnd':s.result.win?'victory':'defeat')+
 commissionList('later')+campaignReview()+(R.continueFree(s).ok?story('endless'):'')+row(R.nextSeason(s).ok?
 go('seasonNext','season')+b('adjustSeason',setupText('adjustSeason')):'',R.continueFree(s).ok?b('free',t('endless')):'',saveButton(),b('export',t('export')),retryButton(),b('home',t('home')))
 }
}
function counts(){
 const v=R.drawView(s);
 return t('takes')+' '+(3-s.drawn.length)+'/3'+(easy()?'　'+t('peeks')+' '+v.peeksLeft+'/3':'')
}
let raised=-1,dealt='',fanNodes=[],seats=[];
// A different back first returns a pending look, without refunding it.
function tableBacks(){
 return R.drawView(s.peek?{...s,peek:null}:s).backs
}
function fanMarkup(choices,positions,focus){
 const fan=choices.map(({tag,canDraw},i)=>{
  const offset=positions[i]-4.5;
  return '<button data-a="raise:'+i+'" data-seat="'+positions[i]+'" style="--i:'+offset+';--tilt:'+offset*2+'deg;--dip:'+offset*offset*.08+'em" aria-label="'+(positions[i]+1)+' · '+t(tag)+'" aria-pressed="'+(i===focus)+'" '+(canDraw?'':'disabled')+'>'+(cardCanvas?cardCanvas.back(tag):'<img draggable="false" src="art/backs/01-'+tag+'.webp" alt="">')+'</button>'
 }).join('');
 return '<div class="fan">'+fan+'</div>'
}
function backs(){
 const choices=tableBacks(),selected=choices[raised]?.canDraw;
 const spread=fanMarkup(choices,seats,raised);
 if(s.drawn.length===3||page&&page!=='draw')return spread;
 return '<div class="deal">'+spread+'<section class="pickGuide"><div class="drawInfo"><b>'+counts()+'</b><br>'+t('colors')+(choices.some(c=>!c.canDraw)?' · '+t('other'):'')+'</div>'+
 '<div class="drawActions">'+
 (selected?(choices[raised].canPeek?b('peek:'+raised,t('peek')):'')+go('flip:'+raised,'take'):'<span>'+t(choices.some(c=>c.canPeek)?'chooseBack':'takeOnly')+'</span>')+
 (selected?b('back',t('back')):'')+'</div></section></div>'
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
// Only face illustrations use the paper edge. Canvas also paints missing faces.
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
 if(cardCanvas)return cardCanvas.face(id,dir,mini,card(id).tag);
 if(canvasOnly)return '';
 const path=window.HarborArt?.card(id,dir)??(id==='dock'?'art/dock/'+(dir??'base')+'.webp':'');
 if(!path||unavailable.has(path))return '';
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
function handContent(id,dir){
 // Use the Up illustration in the rack without committing a direction.
 return '<span class="handPaper" aria-hidden="true">'+paperCard(id,dir??0,true)+'</span>'+
 '<span class="handText"><span>'+esc(nameOf(id))+'</span>'+
 (dir==null?'<span>'+t('undecided')+'</span>':'<b>'+arrows[dir]+' '+t(['up','right','down','left'][dir])+'</b>'+
 '<span>'+esc(copy(id).titles?.[dir]||card(id).variants[dir].title)+'</span>')+'</span>'
}
function faceLabel(id,d){
 const dir=d??0;
 return (d==null?t('defaultDir')+' ':'')+arrows[dir]+' '+(copy(id).titles?.[dir]||card(id).variants[dir].title)
}
function paperCard(id,d,mini=false){
 const dir=d??0;
 return '<div class="tarot'+(mini?' mini':'')+'" style="--angle:'+dir*90+'deg;--facing:'+dir*90+'deg">'+(cardCanvas?cardCanvas.body(id,card(id).tag):engraving)+
 '<div class="window">'+picture(id,d,mini)+'</div>'+
 (mini?'':'<div class="reading" data-dir="'+dir+'"><strong>'+esc(nameOf(id))+'</strong>'+
 '<b class="caption">'+esc(faceLabel(id,d))+'</b></div>')+
 (mini||page==='project'?'':[0,1,2,3].map(i=>'<i aria-hidden="true" class="corner c'+i+'" title="'+t('twist')+'"><svg viewBox="0 0 24 24"><path d="M7 7L2 2V22H22L17 17"/></svg></i>').join(''))+
 (mini||page!=='card'?'':[0,1,2,3].map(i=>'<i aria-hidden="true" class="push edge'+i+'" title="'+t('push')+'"></i>').join(''))+'</div>'
}
function linkNote(id,dir,v){
 if(!easy())return '';
 const harbor=R.isHarbor(s);
 if(id==='dock')return harbor&&dir===2?t('linkDock'):'';
 if(id==='pilot')return t(dir===2?'noPilot':'linkPilot');
 if(id==='warehouse')return t(dir===2?'noWarehouse':'linkWarehouse');
 if(id==='merchant'&&harbor)return t(dir===2?'shipRefused':'shipSequence');
 if(id==='merchant')return dir===2?'':t('linkShip');
 if(harbor&&id==='market')return t(v.effect.money?'fishBonus':'fishNone');
 const note=copy(id).notes?.[dir]||(prefs.lang==='zh'?v.note:'');
 return harbor&&card(id).tag==='trade'&&v.effect.money>0?[note,t('tradeOrder')].filter(Boolean).join(' '):note
}
function policyNote(policy,id,dir){
 if(!policy)return '';
 const specificCopy=copy(id).policy?.[dir];
 if(specificCopy)return specificCopy;
 if(prefs.lang==='zh')return policy.reason;
 const specific=projectNotes[id]?.[dir];
 return specific?specific[prefs.lang==='ja'?1:0]:t('why_'+policy.commitment)
}
function seasonNotice(project,v,placed=false){
 if(R.isHarbor(s)){
  const limit=s.mode==='grace'?'graceCap':s.mode==='endless'?'freeCap':'';
  const tip=project.late?'blockedDay':project.shortened?(project.end===project.start?'lastShift':'shortened'):project.crosses?s.season===3?'crossSpring':'crossTerm':'';
  if(!tip)return '';
  // Only an unplaced choice on the final teaching day can incur a new fee.
  if(tip==='crossSpring'&&!placed&&page!=='peek'&&s.day===s.deadline){
   const later=project.start>s.day;
   const fee=later&&!hard()&&Object.values(v.cost).some(amount=>amount>0)?t('springPay'):'';
   return '<span class="seasonNotice">'+fee+t(later?'springLater':'springToday').replace('{start}',project.start)+'</span>'
  }
  const text=t(tip).replace('{start}',project.start).replace('{end}',project.end).replace('{n}',project.end-project.start+1);
  return '<span class="seasonNotice">'+(limit&&!project.late?t(limit).replace('{end}',s.deadline)+' ':'')+text+'</span>'
 }
 if(project.end<=s.deadline)return '';
 const days=s.deadline-project.start+1;
 const paid=!hard()&&Object.values(v.cost).some(value=>value>0);
 const tip=days<=0?t(paid?'beyondSeason':'noSeason'):t(days===1?'oneSeason':'partialSeason').replace('{n}',days);
 return '<span class="seasonNotice">'+tip+'</span>'
}
function instantAction(card){return {type:'instant',card,slot:null,dir:2}}
// Never inspect the fan. Choose only among the held card's current rights.
function handAction(id){
 if(R.availablePlace(s,plans)>=0)return {label:'auto'};
 const options=s.slots.map((_,i)=>R.projectOptions(s,i,plans,id));
 const replace=options.findIndex(o=>o.retire.allowed);
 if(replace>=0)return {label:'reviewReplace',slot:replace};
 const renew=options.findIndex(o=>o.renew.allowed);
 if(renew>=0)return {label:'reviewRenew',slot:renew};
 if(R.canResolveNow(s,plans,id))
  return {label:dirs[id]===2?'instantAction':'faceDown',instant:true};
 return null
}
function cardInfo(id,d,p){
 const dir=d??0,v=card(id).variants[dir],c=copy(id),note=linkNote(id,dir,v);
 if(!p&&page==='card'&&handAction(id)?.instant){
  const gain=d===2&&!hard()?'<div>'+onPlacement(id,2,v)+'</div>':'';
  return '<strong>'+(d==null?'':arrows[dir]+' ')+'<b class="actionName">'+esc(c.titles?.[dir]||v.title)+'</b></strong>'+
   '<div>'+t('instantOnly')+'</div>'+gain
 }
 const project=R.projectWindow(s,p||R.createProject(id,dir,s.day,0,s));
 const action=esc(c.titles?.[dir]||v.title);
 return '<strong>'+(d==null?t('defaultDir')+' ':'')+arrows[dir]+' '+t(['agree','revA','reject','revB'][dir])+' · '+
 '<b class="actionName">'+action+'</b>'+'</strong>'+
 (project.late?'':'<div>'+range(project)+'</div>')+(p&&!R.isHarbor(s)?'':seasonNotice(project,v,!!p))+
 (hard()||project.late?'':'<div>'+onPlacement(id,dir,v)+'</div><div>'+t('daily')+' '+delta(v.effect,!easy())+'</div>')+
 (project.late?'':supportNote(v,s.difficulty)+providerNote(id,dir,s))+
 (!project.late&&note?'<div>'+esc(note)+'</div>':'')
}
function projectReason(options,key,p){
 const item=options[key],policy=options.policy;
 if(item.allowed)return '';
 if(hard()&&['DRAFT','RESERVED'].includes(item.code))return t('committedCard');
 // A temporary block can precede a permanent direction rule in the engine.
 if(key==='renew'&&policy?.renewable===false&&['PENDING','FIXED'].includes(item.code)){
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
 if(hard()&&plans.some(a=>a.slot===slot&&a.card))return {policy:'<p>'+t('committedCard')+'</p>',actions:row(b('back',t('back')))};
 if(p.placed===s.day)return {policy:'',actions:row(b('cancelPlace',t('undo')),b('back',t('back')))};
 const {renew,retire,phase}=options;
 const reasons=new Set([projectReason(options,'renew',p),projectReason(options,'retire',p)]);
 if(options.policy&&!options.policy.renewable&&retire.allowed&&easy())reasons.add(policyNote(options.policy,p.id,p.dir));
 if(retire.allowed)reasons.add(t('noRefund'));
 if(renew.allowed&&!sel)reasons.add(t('renewHint'));
 if(renew.allowed&&p.end>=s.deadline)reasons.add(t(R.isHarbor(s)?'lateDay':'classicLateDay'));
 // Opening a full berth for review leaves the selected card in the rack.
 const choice=renew.allowed&&retire.allowed;
 let hint='';
 if(sel&&(renew.allowed||retire.allowed)&&R.availablePlace(s,plans)<0){
  const action=choice?t('fullSlotChoice'):renew.allowed?t('fullSlotRenew'):t('fullSlotReplace').replace('{replace}',t('replaceHere'));
  hint=t('stillHeld').replace('{action}',action)
 }else if(sel&&choice)reasons.add(t('fullSlotChoice'));
 const stop=phase==='pending'?'cancelFuture':'retire';
 if(renew.allowed&&sel)reasons.add(t(p.end===s.day?'lastDay':'earlyDay'));
 return {hint,policy:'<div class="policy">'+[...reasons].filter(Boolean).map(esc).join('<br>')+'</div>',
  actions:row(retire.allowed?b('retire',t(stop)):'',sel&&retire.allowed?b('replace',t('replaceHere')):'',
   sel&&renew.allowed?b('renew',esc(spendDay(sel)),false,'gold'):'',b('back',t('back')))}
}
function sceneLine(id,d){
 return copy(id).lines?.[d]||(d!=null&&globalThis.HarborChoiceStory?.line(id,d,prefs.lang))||copy(id).lore
}
function directionInfo(id,d){
 if(!R.isHarbor(s))return esc(globalThis.HarborChoiceStory?.line(id,d??0,prefs.lang,s.ruleset)||'');
 const hint=page==='peek'?counts()+' · ':'';
 if(page==='card'&&handAction(id)?.instant)return '';
 const policy=R.directionRights(id,d??0);
 // A turn or repaint rebuilds the same card. Respect a manual collapse.
 const prior=easy()&&root.querySelector('details.policy');
 const open=easy()&&(prior?.dataset?.card===id?prior.open:true);
 return '<details class="policy" data-card="'+esc(id)+'"'+(open?' open':'')+'><summary>'+hint+t('rights')+'</summary>'+t(policy.renewable?'allowDay':'fixedDay')+' · '+t('stop_'+policy.retire)+
  (easy()?'<br>'+esc(policyNote(policy,id,d??0)):'')+'</details>'
}
function detail(id,project=false){
 const p=project?R.prepare(s,plans).state.slots[slot]:null,d=p?.dir??dirs[id];
 const options=project?R.projectOptions(s,slot,plans,sel||null):null;
 const controls=project&&projectControls(p,options);
 const primary=page==='card'?handAction(id):null;
 const replacing=project&&sel&&options.retire.allowed;
 const actions=project?controls.actions:
 page==='peek'?row(b('return',t('return')),go('flip:'+R.drawView(s).peek.index,'accept')):
 row(b('base',t('original')),primary?b('auto',t(primary.label)):'',b('back',t('stow')));
 const paying=project&&sel&&options.renew.allowed;
 const turns=project?'':'<div class="turns">'+[0,3,2,1].map(i=>
  b('dir:'+i,'<span>'+t(['up','right','down','left'][i])+'</span> '+esc(dutyChoice(id,i)),d===i)
 ).join('')+'</div>';
 const lore='<p>'+esc(!project&&R.isHarbor(s)?sceneLine(id,d):copy(id).lore)+'</p>';
 const gesture=project?'':'<div class="gesture">'+directionInfo(id,d)+'</div>';
 const paired=!project&&R.isHarbor(s);
 return '<section class="notes'+(project?' projectNotes':!paired?' choiceNotes':'')+'"><div class="noteHead"><b>'+nameOf(id)+'</b>'+turns+'</div>'+
 '<div class="noteBody" tabindex="0"><div class="terms">'+(controls?.hint?'<p>'+esc(controls.hint)+'</p>':'')+cardInfo(id,d,p)+'</div>'+
 (project?controls.policy+lore:'<div class="decision">'+lore+gesture+'</div>')+'</div>'+
 '<small class="moreNotes">'+t('moreNotes')+'</small>'+actions+'</section><div class="stage">'+(paying||replacing?paperCard(sel,dirs[sel]):paperCard(id,d))+'</div>'
}
function springTips(){
 const keys=s.day===1?firstPlayKeys(s):s.day===2?['springStop','springTurn']:
  ['springCalendar','crossSpring',hard()?'controlLock':'controlReplan','playEnd'];
 return keys.map(k=>letterLine(t(k))).join('')
}
function summerTips(){
 return R.isHarbor(s)?'':classicLessonKeys(s).map(k=>letterLine(t(k))).join('')
}
function letterText(line){
 const text=esc(line);
 return prefs.lang==='zh'?text.replace(/[^，。！？；]+[，。！？；]*/gu,'<span class="letterClause">$&</span>')
  .replace(/(岸上警示|原定|第 [0-9] 至 [0-9] 天|铃帆码头|烛莓街|星冠岬|修塔队借船|浮标漂移|维尔纳群岛)/gu,'<span class="letterTerm">$1</span>'):text
}
const letterLine=line=>'<p>'+letterText(line)+'</p>';
// No save flag. The table keeps its original fan, hand and plan while a letter is open.
const foldedLetters=new WeakSet();
function tableNote(){
 const note=HarborStory.deskNote(s,prefs.lang);
 if(s.season!==3||s.day>3)return note;
 const id=s.hand.find(card=>!plans.some(x=>x.card===card));
 const i=['zh','en','ja'].indexOf(prefs.lang);
 if(id){
  const name=nameOf(id),key='QWE'[s.drawn.indexOf(id)];
  note.hint=['点「'+name+'」或按 '+key+' 选回。可拧牌角，拖牌边出牌。','Tap “'+name+'” or press '+key+' to select it again. Twist a corner, then drag an edge to play.','「'+name+'」を押すか '+key+' で再選択。絵の角を回し、札の縁を引いて置けます。'][i]
 }else if(s.drawn.length===3){
  note.hint=['三张都安排好了。点「结束本日」，或按 F 再按 Enter 看账。','All three cards are assigned. Select “End day” or press F then Enter to see the books.','3枚とも手配済みです。「日を終える」を押すか、F に続けて Enter を押して精算を見ましょう。'][i]
 }
 return note
}
function deskLetter(){
 if(show||s.phase!=='plan')return '';
 if(page==='card'||plans.length)foldedLetters.add(s);
 if(page||s.day>(s.season===3?3:1))return '';
 const note=tableNote();
 if(!R.isHarbor(s)&&!foldedLetters.has(s)){
  const reg=HarborVoices.register(prefs.lang,player),p=HarborStory.page('seasonOpening',s,prefs.lang);
  return '<section class="openLetter"><div tabindex="0">'+head(p.title)+
   [reg.line,...p.lines].map(letterLine).join('')+'</div>'+
   b('readLetter',note.title+'<span> · '+t('letterPlay')+' · '+note.deed+'</span>')+'</section>'
 }
 return b('readLetter','<strong>'+note.title+'</strong><span>'+esc(note.hint)+'</span>',false,'deskLetter')
}
function readLetter(tab){
 if(!s||s.phase!=='plan'||(page&&page!=='calendar'))return;
 const note=tableNote(),spring=s.season===3;
 let dialog=root.querySelector('dialog.portLetter');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.className='paper portLetter';
  dialog.setAttribute('aria-label',note.title);
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('close',()=>{dialog.remove();decorateFastFocus()},{once:true});
  root.append(dialog)
 }
 const reg=HarborVoices.register(prefs.lang,player);
 let body;
 if(tab==='deed'){
  body=story(R.isHarbor(s)?'opening':'classicOpening',undefined,letterText)+
   (spring?'<p>'+HarborStory.page('tutorial',{...s,day:0},prefs.lang).lines.map(letterText).join('<br>')+'</p>':'')+
   '<label for="letterName">'+esc(reg.question)+'</label>'+
   row('<input id="letterName" maxlength="24" autocomplete="off" placeholder="'+esc(reg.placeholder)+'" value="'+esc(player)+'">',b('letterSign',reg.sign))+
   '<p role="status">'+esc(reg.line)+'</p>'
 }else if(spring&&s.day<=3){
  body=story('tutorial',undefined,letterText)+springTips()
 }else{
  body=letterLine(reg.line)+story('seasonOpening',undefined,letterText)+letterLine(note.body)+summerTips()
 }
 dialog.innerHTML=row(b('readLetter:today',note.title,tab!=='deed'),b('readLetter:deed',note.deed,tab==='deed'))+
  '<div class="letterBody" tabindex="0">'+body+'</div>'+go('letterBack','back');
 if(!dialog.open)dialog.showModal();
 decorateFastFocus();dialog.querySelector('.letterBody').focus({preventScroll:true});
 paint(performance.now())
}
function slotContent(p,i){
 return '<small>'+String(i+1).padStart(2,'0')+'</small> '+(p?'<span class="token">'+paperCard(p.id,p.dir,true)+'</span>'+arrows[p.dir]+nameOf(p.id)+'<br>'+range(p)+(p.renewed?' ↻':''):'＋')
}
function board(){
 const table=show?.table;
 const a=table||show?.paidBoard||show?.state||(page==='result'&&evening)||R.prepare(s.peek?{...s,peek:null}:s,plans).state||s;
 const hand=table?table.hand:s.hand.filter(id=>!plans.some(x=>x.card===id));
 const harbor=R.isHarbor(s),rack=table?table.hand:harbor?s.drawn:s.hand;
 const spread=table&&harbor?fanMarkup(table.backs,table.seats,-1):
  harbor&&!show&&s.phase==='plan'&&(!page||tabletop())?backs():'';
 return '<header>'+b('calendar',t(a.season)+' · '+a.day+'/'+a.deadline+(a.mode==='normal'?'':' '+t(a.mode))+(a.won?' ✦ '+t('locked'):'')+'<small>'+t(a.weather[a.day-1])+'</small>','','date')+
 '<section class="meters">'+[['money','works'],['stock','trust'],['sail','order']].map(pair=>
 '<section class="metricPair">'+pair.map(k=>'<div data-metric="'+k+'" style="--ink:'+D.COLORS[M.indexOf(k)]+'"><span>'+t(k)+'</span><span>'+
 (a.goals[k]?'✦ ':'')+'<strong>'+a.values[k]+'</strong>'+(a.goals[k]?' / '+a.goals[k]:'')+'</span></div>').join('')+'</section>').join('')+'</section>'+b('settings','⚙<span class="sr">'+t('settings')+'</span>')+'</header><div class="harbor"><canvas id="sea"></canvas>'+deskLetter()+(tabletop()?panel():'')+spread+'</div>'+
 (!show&&!page&&s.phase==='plan'?commissionList('later'):'')+
 '<footer><div class="slots">'+a.slots.map((p,i)=>
 b('slot:'+i,slotContent(p,i),show?.events?.some(e=>e.slot===i),p?(p.start>a.day?'pending':'active'):'')).join('')+'</div>'+
 (show&&!table?'<section class="playing">'+(show.highlight?'<strong class="linkBeat">'+t('linkBeat')+'</strong>':'')+(hard()?show.events.map(e=>nameOf(e.id)).join(' · ')||t('upkeep'):lines(show.lines))+row(choices('rate',[0.5,1,2,4],rate),b('muted',(prefs.muted?'○ ':'✓ ')+t('foley'),!prefs.muted),go('finish','skip'))+'</section>':
 '<nav><section class="rack">'+(rack.length?rack.map(id=>hand.includes(id)?b('card:'+id,handContent(id,(table?.facing||dirs)[id]),id===sel,'hand'):'<span></span>').join(''):harbor?'<span class="handHint">'+t('help')+'</span>':'')+'</section>'+
 (table?row():row(undoButton(),endButton(hand.length),canPreview()?b('preview',t('preview')):''))+'</nav>')+'</footer>'
}
// Keep the live table mounted, including the inspected card and scroll offsets.
const canViewHarbor=()=>s?.phase==='plan'&&!show&&(!page||tabletop());
const viewingHarbor=()=>document.body.classList.contains('watchingPort');
// Only the two explicit scenery views listen for activity. Keep the switch focused
// even when it no longer takes pointer hits, so keyboard activation still works.
let stopPortIdle;
function watchPortIdle(button){
 const {body}=document,events=new AbortController(),{signal}=events;
 const scroll=[document.scrollingElement,...root.querySelectorAll('.openingModes,.notes,.noteBody')]
  .map(el=>[el,el.scrollLeft,el.scrollTop]);
 let timer;
 function wake(e){
  if(e?.type==='pointerdown'&&!button.contains(e.target)){
   // A tap on the scenery only wakes the switch, even at its former coordinates.
   e.preventDefault();blockClick=true
  }
  body.classList.remove('portIdle');
  clearTimeout(timer);
  timer=setTimeout(()=>body.classList.add('portIdle'),1700)
 }
 for(const type of ['pointermove','pointerdown','pointerup'])root.addEventListener(type,wake,{signal});
 button.addEventListener('focus',wake,{signal});
 stopPortIdle=()=>{
  events.abort();clearTimeout(timer);body.classList.remove('portIdle');
  for(const [el,x,y] of scroll){el.scrollLeft=x;el.scrollTop=y}
  stopPortIdle=null
 };
 wake()
}
// Keep the real undo/restore and forecast decisions made by the board.
// Missing actions occupy space only; they have no command or tab stop.
function fillDayActions(){
 const bar=root.querySelector('footer nav>.row:has(> [data-a="end"])');
 if(!bar)return;
 const unavailable=key=>{
  const button=document.createElement('button');
  button.disabled=true;
  button.textContent=t(key);
  return button
 };
 if(!bar.querySelector('[data-a="undo"],[data-a="undoRetire"]'))bar.prepend(unavailable('undo'));
 if(!bar.querySelector('[data-a="preview"]'))bar.append(unavailable('preview'))
}
function mountHarborView(){
 if(!canViewHarbor())return;
 const labels=({en:['View harbor','Back to table'],ja:['港を見る','卓に戻る']})[prefs.lang]||['看港口','回到牌桌'];
 const button=document.createElement('button');
 button.className='portSwitch';button.dataset.a='harborView';
 button.innerHTML='<span>'+labels[0]+'</span><span>'+labels[1]+'</span>';
 root.querySelector('header .meters').after(button);
 const deal=root.querySelector('.fan button:last-child')?.getAnimations().find(a=>a.constructor===Animation);
 if(deal){
  button.disabled=true;
  const enable=()=>{button.disabled=false};
  deal.finished.then(enable,enable)
 }
}
function toggleHarborView(){
 const button=root.querySelector('.portSwitch');
 if(!button||!canViewHarbor()||hold||fanDrag||tap||button.matches(':disabled,[inert] *'))return;
 if(!viewingHarbor())watchPortIdle(button);
 const open=document.body.classList.toggle('watchingPort');
 if(!open)stopPortIdle?.();
 if(open)button.setAttribute('aria-keyshortcuts','Escape');
 else button.removeAttribute('aria-keyshortcuts');
 button.focus({preventScroll:true});
 decorateFastFocus();
 paint(performance.now(),true)
}
function render(focus=document.activeElement?.dataset?.a){
 document.body.classList.remove('watchingPort');
 stopPortIdle?.();
 dealing?.cancel();dealing=null;
 // Conceal the new rack before inserting any markup, including behind reports.
 const incoming=s&&waitingHand===s&&!show?.table;
 root.classList.toggle('awaitingHand',!!incoming);
 root.classList.toggle('night',!!show&&!show.table||page==='result');
 root.classList.toggle('report',page==='result');
 const sea=document.getElementById('sea');
 const wasSetupBook=!!root.querySelector('.setupPages');
 const setupScroll=root.querySelector('.setupRead')?.scrollTop;
 const deckScroll=root.querySelector('.deckOptions')?.scrollTop;
 const sheetScroll=(page==='supply'||page==='deck')&&root.querySelector('.paper.'+page+' .sheetBody')?.scrollTop;
 document.documentElement.lang=prefs.lang;document.title=t('title');
 root.innerHTML=(s?board():menu())+
 (page&&!tabletop()?'<div class="shade"><section class="paper '+page+'"'+(page==='openingConfirm'?' role="dialog" aria-modal="true" aria-label="'+esc(t('openingConfirm'))+'"':'')+'>'+panel()+'</section></div>':'');
 if(sea)root.querySelector('#sea').replaceWith(sea);
 if(page==='setup'){
  if(setupScroll)root.querySelector('.setupRead').scrollTop=setupScroll;
  paintSetupPort();
  if(focus==='back'&&wasSetupBook)root.querySelector('[data-a="setupBook"]').focus({preventScroll:true})
 }
 if(page==='setupBook'&&focus==='setupBook')root.querySelector('.setupPages').focus({preventScroll:true});
 if(page==='deck'&&deckScroll)root.querySelector('.deckOptions').scrollTop=deckScroll;
 const sheet=root.querySelector('.paper:is(.end,.supply,.register,.intro,.tutorial,.route,.preview,.deck:not(:has(.deckOptions)))');
 if(sheet){
  const content=document.createElement('div'),buttons=sheet.lastElementChild;
  content.className='sheetBody';
  content.tabIndex=0;
  while(sheet.firstChild!==buttons)content.append(sheet.firstChild);
  sheet.prepend(content);
  if(sheetScroll)content.scrollTop=sheetScroll
 }
 for(const el of root.querySelectorAll('main > :not(.shade)'))el.inert=!!page&&!tabletop();
 // Reuse the same buttons and original images, shifting only the taken index.
 if(!show)root.querySelectorAll('.fan button').forEach((fresh,i)=>{
  const prior=fanNodes[i];
  if(!prior){fanNodes[i]=fresh;return}
  prior.classList.remove('pulling');
  for(const key of ['style','aria-pressed','aria-label','data-a'])prior.setAttribute(key,fresh.getAttribute(key));
  prior.disabled=fresh.disabled;
  fresh.replaceWith(prior)
 });
 fillDayActions();
 for(const button of root.querySelectorAll('.turns button'))button.setAttribute('aria-pressed',button.classList.contains('on'));
 if(!show&&root.querySelector('.fan')){
  dealAnimation();
  if(page==='peek')fanNodes[R.drawView(s).peek.index].style.visibility='hidden'
 }
 if(page==='peek')for(const el of root.querySelectorAll('header button,footer button:not(.hand,[data-a="undo"])'))el.disabled=true;
 mountHarborView();
 const gear=root.querySelector('header [data-a="settings"]');
 if(gear&&show)gear.disabled=true;
 if(!choosingLanguage)languageUI?.mount(root,prefs.lang,gear,lang=>act('lang:'+lang));
 if(show?.table)startDuty();
 if(incoming&&!show&&!page){
  waitingHand=null;
  if(prefs.reduce||prefs.skip){
   root.classList.remove('awaitingHand');
   root.querySelector('nav').scrollIntoView({block:'nearest',behavior:'instant'})
  }
  else dealing=HarborDutyMotion.deal(root,s,prefs.speed,paperCard,nameOf,canvasOnly)
 }
 watchNotes();
 decorateFastFocus();

 if(page==='about')root.querySelector('.credits').focus({preventScroll:true});
 if(document.activeElement===document.body){
  const el=focus&&keyButton(focus);
  if(el)el.focus({preventScroll:true});
  else if(keyboardNavigation)keyboardPrimary()?.focus({preventScroll:true})
 }
 paint(performance.now());scheduleFrame()
}
function watchNotes(){
 const body=root.querySelector('.noteBody');
 if(!body)return;
 const update=()=>body.parentElement.classList.toggle('more',body.scrollHeight-body.scrollTop>body.clientHeight+2);
 body.onscroll=update;
 body.querySelector('details')?.addEventListener('toggle',update);
 update()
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
 const state=show?.table||show?.state||(page==='result'&&evening)||s||{season:3};
 const opts={reducedMotion:prefs.reduce};
 const playing=show&&!show.duty;
 const progress=playing?Math.min(1,show.time/show.duration):0;
 if(playing)opts.nightProgress=HarborScene.lightAt(show,progress);
 else if(page==='result'||(page==='end'&&depleted()))opts.nightProgress=1;
 HarborScene.draw(ctx,rect,state,now/1000,opts);
 if(playing&&!prefs.reduce)HarborScene.effects?.(ctx,rect,state,show.events,progress)
 });
 if(!sceneOnly){
  const art=document.getElementById('panorama');
  if(art&&globalThis.StandardStoryArt){
   const state=page==='route'?cfg:s;
   canvas('panorama',(ctx,rect)=>{
    ctx.clearRect(0,0,rect.w,rect.h);
    if(!globalThis.StandardStoryArt.draw(ctx,rect,art.dataset.scene,state,art.dataset.focus))art.hidden=true
   })
  }
  const band=document.getElementById('timeline');
  if(band){
   const options={lang:prefs.lang,width:band.clientWidth,model:timelineModel};
   band.style.height=HarborTimeline.measure(s,plans,options)+'px';
   canvas('timeline',(ctx,r)=>HarborTimeline.paint(ctx,r,s,plans,options))
  }
 }
 if(!sceneOnly&&page==='calendar')canvas('cal',(ctx,r)=>HarborCalendar.paint(ctx,r,{...R.dateFor(s),day:s.day,season:R.seasons[s.season].id,lang:prefs.lang,mode:s.mode}))
}
let last=0,frameQueued=false;
function scheduleFrame(){
 // Reduced-motion scenes are already painted by render/resize. Only an
 // active deal or playback needs further ticks; resume on the next render.
 if(frameQueued||(prefs.reduce&&!show&&!dealing))return;
 frameQueued=true;requestAnimationFrame(frame)
}
function frame(now){
 frameQueued=false;
 if(dealing&&dealing.tick(now))dealing=null;
 if(show){
  const elapsed=Math.max(0,now-show.last)*rate;show.last=Math.max(show.last,now);
  if(show.duty){
   const shown=show.table?.values;
   if(show.duty.tick(elapsed)){
    root.classList.remove('delegating');show.duty=show.table=null;advance()
   }else if(prefs.reduce&&shown!==show.table?.values)paint(now,true)
  }else{
   show.time+=elapsed;
   fx?.tick(Math.min(1,show.time/show.duration),rate);
   if(show.time>=show.duration)advance()
  }
 }
 if(now-last>40&&!prefs.reduce)paint(now,true)
 scheduleFrame()
}
// Leave the end sheet mounted so the ledger keeps its scroll position and open details.
function chooseExport(){
 if(page!=='end'||s?.phase!=='end')return download();
 if(root.querySelector('dialog[open]'))return;
 const dialog=document.createElement('dialog');
 dialog.className='paper exportOptions';
 dialog.setAttribute('aria-label',t('export'));
 dialog.innerHTML=head(t('export'))+row(b('exportPlain',t('exportPlain')),b('exportSummary',t('exportSummary')),b('exportBack',t('back')));
 const refresh=()=>root.dispatchEvent(new Event('harborFocusScope'));
 dialog.onclose=()=>{dialog.remove();refresh()};
 root.append(dialog);dialog.showModal();refresh()
}
function download(save=false,withFinal=false){
 if(withFinal&&(save||s?.phase!=='end'||page!=='end'))return;
 let data;
 try{
  const log=HarborPlayLog.create(initial,ops,receipts,prefs.lang,withFinal?s:undefined);
  data=save?HarborSave.create(log,s,{player,plans,dirs,seats,exchange}):log;
 }catch{return warn(localText('EXPORT'))}
 const blob=new Blob([JSON.stringify(data,null,save?0:2)],{type:'application/json'});
 if(blob.size>HarborPlayLog.maxBytes)return warn(localText('LIMIT'));
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download=HarborPlayLog.filename(data.kind,s);
 if(withFinal)a.download=a.download.replace(/-replay\.json$/,'-replay-summary.json');
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function chooseSave(){
 const input=document.createElement('input'),origin=root.querySelector('[data-a="load"]:not([inert] *)');
 input.type='file';input.accept='.json,application/json';
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  if(file.size>HarborPlayLog.maxBytes)return warn(localText('LIMIT'));
  let result;
  try{result=HarborSave.read(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()))}
  catch{result={ok:false,code:'FORMAT'}}
  if(!origin?.isConnected||show||hold||fanDrag||tap)return;
  if(!result.ok)return warn(localText(result.code));
  pendingSave=result;fileFrom=page;page='loadConfirm';render()
 };
 input.click()
}
function restoreRun(run,trusted){
 if(!run?.ok)return warn(localText('FORMAT'));
 if(run.table&&(page!=='loadConfirm'||run!==pendingSave))return warn(localText('FORMAT'));
 if(!run.access&&!HarborProgress.available(run.initial.ruleset??'standard',run.initial.season??0)){
  if(page==='loadConfirm')act('back');
  return warn(HarborSeasonAccess.locked(prefs.lang))
 }
 fx?.stop();releaseOpeningImages();resetPlan();
 dealt='';evening=lastDay=null;fromSeason=false;greetOnRoute=false;pendingSave=null;
 ({state:s,initial,ops,receipts}=run);
 queueHand(run.table?null:s);
 cfg={...R.clone(initial),...R.clone(s.start)};
 if(run.table)({player,plans,dirs,seats,exchange}=run.table);
 page=s.phase==='plan'?'':s.phase;
 if(run.table&&!embeddedPreview)HarborSeasonAccess.restore(run);
 if(trusted&&!embeddedPreview&&music){
  music.stop();music.start(s.season,s.mode)
 }
}
function act(key,trusted=false){
 dealing?.cancel();dealing=null;
 if(hold||fanDrag||tap)return;
 if(key==='harborView')return toggleHarborView();
 if(viewingHarbor())return;
 finishTurn();
 const [k,x]=key.split(':');
 if(choosingLanguage&&k!=='lang')return;
 let restoreView;
 if(show?.duty){
  if(k==='finish')return finish();
  if(k==='rate'){rate=+x;show.duty.speed(rate)}
  return
 }
 if(show&&!['rate','finish','muted'].includes(k))return;
 if(k==='preview'&&(!s||!canPreview()))return;
 if(page==='peek'&&(['raise','peek','card'].includes(k)||k==='flip'&&s.peek.index!==+x)){
  if(!step({type:'return'}))return;
  page='draw'
 }
 if(page==='peek'&&!['base','dir','twist','flip','return','undo','lang'].includes(k))return;
 if(k==='end'&&((page&&!tabletop())||s?.phase!=='plan'))return;
 if((k==='play'||k==='demo')&&(s||page))return;
 switch(k){
 case 'menuView':return toggleOpeningMenu();
 case 'play':case 'demo':beginSetup(k==='demo'?'standard':'harbor',trusted);break;
 case 'settings':
  if(languageUI)restoreSettingsView=languageUI.capture(root);
  settingsFrom=page;page='settings';break;
 case 'restartConfirm':fileFrom=page;page=k;break;
 case 'load':return chooseSave();
 case 'resume':restoreRun(pendingSave,trusted);break;
 case 'about':restoreAboutView=rememberAboutOrigin();aboutFrom=page;page='about';break;
 case 'back':
  if(page==='setupBook'){page='setup';break}
  if(page==='route'){
   clearOpeningPick();
   if(fromSeason){fromSeason=false;page='end';break}
   if(!R.validTargets(cfg.targets))cfg.targets=R.initialTargets(cfg.route,R.isHarbor(cfg));
   if(R.isHarbor(cfg)&&!R.validDeck(cfg.deck,true))cfg.deck=D.ROUTES[cfg.route].deck.slice();
   page='setup';break
  }
  if(page==='restartConfirm'||page==='loadConfirm'){pendingSave=null;page=fileFrom;break}
  if(page==='card')sel='';
  if(page==='settings'){restoreView=restoreSettingsView;restoreSettingsView=null}
  else if(page==='about'){restoreView=restoreAboutView;restoreAboutView=null}
  else raised=-1;
  page=page==='about'?aboutFrom:page==='settings'?settingsFrom:fromSeason?'end':sel?'card':'';
  break;
 case 'home':
  music?.stop();releaseOpeningImages();s=null;evening=lastDay=null;player='';greetOnRoute=false;fromSeason=false;resetPlan();
  break;
 case 'manual':page=fromSeason?'end':'';break;
 case 'lang':
  if(!languageUI||!languageUI.valid(x))return;
  if(choosingLanguage)choosingLanguage=false;
  else{
   if(x===prefs.lang)return;
   restoreView=languageUI.capture(root)
  }
  clearTimeout(toast);noticeKind='';out.textContent='';
  prefs.lang=x;
  if(!embeddedPreview)languageUI.remember(x);
  break;
 case 'speed':prefs.speed=+x;break;
 case 'quickPlay':toggleQuickPlay();break;
 case 'skip':case 'reduce':delete prefs.quickBefore;prefs[k]=!prefs[k];if(k==='skip'&&prefs.skip)fx?.stop();break;
 case 'season':
  if(page!=='setup'||demo||!seasonOpen(cfg.ruleset,+x))return;
  rememberOpening();setupSeason(+x);applyOpening();break;
 case 'mode':
  if(page!=='setup'||demo||cfg.season>=2||!['campaign','single'].includes(x))return;
  cfg.campaign=x==='campaign';break;
 case 'difficulty':if(page!=='setup'||!['easy','medium','hard'].includes(x))return;cfg.difficulty=x;break;
 case 'randomSeed':{
  if(page!=='setup'||s||fromSeason)return;
  const value=crypto.getRandomValues(new Uint32Array(1))[0];
  changeOpeningSeed(String(value)===cfg.seed?String(value+1):String(value));
  document.getElementById('seed').value=cfg.seed;
  keyboardPrimary()?.focus({preventScroll:true});
  return
 }
 case 'setup':
  if(s||!cfg||fromSeason)return;
  if(!seasonOpen(cfg.ruleset,cfg.season))setupSeason(recommendedSeason(cfg.ruleset));
  if(!openingValid())applyOpening();
  page='setup';break;
 case 'customize':
  if(page!=='setup'||s||cfg.season===3||!seasonOpen(cfg.ruleset,cfg.season))return;
  rememberOpening();greetOnRoute=false;page='route';break;
 case 'offerPlan':
  if(page!=='setup'||s||cfg.season===3||!seasonOpen(cfg.ruleset,cfg.season))return;
  route('service');rememberOpening();break;
 case 'setupNext':
  if(page!=='setup'||s||fromSeason)return;
  greetOnRoute=false;
  return act('start',trusted);
 case 'deed':{
  const note=root.querySelector('.deedCopy');
  if(note){
   note.hidden=!note.hidden;
   root.querySelector('[data-a="deed"]').setAttribute('aria-expanded',String(!note.hidden));
   if(!note.hidden){paint(performance.now());note.scrollIntoView({block:'nearest'})}
  }
  return
 }
 case 'anon':case 'sign':
  player=k==='anon'?'':document.getElementById(firstDeed()?'classicName':'player').value.trim();
  prefs.deedRead=true;greetOnRoute=cfg.season!==3;page=cfg.season===3?'intro':'route';break;
 case 'summer':
  if(s||!cfg||cfg.ruleset!=='harbor'||!seasonOpen('harbor',0))return;
  setupSeason(0);applyOpening();page='setup';break;
 case 'routePanel':clearOpeningPick();page='route';break;
 case 'route':
  if(fromSeason){
   if(s.season===1&&x!==s.route)return;
   cfg.route=x;cfg.targets=R.initialTargets(x,R.isHarbor(cfg))
  }else if(cfg.route!==x)route(x);
  break;
 case 'target':pick(cfg.targets,x);if(cfg.targets.length>2)cfg.targets.shift();break;
 case 'deck':
  if(!R.validTargets(cfg.targets))return warn(t('goals'));
  player=(document.getElementById('classicName')?.value??player).trim();
  clearOpeningPick();
  page='deck';break;
 case 'toggle':
  if(page!=='deck')return;
  toggleOpening(x);
  break;
 case 'cancelOpening':{
  clearOpeningPick();
  break
 }
 case 'cancelOpeningConfirm':{
  if(page!=='openingConfirm')return;
  page='deck';render();
  const body=root.querySelector('.paper.deck .sheetBody'),view=openingConfirmView;
  openingConfirmView=null;
  body.querySelectorAll('details').forEach((el,i)=>{el.open=view.open[i]});
  body.scrollTop=view.scroll;
  (keyButton(view.action)||body).focus({preventScroll:true});return
 }
 case 'confirmOpening':
  if(page!=='openingConfirm'||outgoing||!classicAllowed(cfg.seed,cfg.deck))return;
  openingConfirmView=null;
  page='deck';return act('start',trusted);
 case 'resetOpening':
  if(page!=='deck')return;
  cfg.deck=R.isHarbor(cfg)?D.ROUTES[cfg.route].deck.slice():classicOpening(cfg.seed);
  clearOpeningPick();break;
 case 'start':
  if(!start())return;
  // start keeps a live track, retries blocked playback and updates the season.
  if(s&&trusted&&!embeddedPreview)music?.start(s.season,s.mode)
  break;
 case 'music':music?.setMuted(!music.getState().muted);break;
 case 'muted':prefs.muted=!prefs.muted;if(trusted&&show&&!prefs.muted)fx?.unlock();fx?.setMuted(prefs.muted);break;
 case 'againSeason':case 'again':
  restoreRun(HarborSave.restart(initial,ops,receipts,k==='againSeason'),trusted);break;
 case 'save':return download(true);
 case 'export':return chooseExport();
 case 'exportPlain':case 'exportSummary':case 'exportBack':{
  const dialog=root.querySelector('dialog.exportOptions[open]');
  if(!dialog)return;
  dialog.close();
  if(k!=='exportBack')return download(false,k==='exportSummary');
  return
 }
 case 'raise':sel='';raised=+x;page='draw';break;
 case 'peek':if(step({type:'peek',index:+x}))page='peek';break;
 case 'return':{
  const peek=R.drawView(s).peek;
  if(step({type:'return'})){
   // Keep this day's chosen direction. Backs never render it; a new day clears dirs.
   page='draw';render();
   const el=root.querySelector('[data-a="raise:'+peek.index+'"]');
   el.focus({preventScroll:true});
  }
  return
 }
 case 'flip':{const r=step({type:'draw',index:+x});if(r){raised=-1;sel=r.card;page='card'}break}
 case 'pass':case 'discard':return warn(t('mustAssign'));
 case 'card':
  if(!s.hand.includes(x)||plans.some(a=>a.card===x))return warn(t('cardSpent'));
  raised=-1;sel=page==='card'&&sel===x?'':x;page=sel?'card':'';break;
 case 'base':{
  const id=page==='peek'?R.drawView(s).peek.card:sel;
  const dir=dirs[id];
  if(dir===undefined)return;
  settleTurn({el:root.querySelector('.stage .tarot'),id,dir,a:dir*90},undefined);return
 }
 case 'dir':{
  const id=page==='peek'?R.drawView(s).peek.card:sel;
  const d=+x;
  settleTurn({el:root.querySelector('.stage .tarot'),id,dir:dirs[id],a:(dirs[id]??0)*90},d);return
 }
 case 'slot':
  slot=+x;if(R.prepare(s,plans).state.slots[slot])page='project';else return place(slot);break;
 case 'auto':{
  if(!sel||page!=='card')return;
  const choice=handAction(sel);
  if(!choice)return warn(t('fail'));
  if(choice.instant)return dirs[sel]===2?plan(instantAction(sel)):act('dir:2');
  // A full board opens the project for review. No automatic demolition.
  if(Number.isInteger(choice.slot)){slot=choice.slot;page='project';break}
  const r=R.autoPlace(s,plans,sel,dirs[sel]??0);
  if(r.ok)return plan(r.action);
  return error(r)
 }
 case 'replace':{
  if(page!=='project'||!sel)return;
  const options=R.projectOptions(s,slot,plans,sel);
  if(!options.retire.allowed)return warn(projectReason(options,'retire',s.slots[slot]));
  return plan({type:'place',slot,card:sel,dir:dirs[sel]??0},false,true)
 }
 case 'renew':case 'retire':{
  const options=R.projectOptions(s,slot,plans,sel||null);
  if(!options[k].allowed)return warn(projectReason(options,k));
  if(k==='renew'&&!sel)return warn(t('renewHint'));
  return plan(k==='renew'?{type:k,slot,card:sel}:{type:k,slot})
 }
 case 'cancelPlace':case 'undo':case 'undoRetire':return undoPlan(k);
 case 'end':return settle(trusted);
 case 'replayDay':return replayDay(trusted);
 case 'finish':if(show)finish();return;
 case 'rate':rate=+x;break;
 case 'readLetter':return readLetter(x);
 case 'letterBack':return root.querySelector('dialog.portLetter')?.close();
 case 'letterSign':{
  const field=root.querySelector('#letterName');
  if(!field)return;
  player=field.value.trim();
  const line=HarborVoices.register(prefs.lang,player).line;
  root.querySelector('.portLetter [role="status"]').textContent=line;
  const greeting=root.querySelector('.openLetter p');
  if(greeting)greeting.outerHTML=letterLine(line);
  return
 }
 case 'continue':
  evening=lastDay=null;
  if(page==='result'&&s.mode==='endless'&&optionalPage('weekly',s)){page='weekly';break}
  if(full&&(page==='result'||page==='weekly')&&s.phase==='end'&&s.mode==='endless'&&optionalPage('winterCoda',s)){page='winterCoda';break}
  page=s.phase==='plan'?'':s.phase;break;
 case 'reward':exchange.choiceId=x;break;
 case 'newCard':case 'oldCard':exchange[k]=x;clearSwapHint();break;
 case 'keep':case 'swap':if(k==='swap'&&(!exchange.newCard||!exchange.oldCard))return warn(swapHint(),'swap');if(step({type:'supply',...(k==='keep'?{choiceId:exchange.choiceId}:exchange)})){clearSwapHint();resetPlan();if(s.phase==='end')page='end'};break;
 case 'free':
  if(step({type:'endless'})){
   page=s.phase==='supply'?'supply':'';
   if(s.mode==='endless'&&music?.getState().started)music.setScene(s.season,s.mode)
  }
  break;
 case 'adjustSeason':case 'seasonNext':
  if(!nextOpening())return;
  if(k==='seasonNext')return act('start',trusted);
  page='route';break;
 default:page=k
 }
 if(!embeddedPreview)try{localStorage[quote?'tide13.quote':'tide13']=JSON.stringify(prefs)}catch{}
 // A completed setup choice must not keep receiving Enter after the redraw.
 // Move focus only after activation, never while browsing the alternatives.
 const applied=page==='setup'&&['season','mode','difficulty','offerPlan'].includes(k);
 render(applied?'setupNext':undefined);restoreView?.()
}
root.onclick=e=>{
 if(blockClick&&e.detail){blockClick=false;return}
 activateButton(e.target.closest('button'),e)
};
function activateButton(el,e){
 if(!el||!el.isConnected||el.matches(':disabled,[inert],[inert] *'))return;
 const key=el.dataset.a;
 // The playback bar replaces End Day under the pointer. Ignore only the
 // second hit of that gesture, never a keyboard click or a different control tap.
 const pointer=e.isTrusted&&(e.type==='pointerup'||e.detail>0);
 if(show?.endPress&&el.closest('.dutyControls,.playing')){
  const hit=show.endPress;delete show.endPress;
  if(pointer&&hit.type===e.pointerType&&e.timeStamp-hit.time<=300&&
   Math.hypot(e.clientX-hit.x,e.clientY-hit.y)<=(hit.type==='touch'?12:6)){
   // Hover otherwise looks exactly like the selected rate.
   if(key.startsWith('rate:')){
    el.classList.add('endEcho');
    el.addEventListener('pointerleave',()=>el.classList.remove('endEcho'),{once:true})
   }
   return
  }
 }
 const origin=/^(peek|flip):/.test(key)&&page==='draw'?liftOrigin(root.querySelector('.fan [aria-pressed="true"]')):null;
 act(key,e.isTrusted);
 if((key==='end'||key==='replayDay')&&show&&pointer)show.endPress={x:e.clientX,y:e.clientY,type:e.pointerType,time:e.timeStamp};
 if(origin||key.startsWith('card:'))lift(origin)
};
root.oninput=e=>{
 if(e.target.id==='volume')music?.setVolume(e.target.valueAsNumber/100);
 if(e.target.id==='seed')changeOpeningSeed(e.target.value);
 if(e.target.id==='classicName')player=e.target.value
};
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
 const origin=f.action&&!cancel?liftOrigin(f.el):null;
 f.el.style.removeProperty('translate');
 if(!f.moved&&!cancel)return;
 blockClick=true;
 if(cancel||!f.action)return;
 if(f.action==='peek'&&!f.back.canPeek)return tableHint(root.querySelector('.rack'),'lookHint','noPeek');
 if(!f.back.canDraw)return;
 raised=f.index;act(f.action+':'+f.index);
 lift(origin)
}
function liftOrigin(back){
 if(prefs.reduce||!back)return null;
 const r=back.getBoundingClientRect();
 return {x:r.left+r.width/2,y:r.top+r.height/2,w:back.offsetWidth,tilt:back.style.getPropertyValue('--tilt'),
  image:back.firstElementChild.cloneNode(true)}
}
function lift(origin){
 if(prefs.reduce)return;
 const stage=root.querySelector('.stage');
 if(!stage)return;
 // A small back leaves the selected seat below the other backs. The large
 // face and its gesture targets are already at their final position.
 if(origin){
  const ghost=origin.image,r=stage.getBoundingClientRect();
  const dx=origin.x-r.x,dy=origin.y-r.y;
  ghost.classList.add('liftBack');ghost.setAttribute('aria-hidden','true');
  ghost.style.width=origin.w+'px';
  stage.before(ghost);
  const pose=(x,y,angle,k)=>'translate(-50%,-50%) translate('+x+'px,'+y+'px) rotate('+angle+') scale('+k+')';
  ghost.style.left=stage.offsetLeft+'px';ghost.style.top=stage.offsetTop+'px';
  ghost.animate([
   {transform:pose(dx,dy,origin.tilt,1),opacity:1},
   {transform:pose(dx*.91,dy*.68,'-8deg',.78),opacity:1,offset:.36},
   {transform:pose(0,0,'0deg',.48),opacity:0}
  ],{duration:330,easing:'cubic-bezier(.28,.1,.3,1)'}).onfinish=()=>ghost.remove()
 }
 stage.querySelector('.tarot').animate([{opacity:.43},{opacity:1}],{duration:origin?330:180,easing:'ease-out'})
}
const arrowKeys=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
const quadrant=a=>((Math.round(a/90)%4)+4)%4;
function orient(el,a){el.style.setProperty('--angle',a+'deg')}
let turning=null;
function finishTurn(){
 if(!turning)return;
 const {el,d,id,from}=turning;turning=null;
 if(!el.isConnected)return;
 const win=el.querySelector('.window');
 orient(el,(d??0)*90);el.style.setProperty('--facing',(d??0)*90+'deg');
 if(from===d){cardCanvas?.resume(win);return}
 if(canvasOnly&&(from??0)===(d??0))cardCanvas?.resume(win);
 else if(cardCanvas)cardCanvas.replace(win,picture(id,d),((from??0)-(d??0))*90,prefs.reduce);
 else win.innerHTML=picture(id,d);
 el.querySelector('.reading').setAttribute?.('data-dir',d??0);
 el.querySelector('.caption').textContent=faceLabel(id,d);
}
// Commit the choice in place. Only the paper and its printed face wait for the snap.
function showTurnChoice(id,d){
 const gesture=root.querySelector('.gesture'),expanded=gesture.querySelector('details')?.open;
 root.querySelector('.terms').innerHTML=cardInfo(id,d);
 const primary=root.querySelector('[data-a="auto"]');
 if(primary&&page==='card')primary.textContent=t(handAction(id).label);
 if(R.isHarbor(s))root.querySelector('.decision p').textContent=sceneLine(id,d);
 gesture.innerHTML=directionInfo(id,d);
 if(expanded){
  gesture.querySelector('details').open=true;
  gesture.parentElement.scrollTop=0
 }
 const body=root.querySelector('.noteBody');
 body.scrollTop=0;watchNotes();
 for(const button of root.querySelectorAll('.turns button')){
  const active=button.dataset.a==='dir:'+d;
  button.classList.toggle('on',active);button.setAttribute('aria-pressed',active)
 }
 const thumb=root.querySelector('.hand.on');
 if(thumb&&page==='card')thumb.innerHTML=handContent(id,d)
}
function settleTurn(h,d){
 const {el,id,a}=h;
 el.classList.remove('gripped');
 if(d===undefined)delete dirs[id];else dirs[id]=d;
 const target=d??0;
 const diff=((target*90-a)%360+540)%360-180;
 const changed=h.dir!==d;
 const task=turning={el,id,d,from:h.dir};
 if(changed){
  cardPainter?.prepare(id,d);
  showTurnChoice(id,d)
 }
 if(!prefs.reduce)cardCanvas?.freeze(el.querySelector('.window'));
 if(prefs.reduce){finishTurn();return}
 const start=performance.now();
 function tween(now){
  if(turning!==task||!el.isConnected)return;
  const duration=h.pointer!=null?205:diff===0?1:Math.abs(diff)>90?640:465;
  const p=Math.min(1,Math.max(0,(now-start)/duration));
  orient(el,a+diff*(h.pointer!=null?1-(1-p)**3:p*p*(3-2*p)));
  if(p<1){requestAnimationFrame(tween);return}
  finishTurn();
 }
 requestAnimationFrame(tween)
}
function hit(x,y){
 const el=document.elementFromPoint(x,y)?.closest('.slots button');
 if(!el||el.disabled)return null;
 const i=+el.dataset.a.split(':')[1];
 if(!hold.slots[i])return {el,i,type:'place'};
 if(hold.options[i].renew.allowed)return {el,i,type:'renew'};
 if(hold.options[i].retire.allowed)return {el,i,type:'inspect'};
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
 if(!h.moved)return;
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
 if(!e.isPrimary||e.button!==0||hold||fanDrag||tap)return;
 blockClick=false;tap=null;
 if(e.pointerType==='touch'){
  const el=e.target.closest('button:enabled');
  if(el)tap={pointer:e.pointerId,el,x:e.clientX,y:e.clientY}
 }
 if(show||viewingHarbor()||e.target.closest('.portSwitch'))return;
 finishTurn();
 const back=e.target.closest('.fan:not([inert]) button:enabled');
 if(back){
  const index=+back.dataset.a.split(':')[1];
  const hint=document.createElement('div');hint.className='intent';hint.hidden=true;root.append(hint);
  fanDrag={pointer:e.pointerId,el:back,index,back:tableBacks()[index],x:e.clientX,y:e.clientY,height:back.offsetHeight,hint};
  back.setPointerCapture(e.pointerId);return
 }
 const grip=e.target.closest('.corner,.push');if(!grip)return;
 e.preventDefault();
 const el=grip.closest('.tarot'),r=el.getBoundingClientRect();
 const id=page==='peek'?R.drawView(s).peek.card:sel;
 const cx=r.x+r.width/2,cy=r.y+r.height/2;
 const push=grip.classList.contains('push');
 hold={el,id,dir:dirs[id],push,cx,cy,w:r.width,h:r.height,pointer:e.pointerId,x:e.clientX,y:e.clientY,
  a:parseFloat(el.style.getPropertyValue('--angle')),last:Math.atan2(e.clientY-cy,e.clientX-cx)};
 grip.setPointerCapture(e.pointerId);el.classList.add('gripped');blockClick=true;
 cardCanvas?.freeze(el.querySelector('.window'));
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
  if(dest?.type==='renew'||dest?.type==='inspect'){
   if(!h.hint){
    h.hint=document.createElement('div');h.hint.className='renewCost';h.hint.role='status';
    root.append(h.hint)
   }
   const seasonEnd=dest.type==='renew'&&!R.isHarbor(s)&&h.slots[dest.i].end>=s.deadline;
   h.hint.textContent=dest.type==='renew'?spendDay(h.id)+(seasonEnd?' · '+t('classicLateDrag'):''):t('askReplace')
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
   warn(h.slots[i]?.placed===s.day?t(hard()?'committedCard':'r_DRAFT'):projectReason(h.options[i],'renew'))
  }
  cancelGrip();return
 }
 h.hint?.remove();
 hold=null;
 if(!h.push){
  const d=quadrant(h.a);settleTurn(h,d===0&&h.dir===undefined&&Math.abs(h.a)<45?undefined:d);return
 }
 const {i,type}=dest,action={type,slot:i,card:h.id};
 if(type==='inspect'){
  root.classList.remove('dragging');slot=i;page='project';render();return
 }
 if(type==='place')action.dir=h.dir??0;
 plan(action,true)
};
root.onpointercancel=e=>{
 if(tap?.pointer===e.pointerId){tap=null;blockClick=true}
 finishFan(e,true);if(hold?.pointer===e.pointerId)cancelGrip()
};
root.onlostpointercapture=e=>{if(tap?.pointer===e.pointerId)tap=null;finishFan(e,true);if(hold?.pointer===e.pointerId)cancelGrip()};
window.addEventListener('blur',()=>{tap=null;finishFan(null,true);cancelGrip()});
// Menu keys move focus. Only dedicated table commands act immediately.
const slotKeys=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus','Equal'];
const slotLabels=['1','2','3','4','5','6','7','8','9','0','-','='];
const handKeys='qwe';
const tableKeys={calendar:'D',end:'F',preview:'P',undo:'Z',undoRetire:'Z'};
const setupKeys={1:'difficulty:easy',2:'difficulty:medium',3:'difficulty:hard',u:'mode:campaign',i:'mode:single',c:'customize'};
// Shared settings keep their keys even where the language and music rows are absent.
const settingsKeys={
 quickPlay:'Q',skip:'K',reduce:'R',muted:'M',music:'B',
 'lang:zh':'1','lang:en':'2','lang:ja':'3','speed:0.5':'4','speed:1':'5','speed:2':'6','speed:4':'7',
 save:'V',export:'E',restartConfirm:'T',leave:'W'
};
const tableActions=new Map(),menuKeys=new Map();
let keyboardNavigation=false;
function keyboardEligible(el){
 return !!el&&el.isConnected&&!el.matches(':disabled,[inert],[inert] *')&&
  !!el.getClientRects().length&&getComputedStyle(el).visibility==='visible'
}
function keyButton(action){return [...root.querySelectorAll('[data-a="'+action+'"]')].find(keyboardEligible)}
function keyButtons(selector){return [...root.querySelectorAll(selector)].filter(keyboardEligible)}
function keyboardPrimary(){
 if(show)return keyButton('finish');
 const first=(...actions)=>actions.map(keyButton).find(Boolean);
 switch(page){
 case 'setup':return first('setupNext');
 case 'route':return first(fromSeason?'start':'deck');
 case 'deck':return first('start');
 case 'openingConfirm':return first('confirmOpening');
 case 'result':case 'weekly':case 'winterCoda':return first('continue');
 case 'supply':return first('keep');
 case 'end':return first('seasonNext'); // Never auto-restart or choose free play.
 case 'register':return first('anon');
 case 'intro':return first('start');
 case 'settings':return first('quickPlay','back');
 case 'tutorial':case 'calendar':case 'preview':case 'setupBook':case 'about':return first('back');
 case 'draw':return first('flip:'+raised)||keyButtons('.fan button')[0];
 case 'peek':return first('flip:'+R.drawView(s).peek.index);
 case 'card':return first('auto','back');
 case 'project':return first('renew','replace','back'); // Review stays explicit; never retire by default.
 case '':return !s?first('demo','play'):root.classList.contains('awaitingHand')?null:keyButtons('.rack .hand')[0]||keyButtons('.fan button')[0]||first('end');
 default:return null
 }
}
// Special actions and automatically assigned controls must never share a label.
// The same live controls supply both the hint and the keyboard action.
const markedKeys=new Set();
function markKey(el,key,hint=key){
 el.setAttribute('aria-keyshortcuts',key);
 el.dataset.hotkey=hint;
 markedKeys.add(el)
}
function decorateKeyboard(scope,list,reserved){
 const table=scope===root&&!show&&s?.phase==='plan'&&(!page||tabletop());
 const map={settings:'S',about:'A',load:'O'};
 if(scope.matches('.paper.settings')){
  Object.assign(map,settingsKeys);
  for(const key of Object.values(settingsKeys))reserved.add(key.toLowerCase())
 }
 if(scope.matches('.paper.setup')){
  for(const [key,a] of Object.entries(setupKeys))map[a]=key.toUpperCase();
  // Include locked choices in the order, but never bind a disabled button.
  scope.querySelectorAll('[data-a^="season:"]').forEach((el,i)=>map[el.dataset.a]='QWER'[i]);
  for(const key of [...'qwer',...Object.keys(setupKeys)])reserved.add(key)
 }
 if(table){
  Object.assign(map,tableKeys);
  for(const key of [...slotLabels,...handKeys,...Object.values(tableKeys),'h','t','v'])reserved.add(key.toLowerCase());
  const pick=scope.querySelector('.pickGuide');
  if(pick&&scope.querySelector('.fan button:enabled'))markKey(pick,'ArrowLeft ArrowRight','← →');
  // A played card leaves a hole, not a new position for its neighbours.
  scope.querySelectorAll('.rack > *').forEach((el,i)=>{
   if(el.matches('.hand'))map[el.dataset.a]=handKeys[i].toUpperCase()
  });
  if(page==='draw'||page==='peek'){
   const i=page==='peek'?R.drawView(s).peek.index:raised;
   map['flip:'+i]='T';
   if(page==='draw')map['peek:'+i]='V'
  }
 }
 const native=scope.matches('dialog');
 for(const el of list){
  const a=el.dataset.a||'';
  if(el.dataset.hotkey)continue; // The initial language screen owns its 1/2/3.
  if(native){
   if(a==='letterBack'||a==='exportBack')markKey(el,'Escape','Esc');
   continue
  }
  if(el.matches('.languagePick'))markKey(el,'L');
  else if(el.dataset.openingKey)markKey(el,el.dataset.openingKey+' C');
  else if(a==='demo'||a==='play')markKey(el,a==='demo'?'U':'I');
  else if(a==='menuView'||a==='harborView')markKey(el,viewingHarbor()||root.querySelector('.openingMenu[hidden]')?'H Escape':'H','H');
  else if(['back','return','cancelOpening','cancelOpeningConfirm'].includes(a))markKey(el,'Escape','Esc');
  else if(['setupNext','confirmOpening','start','keep','continue','finish','seasonNext'].includes(a))markKey(el,'Enter');
  else if(table&&a.startsWith('slot:'))markKey(el,slotLabels[+a.slice(5)]);
  else if(table&&a.startsWith('dir:'))markKey(el,arrowKeys[+a.slice(4)],arrows[+a.slice(4)]);
  else if(map[a]){
   markKey(el,map[a]);
   if(table&&a!=='end'&&a!=='settings')tableActions.set(map[a].toLowerCase(),el)
  }
 }
}
// All other actionable controls share the active layer's key registry.
const focusAlphabet="1234567890qwertyuiopasdfghjklzxcvbnm-=[];,/'";
const fieldSelector='input:not([type=hidden]),select,textarea,[contenteditable="true"]';
const focusSelector='button,a[href],summary,'+fieldSelector;
const nativePanel='dialog[open]:not(.fastLocator)';
const fastDirect=new Map();
let fastTarget=null,fastLocator=null,directScope,locatorKey='',prefix=false;
function fastScope(){
 return [...document.body.querySelectorAll(nativePanel)].at(-1)||(page&&!tabletop()?root.querySelector('.paper.'+page):null)||root
}
function focusVisible(el){
 for(let parent=el.parentElement;parent;parent=parent.parentElement)if(parent.matches('details:not([open])')&&el!==parent.querySelector(':scope > summary'))return false;
 return keyboardEligible(el)&&el.tabIndex>=0
}
function fastCandidates(scope){
 return [...scope.querySelectorAll(focusSelector)].filter(el=>focusVisible(el)&&
  !el.matches('input[type="file"],[aria-disabled="true"],.awaitingHand [data-a="end"]')&&
  (!show||/^(rate:|finish$|muted$)/.test(el.dataset.a||'')))
}
function focusText(el){return (el.getAttribute('aria-label')||el.innerText||el.labels?.[0]?.innerText||el.title||el.placeholder||el.id||el.tagName).trim().replace(/\s+/g,' ').slice(0,80)}
function closeFastLocator(){
 if(!fastLocator)return;
 const {panel,origin}=fastLocator;
 fastLocator=null;prefix=false;
 panel.close();panel.remove();
 // Native dialogs return focus themselves unless a redraw replaced the opener.
 if(document.activeElement===document.body){
  const target=origin?.isConnected?origin:origin?.dataset?.a&&keyButton(origin.dataset.a);
  if(keyboardEligible(target))target.focus({preventScroll:true});
  else keyboardPrimary()?.focus({preventScroll:true})
 }
}
function decorateFastFocus(){
 keyChanges?.takeRecords();
 prefix=false;
 if(!fastTarget?.isConnected)fastTarget=null;
 for(const el of markedKeys){
  el.removeAttribute('data-hotkey');
  if(!el.matches('.openingView,.portSwitch'))el.removeAttribute('aria-keyshortcuts')
 }
 markedKeys.clear();tableActions.clear();menuKeys.clear();
 for(const el of fastDirect.values()){
  el.removeAttribute('aria-keyshortcuts');
  el.removeAttribute('data-fast-key');
  if(el.parentElement?.matches('.fieldKey'))el.parentElement.removeAttribute('data-field-key')
 }
 fastDirect.clear();
 const scope=directScope=fastScope();
 if(scope.matches('.languagePanel')||scope===root&&choosingLanguage){
  for(const el of fastCandidates(scope))if(el.dataset.hotkey)menuKeys.set(el.dataset.hotkey,el);
  if(fastLocator)drawFastLocator(scope);
  return
 }
 const reserved=new Set('sl');
 if(scope===root&&!s)for(const k of 'uih')reserved.add(k);
 if(scope.matches('.paper.deck')&&!R.isHarbor(cfg))for(const k of openingKeys+'c')reserved.add(k);
 const list=fastCandidates(scope);
 decorateKeyboard(scope,list,reserved);
 if(viewingHarbor())return;
 const register=(el,k)=>{
  fastDirect.set(k,el);
  el.dataset.fastKey=k.toUpperCase();
  el.setAttribute('aria-keyshortcuts',el.dataset.fastKey.split('').join(' '));
  if(el.matches(fieldSelector)){
   // Replaced inputs have no ::before. Keep the hint on their box, outside the editable value.
   if(!el.parentElement.matches('.fieldKey')){
    const field=document.createElement('span');field.className='fieldKey';
    el.before(field);field.append(el)
   }
   el.parentElement.dataset.fieldKey=el.dataset.fastKey
  }
 };
 const footer=scope.lastElementChild;
 const front=[],rest=[],nested=[];
 const settings=scope.matches('.paper.settings');
 const help=settings?[...scope.querySelectorAll(':scope > .controls > summary')]:[];
 // Bind backs by original seat, never by the shrinking draw pile.
 const seatKeys='ryuiojkbnm';
 if(scope===root&&root.querySelector('.fan'))for(const k of seatKeys)reserved.add(k);
 for(const el of list){
  if(el.hasAttribute('data-hotkey')){
   const key=el.dataset.hotkey.toLowerCase();
   if(key.length===1){
    reserved.add(key);
    if(!tableActions.has(key)&&!el.matches('[data-a^="slot:"],[data-a^="dir:"],[data-a="harborView"]'))
     menuKeys.set(key,el)
   }
   if(settings&&el.matches('[data-a^="lang:"].on'))menuKeys.set('l',el);
   continue
  }
  const fixed=settings&&(el.id==='volume'?'n':help.includes(el)?'cg'[help.indexOf(el)]:null);
  if(fixed){reserved.add(fixed);register(el,fixed);continue}
  if(el.matches('.fan [data-seat]')){register(el,seatKeys[+el.dataset.seat]);continue}
  if((scope===root&&el.closest('header,footer'))||
     (footer?.matches('.row,.setupFoot,.openingStatus,.languageNext')&&footer.contains(el))||
     (page==='result'&&['continue','replayDay'].includes(el.dataset.a)))front.push(el);
  else if(el.closest('details')&&!el.matches('summary')||el.matches('details details > summary'))nested.push(el);
  else rest.push(el)
 }
 const keys=[...focusAlphabet].filter(k=>!reserved.has(k));
 // Expanded catalogues can contain more entries than printable keys.
 for(const k of focusAlphabet)keys.push('.'+k);
 [...front,...rest,...nested].slice(0,keys.length).forEach((el,i)=>register(el,keys[i]));
 keyChanges?.takeRecords();
 if(fastLocator)drawFastLocator(scope)
}
function drawFastLocator(scope){
 // Read the current controls' bindings, including original berth and hand positions.
 const choices=fastCandidates(scope).filter(el=>el.dataset.hotkey||el.dataset.fastKey);
 if(!choices.length){closeFastLocator();return}
 // Keep the modal outside the table's gesture handlers and innerHTML redraws.
 // Its native backdrop also covers an already open language, letter or file dialog.
 if(!fastLocator){
  const panel=document.createElement('dialog');panel.className='fastLocator';
  panel.oncancel=e=>{e.preventDefault();closeFastLocator()};
  panel.onclick=e=>{
   const item=e.target.closest('button');
   if(item)chooseFastTarget(fastLocator.choices[+item.dataset.index])
  };
  fastLocator={panel,origin:document.activeElement};
  document.body.append(panel)
 }
 const {panel}=fastLocator;
 const title=t('focusHelp');
 const scroll=panel.querySelector('ol')?.scrollTop||0;
 const focused=fastLocator.choices?.[document.activeElement.dataset?.index];
 panel.setAttribute('aria-label',title);
 panel.innerHTML='<div tabindex="-1" autofocus>'+esc(title)+'<small>'+esc(t('focusChoose'))+'</small></div><ol>'+
  choices.map((el,i)=>'<li><button data-index="'+i+'"><kbd>'+esc(el.dataset.hotkey||el.dataset.fastKey)+'</kbd><span>'+
   esc(focusText(el))+'</span></button></li>').join('')+'</ol>';
 Object.assign(fastLocator,{scope,choices});
 if(!panel.open)panel.showModal();
 const list=panel.querySelector('ol');list.scrollTop=scroll;
 if(focused)list.querySelectorAll('button')[choices.indexOf(focused)]?.focus({preventScroll:true})
}
function chooseFastTarget(el){
 if(!el)return;
 const {scope}=fastLocator;
 if(scope!==fastScope()||!scope.contains(el)||!focusVisible(el)){drawFastLocator(fastScope());return}
 closeFastLocator();fastFocus(el)
}
function fastFocus(el){
 if(!focusVisible(el))return;
 // A stationary mouse can still match :hover after the keyboard moves focus.
 document.body.toggleAttribute('data-menu-keys',true);
 el.focus({preventScroll:true});
 el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 fastTarget=el
}
for(const type of ['pointermove','pointerdown'])document.addEventListener(type,()=>{
 document.body.removeAttribute('data-menu-keys')
},{capture:true,passive:true});
function focusCode(key){
 // Only overflow items on a long list need two successive characters.
 const previous=prefix;prefix=false;
 if(key.length!==1)return key;
 if(previous)return '.'+key;
 if(key==='.'&&fastDirect.has('.1'))prefix=true;
 return key
}
const inField=e=>e.target.matches?.('input,textarea,select,[contenteditable],[contenteditable] *');
const composing=e=>e.isComposing||e.keyCode===229;
function moveMenuFocus(scope,key){
 // Leave typing and slider adjustments to native controls. They remain
 // reachable by Tab, their own key and F2.
 const items=fastCandidates(scope).filter(el=>!el.matches(fieldSelector));
 if(!items.length)return;
 const current=document.activeElement;
 if(!items.includes(current)){
  fastFocus(items.find(el=>el.dataset.a==='demo')||items[0]);return
 }
 const from=current.getBoundingClientRect();
 const horizontal=key==='ArrowLeft'||key==='ArrowRight';
 const step=key==='ArrowLeft'||key==='ArrowUp'?-1:1;
 function nearest(across){
  let best,score=Infinity;
  for(const el of items){
   if(el===current)continue;
   const box=el.getBoundingClientRect();
   const sameRow=Math.min(from.bottom,box.bottom)-Math.max(from.top,box.top)>Math.min(from.height,box.height)*.3;
   if(sameRow!==across)continue;
   const dx=box.left+box.width/2-from.left-from.width/2,dy=box.top+box.height/2-from.top-from.height/2;
   if(step*(across?dx:dy)<=0)continue;
   const gapX=Math.max(0,box.left-from.right,from.left-box.right);
   const gapY=Math.max(0,box.top-from.bottom,from.top-box.bottom);
   // Prefer the next row in the same column, even when widths differ.
   const distance=across?gapX+Math.abs(dy):gapY+gapX*.8+Math.abs(dx)*.2;
   if(distance<score){best=el;score=distance}
  }
  return best
 }
 // Left/right in a single column also walk up/down. For a single row
 // (language choices), up/down can likewise move to an adjacent item.
 const next=nearest(horizontal)||nearest(!horizontal);
 if(next)fastFocus(next)
}
function handleFastFocus(e){
 const modified=e.ctrlKey||e.metaKey||e.altKey||e.shiftKey,k=e.key.toLowerCase();
 const consume=()=>{e.preventDefault();e.stopImmediatePropagation();keyboardNavigation=true};
 if(!inField(e)&&(modified||composing(e))&&['Enter',' '].includes(e.key)){consume();return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 // F, arrows and Space in the locator must never reach the table.
 if(fastLocator){
  consume();
  if(composing(e)||e.repeat)return;
  if(!modified&&['Escape','F2'].includes(e.key)){closeFastLocator();return}
  const {panel,choices}=fastLocator,list=panel.querySelector('ol');
  if(e.key==='Tab'){
   const items=[...list.querySelectorAll('button')],i=items.indexOf(document.activeElement);
   items[(i<0?(e.shiftKey?items.length-1:0):i+(e.shiftKey?-1:1)+items.length)%items.length].focus();return
  }
  if(!modified&&['Enter',' '].includes(e.key)&&list.contains(document.activeElement)){
   chooseFastTarget(choices[+document.activeElement.dataset.index]);return
  }
  if(modified)return;
  const code=focusCode(k);
  const el=choices.find(el=>(el.dataset.fastKey||el.getAttribute('aria-keyshortcuts').split(' ')[0]).toLowerCase()===code);
  if(el){chooseFastTarget(el);locatorKey=k;return}
  if(['PageUp','PageDown','ArrowUp','ArrowDown'].includes(e.key))
   list.scrollBy(0,(e.key.endsWith('Down')?1:-1)*(e.key.startsWith('Page')?list.clientHeight*.9:60));
  return
 }
 if(e.defaultPrevented||composing(e))return;
 if(e.key==='Tab')document.body.toggleAttribute('data-menu-keys',true);
 if(e.key===' '&&!inField(e)){consume();return}
 // A held key must not activate a new view or type into a newly focused field.
 if(!e.repeat)locatorKey='';
 if(e.repeat&&(locatorKey===k||['Escape','F2'].includes(e.key)||!inField(e)&&['Enter',' '].includes(e.key))){consume();return}
 if(modified||fanDrag||hold||tap||viewingHarbor())return;
 if(e.key==='F2'){consume();if(!e.repeat)drawFastLocator(fastScope());return}
 if(inField(e))return;
 const scope=fastScope();
 if(arrowKeys.includes(e.key)&&(scope!==root||!s||show)&&
    !(scope.matches('.paper.deck')&&!R.isHarbor(cfg))){
  consume();if(!e.repeat)moveMenuFocus(scope,e.key);return
 }
 const code=e.repeat?'':focusCode(k);
 if(prefix||code.length===2&&code.startsWith('.')&&!fastDirect.has(code)){consume();return}
 const target=menuKeys.get(code)||fastDirect.get(code);
 if(target&&scope.contains(target)&&focusVisible(target)){
  consume();locatorKey=k;
  fastFocus(target);
  return
 }
 // Confirm the current focus once. The classic opening grid retains its
 // separate pick key and the existing start confirmation.
 if(e.key==='Enter'&&fastTarget===document.activeElement&&scope.contains(fastTarget)&&focusVisible(fastTarget)){
  const el=fastTarget;
  if(el.matches('[data-opening-key]')||page==='deck'&&!R.isHarbor(cfg)&&el.dataset.a==='start')return;
  if(!el.matches('button,a,summary'))return;
  consume();fastTarget=null;
  if(el.matches('button[data-a]')&&!el.closest('dialog'))activateButton(el,e);
  else el.click()
 }
}
// An opened native dialog owns the labels until it closes, even if its
// buttons have their own click handler rather than a data-a action.
function syncFocusScope(){if(fastScope()!==directScope)decorateFastFocus()}
root.addEventListener('harborFocusScope',syncFocusScope);
// In-place changes (for example a new direction summary) need the same
// registration as a full redraw. Ignore new illustrations and text nodes.
const keyChanges=typeof MutationObserver==='undefined'?null:new MutationObserver(changes=>{
 const controls=node=>node.matches?.(focusSelector)||node.querySelector?.(focusSelector);
 if(changes.some(m=>m.type==='attributes'?controls(m.target):
  [...m.addedNodes,...m.removedNodes].some(controls)))decorateFastFocus()
});
keyChanges?.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','hidden','inert','open']});
// The introductory deal reveals the rack without rebuilding the table.
if(keyChanges)new MutationObserver(changes=>{
 if(changes.some(change=>change.oldValue?.split(' ').includes('awaitingHand'))&&!root.classList.contains('awaitingHand'))decorateFastFocus()
}).observe(root,{attributes:true,attributeFilter:['class'],attributeOldValue:true});
document.addEventListener('focusin',e=>{
 if(e.target!==fastTarget)fastTarget=null;
 if(directScope?.matches?.('dialog')||e.target.closest?.(nativePanel))syncFocusScope()
},true);
document.addEventListener('close',syncFocusScope,true);
document.addEventListener('toggle',e=>{
 if(e.target.matches?.('details')&&(!keyChanges||!root.contains(e.target)))decorateFastFocus();
 else if(e.target.matches?.('dialog'))syncFocusScope()
},true);
// Ignore a pending pointer gesture or programmatic click aimed beneath F2.
for(const type of ['pointerdown','pointerup','click'])document.addEventListener(type,e=>{
 const panel=fastLocator?.panel||document.body.querySelector(nativePanel);
 if(panel&&!panel.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}
},true);
document.addEventListener('keydown',handleFastFocus,true);
function pressKeyboard(el,e){
 if(!keyboardEligible(el))return false;
 e.preventDefault();keyboardNavigation=true;
 // Keep native click handling for Tab users; mapped keys use the ordinary action path.
 const previous=page;
 activateButton(el,e);
 if(previous==='about'&&page!=='about')return true;
 const next=keyboardPrimary();
 if(next&&document.activeElement!==next)next.focus({preventScroll:true});
 return true
}
function pressAction(action,e){return pressKeyboard(keyButton(action),e)}
function fanStep(offset,e){
 const available=keyButtons('.fan button');
 if(!available.length)return false;
 const at=available.findIndex(el=>el.getAttribute('aria-pressed')==='true');
 const next=at<0?available[offset<0?available.length-1:0]:available[(at+offset+available.length)%available.length];
 return pressKeyboard(next,e)
}
root.addEventListener('pointerdown',()=>{keyboardNavigation=false;fastTarget=null;prefix=false});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||composing(e)||inField(e)||choosingLanguage||fastLocator||document.body.querySelector?.(nativePanel))return;
 if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 if(e.repeat&&['Enter',' '].includes(e.key)){e.preventDefault();return}
 const hide=e.key.toLowerCase()==='h'&&!e.repeat;
 if(viewingHarbor()){
  if(e.key==='Escape'||hide){e.preventDefault();toggleHarborView()}
  return
 }
 if(tap&&e.key==='Escape'){tap=null;blockClick=true}
 if(!s&&!page&&e.key==='Escape'&&root.querySelector('.openingMenu[hidden]')){
  e.preventDefault();toggleOpeningMenu();return
 }
 if(fanDrag){if(e.key==='Escape')finishFan(null,true);e.preventDefault();return}
 if(hold){if(e.key==='Escape')cancelGrip();e.preventDefault();return}
 if(page==='peek'&&e.key==='Escape'){e.preventDefault();act('return');return}
 if(e.repeat&&!(page==='deck'&&!R.isHarbor(cfg)&&arrowKeys.includes(e.key))){if(['peek','card','draw'].includes(page)&&arrowKeys.includes(e.key))e.preventDefault();return}
 keyboardNavigation=true;
 const k=e.key.toLowerCase();
 if(hide&&canViewHarbor()){e.preventDefault();toggleHarborView();return}
 if(page==='openingConfirm'&&(e.key==='Escape'||e.key==='Enter'&&!e.target.closest?.('.languagePick'))){
  e.preventDefault();
  const cancel=e.key==='Escape'||document.activeElement?.dataset?.a==='cancelOpeningConfirm';
  act(cancel?'cancelOpeningConfirm':'confirmOpening',e.isTrusted);return
 }
 if(e.key==='Escape'){
  if(page==='deck'&&outgoing){e.preventDefault();act('cancelOpening',e.isTrusted);return}
  if(pressAction(page==='setup'?'home':'back',e))return;
 }
 if(show){
  if(e.key==='Enter'&&!e.target.closest?.('button,a,summary'))pressAction('finish',e);
  return
 }
 if(tableActions.has(k)){pressKeyboard(tableActions.get(k),e);return}
 // Catalogue shortcuts apply only to the fixed twenty-card opening grid.
 if(page==='deck'&&!R.isHarbor(cfg)){
  const index=openingKeys.indexOf(k);
  if(k.length===1&&index>=0){
   const el=keyButton('toggle:'+D.CARDS[index].id);
   if(el){e.preventDefault();el.focus();return}
  }
  const cardFocus=document.activeElement?.closest?.('.openingGrid button');
  if(arrowKeys.includes(e.key)){
   const cards=keyButtons('.openingGrid button'),i=cards.indexOf(cardFocus);
   if(cards.length){
    e.preventDefault();
    if(i<0){cards[0].focus();return}
    // The actual first row determines the column count at this viewport.
    const columns=cards.filter(el=>el.offsetTop===cards[0].offsetTop).length||1;
    const column=i%columns,rowStart=i-column;
    let next=i;
    if(e.key==='ArrowLeft'&&column>0)next=i-1;
    if(e.key==='ArrowRight'&&column<columns-1&&i+1<cards.length)next=i+1;
    if(e.key==='ArrowUp'&&rowStart>0)next=i-columns;
    if(e.key==='ArrowDown'&&rowStart+columns<cards.length)next=Math.min(i+columns,cards.length-1);
    cards[next].focus();return
   }
  }
  if(k==='c'&&keyboardEligible(cardFocus)){
   e.preventDefault();const action=cardFocus.dataset.a;
   activateButton(cardFocus,e);keyButton(action)?.focus();return
  }
  if(e.key==='Enter'&&(cardFocus||document.activeElement?.dataset?.a==='start'||!e.target.closest?.('button,a,summary'))){
   e.preventDefault();
   if(!keyButton('start'))return;
   const body=root.querySelector('.paper.deck .sheetBody');
   openingConfirmView={action:document.activeElement?.dataset?.a||'',scroll:body.scrollTop,
    open:[...body.querySelectorAll('details')].map(el=>el.open)};
   page='openingConfirm';render();keyButton('confirmOpening')?.focus();return
  }
 }
 if(s?.phase==='plan'&&(!page||tabletop())){
  const i=e.code?slotKeys.indexOf(e.code):slotLabels.indexOf(k);
  if(i>=0&&page!=='peek'){pressAction('slot:'+i,e);return}
  if(R.isHarbor(s)&&(!page||page==='draw')){
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){fanStep(e.key==='ArrowLeft'?-1:1,e);return}
   if(e.key==='Enter'&&e.target.dataset?.a==='raise:'+raised&&pressAction('flip:'+raised,e))return
  }
 }
 if(['peek','card'].includes(page)&&arrowKeys.includes(e.key)){
  pressAction('dir:'+arrowKeys.indexOf(e.key),e);return
 }
 // With no button focused, only an explicit Enter action may be the default.
 if(e.key==='Enter'&&!e.target.closest?.('button,a,summary')){
  const primary=keyboardPrimary();
  if(primary?.dataset.hotkey==='Enter')pressKeyboard(primary,e)
 }
});
window.onresize=()=>{paintSetupPort();paint(performance.now());root.querySelector('.noteBody')?.onscroll?.()};
window.addEventListener('pagehide',()=>{fx?.stop();releaseOpeningImages()});
if(canvasOnly)document.documentElement.classList.add('programArt');
// Before play only the selected ruleset exists. Never invent a planning turn or an offer.
const cardPainter=cardCanvas?.mount(document,{edition:canvasOnly?'quote':'full',
 backOf:id=>R.backFor(s??{ruleset:cfg?.ruleset||'standard'},id).tag,reduced:()=>prefs.reduce});
// Opening controls can still be hidden during the first font load.
globalThis.HarborFonts?.onChange(()=>{decorateFastFocus();paint(performance.now())});
if(demo)beginSetup('standard');
else if(full&&['#dock-trial','#dock-deal'].includes(location.hash)){
 const trial=R.harborCards.length===37?{seed:'6',index:0}:{seed:'3',index:2};
 cfg={season:3,campaign:true,difficulty:'easy',ruleset:'harbor',seed:trial.seed};
 route('service');start();
 if(location.hash==='#dock-deal')page='draw';
 else{
  const pick=step({type:'draw',index:trial.index});
  if(pick){sel=pick.card;page='card'}
 }
}else{
 const mode=location.search?new URLSearchParams(location.search).get('mode'):location.hash.slice(1);
 if(mode==='standard'||mode==='demo'||full&&mode==='harbor')beginSetup(mode==='harbor'?mode:'standard');
 else choosingLanguage=full
}
render()
