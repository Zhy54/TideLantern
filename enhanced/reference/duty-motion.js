// A read-only performance of the confirmed record. No random generator or game commands.
(function(root){
'use strict';
const text=(lang,zh,en,ja)=>({zh,en,ja})[lang]||zh;
function counts(lang,n,total){
 return [n&&text(lang,'随机补抽 '+n+' 张','Draw '+n+' at random','自動補充 '+n+' 枚'),
  total&&text(lang,'代办 '+total+' 张','Auto-play '+total,'おまかせ '+total+' 枚')].filter(Boolean).join(' · ')
}
function drawLabel(lang,pos){
 return text(lang,'随机补抽 · 原位 ','Random draw · seat ','自動補充 · 元の位置 ')+(pos+1)
}
function title(lang){return text(lang,'系统代办','Auto-play','おまかせ')}
function preview(lang,n){
 return text(lang,'还将随机补抽 '+n+' 张。预览未计入补抽及其代办。',
  n+' more to draw at random. These cards and their orders are excluded.',
  'あと'+n+'枚を自動補充します。補充分の手配は予測に含みません。')
}
function center(el){
 const r=el.getBoundingClientRect();
 return {x:r.left+r.width/2,y:r.top+r.height/2}
}
const mix=(a,b,p)=>a+(b-a)*p;
function ease(t,start,end){
 const p=Math.max(0,Math.min(1,(t-start)/(end-start)));
 return p*p*(3-2*p)
}
// Full uses decoded offline illustrations in the moving window. Do not expose
// an empty texture between the old and new positions. Standard draws on canvas.
function art(node,id,d,canvasOnly){
 if(canvasOnly)return;
 const src=root.HarborArt?.card(id,d);
 if(!src)return;
 const img=new Image();
 img.className='illustration';img.alt='';img.src=src;
 node.querySelector('.window').replaceChildren(img);
 return img.decode().catch(()=>{img.remove()})
}
function start({root:table,record,state,facing,canvasOnly,paperCard,handContent,nameOf,choice,describe,t,lang,controls,
 replay,manual,summary,slotContent,reduced}){
 const select=q=>table.querySelector(q),rack=select('.rack'),bar=select('nav>.row');
 // The planning grid reserves room for the inspect panel while this switch
 // is mounted. End that layout before measuring the replay's fan and targets.
 select('.portSwitch')?.remove();
 table.classList.add('delegating');
 if(document.scrollingElement.scrollTop)document.scrollingElement.scrollTop=0;
 // Small slots show the project's identity; the dated range returns with the ledger.
 function foldDates(br){
  const range=document.createElement('span');range.className='dutyDates';
  if(br.nextSibling)range.append(br.nextSibling);
  br.replaceWith(range);range.prepend(br)
 }
 for(const br of table.querySelectorAll('.slots button br'))foldDates(br);
 for(const q of ['header','.slots','.rack'])select(q).inert=true;
 bar.innerHTML=controls;bar.classList.add('dutyControls');
 const handNodes=new Map();
 rack.querySelector('.handHint')?.remove();
 record.hand.forEach((id,i)=>{
  if(!rack.children[i])rack.append(document.createElement('span'));
  handNodes.set(id,rack.children[i])
 });
 const desk=document.createElement('div');
 desk.className='dutyDesk';
 desk.innerHTML='<section role="status" aria-atomic="true"><small></small><strong></strong><b></b></section>';
 // Keep announcements out of the inert portion of the table.
 for(const child of select('.harbor').children)child.inert=true;
 select('.harbor').append(desk);
 const [label,name,description]=desk.firstElementChild.children;
 const draws=record.autoDraws||[];
 const queue=[...draws.map(a=>({...a,type:'draw'})),...record.auto];
 const job=title(lang);
 function meters(balance){
  if(replay)replay.values={...balance};
  for(const el of table.querySelectorAll('.meters [data-metric]'))el.querySelector('strong').textContent=balance[el.dataset.metric]
 }
 // Only an explicit replay starts at dawn. The live table already contains
 // the player's orders, so ordinary playback starts with the first draw.
 function morning(){
  let time=0,posted=false;
  desk.dataset.action='opening';
  label.textContent='D'+record.day+' · '+t('dayStart');
  return elapsed=>{
   time+=Math.min(elapsed,100);
   if(time<1100)return false;
   if(!record.manualActions.length)return true;
   if(!posted){
    posted=true;desk.dataset.action='manual';
    label.textContent=t('dutyPersonal');
    description.textContent=summary;
    for(const {slot,card} of record.manualActions){
     if(card)handNodes.get(card).style.visibility='hidden';
     if(slot==null)continue;
     const p=manual.slots[slot],target=select('[data-a="slot:'+slot+'"]');
     replay.slots[slot]=p;
     target.className=p?(p.start>state.day?'pending':'active'):'';
     target.innerHTML=slotContent(p,slot);
     if(p)foldDates(target.querySelector('br'))
    }
    meters(manual.values)
   }
   return time>=2550
  }
 }
 // Work backwards from the confirmed pre-ledger balance. Only expose a
 // transaction when its card lands. Never mutate the engine or the record.
 function showBalance(){
  const balance={...state.values};
  for(const order of queue.slice(step+1)){
   for(const k in balance)balance[k]+=(order.fees?.[k]||0)-(order.gains?.[k]||0)
  }
  meters(balance)
 }
 let step=replay?-1:0,animate;
 function begin(){
  const a=queue[step],id=a.card,draw=a.type==='draw',settled=a.type==='instant';
  const place=settled||a.type==='place'||a.type==='replace';
  const hand=handNodes.get(id);
  const source=draw?select('.fan [data-seat="'+a.position+'"]'):hand;
  const target=draw?hand:a.slot==null?null:select('[data-a="slot:'+a.slot+'"]');
  const from=draw?undefined:facing[id],startAngle=(from??0)*90;
  const turn=place?((a.dir-(from??0)+5)%4-1)*90:0;
  const color=draw&&(source.querySelector('[data-paint="back"]')?.dataset.event||root.HarborRules.backFor({ruleset:state.ruleset},id).tag);
  label.textContent=draw?drawLabel(lang,a.position)+' · '+t(color)+'  '+(step+1)+'/'+draws.length:
   job+'  '+(step-draws.length+1)+'/'+record.auto.length;
  description.textContent='';name.textContent=draw?'':nameOf(id);
  desk.dataset.action=a.type;desk.dataset.card=id;
  function reveal(){
   name.textContent=nameOf(id);description.textContent=draw?'':describe(a);
   if(!draw)target?.classList.add('dutyTarget')
  }
  function landCard(){
   if(draw){
    hand.className='hand';hand.innerHTML=handContent(id,facing[id]);
    const label=hand.querySelector('.handText');
    if(label)label.textContent=nameOf(id)
   }else if(target){
    const p=state.slots[a.slot];
    if(replay)replay.slots[a.slot]=p;
    target.classList.remove('pending','active');
    target.classList.add(p.start>state.day?'pending':'active');
    target.innerHTML='<span class="token">'+paperCard(p.id,p.dir,true)+'</span>';
    const number=document.createElement('span');number.className='dutyNumber';
    number.textContent='#'+(a.slot+1)+' ';
    target.append(number,document.createTextNode((place?'↑→↓←'[p.dir]:'↻')+nameOf(p.id)))
   }
   if(!draw)showBalance()
  }
  // Same seats, labels and postings without lifting, turning or flying a card.
  if(reduced){
   let time=0;
   reveal();source.style.visibility='hidden';landCard();
   return elapsed=>{
    time+=Math.min(elapsed,100);
    if(time<(draw?1200:1800))return false;
    target?.classList.remove('dutyTarget');return true
   }
  }
  const moving=document.createElement('div');
  moving.className='dutyFlight';moving.setAttribute('aria-hidden','true');
  const first=from??(state.ruleset==='standard'?0:undefined);
  moving.innerHTML=paperCard(id,first,true)+(place?paperCard(id,a.dir,true):'');
  const [old,next]=moving.children;
  const caption=document.createElement('div');
  caption.className='dutyCaption';
  caption.textContent=place?'↑→↓←'[a.dir]+' '+choice(id,a.dir):nameOf(id);
  moving.append(caption);
  const pending=[art(old,id,first,canvasOnly)];
  if(next)pending.push(art(next,id,a.dir,canvasOnly));
  let back;
  if(draw){
   moving.insertAdjacentHTML('beforeend',root.HarborCardCanvas.back(color));
   back=moving.lastElementChild;back.className='dutyBack'
  }
  desk.append(moving);
  let ready=false,time=0,revealed=false,landed=false;
  Promise.all(pending).then(()=>{ready=true});
  const launch=draw?1090:settled?2180:place?1700:1520,land=launch+480;
  // Keep the same clock across speed changes. Limit a stalled frame so it
  // cannot skip an entire lift, turn or landing even on a slow device.
  return elapsed=>{
   if(!ready)return false;
   time+=Math.min(elapsed,100);
   const lift=ease(time,90,500),flip=draw?ease(time,390,810):1;
   const spin=ease(time,510,995),crossfade=place?ease(time,950,1190):0;
   const fly=ease(time,launch,land);
   if(!revealed&&time>=(draw?600:470)){
    reveal();revealed=true
   }
   if(!landed&&time>=land){
    landCard();moving.remove();landed=true
   }
   if(landed){
    if(time<land+(draw?140:420))return false;
    target?.classList.remove('dutyTarget');
    return true
   }
   // Keep coordinates relative to the live table on resize, scroll and zoom.
   const paper=source.querySelector('.handPaper');
   const point=paper?.offsetWidth?paper:source;
   const origin=center(point),stage=center(desk),dest=target?center(target):stage;
   const x=mix((origin.x-stage.x)*(1-lift),dest.x-stage.x,fly);
   const y=mix((origin.y-stage.y)*(1-lift),dest.y-stage.y,fly);
   const width=moving.offsetWidth;
   const initial=(draw?point.offsetWidth:point.offsetWidth*.65)/width;
   const size=mix(mix(initial,1,lift),target?Math.min(.6,target.offsetHeight*.55/width):1,fly);
   const angle=draw?parseFloat(source.style.getPropertyValue('--tilt'))*(1-lift):
    startAngle+(place&&!turn?Math.sin(spin*Math.PI)*12:turn*spin);
   moving.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+size+') '+
    'scaleX('+(draw?Math.abs(Math.cos(flip*Math.PI)):1)+') rotate('+angle+'deg)';
   moving.style.visibility='visible';
   moving.style.opacity=target?1:1-fly;
   const across=(place?a.dir:(from??0))%2;
   caption.style.transform='translate(-50%,-50%) rotate('+(-angle)+'deg) translateY('+(across ? .45 : .64)*width+'px)';
   caption.style.opacity=(place?crossfade:draw?ease(time,650,805):lift)*(1-fly);
   source.style.visibility='hidden';
   old.style.opacity=flip<.5||crossfade===1?0:1;
   if(back)back.style.visibility=flip<.5?'visible':'hidden';
   if(next)next.style.opacity=crossfade;
   return false
  }
 }
 animate=replay?morning():begin();
 return {
  tick(elapsed){
   if(!animate(elapsed))return false;
   if(++step>=queue.length)return true;
   animate=begin();return false
  },
  speed(rate){
   for(const el of bar.querySelectorAll('[data-a^="rate:"]'))el.classList.toggle('on',el.dataset.a==='rate:'+rate)
  }
 }
}
// The three classic cards already belong to today's hand. Wait for the
// complete set, flip on a single beat, then meet the three real rack cells.
function deal(table,state,speed,paperCard,nameOf,canvasOnly){
 const strip=document.createElement('div');
 strip.className='classicDeal';strip.setAttribute('aria-hidden','true');
 const cells=state.hand.map(id=>{
  const slot=table.querySelector('.rack [data-a="card:'+id+'"]');
  const color=root.HarborRules.backFor(state,id).tag;
  const card=document.createElement('div');
  card.className='classicLeaf';
  card.innerHTML=root.HarborCardCanvas.back(color)+paperCard(id,0,true);
  const label=document.createElement('span');
  label.textContent=nameOf(id);card.append(label);strip.append(card);
  return {card,slot,art:card.querySelector('.illustration')}
 });
 table.append(strip);
 let last=0,time=0,press=null,follow=true;
 const nav=table.querySelector('nav'),harbor=table.querySelector('.harbor');
 // The planning table can be taller than the viewport. Bring the real tray
 // into view on the same clock as the backs, before the faces descend.
 let pan=0;
 function reveal(progress){
  if(!follow||press||pan===1)return;
  const gap=nav.getBoundingClientRect().bottom-innerHeight;
  if(gap>0)document.scrollingElement.scrollTop+=Math.ceil(gap*(progress-pan)/(1-pan));
  pan=progress
 }
 const back=Math.max(260,680/speed),flip=Math.max(180,490/speed);
 const open=back+flip,flight=open+Math.max(260,650/speed),end=flight+Math.max(190,520/speed);
 const events=new AbortController();
 function cancel(){
  strip.remove();table.classList.remove('awaitingHand');
  events.abort()
 }
 // A swipe hands the viewport back to the player. Only a tap ends the deal.
 const listen=(key,fn)=>table.addEventListener(key,fn,{capture:true,passive:true,signal:events.signal});
 listen('wheel',()=>{follow=false});
 listen('pointerdown',e=>{if(e.isPrimary&&e.button===0)press=e});
 listen('pointermove',e=>{
  if(press?.pointerId===e.pointerId&&Math.hypot(e.clientX-press.clientX,e.clientY-press.clientY)>7){
   press=null;follow=false
  }
 });
 listen('pointercancel',()=>{press=null;follow=false});
 listen('pointerup',e=>{
  if(press?.pointerId!==e.pointerId)return;
  press=null;
  if(!e.target.closest('button,select'))reveal(1);
  cancel()
 });
 function tick(now){
  if(!strip.isConnected)return true;
  if(!last&&!canvasOnly&&cells.some(c=>c.card.firstElementChild.dataset.ready==='0'))return false;
  const elapsed=last?Math.min(50,Math.max(0,now-last)):0;
  last=now;
  if(time<back||cells.every(c=>c.art?.dataset.ready!=='0'))time+=elapsed;
  reveal(ease(time,0,back));
  if(time>=end){cancel();return true}
  const angle=ease(time,back,open),fly=ease(time,flight,end);
  strip.dataset.phase=time<back?'backs':time<open?'turn':time<flight?'faces':'land';
  strip.classList.toggle('faceUp',angle>=.5);
  const width=cells[0].card.offsetWidth;
  const y=Math.min(innerHeight-width*.85-8,Math.max(
   Math.max(0,harbor.getBoundingClientRect().top)+width*.85+8,center(harbor).y));
  const fold=Math.abs(Math.cos(Math.PI*angle));
  cells.forEach(({card,slot},i)=>{
   const paper=slot.querySelector('.handPaper');
   const target=paper?.offsetWidth?paper:slot,point=center(target);
   const x=innerWidth/2+(i-1)*width*1.16;
   const scale=mix(1,Math.min(.78,target.offsetHeight*.65/width),fly);
   card.style.transform='translate(-50%,-50%) translate('+mix(x,point.x,fly)+'px,'+
    mix(y,point.y,fly)+'px) scale('+scale+') scaleX('+fold+')'
  });
  strip.style.visibility='visible';
  return false
 }
 return {tick,cancel}
}
root.HarborDutyMotion=Object.freeze({start,counts,drawLabel,title,preview,deal});
})(globalThis);
