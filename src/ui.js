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
let s,cfg,initial,ops=[],receipts=[],plans=[],page='',player='',greetOnRoute=false,sel='',dirs={},slot,passed=false,exchange={},show,rate,fromSeason=false,toast;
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
 const {last,tally,source,reaction,line,key}=HarborStory.classicMemo(s,prefs.lang);
 const action=last&&(copy(last.card).titles?.[last.dir]||card(last.card).variants[last.dir].title);
 const detail=last?'　'+source+' · '+nameOf(last.card)+' '+arrows[last.dir]+' '+action:'';
 const days='D'+s.history.slice(-4)[0].day+'–'+s.history.at(-1).day;
 return '<div class="storyScene supplyScene">'+panorama('supply',key)+'<div>'+head(t('supply')+' · '+t('swap'))+
  '<p>'+[reaction,line].filter(Boolean).map(esc).join('<br>')+'</p><small>'+days+' · '+esc(tally+detail)+'</small></div></div>'
}
function story(k,p=HarborStory.page(k,s||cfg,prefs.lang)){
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
 const lines=p.lines.length===3&&(k==='victory'||k==='defeat')&&s.mode!=='endless'
  ?p.lines.map(line=>'<span class="victoryLine">'+esc(line)+'</span>').join('')
  :p.lines.map(esc).join('<br>');
 const byline=k==='classicOpening'?'':'<em>'+esc(p.speaker)+'</em>';
 return '<div class="storyScene">'+art+'<div>'+head(p.title)+byline+'<p>'+lines+'</p></div></div>'
}
const card=id=>R.cardFor(s||cfg,id);
const copy=id=>HarborLibrary.text(id,prefs.lang,show?.state||(page==='result'&&evening)||s)||card(id);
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
function resetPlan(){window.HarborCardMotion?.cancelAll();raised=-1;fanNodes=[];seats=Array.from({length:10},(_,i)=>i);plans=[];sel='';dirs={};passed=false;exchange={};page=''}
function step(op){
 const r=R.step(s,op);if(!r.ok){error(r);return}
 if(op.type==='draw'){seats.splice(op.index,1);fanNodes.splice(op.index,1)}
 // Capture the actual confirmed day before moving on. Preview, playback and undo never enter step().
 const receipt=HarborPlayLog.receipt(s,r);
 receipts.push(receipt);ops.push(op);s=r.state;return r
}
function start(){
 dealt='';
 if(fromSeason){if(!step({type:'season',config:{route:cfg.route,targets:cfg.targets}}))return}
 else {if(!R.validDeck(cfg.deck,R.isHarbor(cfg)))return warn(R.isHarbor(cfg)?t('deckMinimum'):t('deck')+' 12');
 if(!R.validTargets(cfg.targets))return warn(t('goals'));
 initial=R.clone(cfg);ops=[];receipts=[];s=R.newGame(initial)}
 resetPlan();fromSeason=false;page=s.season===3?'tutorial':''
}
function route(r){cfg.route=r;cfg.targets=R.initialTargets(r,cfg.ruleset==='harbor');cfg.deck=D.ROUTES[r].deck.slice()}
function pick(list,k){if(list.includes(k))list.splice(list.indexOf(k),1);else list.push(k)}
// Capture the paper while mounted. Only the validated plan changes the board.
function plan(a,drag=false){
 const p=R.prepare(s,[...plans,a]);
 root.classList.remove('dragging');
 if(!p.ok){error(p);if(drag)render();return}
 const motion=window.HarborCardMotion;
 const paper=root.querySelector('.stage .tarot');
 if(a.type==='retire'&&!prefs.reduce)motion?.withdraw(root.querySelectorAll('.slots button')[a.slot].querySelector('.token .tarot'));
 const source=paper&&motion&&!prefs.reduce&&a.type!=='retire'?motion.capture(paper):null;
 plans.push(a);sel='';page='';render();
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
function depleted(){return s?.phase==='end'&&s.result?.reason==='depleted'&&s.result.win===false}
function finish(){fx?.stop();show=null;page=depleted()?'end':'result';render()}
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
function settle(trusted){
 const before=R.prepareDay(s,plans);if(!before.ok)return error(before);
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
 Object.assign(show,g,playbackBeat(g,show.state),{time:0});
 for(const l of g.lines)show.state.values[l.metric]+=l.amount;
 if(!show.batches.length)show.state.values=show.record.values;
 fx?.begin(show.events,{state:show.state,rate,muted:!!prefs.muted,skip:prefs.skip,hard:hard()});
 render()
}
function supportJobs(a){
 return a.sources.map(id=>esc(nameOf(id))+' '+arrows[a.dir]).join(t('jointOr'))
}
// Fixed examples only. Use the current edition's names, never the player's hand.
function providerNote(id,dir,state){
 if(!full||dir!==0||state.difficulty!=='easy'||!R.isHarbor(state))return '';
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
function menu(){
 const games=full?go('play','fullPlay')+b('demo',t('standard')):go('demo',demo?'demoPlay':'standard');
 return '<canvas id="sea"></canvas><aside><img width="88" src="lantern.svg"><h1>'+t('title')+'</h1>'+games+
 loadButton()+b('settings',t('settings'))+b('about',t('about'))+'<small>'+versionLabel+'</small></aside>'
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
function randomDuty(state){
 return state.ruleset==='standard'&&['medium','hard'].includes(state.difficulty)
}
function endButton(count){
 if(!randomDuty(s))return go('end');
 const warning=count?t('randomCount').replace('{n}',count):'';
 return '<button class="gold duty" data-a="end" title="'+esc(count?t('randomRisk'):t('end'))+'">'+t('end')+
  (warning?'<small>'+warning+'</small>':'')+'</button>'
}
function dutyReport(record,forecast=false){
 if(!record.auto?.length||!randomDuty(s))return '';
 const rows=record.auto.map(({card:id,type,slot,dir,removed,renewed})=>{
  const label=esc(nameOf(id));
  if(type==='skip')return label+' · '+t('randomNone');
  const berth='#'+(slot+1)+' ';
  if(type==='renew')return label+' → '+berth+t('randomRenew')+' '+esc(nameOf(renewed));
  const choice=copy(id).titles?.[dir]||card(id).variants[dir].title;
  const old=type==='replace'?t('randomSwap')+' '+esc(nameOf(removed))+' → ':'';
  return berth+old+label+' '+arrows[dir]+' '+esc(choice)
 });
 return '<div class="dutyReport"><b>'+t(forecast?'randomForecast':'randomTitle')+'</b><div>'+rows.join('</div><div>')+'</div></div>'
}
function controls(){
 return '<details class="controls"><summary>'+t('controls')+'</summary>'+
  ['controlTurn','controlPlace','controlUndo','budgetHelp',...(s&&randomDuty(s)?['randomRisk']:[])].map(k=>'<p>'+t(k)+'</p>').join('')+'</details>'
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
 '<p>'+t(state.ruleset)+' · '+t(state.season)+' · D'+(retry?1:state.day)+' · '+t(state.difficulty)+' · '+t('seed')+' '+esc(state.seed)+'</p>'+
 (split?'<p>'+localText('scope')+'</p>':'')+
 (retry&&(s.won||s.result?.win)?'<p>'+localText('win')+'</p>':'')+
 (s?'<p>'+localText('replace')+'</p>':'')+
 row(b('back',t('back')),s?saveButton():'',split?b('againSeason',localText('season')):'',
 b(retry?'again':'resume',localText(retry?split?'all':'retry':'resume'),false,'gold'))
}
function options(){
 return head(t('settings'))+(quote?'':choices('lang',['zh','en','ja'],prefs.lang))+head(t('speed'))+choices('speed',[0.5,1,2,4],prefs.speed)+
 row(...['skip','reduce'].map(k=>b(k,(prefs[k]?'✓ ':'○ ')+t(k),prefs[k])))+
 soundOptions()+controls()+
 (s||settingsFrom==='setup'?'<details class="controls"><summary>'+t('setupLevel')+' · '+t((s||cfg).difficulty)+'</summary>'+levelGuide(s||cfg)+survivalGuide(globalThis.HarborSetupCopy?.describe(s||cfg,prefs.lang))+'</details>':'')+
 row(b('about',t('about')))+
 (demo?'':row(s?saveButton():'',loadButton())+'<small>'+localText('help')+'</small>')+
 (s?'<p>'+t(s.difficulty)+' · '+t(s.route)+' · '+t('seed')+' · '+esc(s.seed)+'</p>'+row(b('export',t('export')),b('restartConfirm',localText('retry')),b('leave',t('home'))):'')+go('back')
}
function setupGroup(key,label,list,value,description=''){
 const buttons=list.map(id=>'<button data-a="'+key+':'+id+'" aria-pressed="'+(value===id)+'" class="'+
  (value===id?'on':'')+'"'+(description?' aria-describedby="'+description+'"':'')+'>'+t(id)+'</button>');
 return '<div role="group" aria-label="'+t(label)+'" class="row">'+buttons.join('')+'</div>'
}
function survivalGuide(guide){
 return guide?.survival?'<p class="survival">'+esc(guide.survival)+'</p>':''
}
function levelGuide(state,guide=globalThis.HarborSetupCopy?.describe(state,prefs.lang)){
 const lines=guide?.levels?.[state.difficulty]||(!R.isHarbor(state)?[t(randomDuty(state)?'randomRisk':'skipUnused')]:[]);
 return '<ul class="levelGuide'+(randomDuty(state)?' dutyGuide':'')+'" id="levelGuide" aria-live="polite" aria-atomic="true">'+
  lines.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul>'
}
function setup(){
 const h=cfg.ruleset==='harbor',guide=globalThis.HarborSetupCopy?.describe(cfg,prefs.lang);
 return '<div class="setupRead" tabindex="0" role="region" aria-label="'+t(full?'play':demo?'demoPlay':'standard')+'"><div class="setupSide">'+head(t(full?'play':demo?'demoPlay':'standard'))+
 (full?setupGroup('ruleset','setupRules',['harbor','standard'],cfg.ruleset):'')+
 (demo?'<div class="demoGuide"><b>'+t('demoGuide')+'</b><p>'+t('demoDeck')+'</p>'+t('demoAction')+'</div>':
 setupGroup('season','setupSeason',[...(h?[3]:[]),0,1,2],cfg.season,'seasonGuide'))+
 '<p id="seasonGuide" aria-live="polite">'+esc(guide?.season||'')+'</p>'+
 (demo||cfg.season===3?'':setupGroup('mode','setupMode',['campaign','single'],cfg.campaign?'campaign':'single'))+survivalGuide(guide)+
 '</div><div class="setupLevel">'+head(t('setupLevel'))+
 setupGroup('difficulty','setupLevel',['easy','medium','hard'],cfg.difficulty,'levelGuide')+
 levelGuide(cfg,guide)+'</div></div>'+
 '<div class="setupFoot">'+row('<label for="seed">'+t('seed')+'</label>','<input id="seed" maxlength="64" value="'+esc(cfg.seed)+'">')+
 row(b('home',t('back')),loadButton(),b('settings',t('settings')),go('setupNext','next'))+'</div>'
}
function firstDeed(){
 return !demo&&!fromSeason&&cfg.ruleset==='standard'&&!prefs.deedRead
}
function signature(){
 const reg=HarborVoices.register(prefs.lang,player);
 return '<div class="signature">'+row(
  '<input id="classicName" maxlength="24" autocomplete="off" aria-label="'+reg.placeholder+'" placeholder="'+reg.placeholder+'" value="'+esc(player)+'">',
  b('anon',reg.skip),b('sign',reg.sign))+'</div>'
}
// Direct entry skips the greeting. Keep the letter accessible without
// forcing another click. Only manual saves include the signature.
let deckArrival=false;
function seasonLetter(){
 if(!deckArrival)return '';
 const p=HarborStory.page('seasonOpening',cfg,prefs.lang);
 const reg=HarborVoices.register(prefs.lang,player);
 return '<details class="arrival"><summary>'+esc(p.title)+' · '+esc(reg.speaker)+'</summary><p>'+
  [reg.line,...p.lines].map(esc).join('<br>')+'</p></details>'
}
function routePanel(){
 const opening=optionalPage('seasonOpening',{...s,...cfg});
 const scene=firstDeed()?story('classicOpening'):opening?story('seasonOpening',opening):cfg.season===0?story('route'):head(t(cfg.season));
 const reread=!demo&&!fromSeason&&cfg.ruleset==='standard'&&prefs.deedRead?
  b('deed',HarborStory.page('classicOpening',cfg,prefs.lang).title):'';
 return scene+'<div class="routeFoot">'+(firstDeed()?signature():'')+'<div class="priorities">'+
 choices('route',fromSeason&&s.season===1?[s.route]:['service','trade'],cfg.route)+head(t('goals'))+
 choices('target',cfg.ruleset==='harbor'?R.groups[cfg.route]:M,cfg.targets)+'</div>'+
 row(b(fromSeason?'back':'setup',t('back')),reread,go(fromSeason?'start':'deck',fromSeason?'next':'deck'))+'</div>'
}
function describe(id){
 const c=copy(id);
 return '<details><summary>'+c.name+'</summary><p>'+c.lore+'</p>'+card(id).variants.map((a,i)=>'<div>'+arrows[i]+' '+(c.titles?.[i]||a.title)+' · '+(cfg.difficulty==='hard'?'':onPlacement(id,i,a,cfg)+' / '+t('daily')+' '+delta(a.effect,cfg.difficulty==='medium'))+supportNote(a,cfg.difficulty)+providerNote(id,i,cfg)+'</div>').join('')+'</details>'
}
function inspect(ids){return '<details class="inspect"><summary>'+t('inspect')+'</summary>'+ids.map(describe).join('')+'</details>'}
function deckList(list,key,v){
 return '<div class="list">'+list.map(id=>b(key+':'+id,nameOf(id),v.includes(id))).join('')+'</div>'
}
function openingDeck(){
 const actions=row(b('routePanel',t('back')),go('start','play'));
 const title=head(t('deck')+' · '+cfg.deck.length+'/12');
 if(!R.isHarbor(cfg)){
  const ids=D.CARDS.map(c=>c.id);
  return title+deckList(ids,'toggle',cfg.deck)+inspect(ids)+actions
 }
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
 return '<section class="deckOptions" tabindex="0">'+t('deckAccess')+'<br>'+t('stageGuide')+
  '<h3>'+t('basicJobs')+'</h3><div class="list">'+basic.map(option).join('')+'</div>'+
  '<h3>'+t('laterJobs')+'</h3><div class="list">'+cards.filter(c=>!R.openingCard(c)).map(option).join('')+'</div>'+
  '<details class="inspect afterWin"><summary>'+t('freeJobs')+' · '+won.length+'</summary>'+won.map(c=>describe(c.id)).join('')+'</details>'+
  inspect(cards.map(c=>c.id))+'</section>'+
  '<div class="deckStatus">'+title+'<div role="status">'+t('basicJobs')+' '+selected.length+' · '+t('firstDraw')+' '+count+'</div>'+actions+'</div>'
}
function timeline(){
 const note=!R.isHarbor(s)?'':s.mode==='grace'?'graceCap':s.mode==='endless'?'freeCap':s.season===3?'crossSpring':'crossTerm';
 return (note?'<p class="termNote">'+t(note).replace('{end}',s.deadline)+'</p>':'')+
  (window.HarborTimeline?'<canvas id="timeline" role="img" aria-label="'+t('timeline')+'"></canvas>':'')
}
function depletionEnd(){
 const rec=s.history.at(-1);
 const totals=M.map(k=>'<span>'+t(k)+' <b>'+rec.values[k]+'</b></span>').join('');
 const changes=hard()?'':delta(rec.net,!easy())+'<br>'+immediate(rec.fees,rec.gains)+lines(rec.ledger);
 return story('defeat')+'<details class="closingBooks"><summary>D'+rec.day+' · '+t('result')+
  ' · '+t('money')+' 0 · '+t('stock')+' 0</summary><div class="row">'+totals+'</div>'+
  changes+dutyReport(rec)+commissionList('day')+'</details>'+
  row(retryButton(),saveButton(),b('export',t('export')),b('home',t('home')))
}
function panel(){
 const reg=HarborVoices.register(prefs.lang,player);
 switch(page){
 case 'about':return credits();
 case 'settings':return options();
 case 'setup':return setup();
 case 'register':return story('opening')+head(reg.speaker)+'<p><label for="player">'+reg.question+'</label></p>'+
 row('<input id="player" maxlength="24" autocomplete="off" placeholder="'+reg.placeholder+'">',b('anon',reg.skip),b('sign',reg.sign,false,'gold'));
 case 'intro':return '<p>'+esc(reg.line)+'</p>'+story('tutorial')+row(b('summer',t('summer')),go('start','3'));
 case 'route':return (greetOnRoute&&!fromSeason?'<p class="greeting">'+esc(reg.line)+'</p>':'')+routePanel();
 case 'deck':return seasonLetter()+openingDeck();
 case 'tutorial':return story('tutorial')+'<p>'+(s.day===1?(easy()?t('springPeek')+' ':'')+t('springTake'):t(s.day===2?'springStop':'springTurn'))+'</p>'+go('back','next');
 case 'restartConfirm':case 'loadConfirm':return filePanel();
 case 'leave':return head(t('leave'))+row(b('back',t('back')),go('home'));
 case 'peek':return detail(R.publicView(s).peek.card);
 case 'draw':return '';
 case 'card':return detail(sel);
 case 'project':return detail(R.prepare(s,plans).state.slots[slot].id,true);
 case 'preview':{
  const forecast=R.preview(s,plans);
  if(!forecast.ok)return go('back');
  return head(t('preview'))+'<p>'+t('forecastScope')+'</p>'+immediate(forecast.fees,forecast.gains)+dutyReport(forecast,true)+
   forecast.days.map(d=>'<details><summary>D'+d.day+' · '+delta(d.actual,!easy())+'</summary>'+lines(d.ledger)+'</details>'+
    (d.reason==='depleted'?'<p class="survival">D'+d.day+' · '+t('depletionForecast')+'</p>':'')).join('')+timeline()+go('back')
 }
 case 'calendar':return '<canvas id="cal"></canvas>'+row(...s.weather.slice(s.day-1,Math.min(s.day+2,s.deadline)).map((w,i)=>'D'+(s.day+i)+' · '+t(w)))+timeline()+commissionList('archive')+inspect(s.deck)+go('back');
 case 'weekly':case 'winterCoda':return story(page)+go('continue','next');
 case 'result':{
 const rec=s.history.at(-1),v=HarborVoices.reply(s,prefs.lang,player);
 return '<section>'+head('D'+rec.day+' · '+t('result'))+ (hard()?row(...M.map(k=>t(k)+' '+rec.values[k])):delta(rec.net??Object.fromEntries(M.map(k=>[k,rec.actual[k]-rec.fees[k]+(rec.gains?.[k]||0)])),!easy()))+
 (!hard()?'<details><summary>'+(easy()?immediate(rec.fees,rec.gains):t('dayLines'))+'</summary>'+lines(rec.ledger)+'</details>':'')+dutyReport(rec)+commissionList('day')+'</section><section>'+
 (v?'<blockquote>'+v.speaker+' · '+v.place+'<p>'+esc(v.line)+'</p></blockquote>':'')+
 (s.mode==='grace'&&rec.day===R.seasons[s.season].days?story('grace'):'')+'</section>'+go('continue','next')}
 case 'supply':{
 const p=R.isHarbor(s)?HarborStory.page('milestone',s,prefs.lang):null;
 return (p?story('milestone',p)+row(...p.choices.map(c=>b('reward:'+c.id,c.label+(hard()?'':' '+delta(c.reward,!easy())),exchange.choiceId===c.id))):'')+
 commissionList('later')+(R.isHarbor(s)?head(t('supply')+' · '+t('swap')):supplyMemo())+deckList(s.supply,'newCard',[exchange.newCard])+deckList(s.deck,'oldCard',[exchange.oldCard])+inspect([...s.supply,...s.deck])+swapStatus()+row(saveButton(),b('keep',t('keep')),go('swap','next'))}
 case 'end':return depleted()?depletionEnd():(s.mode==='endless'?head(t('endless')+' · '+s.day+'/'+s.deadline):'')+story(s.result.prologue?'springEnd':s.result.win?'victory':'defeat')+
 commissionList('later')+(R.continueFree(s).ok?story('endless'):'')+row(R.nextSeason(s).ok?go('seasonNext','season'):'',R.continueFree(s).ok?b('free',t('endless')):'',saveButton(),b('export',t('export')),retryButton(),b('home',t('home')))
 }
}
function counts(){
 const v=R.publicView(s);
 return t('takes')+' '+(3-s.drawn.length)+'/3'+(easy()?'　'+t('peeks')+' '+v.peeksLeft+'/3':'')
}
let raised=-1,dealt='',fanNodes=[],seats=[];
// A different back first returns a pending look, without refunding it.
function tableBacks(){
 return R.publicView(s.peek?{...s,peek:null}:s).backs
}
function backs(){
 const choices=tableBacks();
 const selected=choices[raised]?.canDraw;
 const fan=choices.map(({tag,canDraw},i)=>{
  const offset=seats[i]-4.5;
  return '<button data-a="raise:'+i+'" data-seat="'+seats[i]+'" style="--i:'+offset+';--tilt:'+offset*2+'deg;--dip:'+offset*offset*.08+'em" aria-label="'+(seats[i]+1)+' · '+t(tag)+'" aria-pressed="'+(i===raised)+'" '+(canDraw&&!passed?'':'disabled')+'>'+(cardCanvas?cardCanvas.back(tag):'<img draggable="false" src="art/backs/01-'+tag+'.webp" alt="">')+'</button>'
 }).join('');
 const spread='<div class="fan">'+fan+'</div>';
 if(passed||s.drawn.length===3||page&&page!=='draw')return spread;
 return '<div class="deal">'+spread+'<section class="pickGuide"><div class="drawInfo"><b>'+counts()+'</b><br>'+t('colors')+(choices.some(c=>!c.canDraw)?' · '+t('other'):'')+'</div>'+
 '<div class="drawActions">'+
 (selected?(choices[raised].canPeek?b('peek:'+raised,t('peek')):'')+go('flip:'+raised,'take'):'<span>'+t(choices.some(c=>c.canPeek)?'chooseBack':'takeOnly')+'</span>')+
 b('pass',t('pass'))+(selected?b('back',t('back')):'')+'</div></section></div>'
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
 const path=window.HarborArt?.card(id,dir)??(id==='dock'?'art/dock/'+(dir??'base')+'.webp':'');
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
function handContent(id,dir){
 const d=dir??0;
 return '<span class="handPaper" aria-hidden="true">'+paperCard(id,dir,true)+'</span>'+
 '<span class="handText"><span>'+esc(nameOf(id))+'</span><b>'+arrows[d]+' '+t(['up','right','down','left'][d])+
 (dir==null&&!canvasOnly?' · '+t('defaultDir'):'')+'</b><span>'+esc(copy(id).titles?.[d]||card(id).variants[d].title)+'</span></span>'
}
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
function seasonNotice(project,v){
 if(R.isHarbor(s)){
  const limit=s.mode==='grace'?'graceCap':s.mode==='endless'?'freeCap':'';
  const tip=project.late?'blockedDay':project.shortened?(project.end===project.start?'lastShift':'shortened'):project.crosses?s.season===3?'crossSpring':'crossTerm':'';
  if(!tip)return '';
  const text=t(tip).replace('{start}',project.start).replace('{end}',project.end).replace('{n}',project.end-project.start+1);
  return '<span class="seasonNotice">'+(limit&&!project.late?t(limit).replace('{end}',s.deadline)+' ':'')+text+'</span>'
 }
 if(project.end<=s.deadline)return '';
 const days=s.deadline-project.start+1;
 const paid=!hard()&&Object.values(v.cost).some(value=>value>0);
 const tip=days<=0?t(paid?'beyondSeason':'noSeason'):t(days===1?'oneSeason':'partialSeason').replace('{n}',days);
 return '<span class="seasonNotice">'+tip+'</span>'
}
function cardInfo(id,d,p){
 const dir=d??0,v=card(id).variants[dir],c=copy(id),note=linkNote(id,dir,v);
 const project=R.projectWindow(s,p||R.createProject(id,dir,s.day,0,s));
 const action=esc(c.titles?.[dir]||v.title);
 return '<strong>'+(d==null&&!canvasOnly?t('defaultDir')+' ':'')+arrows[dir]+' '+t(['agree','revA','reject','revB'][dir])+' · '+
 '<b class="actionName">'+action+'</b>'+'</strong>'+
 (project.late?'':'<div>'+range(project)+'</div>')+(p&&!R.isHarbor(s)?'':seasonNotice(project,v))+
 (hard()||project.late?'':'<div>'+onPlacement(id,dir,v)+'</div><div>'+t('daily')+' '+delta(v.effect,!easy())+'</div>')+
 (project.late?'':supportNote(v,s.difficulty)+providerNote(id,dir,s))+
 (!project.late&&note?'<div>'+esc(note)+'</div>':'')
}
function projectReason(options,key,p){
 const item=options[key],policy=options.policy;
 if(item.allowed)return '';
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
 if(p.placed===s.day)return {policy:'',actions:row(b('cancelPlace',t('undo')),b('back',t('back')))};
 const {renew,retire,phase}=options;
 const reasons=new Set([projectReason(options,'renew',p),projectReason(options,'retire',p)]);
 if(options.policy&&!options.policy.renewable&&retire.allowed&&easy())reasons.add(policyNote(options.policy,p.id,p.dir));
 if(retire.allowed)reasons.add(t('noRefund'));
 if(renew.allowed&&!sel)reasons.add(t('renewHint'));
 if(renew.allowed&&R.isHarbor(s)&&p.end>=s.deadline)reasons.add(t('lateDay'));
 const stop=phase==='pending'?'cancelFuture':'retire';
 if(renew.allowed&&sel)reasons.add(t(p.end===s.day?'lastDay':'earlyDay'));
 return {policy:'<div class="policy">'+[...reasons].filter(Boolean).map(esc).join('<br>')+'</div>',
  actions:row(retire.allowed?b('retire',t(stop)):'',sel&&renew.allowed?b('renew',esc(spendDay(sel)),false,'gold'):'',b('back',t('back')))}
}
function sceneLine(id,d){
 return copy(id).lines?.[d]||(d!=null&&globalThis.HarborChoiceStory?.line(id,d,prefs.lang))||copy(id).lore
}
function directionInfo(id,d){
 if(!R.isHarbor(s))return esc(globalThis.HarborChoiceStory?.line(id,d??0,prefs.lang)||'');
 const hint=page==='peek'?counts()+' · ':'';
 const policy=R.directionRights(id,d??0);
 return '<details class="policy"><summary>'+hint+t('rights')+'</summary>'+t(policy.renewable?'allowDay':'fixedDay')+' · '+t('stop_'+policy.retire)+
  (easy()?'<br>'+esc(policyNote(policy,id,d??0)):'')+'</details>'
}
function detail(id,project=false){
 const p=project?R.prepare(s,plans).state.slots[slot]:null,d=p?.dir??dirs[id];
 const options=project?R.projectOptions(s,slot,plans,sel||null):null;
 const controls=project&&projectControls(p,options);
 const actions=project?controls.actions:
 page==='peek'?row(b('return',t('return')),go('flip:'+R.publicView(s).peek.index,'accept')):
 row(b('base',t('original')),b('auto',t('auto')),R.isHarbor(s)?b('discard',t('discard')):'',b('back',t('stow')));
 const paying=project&&sel&&options.renew.allowed;
 const turns=project?'':'<div class="turns">'+[0,2,3,1].map(i=>b('dir:'+i,t(['up','right','down','left'][i]),(d??0)===i)).join('')+'</div>';
 const lore='<p>'+esc(!project&&R.isHarbor(s)?sceneLine(id,d):copy(id).lore)+'</p>';
 const gesture=project?'':'<div class="gesture">'+directionInfo(id,d)+'</div>';
 const paired=!project&&R.isHarbor(s);
 return '<section class="notes'+(project?' projectNotes':!paired?' choiceNotes':'')+'"><div class="noteHead"><b>'+nameOf(id)+'</b>'+turns+'</div>'+
 '<div class="noteBody" tabindex="0"><div class="terms">'+cardInfo(id,d,p)+'</div>'+
 (project?controls.policy+lore:'<div class="decision">'+lore+gesture+'</div>')+'</div>'+
 '<small class="moreNotes">'+t('moreNotes')+'</small>'+actions+'</section><div class="stage">'+(paying?paperCard(sel,dirs[sel]):paperCard(id,d))+'</div>'
}
function board(){
 const a=show?.state||(page==='result'&&evening)||R.prepare(s.peek?{...s,peek:null}:s,plans).state||s;
 const hand=s.hand.filter(id=>!plans.some(x=>x.card===id));
 const harbor=R.isHarbor(s),rack=harbor?s.drawn:s.hand;
 const spread=harbor&&!show&&s.phase==='plan'&&(!page||tabletop());
 return '<header>'+b('calendar',t(a.season)+' · '+a.day+'/'+a.deadline+(a.mode==='normal'?'':' '+t(a.mode))+(a.won?' ✦ '+t('locked'):'')+'<small>'+t(a.weather[a.day-1])+'</small>','','date')+
 '<section class="meters">'+[['money','works'],['stock','trust'],['sail','order']].map(pair=>
 '<section class="metricPair">'+pair.map(k=>'<div data-metric="'+k+'" style="--ink:'+D.COLORS[M.indexOf(k)]+'"><span>'+t(k)+'</span><span>'+
 (a.goals[k]?'✦ ':'')+'<strong>'+a.values[k]+'</strong>'+(a.goals[k]?' / '+a.goals[k]:'')+'</span></div>').join('')+'</section>').join('')+'</section>'+b('settings','⚙<span class="sr">'+t('settings')+'</span>')+'</header><div class="harbor"><canvas id="sea"></canvas>'+(tabletop()?panel():'')+(spread?backs():'')+'</div>'+
 (!show&&!page&&s.phase==='plan'?commissionList('later'):'')+
 '<footer><div class="slots">'+a.slots.map((p,i)=>b('slot:'+i,'<small>'+String(i+1).padStart(2,'0')+'</small> '+(p?'<span class="token">'+paperCard(p.id,p.dir,true)+'</span>'+arrows[p.dir]+nameOf(p.id)+'<br>'+range(p)+(p.renewed?' ↻':''):'＋'),show?.events.some(e=>e.slot===i),p?(p.start>a.day?'pending':'active'):'')).join('')+'</div>'+
 (show?'<section class="playing">'+(show.highlight?'<strong class="linkBeat">'+t('linkBeat')+'</strong>':'')+(hard()?show.events.map(e=>nameOf(e.id)).join(' · ')||t('upkeep'):lines(show.lines))+row(choices('rate',[0.5,1,2,4],rate),b('muted',(prefs.muted?'○ ':'✓ ')+t('foley'),!prefs.muted),go('finish','skip'))+'</section>':
 '<nav><section class="rack">'+(rack.length?rack.map(id=>hand.includes(id)?b('card:'+id,handContent(id,dirs[id]),id===sel,'hand'):'<span></span>').join(''):harbor&&!passed?'<span class="handHint">'+t('help')+'</span>':'')+'</section>'+
 row(b('undo',t('undo')),canPreview()?b('preview',t('preview')):'',endButton(hand.length))+'</nav>')+'</footer>'
}
function render(){
 root.classList.toggle('night',!!show||page==='result');
 root.classList.toggle('report',page==='result');
 const sea=document.getElementById('sea');
 const focus=document.activeElement?.dataset?.a;
 const setupScroll=root.querySelector('.setupRead')?.scrollTop;
 const deckScroll=root.querySelector('.deckOptions')?.scrollTop;
 const sheetScroll=(page==='supply'||page==='deck')&&root.querySelector('.paper.'+page+' .sheetBody')?.scrollTop;
 document.documentElement.lang=prefs.lang;document.title=t('title');
 root.innerHTML=(s?board():menu())+
 (page&&!tabletop()?'<div class="shade"><section class="paper '+page+'">'+panel()+'</section></div>':'');
 if(sea)root.querySelector('#sea').replaceWith(sea);
 if(page==='setup'&&setupScroll)root.querySelector('.setupRead').scrollTop=setupScroll;
 if(page==='deck'&&deckScroll)root.querySelector('.deckOptions').scrollTop=deckScroll;
 const sheet=root.querySelector('.paper:is(.end,.supply,.register,.intro,.tutorial,.route,.deck:not(:has(.deckOptions)))');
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
 if(page==='peek')for(const el of root.querySelectorAll('header button,footer button:not(.hand,[data-a="undo"])'))el.disabled=true;
 watchNotes();

 if(page==='about')root.querySelector('.credits').focus({preventScroll:true});
 if(focus&&document.activeElement===document.body){
 const el=[...root.querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.a===focus&&!b.closest('[inert]'));
 if(el)el.focus({preventScroll:true})
 }
 paint(performance.now())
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
 const state=show?.state||(page==='result'&&evening)||s||{season:3};
 const opts={reducedMotion:prefs.reduce};
 const progress=show?Math.min(1,show.time/show.duration):0;
 if(show)opts.nightProgress=HarborScene.lightAt(show,progress);
 else if(page==='result'||(page==='end'&&depleted()))opts.nightProgress=1;
 HarborScene.draw(ctx,rect,state,now/1000,opts);
 if(show&&!prefs.reduce)HarborScene.effects?.(ctx,rect,state,show.events,progress)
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
  fx?.tick(Math.min(1,show.time/show.duration),rate);
  if(show.time>=show.duration)advance()
 }
 if(now-last>40&&!prefs.reduce)paint(now,true)
 requestAnimationFrame(frame)
}
function download(save=false){
 const log=HarborPlayLog.create(initial,ops,receipts,prefs.lang);
 const data=save?HarborSave.create(log,s,{player,plans,dirs,passed,seats,exchange}):log;
 const blob=new Blob([JSON.stringify(data,null,save?0:2)],{type:'application/json'});
 if(blob.size>HarborPlayLog.maxBytes)return warn(localText('LIMIT'));
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download=HarborPlayLog.filename(data.kind,s);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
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
 fx?.stop();resetPlan();
 dealt='';evening=null;fromSeason=false;greetOnRoute=false;pendingSave=null;
 ({state:s,initial,ops,receipts}=run);
 cfg={...R.clone(initial),...R.clone(s.start)};
 if(run.table)({player,plans,dirs,passed,seats,exchange}=run.table);
 page=s.phase!=='plan'?s.phase:!run.table&&s.season===3?'tutorial':'';
 if(trusted&&!embeddedPreview&&music){
  music.stop();music.start(s.season,s.mode)
 }
}
function act(key,trusted=false){
 if(hold||fanDrag||tap)return;
 finishTurn();
 const [k,x]=key.split(':');
 if(show&&!['rate','finish','muted'].includes(k))return;
 if(k==='preview'&&(!s||!canPreview()))return;
 if(page==='peek'&&(['raise','peek','card'].includes(k)||k==='flip'&&s.peek.index!==+x)){
  const id=s.peek.card;
  if(!step({type:'return'}))return;
  delete dirs[id];page='draw'
 }
 if(page==='peek'&&!['base','dir','twist','flip','return','undo'].includes(k))return;
 if(k==='end'&&((page&&!tabletop())||s?.phase!=='plan'))return;
 switch(k){
 case 'play':case 'demo':beginSetup(k==='demo'?'standard':'harbor');break;
 case 'settings':settingsFrom=page;page='settings';break;
 case 'restartConfirm':fileFrom=page;page=k;break;
 case 'load':return chooseSave();
 case 'resume':restoreRun(pendingSave,trusted);break;
 case 'about':aboutFrom=page;page='about';break;
 case 'back':
  if(page==='restartConfirm'||page==='loadConfirm'){pendingSave=null;page=fileFrom;break}
  if(page==='card')sel='';
  raised=-1;
  page=page==='about'?aboutFrom:page==='settings'?settingsFrom:fromSeason?'end':sel?'card':'';
  break;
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
 case 'deed':prefs.deedRead=false;greetOnRoute=false;break;
 case 'anon':case 'sign':
  player=k==='anon'?'':document.getElementById(firstDeed()?'classicName':'player').value.trim();
  prefs.deedRead=true;greetOnRoute=cfg.season!==3;page=cfg.season===3?'intro':'route';break;
 case 'summer':cfg.season=0;page='route';break;
 case 'routePanel':page='route';break;
 case 'route':route(x);break;
 case 'target':pick(cfg.targets,x);if(cfg.targets.length>2)cfg.targets.shift();break;
 case 'deck':
  if(cfg.targets.length!==2)return warn(t('goals'));
  deckArrival=firstDeed();
  if(deckArrival){
   player=(document.getElementById('classicName')?.value??player).trim();
   prefs.deedRead=true
  }
  page='deck';break;
 case 'toggle':if(page==='deck'&&(!R.isHarbor(cfg)||R.canBuild(card(x))))pick(cfg.deck,x);break;
 case 'start':
  start();
  if(s&&trusted&&!embeddedPreview){
   if(music?.getState().started)music.setScene(s.season,s.mode);
   else music?.start(s.season,s.mode)
  }
  break;
 case 'music':music?.setMuted(!music.getState().muted);break;
 case 'muted':prefs.muted=!prefs.muted;if(trusted&&show&&!prefs.muted)fx?.unlock();fx?.setMuted(prefs.muted);break;
 case 'againSeason':case 'again':
  restoreRun(HarborSave.restart(initial,ops,receipts,k==='againSeason'),trusted);break;
 case 'save':return download(true);
 case 'export':return download();
 case 'raise':sel='';raised=+x;page='draw';break;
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
 case 'pass':passed=true;raised=-1;sel='';page='';break;
 case 'card':
  raised=-1;sel=page==='card'&&sel===x?'':x;page=sel?'card':'';break;
 case 'base':{
  const id=page==='peek'?R.publicView(s).peek.card:sel;
  const dir=dirs[id];
  if(dir===undefined||canvasOnly&&dir===0)return;
  settleTurn({el:root.querySelector('.stage .tarot'),id,dir,a:dir*90},undefined);return
 }
 case 'dir':{
  const id=page==='peek'?R.publicView(s).peek.card:sel;
  const d=+x;
  settleTurn({el:root.querySelector('.stage .tarot'),id,dir:dirs[id],a:(dirs[id]??0)*90},d);return
 }
 case 'slot':slot=+x;if(R.prepare(s,plans).state.slots[slot])page='project';else return place(slot);break;
 case 'auto':{const r=R.autoPlace(s,plans,sel,dirs[sel]||0);if(r.ok)return plan(r.action);else error(r);break}
 case 'discard':
  if(step({type:'discard',card:sel})){
   if(!prefs.reduce)window.HarborCardMotion?.withdraw(root.querySelector('.stage .tarot'));
   delete dirs[sel];sel='';page=''
  }
  break;
 case 'renew':case 'retire':{
  const options=R.projectOptions(s,slot,plans,sel||null);
  if(!options[k].allowed)return warn(projectReason(options,k));
  if(k==='renew'&&!sel)return warn(t('renewHint'));
  return plan(k==='renew'?{type:k,slot,card:sel}:{type:k,slot})
 }
 case 'cancelPlace':case 'undo':{
  if(page==='peek')return act('return');
  const i=k==='undo'?plans.length-1:plans.findIndex(a=>a.slot===slot&&a.type==='place');
  if(i<0)return;
  window.HarborCardMotion?.cancelAll();
  raised=-1;sel=plans.splice(i,1)[0].card||'';page=sel?'card':'';break
 }
 case 'end':return settle(trusted);
 case 'finish':return finish();
 case 'rate':rate=+x;break;
 case 'continue':
  if(page==='result'&&s.mode==='endless'&&optionalPage('weekly',s)){page='weekly';break}
  if(full&&(page==='result'||page==='weekly')&&s.phase==='end'&&s.mode==='endless'&&optionalPage('winterCoda',s)){page='winterCoda';break}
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
 if(!el||!el.isConnected||el.matches(':disabled,[inert],[inert] *'))return;
 const key=el.dataset.a;
 const origin=/^(peek|flip):/.test(key)&&page==='draw'?liftOrigin(root.querySelector('.fan [aria-pressed="true"]')):null;
 act(key,e.isTrusted);
 if(origin||key.startsWith('card:'))lift(origin)
};
root.oninput=e=>{if(e.target.id==='volume')music?.setVolume(e.target.valueAsNumber/100);if(e.target.id==='seed')cfg.seed=e.target.value;if(e.target.id==='classicName')player=e.target.value};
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
 const {el,d,id}=turning;turning=null;
 if(!el.isConnected)return;
 const win=el.querySelector('.window');
 for(const animation of win.getAnimations())animation.cancel();
 orient(el,(d??0)*90);el.style.setProperty('--facing',(d??0)*90+'deg');
 win.innerHTML=picture(id,d);
 el.querySelector('.caption').textContent=copy(id).titles?.[d??0]||card(id).variants[d??0].title;
 const gesture=root.querySelector('.gesture'),expanded=gesture.querySelector('details')?.open;
 root.querySelector('.terms').innerHTML=cardInfo(id,d);
 if(R.isHarbor(s))root.querySelector('.decision p').textContent=sceneLine(id,d);
 gesture.innerHTML=directionInfo(id,d);
 if(expanded){
  gesture.querySelector('details').open=true;
  gesture.parentElement.scrollTop=0
 }
 const body=root.querySelector('.noteBody');
 body.scrollTop=0;body.onscroll();
 for(const button of root.querySelectorAll('.turns button')){
  const active=button.dataset.a==='dir:'+(d??0);
  button.classList.toggle('on',active);button.setAttribute('aria-pressed',active)
 }
 const thumb=root.querySelector('.hand.on');
 if(thumb&&page==='card')thumb.innerHTML=handContent(id,d)
}
function settleTurn(h,d){
 const {el,id,a}=h;
 el.classList.remove('gripped');
 // The standard Canvas scene is already the Up result. Keep the live
 // canvas when returning to the original orientation without a new action.
 if(canvasOnly&&(h.dir??0)===(d??0)){
  if(h.pointer==null||prefs.reduce){orient(el,(d??0)*90);return}
  d=h.dir
 }
 if(d===undefined)delete dirs[id];else dirs[id]=d;
 const target=d??0;
 const diff=((target*90-a)%360+540)%360-180;
 const changed=h.dir!==d;
 const task=turning={el,id,d};
 if(prefs.reduce){finishTurn();return}
 const start=performance.now(),win=el.querySelector('.window');
 function tween(now){
  if(turning!==task||!el.isConnected)return;
  const duration=h.pointer!=null?205:diff===0?1:Math.abs(diff)>90?640:465;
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
 if(show)return;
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
 hold=null;
 if(!h.push){
  const d=quadrant(h.a);settleTurn(h,d===0&&h.dir===undefined&&Math.abs(h.a)<45?undefined:d);return
 }
 const {i,type}=dest,action={type,slot:i,card:h.id};
 if(type==='place')action.dir=h.dir??0;
 plan(action,true)
};
root.onpointercancel=e=>{
 if(tap?.pointer===e.pointerId){tap=null;blockClick=true}
 finishFan(e,true);if(hold?.pointer===e.pointerId)cancelGrip()
};
root.onlostpointercapture=e=>{if(tap?.pointer===e.pointerId)tap=null;finishFan(e,true);if(hold?.pointer===e.pointerId)cancelGrip()};
window.addEventListener('blur',()=>{tap=null;finishFan(null,true);cancelGrip()});
document.addEventListener('keydown',e=>{
 if(tap&&e.key==='Escape'){tap=null;blockClick=true}
 if(fanDrag){if(e.key==='Escape')finishFan(null,true);e.preventDefault();return}
 if(hold){if(e.key==='Escape')cancelGrip();e.preventDefault();return}
 if(page==='peek'&&(e.key==='Escape'||(e.ctrlKey&&e.key.toLowerCase()==='z'))){e.preventDefault();act('return');return}
 if(e.key==='Escape'&&root.querySelector('[data-a="back"]'))act('back');
 if(['peek','card'].includes(page)&&arrowKeys.includes(e.key)){
  e.preventDefault();act('dir:'+arrowKeys.indexOf(e.key))
 }
});
window.onresize=()=>{paint(performance.now());root.querySelector('.noteBody')?.onscroll?.()};
window.addEventListener('pagehide',()=>fx?.stop());
cardCanvas?.mount(document,{edition:canvasOnly?'quote':'full'});
globalThis.HarborFonts?.onChange(()=>paint(performance.now()));
beginSetup('standard');
render();requestAnimationFrame(frame)
