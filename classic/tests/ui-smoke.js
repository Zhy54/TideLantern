'use strict';
// Actual page scripts and delegated events. Layout, image decoding and timing need a browser.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const R=require('../reference/rules'),S=require('./strategies');
const entry=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert.match(entry,/href="reference\/index\.html"/);
assert.match(entry,/const target=['"]reference\/index\.html['"];/);
assert.match(entry,/location\.replace\(target\)/);
const read=file=>fs.readFileSync(path.join(__dirname,'../reference',file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>new vm.Script(read(m[1]),{filename:m[1]}));
const build=require('../reference/harbor-build.js');
const {edition}=build;
assert.deepEqual([edition,build.mode,build.language,build.tools],['quote','standard','zh',false]);
function boot(storage=new Map()){
 const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const listeners=new Map(),classes=new Set();
 let body,markup='',gesture,terms,decision,notes,letter;
 const signature={value:'海羽'},greeting={textContent:''};
 function element(tag){
  const el={dataset:{},matches:q=>q===tag,setAttribute(){},add(){},remove(){},addEventListener(){}};
  if(tag==='dialog')Object.assign(el,{
   open:false,showModal(){this.open=true},close(){this.open=false;letter=null},
   querySelector:q=>q==='.letterBody'?{focus(){}}:null,querySelectorAll:()=>[]
  });
  return el;
 }
 function findClass(name){
  const tags=markup.matchAll(/<([a-z][\w-]*)\b[^>]*?\sclass\s*=\s*(["'])(.*?)\2[^>]*>/gi);
  for(const tag of tags)if(tag[3].split(/\s+/).includes(name))return tag;
 }
 // Model only the disclosure used by finishTurn. A new innerHTML creates
 // a new closed details element. Only the UI may restore its open state.
 function disclosure(content,parentElement){
  let details;
  const node={
   parentElement,
   get innerHTML(){return content},
   set innerHTML(next){
    content=next;
    details=/<details\b/i.test(next)?{open:false}:null;
   },
   querySelector:q=>q==='details'?details:null
  };
  node.innerHTML=content;
  return node;
 }
 const root={
  matches:q=>q==='main',
  get innerHTML(){return markup},
  set innerHTML(value){
   markup=value;gesture=undefined;
   // Replacing the board creates new scroll boxes. Updating a child does not.
   notes={scrollTop:0,getBoundingClientRect:()=>({top:300,bottom:530}),style:{setProperty(){}},classList:{add(){},remove(){}}};
   body=findClass('noteBody')?{scrollTop:0,parentElement:root,querySelector:()=>null}:null;
   const panel=findClass('decision');
   decision=panel?{parentElement:notes,scrollTop:0}:null;
   if(panel){
    // The scene paragraph precedes the gesture disclosure. It survives turns.
    const start=panel.index+panel[0].length;
    const content=markup.slice(start,markup.indexOf('</'+panel[1]+'>',start));
    const paragraph=content.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i);
    if(paragraph)decision.paragraph={parentElement:decision,textContent:paragraph[1]};
   }
   terms=findClass('terms')?{parentElement:notes,scrollTop:0}:null;
  },
  style:{setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}},
  classList:{
   add(...names){names.forEach(name=>classes.add(name))},
   remove(...names){names.forEach(name=>classes.delete(name))},
   contains(name){return classes.has(name)},
   toggle(name,force=!classes.has(name)){
    if(force)classes.add(name);else classes.delete(name);
    return classes.has(name);
   }
  },append(el){if(el.className==='paper portLetter')letter=el},
  addEventListener(type,fn){listeners.set(type,fn)},
  querySelectorAll(q){
   if(q==='.slots button')return Array.from({length:12},()=>({animate(){},classList:{add(){}},querySelector:()=>({})}));
   if(q.startsWith('[data-a="'))return [this.querySelector(q)].filter(Boolean);
   return [];
  },
  querySelector(selector){
   if(selector==='dialog.portLetter'||selector==='dialog[open]')return letter?.open?letter:null;
   if(selector==='#letterName'&&letter?.innerHTML.includes('id="letterName"'))return signature;
   if(selector==='.portLetter [role="status"]'&&letter?.innerHTML.includes('role="status"'))return greeting;
   if(selector==='nav'&&markup.includes('<nav'))return {scrollIntoView({block,behavior}){
    assert.equal(block,'nearest');assert.equal(behavior,'instant');
   }};
   if(selector==='.noteBody')return body;
   if(selector==='header .meters')return {after(){}};
   if(selector==='header')return {toggleAttribute(){},getBoundingClientRect:()=>({bottom:64})};
   if(selector==='.notes')return notes;
   if(selector==='footer'||selector==='header')return {offsetHeight:selector==='footer'?240:72,toggleAttribute(){}};
   const key=selector.match(/^\[data-a="([^"]+)"\]$/)?.[1];
   if(key){
    const tag=this.innerHTML.split('data-a="'+key+'"')[1]?.split('>')[0];
    if(tag===undefined)return null;
    return {animate(){},isConnected:true,style:{},getClientRects:()=>[{}],matches:q=>q.includes(':disabled')&&/\bdisabled\b/.test(tag),dataset:{a:key},disabled:/\bdisabled\b/.test(tag),focus(){
     assert.ok(!this.disabled);document.activeElement=this;
    }};
   }
   if(selector==='.terms')return terms;
   if(selector==='.decision')return decision;
   if(selector==='.decision p')return decision?.paragraph??null;
   if(selector==='.gesture'){
    if(gesture!==undefined)return gesture;
    const tag=findClass('gesture');
    if(tag){
     const start=tag.index+tag[0].length;
     return gesture=disclosure(markup.slice(start,markup.indexOf('</'+tag[1]+'>',start)),decision||notes);
    }
    return gesture=null;
   }
   if(selector==='.stage .tarot'&&this.innerHTML.includes('class="tarot"')){
    return {isConnected:true,classList:{remove(){}},style:{setProperty(){}},
     querySelector:q=>q==='.window'?{getAnimations:()=>[],set innerHTML(value){
      markup=markup.replace(/(<div class="window">).*?<\/div>/,'$1'+value+'</div>');
     }}:{}};
   }
   return null;
  }
 },output={};
 // Keyboard scope queries run on the body. The letter is the fixture's native dialog.
 const docBody={
  classList:root.classList,
  querySelector:q=>q.startsWith('dialog[open]')&&letter?.open?letter:root.querySelector(q),
  querySelectorAll:q=>q.startsWith('dialog[open]')&&letter?.open?[letter]:root.querySelectorAll(q)
 };
 const document={body:docBody,createElement:element,documentElement:{classList:{add(){}},dataset:{},clientWidth:1440,clientHeight:1000},addEventListener(){},querySelector:q=>q==='main'?root:output,getElementById:id=>id==='player'?signature:null};
 document.addEventListener=(type,fn)=>listeners.set('document:'+type,fn);
 const ctx=vm.createContext({addEventListener(){},setInterval(){},clearInterval(){},innerWidth:1440,innerHeight:1000,location:{hash:'',search:''},Option:class {},Image:class {},document,localStorage,TextEncoder,TextDecoder,structuredClone,performance:{now:()=>0},requestAnimationFrame(){},setTimeout(){},clearTimeout(){}});
 // Browser classic scripts expose window properties as global bindings.

 // Static DOM fixtures never resize or emit mutation records. Pixel checks need a browser.
 ctx.ResizeObserver=class {observe(){} unobserve(){} disconnect(){}};
 ctx.MutationObserver=class {observe(){} disconnect(){} takeRecords(){return []}};
 ctx.getComputedStyle=el=>({translate:el.style.translate||'none',visibility:'visible'});
 Object.assign(ctx,{window:ctx,URLSearchParams});
 for(const script of scripts)script.runInContext(ctx);
 // Drive the real reduced-motion route in Node. Browser tests cover animated turns.
 const inspect=()=>JSON.parse(vm.runInContext('JSON.stringify({s,plans,page,ops,initial,player,cfg})',ctx));
 assert.equal(ctx.HarborBuild.edition,edition);
 // Start with an empty profile and use the controls on the first screen.
 function activeMarkup(){
  return letter?.open?letter.innerHTML:root.innerHTML.split('<div class="shade">').at(-1);
 }
 function openingAction(label){
  const options=[...activeMarkup().matchAll(/<button\b[^>]*\bdata-a="([^"]+)"[^>]*>([\s\S]*?)<\/button>/g)];
  const found=options.filter(([,,text])=>text.replace(/<[^>]*>/g,'').includes(label));
  assert.equal(found.length,1,'Expected one opening button for '+label);
  return found[0][1];
 }
 assert.doesNotMatch(activeMarkup(),/data-a="setupNext"/);
 for(const label of ['设置','关于','隐藏'])assert.equal(button(openingAction(label)).matches(':disabled'),false);
 press(openingAction('进入游戏'));
 assert.equal(inspect().page,'setup');
 press('settings','reduce','skip','back');
 function button(a){
  const html=activeMarkup();
  assert.ok(html.includes('data-a="'+a+'"'),a+' missing on '+inspect().page);
  const tag=html.split('data-a="'+a+'"')[1].split('>')[0];
  return {isConnected:true,dataset:{a},closest(){return this},matches:q=>q.includes(':disabled')?/\bdisabled\b/.test(tag):q.includes('.hand')&&a.startsWith('card:')};
 }
 function press(...keys){for(const a of keys){
  output.textContent='';
  if(a.startsWith('key:'))listeners.get('document:keydown')({
   target:root,key:['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][Number(a.slice(4))],preventDefault(){}
  });
  else{
   const target=button(a);
   assert.equal(target.matches(':disabled'),false,'disabled '+a);
   root.onclick({target});
  }
  assert.equal(output.textContent,'',a+' '+output.textContent);
 }}
 function drag(id,i){
  if(inspect().page!=='card')press('card:'+id);
  assert.deepEqual([...root.innerHTML.matchAll(/class="push edge(\d)"/g)].map(m=>m[1]),['0','1','2','3']);
  const slot=button('slot:'+i);
  const stage={style:{},getAnimations:()=>[],getBoundingClientRect:()=>({x:4,y:6})};
  const paper={querySelector:()=>({querySelector:()=>null}),classList:{add(){},remove(){}},getBoundingClientRect:()=>({x:400,y:300,top:300,width:100,height:150}),
   closest:q=>q==='.stage'?stage:null,
   style:{getPropertyValue:()=>root.innerHTML.match(/class="tarot" style="--angle:([^"]+)/)[1]}};
  const target={closest:q=>q==='.tarot'?paper:q.includes('.push')?target:null,classList:{contains:q=>q==='push'}};
  slot.classList={add(){}};
  document.elementFromPoint=()=>slot;
  let captured;
  target.setPointerCapture=n=>{captured=n};
  target.hasPointerCapture=n=>captured===n;
  target.releasePointerCapture=()=>{captured=null};
  root.onpointerdown({target,pointerId:1,isPrimary:true,button:0,clientX:410,clientY:310,preventDefault(){}});
  assert.equal(captured,1);
  assert.ok(root.classList.contains('dragging'));
  assert.equal(stage.style.left,'446px');assert.equal(stage.style.top,'369px');
  const e={pointerId:1,clientX:480,clientY:360};
  root.onpointermove(e);assert.equal(paper.style.translate,'70px 50px');
  root.onpointerup(e);root.onlostpointercapture(e);
 }
 function seed(value){root.oninput({target:{id:'seed',value}})}
 return {press,inspect,drag,seed,html:()=>root.innerHTML,disabled:key=>button(key).matches(':disabled')};
}
const fixtures=require('../evidence/replays-beta5.json');
const progress=new Map();
function standard(c=S.opening('service','42',0),storage){
 const u=boot(storage);
 u.press('season:'+c.season,'mode:single','difficulty:'+c.difficulty);
 u.seed(c.seed);
 u.press('customize','route:'+c.route,'deck');
 assert.deepEqual(u.inspect().cfg.deck,c.deck);
 u.press('start');
 assert.deepEqual(u.inspect().s,R.newGame(c));
 return u;
}
function openings(){
 const u=boot(),p=u.press;
 assert.equal(u.disabled('season:0'),false);
 assert.ok(u.disabled('season:1')&&u.disabled('season:2'));
 u.seed('42');
 const deck=R.classicOpening('42');
 assert.deepEqual(u.inspect().cfg.deck,deck);
 p('difficulty:medium','customize','route:trade','deck');
 assert.deepEqual(u.inspect().cfg.deck,deck);
 const swap=(a,b)=>p('toggle:'+a,'toggle:'+b);
 const extra=['tower','pilot','merchant','dock'];
 for(let i=0;i<3;i++)swap(deck[i],extra[i]);
 const changed=[...extra.slice(0,3),...deck.slice(3)];
 assert.deepEqual(u.inspect().cfg.deck,changed);
 swap(deck[3],extra[3]);assert.deepEqual(u.inspect().cfg.deck,changed);
 swap(extra[0],deck[0]);swap(deck[3],extra[3]);
 const chosen=[deck[0],...extra.slice(1),...deck.slice(4)];
 assert.deepEqual(u.inspect().cfg.deck,chosen);
 p('start');const start=u.inspect().s;
 assert.deepEqual(start.deck,chosen);
 p('settings','restartConfirm','again');
 assert.deepEqual(u.inspect().s,start);
 const v=boot();v.seed('42');v.press('setupNext');
 assert.deepEqual(v.inspect().s.deck,deck);
 for(const difficulty of ['easy','medium','hard']){
  const w=standard({...S.opening('service','42',0),difficulty});
  const before=w.inspect().s;
  if(difficulty==='hard')assert.doesNotMatch(w.html(),/data-a="preview"/);
  else{
   w.press('preview');assert.equal(w.inspect().page,'preview');
   assert.equal(R.preview(before,[]).days.length,3);
   w.press('back');assert.deepEqual(w.inspect().s,before);
  }
  w.press('card:'+before.hand[0],'dir:2','slot:2');
  assert.equal(w.inspect().plans.length,1);
  if(difficulty==='hard')assert.doesNotMatch(w.html(),/data-a="undo"/);
  else {w.press('undo');assert.deepEqual(w.inspect().plans,[])}
 }
}
function interactions(){
 const u=standard(),v=standard(),before=u.inspect().s,id=before.hand[0];
 const auto=standard();auto.press('card:'+id,'dir:2','auto');
 const select=x=>x.press('card:'+id,'key:2');
 select(u);u.press('slot:2');assert.equal(u.inspect().plans.length,1);
 assert.deepEqual(u.inspect().plans,auto.inspect().plans);
 assert.deepEqual(u.inspect().s,before);u.press('undo');assert.deepEqual(u.inspect().plans,[]);
 assert.deepEqual(u.inspect().s,before);
 assert.equal(u.inspect().page,'card');u.press('slot:2');select(v);v.drag(id,2);
 assert.deepEqual(u.inspect().plans,v.inspect().plans);u.press('end');v.press('end');
 assert.deepEqual(u.inspect().s,v.inspect().s);
 u.press('continue','settings','restartConfirm','again');assert.deepEqual(u.inspect().s,before);assert.deepEqual(u.inspect().ops,[]);
 const bad=standard();select(bad);bad.drag(id,1);
 assert.deepEqual(bad.inspect().plans,[]);assert.deepEqual(bad.inspect().s,before);
 const ext=standard();select(ext);ext.press('slot:0','renew');assert.equal(ext.inspect().plans[0].type,'renew');
 ext.press('undo','slot:0','retire');assert.equal(ext.inspect().plans[0].type,'retire');assert.deepEqual(ext.inspect().s,before);
}
function merchant443(){
 const u=boot(),p=u.press;
 u.seed('443');p('season:0','mode:single','difficulty:easy','setupNext');
 assert.deepEqual(u.inspect().s,R.newGame({...S.opening('service','443',0),difficulty:'easy'}));
 // 画面编号从 01 起。每行按顺序点牌、方向、场位，再结束本日。
 // 第 4 日以外均朝下。第 4 日后选冰库检修换出商船夜靠，保留原场位。
 // 01–03 日保留 03、04、05 场位。第 4 日商船夜靠 ↑03、引航员请班 →04、货栈扩容 →05。
 const steps=[
  ['school grain tax',6,7,8],['fuel tower market',1,9,10],
  ['rescue buoy clinic',6,7,8],['merchant pilot warehouse',3,4,5],
  ['tower rescue grain',1,2,6],['warehouse school fuel',7,8,9],
  ['tax pilot market',1,2,6],['clinic coldstore buoy',7,8,9]
 ];
 const paid=[];
 for(const [i,[names,...slots]] of steps.entries()){
  const cards=names.split(' ');
  assert.deepEqual(u.inspect().s.hand.slice().sort(),cards.slice().sort());
  cards.forEach((id,k)=>p('card:'+id,'dir:'+(i===3?[0,1,1][k]:2),'slot:'+(slots[k]-1)));
  p('end','continue');
  const report=u.inspect().s.history.at(-1);
  assert.equal(report.auto.length,0);
  paid.push(report.ledger.filter(x=>x.id==='merchant'&&x.metric==='money').map(x=>x.amount));
  if(i===3)p('newCard:coldstore','oldCard:merchant','swap');
 }
 // 商船第 6–8 日生效。引航与货栈第 5–7 日生效，第 6 和 7 日各 (4+2)×1.5。
 assert.deepEqual(paid,[[],[],[],[],[],[9],[9],[4]]);
}
function exercise(c,operations,expected,label,storage){
 const u=standard(c,storage),p=u.press,start=u.inspect().s;
 let days=0,drawn=[];
 for(const op of operations){
  const current=u.inspect().s;
  if(op.type==='day'){
   days++;assert.equal(current.hand.length,3);
   drawn.push(...current.hand);
   if(days%4===0){
    assert.deepEqual(drawn.sort(),current.deck.slice().sort());drawn=[];
   }
   for(const a of op.actions){
    if(a.type!=='retire')p('card:'+a.card,...(a.type==='place'?['dir:'+a.dir]:[]));
    p('slot:'+a.slot);
    if(a.type!=='place')p(a.type);
   }
   assert.deepEqual(u.inspect().plans,op.actions);
   p('end');
   if(u.inspect().page==='result')p('continue');
   else{
    assert.equal(u.inspect().page,'end');
    assert.equal(u.inspect().s.result.reason,'depleted');
    assert.match(u.html(),/class="closingBooks"/);
    assert.doesNotMatch(u.html(),/data-a="continue"/);
   }
  }else if(op.type==='supply'){
   if(op.newCard)p('newCard:'+op.newCard,'oldCard:'+op.oldCard,'swap');
   else p('keep');
  }else{
   assert.equal(op.type,'restart');
   assert.equal(u.inspect().page,'end');assert.equal(current.result.win,false);
   p('again');assert.deepEqual(u.inspect().s,start);assert.deepEqual(u.inspect().ops,[]);
   continue;
  }
  assert.deepEqual(u.inspect().s,R.step(current,op).state,label+' 第 '+days+' 日');
 }
 const {values,result,day,phase}=u.inspect().s;
 assert.deepEqual({values,result,day,phase},expected,label);
 console.log('  T14',label,days,'天');
}
function seasons(){
 const c=S.opening('service','42',0);
 const {operations}=S.run(c,'greedy');
 exercise(c,operations,{
  values:{money:24,stock:0,works:40,trust:169,order:90,sail:113},
  result:{win:true,checks:[{metric:'trust',goal:84,value:169,pass:true},{metric:'sail',goal:84,value:113,pass:true}],day:12},
  day:12,phase:'end'
 },'晴夏通关',progress);
 const unlocked=boot(progress);
 assert.equal(unlocked.disabled('season:1'),false);assert.equal(unlocked.disabled('season:2'),true);
 for(const f of fixtures)exercise(f.config,f.operations,f.expected,f.name,progress);
 const winter=boot(progress);
 assert.equal(winter.disabled('season:2'),false);
 winter.press('season:2','difficulty:hard','setupNext');
 assert.equal(winter.inspect().s.season,2);assert.equal(winter.inspect().s.deadline,24);
}
function depleted(){
 const u=standard(S.opening('service','173',0)),start=u.inspect().s;
 for(let d=1;d<=12;d++){
  u.press('end');
  if(d<12)u.press('continue');
  if(d===4||d===8)u.press('keep');
 }
 const {page,s}=u.inspect();
 assert.equal(page,'end');assert.equal(s.result.reason,'depleted');
 assert.deepEqual([s.day,s.values.money,s.values.stock],[12,0,0]);
 assert.match(u.html(),/class="closingBooks"/);assert.doesNotMatch(u.html(),/data-a="continue"/);
 u.press('again');assert.deepEqual(u.inspect().s,start);assert.deepEqual(u.inspect().ops,[]);
}
openings();interactions();merchant443();depleted();
console.log('  T14 首抽换牌、输入与权限、443 商船日程、173 钱货两空重开');
seasons();
