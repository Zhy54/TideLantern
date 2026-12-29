/* 潮灯港：纯数据规则。同一 API 用于界面预览、确认、回放与 Node 测试。 */
(function(root,factory){const d=typeof module==='object'&&module.exports?require('./cards.js'):root.HarborData;const v=factory(d);if(typeof module==='object'&&module.exports)module.exports=v;else root.HarborRules=v;})(globalThis,function(D){'use strict';
const {METRICS,CARDS,BY_ID,TAGS,SEASONS,ROUTES,DIFFICULTIES}=D;
const clone=o=>JSON.parse(JSON.stringify(o));
const empty=()=>Object.fromEntries(METRICS.map(x=>[x,0]));
const fail=(code,message)=>({ok:false,code,message});
const isInt=Number.isInteger;
const hash=(value)=>{let h=2166136261;for(const c of String(value)){h^=c.codePointAt(0);h=Math.imul(h,16777619);}return h>>>0||0x6d2b79f5;};
function next(s){let x=s>>>0||0x6d2b79f5;x^=x<<13;x^=x>>>17;x^=x<<5;return x>>>0||0x6d2b79f5;}
function randomize(list,seed){const a=list.slice();let r=seed;for(let i=a.length-1;i>=1;i--){r=next(r);const j=r%(i+1);[a[i],a[j]]=[a[j],a[i]];}return {array:a,rng:r};}
function validDeck(deck){return Array.isArray(deck)&&deck.length===12&&new Set(deck).size===12&&deck.every(id=>BY_ID[id]);}
function validTargets(t){return Array.isArray(t)&&t.length===2&&t[0]!==t[1]&&t.every(x=>METRICS.includes(x));}
function createProject(id,dir,day,serial){const card=BY_ID[id],v=card.variants[dir];return {id,dir,placed:day,start:day+v.delay,end:day+v.delay+v.duration-1,serial,renewed:false};}
const active=(p,day)=>p&&p.start<=day&&day<=p.end;
const variant=p=>BY_ID[p.id].variants[p.dir];
const tag=p=>BY_ID[p.id].tag;
function draw(s){s.hand=s.drawPile.splice(0,3);s.phase='plan';if(s.hand.length!==3)throw Error('draw invariant: expected three cards');}
function newGame(config={}){
 const season=config.season??0,difficulty=config.difficulty??'medium',route=config.route??'service',seed=String(config.seed??'潮灯港');
 if(!SEASONS[season]||!DIFFICULTIES[difficulty]||!ROUTES[route])throw Error('unknown season, difficulty or route');
 const deck=(config.deck||ROUTES[route].deck).slice();if(!validDeck(deck))throw Error('deck must contain 12 distinct known cards');
 const targets=(config.targets||ROUTES[route].targets).slice();if(!validTargets(targets))throw Error('choose exactly two distinct goals');
 const diff=DIFFICULTIES[difficulty],days=SEASONS[season].days;
 const values=Object.fromEntries(METRICS.map((x,i)=>[x,diff.start[i]+[0,3,6][season]]));
 const goalScale={money:1,stock:0.86,works:1.4,trust:1.5,sail:1.5,order:1.35};
 const goals=Object.fromEntries(targets.map(x=>[x,values[x]+Math.ceil(days*diff.goalRate*goalScale[x])]));
 const sh=randomize(deck,hash(`${seed}|${season}|deck`));let w=hash(`${seed}|${season}|weather`);const weather=[];
 for(let i=1;i<=days;i++){w=next(w);weather.push(SEASONS[season].weather[w%4]);}
 const s={version:1,seed,season,difficulty,route,campaign:!!config.campaign,day:1,phase:'plan',values,goals,targets,deck,drawPile:sh.array,hand:[],supply:[],deckRng:sh.rng,weather,slots:Array(12).fill(null),serial:2,previousStarts:[],history:[],replacements:[],past:clone(config.past||[]),result:null};
 // 第零天已有事项：浮标（今日日末到期）和修塔队（明日启动）。
 s.slots[0]={id:'buoy',dir:2,placed:-1,start:0,end:1,serial:1,renewed:false};
 s.slots[1]={id:'tower',dir:1,placed:0,start:2,end:4,serial:2,renewed:false};
 draw(s);return s;
}
// Plan normalization and atomic validation. No caller object is mutated.
function prepare(state,actions=[]){
 if(!state||state.phase!=='plan')return fail('PHASE','当前不能安排事务');
 if(!Array.isArray(actions))return fail('ACTIONS','安排必须为列表');
 const s=clone(state), used=new Set(), occupied=new Set(), retire=new Set(), fees=empty(), chosen=[];
 for(const a of actions){if(!a||typeof a!=='object'||!isInt(a.slot)||a.slot<0||a.slot>=12)return fail('SLOT','场位无效');if(occupied.has(a.slot))return fail('DUP_SLOT','同一场位不能重复安排');occupied.add(a.slot);
  if(a.type==='retire'){if(!s.slots[a.slot])return fail('EMPTY','没有可终止的事务');retire.add(a.slot);continue;}
  if(!['place','renew'].includes(a.type))return fail('TYPE','未知安排');
  if(!s.hand.includes(a.card)||used.has(a.card))return fail('CARD','手牌无效或已安排');used.add(a.card);if(used.size>3)return fail('LIMIT','每天最多使用三张手牌');
  if(a.type==='place'){if(s.slots[a.slot])return fail('OCCUPIED','场位已被占用');if(!isInt(a.dir)||a.dir<0||a.dir>3)return fail('DIR','方向无效');const v=BY_ID[a.card].variants[a.dir];for(const [k,n] of Object.entries(v.cost))fees[k]+=n;chosen.push({type:'place',card:a.card,slot:a.slot,dir:a.dir});}
  else{const p=s.slots[a.slot];if(!p||p.end!==s.day||p.start>s.day||p.renewed)return fail('RENEW','仅当日最后一日的有效项目可以续一次');chosen.push({type:'renew',card:a.card,slot:a.slot});}
 }
 for(const k of METRICS)if(fees[k]>s.values[k])return fail('COST',`储备不足：${D.NAMES[METRICS.indexOf(k)]}`);
 for(const k of METRICS)s.values[k]-=fees[k];
 // Slot order (not click order) defines IDs and ledger order.
 const normalized=[...retire].map(slot=>({type:'retire',slot})).concat(chosen).sort((a,b)=>a.slot-b.slot);
 for(const a of normalized){if(a.type==='retire')s.slots[a.slot]=null;else if(a.type==='renew'){s.slots[a.slot].end++;s.slots[a.slot].renewed=true;}else s.slots[a.slot]=createProject(a.card,a.dir,s.day,++s.serial);}
 return {ok:true,state:s,fees,actions:normalized};
}
function settleDay(state,day=state.day){
 const s=clone(state);const effective=[];s.slots.forEach((p,slot)=>{if(active(p,day))effective.push({p,slot,c:BY_ID[p.id],v:variant(p)});});
 const pilots=effective.filter(x=>x.p.id==='pilot'&&x.p.dir!==2).length;
 const warehouses=effective.filter(x=>x.p.id==='warehouse'&&x.p.dir!==2).length;
 const delta=empty(),ledger=[];const starts=[...new Set(effective.filter(x=>x.p.start===day).map(x=>x.c.tag))].sort();
 for(const {p,slot,c,v} of effective){for(const [metric,base] of Object.entries(v.effect)){
  let add=0,multNum=1,multDen=1;
  if(c.id==='merchant'&&p.dir!==2&&metric==='money'){add=2*pilots;multNum=3**warehouses;multDen=2**warehouses;}
  const amount=Math.trunc((base+add)*multNum/multDen);delta[metric]+=amount;ledger.push({kind:'project',day,serial:p.serial,slot,id:p.id,metric,base,add,multNum,multDen,amount});
 }}
 for(const t of starts){if(s.previousStarts.includes(t)){const k=TAGS[t].metric;delta[k]+=1;ledger.push({kind:'chain',day,tag:t,metric:k,amount:1});}}
 // 每日轻量维护；天气为独立公开日程，不读取抽牌随机序列。
 for(const [k,amount] of Object.entries({money:-1,stock:-1})){delta[k]+=amount;ledger.push({kind:'upkeep',day,metric:k,amount});}
 const weather=s.weather[day-1];if(weather==='浓雾'||weather==='强风'||weather==='寒潮'){delta.sail--;ledger.push({kind:'weather',day,metric:'sail',amount:-1,weather});}
 const before=clone(s.values);for(const k of METRICS)s.values[k]=Math.max(0,s.values[k]+delta[k]);
 const actual=Object.fromEntries(METRICS.map(k=>[k,s.values[k]-before[k]]));
 s.previousStarts=starts;s.slots=s.slots.map(p=>p&&p.end>day?p:null);
 return {state:s,delta,actual,ledger,starts,weather};
}
function chooseSupply(s){const outside=CARDS.map(c=>c.id).filter(id=>!s.deck.includes(id));const sh=randomize(outside,s.deckRng);s.deckRng=sh.rng;s.supply=sh.array.slice(0,2);s.phase='supply';}
function confirm(state,actions=[]){const p=prepare(state,actions);if(!p.ok)return p;const v=settleDay(p.state);const s=v.state;const record={day:state.day,hand:state.hand.slice(),actions:p.actions,fees:p.fees,weather:v.weather,ledger:v.ledger,values:clone(s.values),delta:v.delta,actual:v.actual};s.history.push(record);s.hand=[];
 if(s.day===SEASONS[s.season].days){const checks=s.targets.map(k=>({metric:k,goal:s.goals[k],value:s.values[k],pass:s.values[k]>=s.goals[k]}));s.result={win:checks.every(x=>x.pass),checks,day:s.day};s.phase='end';s.supply=[];}
 else if(s.drawPile.length===0)chooseSupply(s);else{s.day++;draw(s);}
 return {ok:true,state:s,record};}
function replenish(state,newCard=null,oldCard=null){if(state.phase!=='supply')return fail('PHASE','尚未到补给');if((newCard===null)!==(oldCard===null))return fail('SWAP','请选择新旧两张或跳过');if(newCard!==null&&(!state.supply.includes(newCard)||!state.deck.includes(oldCard)))return fail('SWAP','补给候选或旧卡无效');const s=clone(state);if(newCard!==null)s.deck[s.deck.indexOf(oldCard)]=newCard;s.replacements.push({day:s.day,newCard,oldCard});const sh=randomize(s.deck,s.deckRng);s.drawPile=sh.array;s.deckRng=sh.rng;s.supply=[];s.day++;draw(s);return {ok:true,state:s};}
function preview(state,actions=[]){const p=prepare(state,actions);if(!p.ok)return p;const s=p.state, timeline=[];let sim=clone(s);for(let i=0;i<3&&state.day+i<=SEASONS[state.season].days;i++){const date=state.day+i;const v=settleDay(sim,date);timeline.push({day:date,values:clone(v.state.values),delta:v.delta,actual:v.actual,ledger:v.ledger});sim=v.state;}return {ok:true,fees:p.fees,slots:s.slots,actions:p.actions,days:timeline};}
function nextSeason(state,{targets,route}={}){if(state.phase!=='end'||!state.result.win||!state.campaign||state.season===2)return fail('SEASON','不能进入下一季');const r=state.season===0?(route||state.route):state.route;if(!ROUTES[r]||!validTargets(targets||ROUTES[r].targets))return fail('GOALS','路线或目标错误');return {ok:true,state:newGame({seed:state.seed,season:state.season+1,difficulty:state.difficulty,route:r,campaign:true,deck:state.deck,targets:targets||ROUTES[r].targets,past:[...state.past,{season:state.season,route:state.route,values:state.values,goals:state.goals,result:state.result}]})};}
function restart(state,overrides={}){return newGame({seed:state.seed,season:state.campaign?0:state.season,difficulty:state.difficulty,route:state.route,campaign:state.campaign,targets:state.targets,...overrides});}
function replay(config,operations){let state=newGame(config);const records=[];for(let i=0;i<operations.length;i++){const op=operations[i];let r;if(op.type==='day')r=confirm(state,op.actions);else if(op.type==='supply')r=replenish(state,op.newCard??null,op.oldCard??null);else if(op.type==='season')r=nextSeason(state,op.config);else if(op.type==='restart')r={ok:true,state:restart(state,op.config)};else r=fail('TYPE','未知回放操作');if(!r.ok)return {...r,index:i,state};records.push({index:i,type:op.type,record:r.record||null});state=r.state;}return {ok:true,state,records};}
// Public strategy view: never expose drawPile, deckRng, or the undisclosed future weather.
function publicView(state){const s=clone(state);delete s.drawPile;delete s.deckRng;s.weather=s.weather.map((v,i)=>i+1<=s.day+2?v:null);return s;}
function availablePlace(state,actions=[]){const used=new Set(actions.filter(a=>a.type!=='retire').map(a=>a.card)),reserved=new Set(actions.map(a=>a.slot));return state.slots.findIndex((p,i)=>!p&&!reserved.has(i));}
function autoPlace(state,actions,card,dir){const slot=availablePlace(state,actions);if(slot<0)return fail('FULL','场位已满');const a={type:'place',slot,card,dir};const p=prepare(state,[...actions,a]);if(!p.ok)return p;return {ok:true,action:a,actions:[...actions,a]};}
return {newGame,prepare,preview,confirm,replenish,nextSeason,restart,replay,publicView,autoPlace,availablePlace,active,variant,createProject,settleDay,empty,hash,next,randomize,validDeck,validTargets,clone};});
