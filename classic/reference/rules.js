/* 《潮灯港》V1.3 · 同一引擎服务港口经营、标准构筑、预览与回放。 */
(function(root,factory){
  const node = typeof module === 'object' && module.exports;
  const api = factory(
    node ? require('./cards') : root.HarborData,
    node ? require('./harbor-story') : root.HarborStory,
    node ? require('./harbor-library') : root.HarborLibrary,
    node ? require('./event-pool') : root.HarborPool,
    node ? require('./harbor-immediate') : root.HarborImmediate
  );
  if (node) module.exports = api; else root.HarborRules = api;
})(globalThis, function(D, Story, Library, Pool, Immediate) {
'use strict';
const {METRICS, CARDS, TAGS, SEASONS, ROUTES, DIFFICULTIES} = D;
const seasons = [...SEASONS, {id:'spring', name:'初春', days:3, weather:['春雨','晴朗','海风','晴朗']}];
const caps = [30,45,60,15];
const groups = {service:['trust','works','order'],trade:['money','stock','sail']};
const isHarbor = s => s.ruleset === 'harbor';
const unbounded = s => s.mode === 'normal' && isHarbor(s);
const hardLimit = s => unbounded(s) ? Infinity : s.deadline;
const clone = o => JSON.parse(JSON.stringify(o));
const empty = () => Object.fromEntries(METRICS.map(k => [k,0]));
const fail = (code,message) => ({ok:false,code,message});
const isInt = Number.isInteger;
const own=(object,key) => Object.prototype.hasOwnProperty.call(object,key);
const unique=a=>Array.from(new Set(a));
// Either supply job can provide materials. A staffed clinic or patrol can
// cover local needs. Only overlapping active days count, once per recipient.
const materials=['tower','warehouse'], cover=['clinic','patrol'];
const sharedJobs={
  patrol:{1:'works',3:'trust'}, clinic:{1:'works',3:'trust'},
  buoy:{1:'works'}, rescue:{1:'trust',3:'works'}, market:{1:'trust',3:'works'},
  dock:{1:'works',3:'works'}, breakwater:{1:'trust',3:'trust'}, tower:{3:'trust'}
};
// Declining is always available, including with empty stores on the last day.
// Keep the original daily effects, duration, commitments and source data.
function withFreeDown(card){
  const v=card.variants[2];
  if(!Object.keys(v.cost).length)return card;
  const variants=card.variants.slice();
  variants[2]={...v,cost:{}};
  return {...card,variants};
}
const harborCards = CARDS.map(c=> {
  const variants = c.variants.map((v,i)=>{
    const metric=sharedJobs[c.id]?.[i];
    if(metric){
      // Rotating stalls and launching a lifeboat are cheap but need a local
      // crew for the full response. Each supported job beats its old rate by one.
      const shared=metric==='trust'?({market:3,rescue:2}[c.id]??1):1;
      const sources=(metric==='works'?materials:cover).filter(id=>id!==c.id);
      const support=Object.freeze({metric,amount:shared+1,sources:Object.freeze(sources),dir:0});
      return {...v,support,effect:{...v.effect,[metric]:v.effect[metric]-shared}};
    }
    if(c.id==='dock' && i===0)return {...v,effect:{works:3,sail:1,trust:1}};
    if(c.id==='dock' && i===2)return {...v,note:'限流期间，商船实际收入减半。'};
    if(c.id==='tower' && i===0)return {...v,delay:1,effect:{works:4,sail:-1,trust:1}};
    if(c.id==='pilot' && i===1)return {...v,effect:{sail:3,stock:-1,order:1}};
    if(c.id==='warehouse' && i===1)return {...v,delay:1,effect:{stock:3,works:2,order:-1}};
    if(['market','clinic','patrol','school','tax','ferry','grain'].includes(c.id) && i===0)
      return {...v,delay:Math.max(1,v.delay),duration:3};
    if(c.id==='breakwater' && i===0)return {...v,delay:2};
    return v;
  });
  return {...c,variants};
}).concat(Library?.extra || []).map(withFreeDown);
const stagedCards=harborCards.filter(c=>c.enter||c.exit);
const book = Object.fromEntries(harborCards.map(c=>[c.id,c]));
// Both classic entries share this table. Build it independently of harbor:
// replacing a launch or a channel marker must not change the other ruleset.
const joint=(metric,amount,source)=>Object.freeze({metric,amount,dir:0,sources:Object.freeze([source])});
const bridge=joint('sail',2,'pilot');
const stone=joint('works',2,'tower');
const classicJobs={
  rescue:{
    0:{sail:-1},
    1:{sail:-1,trust:1,support:joint('trust',3,'clinic')},
    3:{sail:-2,trust:2,support:joint('trust',2,'clinic')}
  },
  buoy:{0:{sail:2},1:{sail:1,trust:1},3:{sail:1}},
  dock:{0:{sail:1},1:{sail:-1,works:1,order:1,support:bridge},3:{sail:-1,works:2,support:bridge}},
  breakwater:{1:{works:1,support:stone},3:{works:2,support:stone}},
  tower:{1:{works:2,support:joint('works',3,'dock')}},
  warehouse:{1:{works:1},3:{order:-1}},
  market:{1:{order:-1}},
  clinic:{1:{order:1}},
  patrol:{1:{order:2}},
  pilot:{1:{sail:2},3:{sail:2,trust:-1}}
};
const classicBook=Object.fromEntries(CARDS.map(c=>[c.id,withFreeDown(c)]));
for(const [id,changes] of Object.entries(classicJobs)){
  const card=classicBook[id];
  classicBook[id]={...card,variants:card.variants.map((v,d)=>{
    if(!changes[d])return v;
    const {support,...effects}=changes[d];
    return {...v,effect:{...v.effect,...effects},...(support?{support}:{})};
  })};
}
function cardFor(s,id){
  if(!isHarbor(s))return classicBook[id];
  const card=book[id],down=card?.variants[2];
  if(!down||!down.delay||!(s.day+down.delay>hardLimit(s)))return card;
  // Only shorten a wait that would run past a fixed grace or endless cap.
  const variants=card.variants.slice();
  variants[2]={...down,delay:0};
  return {...card,variants};
}
function projectFor(s,p){
  const v=(isHarbor(s)?book:classicBook)[p.id].variants[p.dir];
  return p.dir===2&&v.delay&&p.start===p.placed?{...v,delay:0}:v;
}
const active=(p,day)=>!!p && p.start<=day && day<=p.end;
const variant=p=>book[p.id].variants[p.dir];
// The two founding projects can both be in the deck but neither can be drawn yet.
// Keep three opening cards so that at least one can compete for a personal seat.
const canBuild=c=>!!c&&!c.once&&![c.enter].flat().includes('won');
const openingCard=c=>canBuild(c)&&!c.enter;
function validDeck(deck, harbor=false){
  return Array.isArray(deck) && deck.length===12 && unique(deck).length===12 &&
    deck.every(id=>own(harbor?book:D.BY_ID,id) && (!harbor || canBuild(book[id]))) &&
    (!harbor || deck.filter(id=>openingCard(book[id])).length>=3);
}
function validTargets(t){return Array.isArray(t)&&t.length===2&&t[0]!==t[1]&&t.every(x=>METRICS.includes(x));}

const hash=(value)=>{let h=2166136261;for(const c of String(value)){h^=c.codePointAt(0);h=Math.imul(h,16777619);}return h>>>0||0x6d2b79f5;};
function next(s){let x=s>>>0||0x6d2b79f5;x^=x<<13;x^=x>>>17;x^=x<<5;return x>>>0||0x6d2b79f5;}
function randomize(list,seed){const a=list.slice();let r=seed;for(let i=a.length-1;i>=1;i--){r=next(r);const j=r%(i+1);[a[i],a[j]]=[a[j],a[i]];}return {array:a,rng:r};}

// Only the classic new-game picker calls this. A selected, inherited or
// restored deck remains authoritative, even if it fails this initial screen.
function classicOpening(seed){
  const s={ruleset:'standard'},ids=CARDS.map(c=>c.id);
  const key=String(seed)+'|classic-opening-v1';
  const shuffle=n=>randomize(ids,hash(key+(n?'|retry|'+n:''))).array;
  const metrics=['money','stock','trust','sail'],minimum=[21,19,24,24,40];
  const capacity=new Map();
  for(const id of ids){
    const best=[0,0,0,0,0];
    cardFor(s,id).variants.forEach((v,dir)=>{
      const net=immediateDelta(s,id,dir);
      metrics.forEach((k,i)=>{
        best[i]=Math.max(best[i],(net[k]||0)+(v.effect[k]||0)*v.duration);
      });
      // Both resources must come from one direction. Only this estimate
      // allows an extra day. It grants no actual renewal.
      const pair=(net.money||0)+(net.stock||0)+
        ((v.effect.money||0)+(v.effect.stock||0))*(v.duration+1);
      best[4]=Math.max(best[4],pair);
    });
    capacity.set(id,best);
  }
  const passes=deck=>minimum.every((n,i)=>deck.reduce((sum,id)=>sum+capacity.get(id)[i],0)>=n);
  for(let n=0;n<32;n++){
    const deck=shuffle(n).slice(0,12);
    if(passes(deck))return deck;
  }
  // Finite fallback: each set of positions in the retry-32 permutation once.
  const order=shuffle(32),deck=[];
  function find(start){
    if(deck.length===12)return passes(deck);
    for(let i=start;i<=order.length-(12-deck.length);i++){
      deck.push(order[i]);
      if(find(i+1))return true;
      deck.pop();
    }
    return false;
  }
  if(find(0))return deck;
  throw Error('No classic opening satisfies the current card table');
}

function createProject(id,dir,day,serial,s={}){
  const v=cardFor(s,id).variants[dir];
  const start=day+v.delay;
  return {id,dir,placed:day,start,end:start+v.duration-1,serial,renewed:false};
}
function currentLimit(s){return s.deadline ?? seasons[s.season].days;}
// Read-only display window. Normal harbor projects may establish a grace period.
function projectWindow(s,p){
  if(!isHarbor(s))return p;
  const end=Math.min(p.end,hardLimit(s));
  const planned=p.placed>0?p.start+projectFor(s,p).duration-1+Number(!!p.renewed):p.end;
  return {...p,end,late:p.start>end,shortened:end<planned,crosses:end>s.deadline};
}
function dateFor(s){return {current:s.day, regular:seasons[s.season].days, limit:currentLimit(s), cap:caps[s.season]};}
function initialTargets(r,harbor){
  return harbor?groups[r].slice(0,2):ROUTES[r].targets.slice();
}
// Season-local thresholds are based on the same growth curve as the two selected goals.
function initialStage(values,days,growth){
  const thresholds=Object.fromEntries(METRICS.map(k=>[k,values[k]+Math.ceil(days*growth[k]/2)]));
  return {thresholds,flags:{},changes:[]};
}
function updateStage(s,source){
  const before=s.stage.flags,flags={...before};
  for(const k of METRICS)if(s.values[k]>=s.stage.thresholds[k])flags[k]=true;
  const count=METRICS.filter(k=>flags[k]).length;
  if(count)flags.any=true;
  if(count>=2)flags.two=true;
  if(s.season!==3){
    const pass=checks(s).filter(c=>c.pass).length;
    if(pass)flags.single=true;
    if(pass===2&&!depleted(s))flags.won=true;
  }
  const added=Object.keys(flags).filter(k=>!before[k]);
  if(!added.length)return;
  // Record stage membership, not private offer positions. Immediate thresholds are checked at draw time.
  const entered=[],exited=[];
  for(const c of stagedCards){
    const was=Pool.stageError(c,before),now=Pool.stageError(c,flags);
    if(!was&&now)exited.push(c.id);
    if(was&&!now&&!s.spent.includes(c.id))entered.push(c.id);
  }
  const change={day:s.day,source,added,entered,exited};
  s.stage={...s.stage,flags,changes:[...s.stage.changes,change]};
}
function stageOffer(s){
  const input=candidateInput(s);
  if(stagedCards.length){
    const changes=s.stage.changes.filter(c=>c.day===s.day-1);
    input.fresh=changes.flatMap(c=>c.entered);
    input.stageSlots=4;
    input.swap=s.pendingSwap;
  }
  const ids=Pool.offer(input).ids;
  // Repair only an opening with fewer than two real choices of a colour.
  // Never reorder a visible offer or change a slot after inspection.
  for(const tag of ['commerce','community']){
    const missing=2-ids.filter(id=>colorOf(id)===tag).length;
    if(missing<=0)continue;
    const alternatives=Pool.offer({...input,limit:missing,stageSlots:0,
      active:[...input.active,...ids],catalog:harborCards.filter(c=>colorOf(c.id)===tag)}).ids;
    for(const id of alternatives){
      const replaceable=ids.filter(x=>colorOf(x)!==tag&&x!==input.swap);
      const ordinary=replaceable.filter(x=>!input.fresh?.includes(x));
      const choices=ordinary.length?ordinary:replaceable;
      const out=choices.findLast(x=>s.deck.includes(x)===s.deck.includes(id))??choices.at(-1);
      if(out)ids[ids.indexOf(out)]=id;
    }
  }
  if(s.pendingSwap&&ids.includes(s.pendingSwap))delete s.pendingSwap;
  return ids;
}
function newGame(config={}){
  // Sparse configs are for engine callers. File readers require a full, versioned opening.
  const harbor=config.ruleset==='harbor', route=config.route??'service';
  const season=config.season??0, difficulty=config.difficulty??'medium';
  if(!isInt(season)||!seasons[season]||(!harbor&&season===3)||!own(DIFFICULTIES,difficulty)||!own(ROUTES,route))
    throw Error('unknown season, difficulty or route');
  const deck=(config.deck||ROUTES[route].deck).slice();
  if(!validDeck(deck,harbor))throw Error(harbor?'choose 12 distinct reusable pre-victory cards including 3 opening cards':'deck must contain 12 distinct reusable cards');
  const targets=(config.targets||initialTargets(route,harbor)).slice();
  if(!validTargets(targets)|| (harbor && !targets.every(k=>groups[route].includes(k))))
    throw Error('choose two distinct goals in the selected route');
  const days=seasons[season].days, seed=String(config.seed??'潮灯港');
  // Both classic entry points use the same economy. The original brief's
  // parameter sets remain in cards.js for the separate order comparison.
  const diff=DIFFICULTIES.medium;
  const baseline=Object.fromEntries(METRICS.map((key,i)=>[key,diff.start[i]+[0,3,6,0][season]]));
  // Zero-sum seasonal differences in metric order. Prepare funds for fog,
  // stores for winter. Neither the deck RNG nor absolute thresholds depend on them.
  const mean={easy:20,medium:15,hard:10}[difficulty];
  const offset=[
    [4,4,-2,-2,-2,-2], // summer
    [5,3,-2,-2,-1,-3], // autumn
    [3,5,-3,-2,-1,-2], // winter
    [3,3,-2,-1,-1,-2]  // spring
  ][season];
  const values=Object.fromEntries(METRICS.map((key,i)=>[key,mean+offset[i]]));
  const growth=harbor ? {money:3.8,stock:2.8,works:6.9,trust:6.1,sail:5.3,order:6.2} :
    {money:1,stock:.86,works:1.4,trust:1.5,sail:1.5,order:1.35};
  const goals=Object.fromEntries(targets.map(k=>[k,baseline[k]+Math.ceil((harbor?days:days*diff.goalRate)*growth[k])]));
  const sh=randomize(deck,hash(seed+'|'+season+'|deck'));
  const weather=[];
  let w=hash(seed+'|'+season+'|weather');
  for(let i=0;i<(harbor?caps[season]:days);i++){w=next(w); weather.push(seasons[season].weather[w%4]);}
  const s={version:harbor?2:1,ruleset:harbor?'harbor':'standard',seed,season,difficulty,route,
    campaign:!!config.campaign,mode:'normal',deadline:days,day:1,phase:'plan',values,goals,targets,deck,
    drawPile:sh.array,hand:[],supply:[],deckRng:sh.rng,weather,slots:Array(12).fill(null),serial:2,
    previousStarts:[],history:[],replacements:[],past:clone(config.past||[]),result:null,
    storySeen:[],offer:[],spent:[],recent:[],drawn:[],won:null,
    start:{deck:deck.slice(),targets:targets.slice(),route,season}};
  if(harbor)s.stage=initialStage(baseline,days,growth);
  s.slots[0]={id:'buoy',dir:2,placed:-1,start:0,end:1,serial:1,renewed:false};
  s.slots[1]={id:'tower',dir:1,placed:0,start:2,end:4,serial:2,renewed:false};
  draw(s);
  return s;
}
function candidateInput(s){
  return {seed:s.seed+'|'+s.season+'|'+s.drawn.length,day:s.day,limit:10,catalog:harborCards,
    avoid:s.day<=4?[]:s.history.slice(-4).flatMap(d=>d.drawn),stage:s.stage.flags,deck:s.deck,active:unique([
      ...s.replacements.filter(r=>stagedCards.length&&r.oldCard&&s.day-r.day<=4&&!s.deck.includes(r.oldCard)).map(r=>r.oldCard),
      ...s.slots.filter(Boolean).map(p=>p.id),...s.drawn]),
    spent:s.spent,recent:s.recent,values:s.values,route:s.route};
}
function draw(s){
  s.phase='plan';s.drawn=[];
  if(isHarbor(s)){
    s.peek=null;s.peekUsed=0;
    s.hand=[];
    s.offer=stageOffer(s);
    s.offerPositions=s.offer.map((_,i)=>i);
  }else{
    s.hand=s.drawPile.slice(0,3);s.drawPile=s.drawPile.slice(3);
    if(s.hand.length!==3)throw Error('draw invariant: expected three cards');
  }
}
function colorOf(id){
  return ['trade','storage','rescue'].includes(book[id].tag)?'commerce':'community';
}
function colorFull(s,tag){
  return s.drawn.filter(id=>colorOf(id)===tag).length>=2;
}
function peeksLeft(s){
  return isHarbor(s)&&s.difficulty==='easy'&&s.phase==='plan'?3-(s.peekUsed??0):0;
}
function peek(state,index){
  if(state.peek)return fail('PEEK_PENDING','请先拿取或放回正在查看的牌');
  if(!peeksLeft(state))return fail('PEEK_LIMIT','当前没有查看机会');
  if(!isInt(index)||!state.offer[index]||!backFor(state,state.offer[index]).canPeek)
    return fail('PEEK','当前不能查看这张牌');
  const s=clone(state);
  const card=s.offer[index];
  s.peekUsed=(s.peekUsed??0)+1;
  s.peek={index,card};
  return {ok:true,state:s,card};
}
// Closing or undoing a peek is a recorded decision. The spent opportunity stays spent.
function returnPeek(state){
  if(!state.peek||state.phase!=='plan'||!isHarbor(state)||state.difficulty!=='easy')
    return fail('PEEK','没有正在查看的牌');
  const s=clone(state);s.peek=null;
  return {ok:true,state:s};
}
function reveal(state,index){
  if(!isHarbor(state)||state.phase!=='plan'||!isInt(index)||!state.offer[index])return fail('DRAW','当前不能翻这张牌');
  if(state.peek&&(state.peek.index!==index||state.peek.card!==state.offer[index]))
    return fail('PEEK_PENDING','只能拿取正在查看的牌，或将它放回');
  if(state.drawn.length>=3)return fail('LIMIT','今日已翻三张');
  if(!backFor(state,state.offer[index]).canDraw)return fail('COLOR_LIMIT','已翻两张同色牌，请翻另一种颜色');
  const s=clone(state);
  return {ok:true,state:s,...take(s,index)};
}
// Splice the same seat for manual and automatic draws. Only the live index
// shifts; position is the seat seen in the original fan of ten.
function take(s,index){
  const [card]=s.offer.splice(index,1),[position]=s.offerPositions.splice(index,1);
  s.peek=null;s.hand.push(card);s.drawn.push(card);
  return {card,index,position};
}
function discard(state){
  if(state.peek)return fail('PEEK_PENDING','请先拿取或放回正在查看的牌');
  return fail('DISCARD','拿到手的牌不能弃掉');
}
// 逐方向权限由 work/qa/engine/compile-rights.cjs 从内容表同步。
const rightsTable = {
  "tower": [[false,"both","分批","分船运完一趟即可交还渡船，石料总量有限"],[false,"never","确认","吊台改装已拆用船材，不能靠加班再造一台"],[true,"active","逐日","客渡按日留船，延长也要继续耽误修塔"],[true,"active","逐日","客货班次可再排一天，也可撤下后续班次"]],
  "pilot": [[true,"active","逐日","增派的是值班人手，撤班同时失去商船加成"],[true,"both","逐日","轮班表能增减班次，续班仍消耗库存"],[true,"active","逐日","原班表可维持或调整，延长不产生引航加收"],[true,"active","逐日","雾航是额外值守，可按下一班能见度调停"]],
  "warehouse": [[false,"never","确认","开栈一次占地用料，不靠续期重复取得建设与商船倍率"],[false,"never","确认","动库后须交付各区，不能放弃秩序代价或延长扩建倍率"],[true,"active","逐日","暂缓整修可以再拖或提早结束，损耗照算"],[false,"active","分批","按夜清场可停在批次之间，原有积货有限"]],
  "merchant": [[false,"never","确认","确认即为返航船留货留位，不能撤回库存承诺或续出另一船收入"],[false,"never","确认","承接小单也有交货义务，不能凭续期多卖货"],[false,"never","确认","拒单已经答复船主，不能重复获利或抹去失信"],[false,"never","确认","分批返航是同一批预约，末批仍须接收"]],
  "rescue": [[true,"never","受命","救援未完可增派一天，不能中途撤走全部救援"],[true,"never","受命","救生艇受命时即负救援责任，可延长搜索，不能撤回弃船"],[true,"active","逐日","岸上航讯可按班延长或收台，已报消息仍有效"],[true,"never","受命","岸船已经共同接应，允许加班直到遇险者脱险"]],
  "market": [[true,"active","先付","增设摊位先占料，开市后可续摊或收市，清水继续消耗"],[true,"both","逐日","轮换名额逐日分配，只调整后面的班次"],[true,"active","逐日","旧市可多开一天或提早散市，拥挤仍随之发生"],[false,"active","分批","清洗能在轮次间收工，洗完这一池没有第二份工程"]],
  "breakwater": [[false,"never","确认","裂口打开施工须完成封堵，不能重复计补缝"],[false,"never","确认","内堤承力工程必须收口，石料已砌入"],[true,"active","逐日","观察哨可延长或撤下，限制通航随观察结束"],[false,"active","分批","按段抢修可做完一段就停，裂隙长度有限"]],
  "patrol": [[true,"both","逐日","增派巡夜按班交接，多巡一天也可提前撤班"],[true,"both","逐日","两段换班可继续排人或恢复原班"],[true,"active","逐日","旧路线可再巡或换线，居民不满照计"],[true,"active","逐日","居民可续值或交回巡段，用过的物资不退"]],
  "grain": [[false,"never","确认","粮板对换已经约定总量，不能单方取消或加货"],[false,"never","确认","用工抵货是已欠的工日，不能抽走工人免债"],[false,"never","确认","拒换已经通知粮商，不能反复保留同一批粮"],[false,"never","确认","双方已备货待发，两程都应履约"]],
  "clinic": [[true,"both","逐日","按夜接诊，可停收新病人；续一天照耗药品"],[true,"both","逐日","志愿轮值可增减，不追收已发的物资"],[true,"active","逐日","急救限诊可延长或放开，已接诊者继续收治"],[true,"active","逐日","巡诊按站安排，可增开或取消后续站次"]],
  "buoy": [[false,"never","确认","浮标复位后位置已公布，不能凭续期再校一次"],[true,"both","逐日","临时灯可多守一夜或提前熄撤"],[true,"active","逐日","警示由岸员轮值，按班增撤"],[false,"never","确认","两线标记成套布设，不能留下半套航标"]],
  "dock": [[false,"never","确认","换入的板已固定，停牌不能还原破口或再铺一遍"],[false,"never","确认","备料即承接搭设，生效是通路修复的后效，不按日重复计搭板"],[true,"active","逐日","围栏可延留或提前撤掉，后续商船折半随之起止"],[false,"never","确认","主路补板是有终点的修复，不能拆回或重复领奖"]],
  "school": [[true,"both","逐日","课程按课时开设，可以加课或停掉后续课程"],[true,"both","逐日","船长轮讲可再排一人或停止排班"],[false,"active","分批","图册可停止派发，印好的数量有限，已发不收回"],[true,"active","逐日","随船授课可多排一航次或不再开课"]],
  "tax": [[true,"both","逐日","公开定额后逐日执行，调整只影响新航次，旧款不重算"],[true,"both","逐日","返港优惠窗口可延长或关闭，既有减免保留"],[true,"active","逐日","缓征可延后一天或提前截止，既往少收不补"],[true,"active","逐日","阶梯费率可继续执行或停用，已结船次不重算"]],
  "coldstore": [[false,"never","确认","密封条已经更换，保冷收益不能靠再买一天翻新"],[true,"active","逐日","备用区可多留或腾还，已转仓货物不倒扣"],[false,"active","分批","可停掉余货促销，已卖鱼获不能再卖一次"],[true,"active","逐日","借用邻仓按日续占或退仓，已付费用不退"]],
  "fire": [[false,"never","确认","全天演练是一次成套训练，后两天为训练后效，不重复开课"],[false,"both","分批","已训队伍保留成果，可取消余队，名单有限"],[false,"active","分批","可停止分发，规章印量固定且已发不退"],[true,"active","逐日","夜巡防火按班次延长或撤岗"]],
  "fuel": [[false,"never","确认","采买订单已发，不能撤销或多收一批煤"],[true,"active","逐日","按日调拨能追加或停发，不追回已交炉料"],[true,"active","逐日","可多用一天旧煤或停用，续用照耗库存"],[true,"active","逐日","配额逐日执行，可续行或提前解除"]],
  "ferry": [[true,"both","逐日","加班船可再开一天或撤后续班，已售航次照走"],[true,"both","逐日","错峰时刻可延用或恢复，已走班次不倒转"],[true,"active","逐日","原时刻表可继续也可调整，误船影响已发生"],[true,"active","逐日","优先顺序能延留或解除，已接救助仍须完成"]],
  "exchange": [[false,"never","确认","整批货已锁定对价，不能拆约或复制货款"],[false,"never","确认","小额仍是明确一笔交易，交割不能中断"],[true,"active","逐日","留货政策可延长或放开，继续留货仍少收入"],[false,"never","确认","联合报关是一套单证，货未清关不可中断"]],
  "ledger": [[false,"active","分批","按单核查可以停在单据之间，待查账目有限"],[false,"never","确认","清单公布后已披露，不能撤回或重复公布得分"],[true,"active","逐日","暂沿旧账可维持或终止，治安损失随之停止"],[false,"active","分批","逐张比对可停在两张之间，同一回执不重复计功"]],
  "bells": [[false,"never","确认","低音钟下炉铸造后不能撤料，成钟只有一口"],[true,"active","逐日","摇旗可增减拍卖场次，少收的摊费不补"],[true,"active","逐日","雾中停拍可延期或复拍，继续停就继续退款"],[true,"both","逐日","错时表逐日执行，恢复时刻不补早船损失"]],
  "well": [[false,"never","确认","管沟铺设后需封口通水，不能反复计铺管"],[true,"active","逐日","早间留井可续一天或取消，早船仍得等"],[true,"active","逐日","按桶收费可延续或停收，不返还此前水费"],[true,"active","逐日","按班派车送水，可增减后续班次，已付车资不退，续送仍占桶"]],
  "swing": [[false,"never","确认","拆齿轮后须装回可用一套，提速不能重复记"],[true,"both","逐日","开桥时刻表可按日沿用或撤销"],[true,"active","逐日","早市闭桥可再延一天或放行，错过的潮不补"],[true,"active","逐日","优先费可续收或停收，既有通行权照认"]],
  "dye": [[false,"never","确认","整岸出租即交使用权，不能靠停牌收回河岸"],[false,"never","确认","双方合资开池已出资，须交付完整池体"],[true,"active","逐日","公用洗场按日维护，可停开或再付清沟费"],[true,"both","逐日","只占晒架按日续退，已晾的布不退租，一次性资格不恢复"]],
  "rats": [[false,"never","确认","抬架涉及承重，完工后也不能再把粮架抬一层"],[true,"active","逐日","守夜工按夜付钱，可以撤岗或续雇"],[false,"active","分批","未卖散粮可撤摊，已破袋粮总量不会增加"],[true,"active","逐日","存粮占船可按日续借或归还，续借仍挤占船次"]],
  "twins": [[false,"never","确认","船号一经分配就用于验货，不能中断或再编号"],[false,"never","确认","认船只解决这张提单，认定交货后不可撤销"],[true,"active","逐日","留置待查可加时或放货，放货不等于已回信"],[false,"never","确认","已经放船无法追回，押金不产生第二笔手续费"]],
  "mirror": [[false,"never","确认","百叶窗装到楼上即成固定改造，不能按夜再装"],[true,"active","逐日","帆布每日可挂可撤，续挂仍影响住户"],[true,"active","逐日","夜间封湾可延期或重开，已等过的船时不返"],[true,"active","逐日","警戒艇可多守或撤回，续守继续耗油"]],
  "steps": [[false,"pending","开工","浮板未下水可放弃，连接后须稳固交付，不能再算一次搭设"],[false,"never","确认","扶手和水线配套固定，不能靠续期另刻一遍"],[true,"active","逐日","等退潮是每日卸货限制，可延留或撤除"],[true,"active","逐日","接货人按班付钱，可停雇或追加工日"]],
  "supper": [[false,"never","确认","夜宵份数已定，不能加单。港仓须按约供足大麦"],[false,"pending","开工","备砖时可放弃，起灶后必须砌完，不能按用餐次数重复建灶"],[true,"active","逐日","饭前收工按班安排，可延用或恢复夜卸"],[true,"both","逐日","夜摊按晚收租，能续摆或收摊，通道占用同步"]],
  "barrels": [[false,"never","确认","旧桶买卖一次成交，不能撤销或再买回同一批"],[true,"both","逐日","换桶台按日开关，已交付的桶不追回"],[true,"active","逐日","整桶采购按批追加或停止，下批仍要付桶钱"],[false,"pending","开工","开铺前可弃料，成铺后含基建收益，不用续期再开一家"]],
  "sample": [[false,"never","确认","抵租已转移货权，不能让同一批胡椒再抵一次"],[true,"both","逐日","试吃摊可再摆或提前收摊，续摆照耗食材"],[true,"active","逐日","现租规定可继续或改收实物，不重算旧租"],[false,"pending","开工","开搭前可取消，批市含搭棚收益，延长营业不应重复算建棚"]],
  "scale": [[false,"never","确认","秤台重封后已改变设备，不能反复封秤获益"],[true,"active","逐日","摊主监秤可多排一班或撤班，免摊费继续"],[true,"active","逐日","封秤查账可延期或提前解封，未查账不算完成"],[true,"active","先付","复秤点开设先付费，开张后可按日收摊或续办"]],
  "gutter": [[false,"never","确认","掀开沟板清淤须合拢路面，不能中途留坑"],[false,"pending","开工","滤篮尚未下沟可撤，固定后不能重复计安装"],[true,"active","逐日","水泵按天租，能停泵退租或续租"],[true,"active","逐日","铺主轮捞可加排或撤班，延长仍误开门"]],
  "flags": [[false,"never","确认","换旗后各船按新标识辨认，不可中途换回"],[true,"active","逐日","配哨由旗手逐班执行，能停哨或续吹"],[true,"active","逐日","逐船喊话可延用或撤岗，续用仍慢行"],[false,"pending","开工","备杆时可放弃，立杆后须整套交付，不能反复重建"]],
  "awning": [[true,"active","逐日","救急道靠每天留空和减租维持，可以续留或解除"],[false,"never","确认","已换折凳归店家，暂停不能换回原来座椅"],[false,"never","确认","撤座已经清场，再摆需要另作决定"],[false,"never","确认","后巷贯通须完成施工，不能重复打通"]],
  "mail": [[false,"never","确认","独用约签署即交出泊位，不能单方毁约或延长租期"],[true,"both","逐日","晨晚排班可再排一天或停排，已约班次照办"],[true,"active","逐日","菜船优先可维持或解除，续行仍要另雇送信船"],[false,"pending","开工","平台下水前可弃料，系泊后不能延时重复建台，一次性仍耗用"]],
  "boatyard": [[false,"never","确认","商船已上唯一船台，不能撤工甩掉渔船误潮的代价"],[true,"both","逐日","潮次可多排一轮或停止后续排班，在架船先收工"],[false,"never","确认","渔船已经占台补漏，货船等待不能撤销"],[false,"pending","开工","滑道备料时可弃料，动工后须完工，不能重复铺设"]],
  "auction": [[true,"never","受命","已许货主认领时限，不可提前拍掉，但可再宽限一天"],[false,"never","确认","验封开箱针对同一提单，拆封须完成认定"],[false,"never","确认","落槌即转手，不能追回箱子或重拍"],[false,"never","确认","代卖自接单起负保管和结款责任，不能多卖一批或提前扣下余款"]],
  "credit": [[false,"never","确认","整批赊销已交货，后续回款与缺货须一起结清"],[false,"never","确认","担保签下即承责，不能撤保或凭续期另作一单"],[true,"active","逐日","现款条件逐笔适用，可放宽或多维持一天"],[false,"never","确认","鱼货已折抵半款，运货和验收是一笔交易"]],
  "resin": [[false,"never","确认","松脂已封入罐口，不能撤回材料再封一次"],[false,"never","确认","松脂已投入船缝，缺油代价不能单独停掉"],[false,"never","确认","蜡按单买断替代封料，不能反复抵同一锅松脂"],[false,"pending","开工","备炉可取消且不退料，点炉后须完成本炉"]],
  "hay": [[false,"active","分批","翻晒可收起余草让坪，原垛晒干就结束"],[true,"both","逐日","屋顶可按日续借或还给住户，已经付的租金不退"],[false,"never","确认","热草丢弃不可恢复，不能再丢同一垛"],[false,"pending","开工","草棚未架可弃料，架起后必须固定承重"]],
  "kiln": [[true,"active","逐日","窑火按夜轮烧，停在两炉之间，续烧仍扰民"],[false,"never","确认","改烟囱须先拆旧顶，排烟恢复前不可弃工，完工不重复计建造"],[true,"active","逐日","停炉令可延期或解除，延长仍缺砖"],[false,"never","确认","旧砖收购已成交，不能多领一次拆房材料"]],
  "mooring": [[false,"never","确认","确认后即封桩拆基，不能留下空坑或反复计重埋"],[true,"active","逐日","邻桩分缆按日协调，可续借或交还，仍占邻位"],[true,"active","逐日","单缆限制可以延留或解除，移出的船期不追补"],[false,"never","确认","联排环已交铸，须成套交付，不按日再铸"]],
  "lodging": [[true,"active","逐日","会堂铺位按夜开放，可停接或继续付清扫费"],[true,"both","逐日","寄宿可续夜或停止安排新客，已住夜照付"],[true,"active","逐日","回船住宿可延用或放开，已受潮的夜晚不补"],[false,"pending","开工","阁楼备料可停，装铺后不能重复计改建和床租"]],
  "nursery": [[true,"active","逐日","托儿按早班开，停收新班不丢下已托孩子，续办仍供餐"],[true,"both","逐日","家长轮值可续排或取消下一班，误工照计"],[true,"active","逐日","延迟开炉可延用或恢复早班，误船损失已发生"],[false,"pending","开工","隔间未搭可取消，隔门施工后须收口，不能续建一遍"]],
  "lostfound": [[true,"active","逐日","保管期可延长或结束等待转交保管，不能替失主认领"],[false,"never","确认","鞋匠核对一双鞋后认领已定，不可反复验证获益"],[true,"active","逐日","第三方按日保管，可续付或接回，已付不退"],[false,"pending","开工","领物台备料可弃，安装后见证台只建一次"]],
  "tow": [[false,"never","确认","并拖已把两船系在一起，必须拖出急流才可解缆"],[false,"active","分批","第一船靠妥后可放弃余趟，两条船不能续出第三条"],[false,"both","分批","等潮可提前放弃，过了本次顺流窗口不再顺延"],[false,"pending","开工","绞车未装可取消，固定承力后不再重复起架"]],
  "soundings": [[false,"active","分批","复测能在测线之间收船，测完当前深槽不重复计量"],[false,"never","确认","渔线剪接后无法归还原线，这一次探深须收锤"],[true,"active","逐日","浅船限制可延留或放开，继续限制仍损泊费"],[false,"never","确认","测绘队接下整片水域，须交水深表，不能按日重复卖图"]],
  "driftwood": [[true,"active","逐日","拦木索可再挂或卸下，留索继续挡船"],[true,"active","逐日","打捞逐根付钱，可延长收购或停止接新木"],[false,"never","确认","烙印木已交还林场，不能再收回同一批"],[false,"pending","开工","栅栏部件可弃用，打入河床后须完成导流"]],
  "broker": [[true,"active","逐日","通译按日受雇，可续付或停雇"],[true,"active","逐日","逐单佣金可继续收或停收，成交佣金不退"],[true,"active","逐日","样品比价可再开或收场，已送样品不追回"],[true,"active","先付","通译桌先设点，开张后可加班或停业，不重算已谈成的交易"]],
  "lime": [[false,"never","确认","灰浆凝固前不能让车碾过，养护期满不再计功"],[true,"both","逐日","隔板可多留或撤走，留用原板不重复领料"],[true,"active","逐日","先放车的安排可延留或停止，墙面损伤也会继续"],[false,"never","确认","快干料拌入后不能分离，耗砂与补墙同算"]],
  "lettersack": [[true,"active","逐日","代读按日付工钱，停在两封信之间"],[false,"never","确认","隔帘读信角为一次空间改建，不能重复隔断"],[false,"never","确认","此批信已随船带走，不能停牌收回或再带一遍"],[true,"active","逐日","识字水手可换班或停读，续班仍耽误航时"]],
  "curfew": [[false,"both","分批","可停止发新牌，已发夜行权保留，本批牌额有限"],[false,"never","确认","守卫接车后须护送到门内，不能中途离队"],[false,"active","分批","可以提前开门，但等到天亮就是本次决定的终点"],[false,"pending","开工","柜体未安装可弃，装好后不再重复计建设"]],
  "dice": [[false,"never","确认","当面发薪须结清名册，不能把同一笔工钱再发一次"],[false,"both","分批","和解会谈可暂停，纠纷只有一宗，已收回的欠款不退"],[false,"never","确认","赌桌已清走，未解的欠薪纠纷不能靠停牌抹去"],[false,"pending","开工","寄存柜可在备料时取消，收存财物后不可丢下责任"]],
  "keys": [[true,"active","逐日","交钥匙按班见证，可再排一天或改回原制"],[false,"never","确认","锁芯一换旧钥匙即失效，必须配齐新钥匙"],[true,"active","逐日","单人保管可续任或交班，多任一天仍少复核"],[false,"never","确认","封签柜安装与交接为一次，不能反复领建造收益"]],
  "advance": [[false,"never","确认","借款到账即负债，不能撤牌免息或再借一袋"],[false,"never","确认","粮已抵薪，工人的报酬不能收回或再算一笔"],[true,"active","逐日","半班可续排或恢复全班，少卸的货不会自动补齐"],[false,"never","确认","预售时已用库存备位并承诺靠泊，不能撤约或重复出售"]],
  "bond": [[false,"never","确认","先付五资金赎回本金，后续减息非新业务，不能再次还本"],[false,"never","确认","债权已转为工程份额，不能单方收回出资"],[false,"never","确认","付息是现存债务，不能停付免债或用手牌擅自展期"],[false,"never","确认","优先权已经卖出，必须让位，不能重复卖同一权利"]],
  "ration": [[true,"active","逐日","调粮按趟执行，可停下批或加运，续行仍付脚钱"],[false,"never","确认","碎麦按批买断，分装完即止，无第二批货权"],[true,"active","逐日","自备口粮规定能延用或撤销，已自费的不补"],[false,"never","确认","种粮已开仓食用，不能撤回或再次动用原袋"]],
  "surplus": [[false,"active","分批","可停发剩余种粮，已分的收不回，原批种粮有限"],[false,"active","分批","能下架未售余粮，已售货款不退，本批不续卖"],[false,"both","分批","逐批入磨可停在两批之间，本堆好麦有限"],[false,"pending","开工","浸麦前可放弃备料，发芽后要做完这批麦芽"]],
  "shoal": [[false,"both","分批","挖沟可在工段间停工，沟深有终点，已坏竹筐不退"],[true,"active","逐日","浅滩步行接驳可延长或停用，续用仍让乘客涉泥"],[true,"active","逐日","等潮停渡可再停或复航，停渡期间仍损通航"],[false,"never","确认","沉排入水须固定成线，残排不能留在航道"]],
  "tidewindow": [[true,"active","逐日","客渡优先可续或取消，已退的货运费不追回"],[true,"active","逐日","货船优先可调整或延留，已经误市不追补"],[true,"active","先付","小艇购入不退，只续停后续分渡班次"],[true,"both","逐日","吃水排序可沿用或取消，已排过的船不重排"]],
  "capstan": [[true,"active","逐日","木齿每班更换，停用或续换都不退旧料，续用照耗"],[false,"never","确认","已交铁匠翻铸，重装整轮不可中断或重复结算"],[false,"active","分批","扛包可停在两趟之间，原船货量有限"],[true,"active","逐日","牛按天租，能续租或归还，已付租金不退"]],
  "heavyload": [[false,"never","确认","承载未验明不能复吊，验完同一吊索不再重复加固"],[false,"never","确认","双索起吊到落座是一趟，不能半空撤索"],[false,"never","确认","重货退回并退费已成事实，不能重复退同一件"],[false,"pending","开工","滚木未铺前可取消，载重上坡后须交付整坡"]],
  "recruits": [[true,"active","逐日","饭票逐班发，停发后续班次，续招继续耗粮"],[true,"both","逐日","短班时长可续设或恢复，修路缺工照算"],[true,"active","逐日","熟手按天付钱，可续雇或停雇"],[false,"both","分批","走访按户收尾，未访可停，名单问完不重复算招募"]],
  "volunteers": [[true,"active","逐日","夜巡按班支援，可续排或撤队，续派仍挤占引航"],[true,"active","逐日","按艇次加派或停派，已经出艇的救助不能中断"],[true,"both","逐日","补贴换来第二班人手，班表可加排或停排，补贴不退"],[false,"pending","开工","瞭望台未起架可弃料，架起后不能停在半空"]],
  "missingnets": [[true,"active","逐日","查车可延长或提前放行，误船时间已损失"],[false,"both","分批","可关闭尚未接报的悬赏，线索已报须付，同一失网不可续领"],[true,"active","逐日","公网按天借出，可续借或归库，已损耗的网不退"],[false,"both","分批","按张编结可停在两网之间，旧网编完不会再长出来"]],
  "spotcheck": [[true,"active","逐日","逐船检查可延长或改回抽查，续查继续压船"],[true,"active","逐日","空篮放行可继续或收紧，已漏检的货不追回"],[true,"both","逐日","抽签按班执行，可多抽一天或停抽"],[true,"active","先付","快道开设费不退，后续验货按日营业可开可停"]],
  "anchorage": [[false,"never","确认","锚区界桩和链长规则须成套交付，不能重复划区"],[false,"never","确认","潜水员下水后须安全解缆，两条链只解一次"],[true,"active","逐日","隔位留空可继续或恢复满泊，延长仍少泊位"],[false,"never","确认","浮筒建设与租金同算，不能靠续租再获建造收益"]],
  "lighter": [[true,"active","逐日","驳船按趟接货，可添班或收船，续运仍耗麻袋"],[false,"never","确认","卸重箱只为这次脱浅，未浮起前不可中断"],[false,"never","确认","改港令已发，船已转向，不能停牌追回退费"],[false,"pending","开工","外湾台可在备料时放弃，开建后必须交付完整卸货面"]],
  "convoy": [[false,"active","分批","可以不等盐船先走，本次船队开航后无法再等一轮"],[false,"never","确认","备用帆已借出保赶队，不能中途讨回或再借同一面"],[false,"never","确认","盐船已脱队，不能撤销已错过的护航"],[true,"never","受命","护航可加一天继续付费，已接下的两队不能丢在海上"]],
  "fishrun": [[false,"never","确认","明说只让一潮，承诺后不可提前驱网或再占一潮"],[true,"both","逐日","临时旁道可多守或撤标，已用标材不退"],[true,"active","逐日","收网令可延留或解除，鱼群游走的损失已发生"],[true,"both","逐日","岸池按网收鱼，可续收或收市，已转手的鱼不退"]],
  "splitlot": [[false,"never","确认","六家已分摊这一箱损失，不能反复摊派"],[false,"never","确认","同箱买主共验，验到一半不能确定各家份额"],[false,"never","确认","整箱退回即失去货权，不能再退第二次"],[false,"both","分批","分装可在两家之间暂停，杯子只有一箱，台租不退"]],
  "turnstile": [[true,"active","逐日","剪角按场执行，可增开或解除，旧票根仍作废"],[true,"both","逐日","售票规则可延续或停卖，已售家庭票照认"],[true,"active","逐日","侧门可继续开或关上，续开仍少收票钱"],[false,"never","确认","转门已订制安装，不能按日重收建造效果"]],
  "parade": [[false,"active","分批","游行经过一段可恢复货道，一次队伍不能反复走"],[false,"active","分批","静默可以提前解除，队尾走过就没有下一场"],[false,"never","确认","改道决定已通知沿岸，不能走到半途再改路线"],[false,"pending","开工","台架未搭可撤料，开工后须稳固交付，节庆席位有限"]],
  "stables": [[false,"never","确认","围栏必须闭合才拦得住马，不能留半圈或重复圈地"],[true,"active","逐日","马童按班接车，可续雇或交班，续班照付钱"],[true,"active","逐日","换车点可继续外移或恢复，绕行时间同步"],[false,"pending","开工","马厩开建前可撤，成厩后含固定建设收益，不按夜再建"]],
  "charter": [[false,"never","确认","包船保底量已签，须补足缺货，不能用停牌逃约"],[false,"never","确认","邻港拼舱已定分账，不能收回承诺或擅自扩单"],[true,"active","逐日","逐箱货价适用于后续托运，可续用或停发，已托运照付"],[false,"never","确认","回程货已承包，来回两程须履约，不能再领一趟收入"]],
  "granary": [[false,"never","确认","硬箱已改装固定，不能靠停牌还原材料或重复改装"],[true,"active","逐日","按到货付钱可延留或改价，已扣的漏损不重算"],[true,"active","逐日","耐摔货优先可加时或取消，续行仍占用岸边空间"],[true,"active","逐日","拾漏按天付钱，可以续雇或停雇"]],
  "canal": [[true,"both","逐日","通票可加售或停止新售，已出票必须通行"],[true,"active","逐日","按宽收费能按日更改，量过的船不退款"],[true,"active","逐日","免第二道闸费可延长或恢复收费，续免继续贴钱"],[false,"never","确认","两闸租约已经交给商会，不能单方终止或延长"]],
  "saltpan": [[false,"never","确认","长租签下即承诺使用期，不能提前退地或无偿续租"],[true,"active","逐日","逐潮分盐可续一潮或停在两潮之间，已分的不收回"],[false,"never","确认","到期交地后无权继续晒盐，不能反复省租"],[false,"never","确认","小池已划给租户，不能撤租或重复收建设收益"]],
  "drywall": [[false,"never","确认","直墙已沿滩放线砌筑，不能借中断抹掉占滩损失"],[false,"pending","开工","绕线备料可取消，砌下第一段后必须合龙"],[false,"never","确认","护岸桩已入土，停牌不能复原旧岸或免去掉土"],[false,"never","确认","潮门和池租一并约定，未交门不能弃约，租期不附送"]],
  "foundry": [[false,"never","确认","拆棚腾地即有搬迁代价，不能撤回或反复拆棚"],[false,"never","确认","约好替邻舍揭顶换瓦就须保证遮雨，不能把房顶留空"],[true,"active","逐日","有风停炉的规定可续用或解除，续停仍承担欠交成本"],[true,"active","逐日","守水车是值守工作，可续班或撤班，续守仍耗水具"]],
  "apprentice": [[true,"never","受命","收徒即承诺带完本期，可再教一天并继续贴学费"],[true,"both","逐日","工作台轮用按班安排，可增减后续时段"],[false,"never","确认","名额落槌即归买家，不能再卖或撤回"],[false,"pending","开工","出船前可取消本次派遣，上船后要带完这一程"]],
  "boundary": [[false,"never","确认","地界重测后涉及两户，必须落钉定界，不能重复确权"],[false,"never","确认","门扇改装已经动工，须装好再交付"],[false,"never","确认","旧门已拆，不能撤回或重复拆门收效"],[true,"active","逐日","占道按天收租，可续收或清道，已付当天不退"]],
  "infirmary": [[true,"active","逐日","按危重接收的政策可延续或改回，已收伤员不能弃治"],[true,"active","逐日","可延长留床或释放空床，已有病人不挪走"],[false,"never","确认","分摊医费已经议定，不能单方撤销或重复索款"],[false,"pending","开工","病房未搭可放弃备料，接诊后不能拆棚赶人"]],
  "insurance": [[false,"never","确认","按比例划赔即确定债权，不能停付余额或重复赔"],[false,"never","确认","小船优先赔付已定顺序，不能撤牌消除大船等待"],[false,"never","确认","材料交割后归船主，不能追回或再抵赔一次"],[false,"never","确认","联保份额为共同约定，不能单方撤回或再征一轮"]],
  "reserve": [[false,"active","分批","逐层倒仓可停在层与层间，原仓有底，不反复倒同一批"],[false,"never","确认","新旧粮交换已约定对手，两边交付不能截断"],[false,"active","分批","可停止剩余抽验，开过的袋子不能复原再抽"],[false,"pending","开工","斜槽未装可弃料，架体施工后须完成承重"]],
  "charts": [[false,"active","分批","可停发后续勘误，已标的图不收回，本版只改一处"],[false,"never","确认","错图召回涉及航行安全，须完成换版，不能重收一批"],[true,"active","逐日","港口告示可续贴或撤下，已抄走的位置仍有效"],[false,"pending","开工","制图前可取消测绘预算，印发后本版不重复建台获益"]],
  "relay": [[true,"never","受命","替班未到不能擅离，可继续留守并支付加班费"],[true,"both","逐日","岛上熟手轮班可增减，已上礁的人须完成交接"],[true,"active","逐日","长燃灯按夜补油，可换回人工或延用，续用照耗油"],[false,"pending","开工","驿站备料时可取消，开工后须交付，不能反复造站"]],
  "salvage": [[false,"never","确认","潜工按重分铜后货权转移，不能再分一遍"],[false,"never","确认","拍卖分款涉及两方，成交后须结清"],[false,"never","确认","原箱已还船主，潜工停捞的后果不能撤回"],[false,"never","确认","折价购铜已经成交，不能重复收料或退单"]],
  "tariff": [[false,"never","确认","互免协议约束两港，不能单方面恢复收费或延期"],[true,"both","逐日","验产地的执行口径可延用或调整，已盖印照认"],[false,"never","确认","拒收印章已经答复邻港，不能靠停牌补回过境船"],[false,"never","确认","两港合设站点已约人出资，须完成建站和交接"]],
  "subsidence": [[false,"active","分批","移箱可按区停下，岸边重箱有限，移走的不再算"],[false,"never","确认","浆液注入后须一次固结，不能抽回或重复计加固"],[true,"active","逐日","量尺按班读数，可再观察或撤班，沉降损耗继续"],[true,"active","逐日","浮台按日租，能续费或退租，已付不退"]],
  "pension": [[false,"never","确认","年资核定后应付差额已定，不能停发或重复补领"],[false,"never","确认","同额名单已经定款，不能重复计节省查档费"],[false,"never","确认","米粮替代本期抚恤，对已核定老人必须发足"],[true,"both","逐日","带班按工日续聘或停聘，已教的本领保留"]],
  "archive": [[false,"never","确认","接下抄录即负保密交付责任，公开后也不能收回披露或重复建架"],[true,"active","逐日","陪读按次收费，可再开或停接，已查档不追回"],[true,"active","逐日","只答航次的窗口按天开关，续开继续付抄查费"],[false,"pending","开工","阅览室筹备时可撤，开放原簿后知情和争执无法撤回"]],
  "council": [[true,"active","逐日","席次按轮更替，可续排或停止后续轮次，续排仍付交接费"],[false,"never","确认","外岛代表席位一经授予不能任意收回或再分一次"],[false,"never","确认","席位已竞租，不能提前收回免除说情后果或重复出租"],[false,"pending","开工","旁听席未建可取消，收下联署后不能抹去已递意见"]],
  "overtime": [[false,"never","确认","全班假已批，不能召回免掉误船，也不能重复清假"],[false,"never","确认","补休表已排给各工种，要兑现欠假，不能重复休同一日"],[false,"never","确认","假日已按双薪买回，欠薪必须付清，不能再买一次"],[false,"pending","开工","开训前可取消筹备，开课后必须带完这批替班员"]],
  "waste": [[false,"both","分批","按车筛渣可在两车间收工，本堆炉渣筛完即止"],[true,"active","逐日","清运按船结账，可增派或停发，已出船的运费照付"],[false,"never","确认","围存需封闭墙体，不能留一处漏口或重复堆墙"],[false,"pending","开工","入炉前可取消，熔炼启动须完成本炉，同一批铁不重复回收"]],
};
function directionRights(id,dir){
  const row=own(rightsTable,id)&&rightsTable[id][dir];
  if(!row)return {renewable:false,retire:'never',commitment:'',reason:'此方向尚未配置续停权限'};
  const [renewable,retire,commitment,reason]=row;
  return {renewable,retire,commitment,reason};
}
function projectChoice(s,p){
  const phase=!p?'empty':p.placed>=s.day?'draft':p.start>s.day?'pending':p.end<s.day?'expired':'active';
  const policy=p&&isHarbor(s)?directionRights(p.id,p.dir):null;
  const out={phase,serial:p?.serial,policy};
  const choice=(code,reason)=>({allowed:code==='OK',code,reason});
  const block=(code,reason)=>({...out,renew:choice(code,reason),retire:choice(code,reason)});
  if(!p)return block('EMPTY','场位为空');
  if(s.phase!=='plan'||s.peek)return block('PHASE',s.peek?'请先取牌或放回':'仅在安排时操作');
  if(phase==='draft')return block('DRAFT','今天暂排的项目请直接撤回安排');
  if(phase==='expired')return block('EXPIRED','项目已结束');
  const stop=!policy||policy.retire==='both'||policy.retire===phase;
  out.retire=stop?choice('OK','停止今日及以后效果，不退费用，不撤回往日影响'):
    choice('COMMITTED',(phase==='active'?'已生效，不能中止。':'已承诺，不能取消。')+policy.reason);
  out.renew=s.mode==='grace'?choice('GRACE','宽限期不能续期'):
    phase==='pending'?choice('PENDING','尚未生效'):
    p.renewed?choice('USED','本项目已续过一次'):
    policy&&!policy.renewable?choice('FIXED',policy.reason):
    !policy&&p.end!==s.day?choice('EARLY','标准构筑仅能在最后一个生效日续期'):
    s.mode==='endless'&&p.end>=s.deadline?choice('CAP','已覆盖自由探索最后一天'):
    choice('OK',p.end>=s.deadline&&policy?'消耗一张手牌延长一天，仅继续探索或进入宽限时可能生效':'消耗一张手牌，原方向效果和代价延长一天');
  return out;
}
function projectOptions(s,slot,plans=[],payment=null){
  const out=projectChoice(s,s.slots[slot]);
  if(plans.some(a=>a.slot===slot)){
    const busy={allowed:false,code:'RESERVED',reason:'此场位已有安排，请先撤回'};
    return {...out,renew:busy,retire:{...busy}};
  }
  const cards=s.hand.filter(id=>!plans.some(a=>a.card===id));
  if(out.renew.allowed&&!(payment===null?cards.length:cards.includes(payment)))
    out.renew={allowed:false,code:'CARD',reason:'需要一张尚未安排的手牌'};
  return out;
}
function eligibleRenew(s,p){
  if(isHarbor(s))return projectChoice(s,p).renew.allowed;
  return s.mode!=='grace' && active(p,s.day) && !p.renewed && p.end===s.day &&
    (s.mode!=='endless'||p.end<s.deadline);
}
function eligibleRetire(s,p){return projectChoice(s,p).retire.allowed;}
// Only the plan is mutable. The replay log is append-only and is not copied for every simulated move.
function copyForTurn(s){
  return {...s, slots:s.slots.map(p=>p&&{...p}), values:{...s.values}, spent:[...s.spent]};
}
// The hand funds all fees from opening reserves. New income never funds a sibling action.
function immediateFor(s,id,dir){
  const table=isHarbor(s)?Immediate.harbor:Immediate.standard;
  return {...table?.[id]?.[dir]};
}
function immediateDelta(s,id,dir){
  const net=immediateFor(s,id,dir);
  const cost=cardFor(s,id).variants[dir].cost;
  for(const [k,n] of Object.entries(cost))net[k]=(net[k]||0)-n;
  return net;
}
function canResolveNow(state,plans=[],card){
  if(!Array.isArray(plans)||!state?.hand)return false;
  if(card===undefined)card=state.hand.find(id=>!plans.some(a=>a?.card===id));
  return !!card&&prepare(state,[...plans,{type:'instant',card,dir:2,slot:null}]).ok;
}
function prepare(state,actions=[]){
  if(state?.draftOnly)return fail('DRAFT','请从本日原状态一次提交全部安排');
  if(!state||state.phase!=='plan')return fail('PHASE','当前不能安排事务');
  if(state.peek)return fail('PEEK_PENDING','请先拿取或放回正在查看的牌');
  if(!Array.isArray(actions))return fail('ACTIONS','安排必须为列表');
  const s=copyForTurn(state),used=new Set(),retire=new Set(),reserved=new Set(),fees=empty(),gains=empty(),transactions=[],chosen=[];
  const instant=[];
  for(const a of actions){
    if(a?.type==='instant'){
      if(a.slot!==null||a.dir!==2)return fail('INSTANT','当场办结只能向下，不占场位');
      instant.push({type:'instant',card:a.card,dir:2,slot:null});
      continue;
    }
    if(instant.length)return fail('INSTANT','当场办结须在其他安排之后');
    if(!a||!isInt(a.slot)||a.slot<0||a.slot>=12)return fail('SLOT','场位无效');
    if(a.type!=='retire')continue;
    if(!s.slots[a.slot]||retire.has(a.slot))return fail('EMPTY','没有可终止的事务');
    const option=projectChoice(s,s.slots[a.slot]).retire;
    if(!option.allowed)return fail('RETIRE',option.reason);
    retire.add(a.slot);s.slots[a.slot]=null;
  }
  for(const a of actions){
    if(a.type==='retire')continue;
    if(!['place','renew','instant'].includes(a.type))return fail('TYPE','未知安排');
    if(a.type!=='instant'){
      if(reserved.has(a.slot))return fail('DUP_SLOT','同一场位不能重复安排');
      reserved.add(a.slot);
    }
    if(!s.hand.includes(a.card)||used.has(a.card))return fail('CARD','手牌无效或已安排');
    used.add(a.card);
    if(used.size>3)return fail('LIMIT','每天最多使用三张手牌');
    if(a.type==='instant'){
      if(s.slots.some((p,i)=>!reserved.has(i)&&(!p||eligibleRetire(s,p)||eligibleRenew(s,p))))
        return fail('INSTANT','还有空位或可撤换、可续期的旧项目');
      continue;
    }
    if(a.type==='renew'){
      if(!eligibleRenew(s,s.slots[a.slot]))return fail('RENEW',isHarbor(s)?projectChoice(s,s.slots[a.slot]).renew.reason:'该项目现在不能续期');
      chosen.push({type:'renew',card:a.card,slot:a.slot});
      continue;
    }
    if(s.slots[a.slot])return fail('OCCUPIED','场位已被占用');
    if(!isInt(a.dir)||a.dir<0||a.dir>3)return fail('DIR','方向无效');
    const v=cardFor(s,a.card).variants[a.dir];
    if(isHarbor(s)&&s.day+v.delay>hardLimit(s))return fail('EXPIRED','来不及在最后一天前生效');
    for(const [k,n] of Object.entries(v.cost))fees[k]+=n;
    chosen.push({type:'place',card:a.card,slot:a.slot,dir:a.dir});
  }
  for(const k of METRICS)if(fees[k]>s.values[k])return fail('COST','储备不足，试试另一种处理');
  const immediate=empty();
  const normalized=[...retire].map(slot=>({type:'retire',slot})).concat(chosen)
    .sort((a,b)=>a.slot-b.slot || (a.type==='retire'?-1:1)).concat(instant);
  for(const a of normalized){
    if(a.type==='renew'){
      s.slots[a.slot].end++;s.slots[a.slot].renewed=true;
    }else if(a.type==='place'||a.type==='instant'){
      const gain=immediateFor(s,a.card,a.dir);
      for(const [k,n] of Object.entries(gain))gains[k]+=n;
      if(isHarbor(s)&&book[a.card].once)s.spent.push(a.card);
      if(a.type==='instant'){
        transactions.push({type:'instant',id:a.card,dir:2,slot:null,serial:null,fees:{},gains:gain});
        continue;
      }
      const p=createProject(a.card,a.dir,s.day,++s.serial,s);
      transactions.push({slot:a.slot,id:a.card,dir:a.dir,serial:p.serial,
        fees:{...projectFor(s,p).cost},gains:gain});
      if(isHarbor(s))p.end=Math.min(p.end,hardLimit(s));
      s.slots[a.slot]=p;
    }
  }
  for(const k of METRICS){
    immediate[k]=gains[k]-fees[k];
    s.values[k]+=immediate[k];
  }
  return {ok:true,state:{...s,draftOnly:true},fees,gains,immediate,transactions,actions:normalized};
}

function settleDay(state,day=state.day){
  const s=copyForTurn(state),effective=[];
  delete s.draftOnly;
  s.slots.forEach((p,slot)=>{
    if(active(p,day))effective.push({p,slot,c:cardFor(s,p.id),v:projectFor(s,p)});
  });
  const count=id=>effective.filter(x=>x.p.id===id&&x.p.dir!==2).length;
  const pilots=count('pilot'),warehouses=count('warehouse');
  const limited=isHarbor(s)&&effective.some(x=>x.p.id==='dock' && x.p.dir===2);
  const delta=empty(),ledger=[];
  const starts=unique(effective.filter(x=>x.p.start===day).map(x=>x.c.tag)).sort();
  function post(line){delta[line.metric]+=line.amount;ledger.push(line);}
  for(const {p,slot,c,v} of effective){
    for(const [metric,base] of Object.entries(v.effect)){
      let add=0,multNum=1,multDen=1;
      const causes=[];
      const support=v.support?.metric===metric?v.support:null;
      if(support){
        for(const {p:other} of effective){
          if(other.dir===support.dir&&support.sources.includes(other.id))causes.push(other.id);
        }
        if(causes.length)add=support.amount;
      }
      if(c.id==='merchant'&&p.dir!==2&&metric==='money'){
        add=2*pilots;multNum=3**warehouses;multDen=2**warehouses;
        if(pilots)causes.push('pilot');
        if(warehouses)causes.push('warehouse');
        if(limited){multDen*=2;causes.push('dock');}
      }
      if(isHarbor(s) && c.id==='market' && metric==='money' && count('merchant')){
        add+=1;causes.push('merchant');
      }
      if(isHarbor(s) && c.tag==='trade' && metric==='money' && s.values.order<5 && base>0){
        add-=1;causes.push('order');
      }
      const amount=Math.trunc((base+add)*multNum/multDen)||0;
      const line={kind:'project',day,serial:p.serial,slot,id:p.id,metric,base,add,multNum,multDen,amount};
      if(support)line.support=support;
      if((isHarbor(s)||support)&&causes.length)line.causes=causes;
      post(line);
    }
  }
  for(const t of starts){
    if(s.previousStarts.includes(t))post({kind:'chain',day,tag:t,metric:TAGS[t].metric,amount:1});
  }
  for(const metric of ['money','stock'])post({kind:'upkeep',day,metric,amount:-1});
  if(isHarbor(s)){
    if(effective.length>=6)post({kind:'crowd',day,metric:'order',amount:-(effective.length-5)});
    if(s.values.money===0)post({kind:'arrears',day,metric:'trust',amount:-3});
    if(s.values.stock===0)post({kind:'shortage',day,metric:'works',amount:-3});
  }
  const weather=s.weather[day-1];
  if(['浓雾','强风','寒潮'].includes(weather)&&!(isHarbor(s)&&count('breakwater')))
    post({kind:'weather',day,metric:'sail',amount:-1,weather});
  const actual=empty();
  for(const k of METRICS){
    s.values[k]=Math.max(0,state.values[k]+delta[k]);
    actual[k]=s.values[k]-state.values[k];
  }
  s.previousStarts=starts;s.slots=s.slots.map(p=>p&&p.end>day?p:null);
  return {state:s,delta,actual,ledger,starts,weather};
}

function chooseSupply(s){
  const outside=isHarbor(s)?
    Pool.offer({...candidateInput(s),seed:s.seed+'|'+s.season+'|supply',active:s.deck,catalog:harborCards.filter(c=>stagedCards.length?Pool.resident(c):!c.once),limit:harborCards.length}).ids:
    CARDS.map(c=>c.id).filter(id=>!s.deck.includes(id));
  const sh=randomize(outside,s.deckRng);
  s.deckRng=sh.rng;s.supply=sh.array.slice(0,2);s.phase='supply';
}
function checks(s){
  return s.targets.map(k=>({metric:k,goal:s.goals[k],value:s.values[k],pass:s.values[k]>=s.goals[k]}));
}
function lockVictory(s){
  const c=checks(s);
  if(s.season===3 || s.won || !c.every(x=>x.pass))return false;
  s.won={day:s.day,values:{...s.values},deck:s.deck.slice(),spent:s.spent.slice(),storySeen:s.storySeen.slice(),checks:c};
  s.result={day:s.day,win:true,checks:c};
  s.phase='end';s.supply=[];
  return true;
}
// Test the final, clamped balance only. Pending costs and individual
// postings cannot end a game, nor can exploration revoke a prior win.
function depleted(s){
  return s.season!==3 && !s.won && s.mode!=='endless' &&
    s.values.money===0 && s.values.stock===0;
}
function conclude(s) {
  if(depleted(s)){
    s.result={win:false,reason:'depleted',day:s.day,checks:checks(s)};
    s.phase='end';s.supply=[];
    return true;
  }
  if(s.season===3 && s.day>=s.deadline){
    s.phase='end';s.result={win:null,checks:[],day:s.day,prologue:true};return true;
  }
  if(s.mode==='endless'){
    if(s.day<s.deadline)return false;
    s.phase='end';
    s.result={win:true,checks:s.won.checks,day:s.won.day,played:s.day};
    return true;
  }
  if(isHarbor(s)){
    if(lockVictory(s))return true;
    if(s.day<s.deadline)return false;
    if(s.mode==='normal'){
      const last=Math.max(s.day,...s.slots.filter(Boolean).map(p=>p.end));
      if(last>s.day){s.mode='grace';s.deadline=last;return false;}
    }
  }
  if(s.day>=s.deadline){
    const c=checks(s);s.result={win:c.every(x=>x.pass),checks:c,day:s.day};
    s.phase='end';s.supply=[];return true;
  }
  return false;
}
function advance(s){
  const supply=isHarbor(s)?(s.day%4===0 && !s.replacements.some(r=>r.day===s.day)):s.drawPile.length===0;
  if(supply)chooseSupply(s);else {s.day++;draw(s);}
}
// Every unused card can pay for down, enter any free or removable seat, or
// renew any eligible project. Each ordinary action uses exactly one seat, so
// the order cannot reduce the number of cards handled by ordinary projects.
function assignment(s,manual,fees){
  const auto=[],costs={...fees};
  const busy=new Set(manual.filter(a=>a.card).map(a=>a.slot));
  const freed=new Set(manual.filter(a=>a.type==='retire').map(a=>a.slot));
  for(const card of s.hand){
    if(manual.some(a=>a.card===card))continue;
    const key=JSON.stringify([s.seed,s.season,s.day,card,'delegate']);
    const pick=(list,label)=>list[next(hash(key+label))%list.length];
    const seats={place:[],renew:[],replace:[]},vacated=[];
    s.slots.forEach((p,slot)=>{
      if(busy.has(slot))return;
      if(freed.has(slot))vacated.push(slot);
      else if(!p)seats.place.push(slot);
      else{
        if(eligibleRetire(s,p))seats.replace.push(slot);
        if(eligibleRenew(s,p))seats.renew.push(slot);
      }
    });
    // Keep a manually vacated seat clear when other choices suffice.
    const lastClassic=!isHarbor(s)&&s.day>=s.deadline;
    if(!seats.place.length&&!seats.replace.length&&(!seats.renew.length||lastClassic))seats.place=vacated;
    const kinds=[];
    if(seats.place.length)kinds.push('place');
    if(seats.renew.length&&(!lastClassic||(!seats.place.length&&!seats.replace.length)))kinds.push('renew');
    if(seats.replace.length)kinds.push('replace');
    if(!kinds.length){
      auto.push({card,type:'instant',dir:2,slot:null,fees:{},gains:immediateFor(s,card,2)});
      continue;
    }
    const type=pick(kinds,'kind'),slot=pick(seats[type],'slot');
    busy.add(slot);
    if(type==='renew'){
      auto.push({card,type,slot,dir:s.slots[slot].dir,renewed:s.slots[slot].id});
      continue;
    }
    const variants=cardFor(s,card).variants;
    const dirs=[0,1,2,3].filter(d=>{
      const v=variants[d];
      return (!isHarbor(s)||s.day+v.delay<=hardLimit(s))&&
        Object.entries(v.cost).every(([k,n])=>costs[k]+n<=s.values[k]);
    });
    // Keep the seeded direction if it can still have an effect. Reuse the
    // same roll for a late, unrewarded job. Manual commitments stay legal.
    const roll=next(hash(key+'dir'));
    let dir=dirs[roll%dirs.length];
    if(!isHarbor(s)&&s.day+variants[dir].delay>s.deadline){
      const timely=dirs.filter(d=>s.day+variants[d].delay<=s.deadline||
        Object.values(immediateDelta(s,card,d)).some(n=>n>0));
      if(!timely.includes(dir))dir=timely[roll%timely.length];
    }
    const cost=variants[dir].cost;
    for(const [k,n] of Object.entries(cost))costs[k]+=n;
    const entry={card,type,slot,dir,fees:{...cost},gains:immediateFor(s,card,dir)};
    if(type==='replace'){
      entry.removed=s.slots[slot].id;
      entry.removedSerial=s.slots[slot].serial;
    }
    auto.push(entry);
  }
  return auto;
}

// Branch only on the immutable opening and card. Reopening the preview,
// changing click order or consuming another card never advances a shared RNG.
function prepareDay(state,actions=[]){return planDay(state,actions,true);}
function planDay(state,actions,complete){
  // Validate before filling the hand. A guessed face cannot be reserved.
  let plan=prepare(state,actions);
  if(!plan.ok)return plan;
  const manualActions=plan.actions,autoDraws=[];
  if(complete&&isHarbor(state)&&state.hand.length<3){
    if(!state.offer||!state.offerPositions)return fail('DRAW','确认过日需要完整的本日牌堆');
    state={...state,hand:state.hand.slice(),drawn:state.drawn.slice(),
      offer:state.offer.slice(),offerPositions:state.offerPositions.slice()};
    while(state.hand.length<3){
      const seats=state.offer.map((_,i)=>i).filter(i=>backFor(state,state.offer[i]).canDraw);
      if(!seats.length)return fail('DRAW','没有可补取的候选牌');
      const key=JSON.stringify([state.seed,state.season,state.day,state.hand.length,'draw']);
      autoDraws.push(take(state,seats[next(hash(key))%seats.length]));
    }
  }
  if(complete&&state.hand.length!==3)return fail('HAND','每日须处理三张牌');
  const auto=assignment(state,manualActions,plan.fees);
  if(auto.length){
    const batch=manualActions.slice();
    for(const {type,card,slot,dir} of auto){
      if(type==='instant'){batch.push({type,card,slot,dir});continue;}
      if(type==='replace')batch.push({type:'retire',slot});
      batch.push(type==='renew'?{type,slot,card}:{type:'place',slot,card,dir});
    }
    plan=prepare(state,batch);
    if(!plan.ok)return plan;
  }
  return {...plan,manualActions,auto,autoDraws};
}
function confirm(state,actions=[]){return finishDay(state,prepareDay(state,actions));}
function finishDay(state,p){
  if(!p.ok)return p;
  const v=settleDay(p.state),s=v.state;
  const record={day:state.day,hand:s.hand.slice(),drawn:s.hand.slice(),actions:p.actions,fees:p.fees,
    manualActions:p.manualActions,auto:p.auto,autoDraws:p.autoDraws,
    gains:p.gains,immediate:p.immediate,transactions:p.transactions,weather:v.weather,ledger:v.ledger,
    net:Object.fromEntries(METRICS.map(k=>[k,s.values[k]-state.values[k]])),
    values:clone(s.values),delta:v.delta,actual:v.actual};
  if(isHarbor(s)){
    s.peekUsed=0;
    s.offerPositions=[];
    s.recent=record.drawn.slice();
    updateStage(s,'day');
  }
  s.history=[...state.history,record];s.hand=[];s.offer=[];
  if(!conclude(s))advance(s);
  return {ok:true,state:s,record,prepared:p.state};
}
function continueFree(state){
  if(!isHarbor(state)||state.phase!=='end'||state.mode==='endless'||state.day>=caps[state.season]||
      (!state.won&&!state.result?.prologue))return fail('ENDLESS','无法继续经营');
  const s=clone(state);
  s.mode='endless';s.deadline=caps[s.season];s.result=null;
  advance(s);return {ok:true,state:s};
}
function replenish(state,newCard=null,oldCard=null,choiceId=null){
  if(state.phase!=='supply')return fail('PHASE','尚未到补给');
  if((newCard===null)!==(oldCard===null) || (newCard!==null&&(!state.supply.includes(newCard)||!state.deck.includes(oldCard))))
    return fail('SWAP','请选一张新牌和一张旧牌，或跳过');
  const s=clone(state),entry={day:s.day,newCard,oldCard};
  if(newCard!==null)s.deck[s.deck.indexOf(oldCard)]=newCard;
  if(isHarbor(s)){
    if(stagedCards.length&&newCard)s.pendingSwap=newCard;
    const scene=Story.page('milestone',state);
    if(choiceId!==null){
      const opt=scene.choices.find(c=>c.id===choiceId);
      if(!opt)return fail('STORY','剧情选择无效');
      for(const [key,n] of Object.entries(opt.reward))s.values[key]=Math.max(0,s.values[key]+n);
      entry.reward=clone(opt.reward);entry.choiceId=choiceId;
    }
    updateStage(s,'reward');
    entry.story=scene.id;s.storySeen.push(scene.id);
  }else{
    const sh=randomize(s.deck,s.deckRng);s.drawPile=sh.array;s.deckRng=sh.rng;
  }
  s.replacements.push(entry);s.supply=[];
  if(!(isHarbor(s)&&lockVictory(s))){s.day++;draw(s);}
  return {ok:true,state:s};
}
function preview(state,actions=[]){
  if(state?.difficulty==='hard')return fail('PREVIEW','硬核模式无法预览');
  const p=planDay(state,actions,false);if(!p.ok)return p;
  const s=p.state,timeline=[];let sim=s,locked=!!s.won;
  const last=unbounded(s)?Math.min(caps[s.season],Math.max(s.deadline,...s.slots.filter(Boolean).map(x=>x.end))):currentLimit(s);
  for(let i=0;i<3 && state.day+i<=last;i++){
    const date=state.day+i,v=settleDay(sim,date);
    timeline.push({day:date,values:{...v.state.values},delta:v.delta,actual:v.actual,ledger:v.ledger});
    sim=v.state;
    if(!locked&&depleted(sim)){
      timeline.at(-1).reason='depleted';
      break;
    }
    if(isHarbor(sim)&&sim.season!==3&&checks(sim).every(c=>c.pass))locked=true;
  }
  return {ok:true,fees:p.fees,gains:p.gains,immediate:p.immediate,transactions:p.transactions,
    slots:s.slots,actions:p.actions,days:timeline,auto:p.auto,manualActions:p.manualActions,
    pendingDraws:3-s.hand.length};
}

function nextSeason(state,options={}){
  const spring=state.season===3;
  if(state.phase!=='end'||(!spring&&(!state.result.win||!state.campaign||state.season===2)))return fail('SEASON','不能进入下一季');
  const r=spring||state.season===0?(options.route||state.route):state.route;
  if(!own(ROUTES,r))return fail('GOALS','路线无效');
  const t=options.targets||initialTargets(r,isHarbor(state));
  if(!validTargets(t)||(isHarbor(state)&&!t.every(k=>groups[r].includes(k))))return fail('GOALS','目标无效');
  // Exploring after success cannot alter the inherited deck or the official result.
  const atWin=state.won;
  const past=spring ? [] : [...state.past,{season:state.season,route:state.route,values:atWin?.values||state.values,
    goals:state.goals,result:atWin?{day:atWin.day,checks:atWin.checks,win:true}:state.result}];
  const s=newGame({seed:state.seed,ruleset:state.ruleset,season:spring?0:state.season+1,
    difficulty:state.difficulty,route:r,campaign:state.campaign,deck:spring?undefined:atWin?.deck||state.deck,targets:t,past});
  if(!spring&&isHarbor(s)){s.spent=(atWin?.spent||state.spent).slice();s.storySeen=(atWin?.storySeen||state.storySeen).slice();draw(s);}
  return {ok:true,state:s};
}
function restart(s,options={}){
  const original=s.start || s;
  return newGame({seed:s.seed,season:s.campaign&&s.season!==3?0:s.season,ruleset:s.ruleset,
    difficulty:s.difficulty,route:original.route,campaign:s.campaign,targets:original.targets,
    deck:!s.past.length?original.deck:undefined,...options});
}
function step(s,op){
  switch(op?.type){
    case 'peek':return peek(s,op.index);
    case 'return':return returnPeek(s);
    case 'draw':return reveal(s,op.index);
    case 'discard':return discard(s,op.card);
    case 'day':return confirm(s,op.actions);
    case 'supply':return replenish(s,op.newCard??null,op.oldCard??null,op.choiceId??null);
    case 'season':return nextSeason(s,op.config);
    case 'endless':return continueFree(s);
    case 'restart':return {ok:true,state:restart(s,op.config)};
    default:return fail('TYPE','未知回放操作');
  }
}
// The single-argument entry point is for whole files only. The pair overload
// is retained for trusted strategy generators and tests that construct inputs.
function replay(config,operations){
  if(arguments.length===1){
    const reader=typeof module==='object'&&module.exports?require('./play-log'):globalThis.HarborPlayLog;
    return reader?.replay(config)??fail('FORMAT','缺少本版复盘程序');
  }
  return replayTrusted(config,operations);
}
// Pre-delegation moves cannot be reinterpreted as a three-card day.
function replayLegacy(){return fail('VERSION','请在录制这份回放的原版本中查看');}
function replayTrusted(config,operations){
  if(!config||typeof config!=='object'||Array.isArray(config)||!Array.isArray(operations)||
     (own(config,'ruleset')&&!['standard','harbor'].includes(config.ruleset))||
     (own(config,'deck')&&!validDeck(config.deck,isHarbor(config))))return fail('FORMAT','配置或操作格式无效');
  let state;
  try{state=newGame(config)}catch{return fail('FORMAT','配置或操作格式无效');}
  const records=[];
  for(let i=0;i<operations.length;i++){
    const op=operations[i],r=step(state,op);
    if(!r.ok)return {...r,index:i,state,records};
    records.push({index:i,type:op.type,record:r.record||null});
    state=r.state;
  }
  return {ok:true,state,records};
}
function backFor(s,id){
  // Classic pilot watches the cape light. Harbor still draws by event tag.
  const tag=id==='pilot'&&!isHarbor(s)?'community':colorOf(id);
  const canDraw=isHarbor(s)&&s.phase==='plan'&&s.offer.includes(id)&&s.drawn.length<3&&!colorFull(s,tag)
    &&(!s.peek||(s.peek.card===id&&s.offer[s.peek.index]===id));
  return {tag,canDraw,canPeek:canDraw&&!s.peek&&peeksLeft(s)>0};
}
// The rack only needs public card-back availability and the current peek.
// Do not clone the entire campaign history on each draw/placement render.
function drawView(state){
 const backs=state.offer.map(id=>backFor(state,id));
 if(!isHarbor(state))return {backs};
 const peek=state.peek?{index:state.peek.index,card:state.peek.card}:null;
 return {backs,peeksLeft:peeksLeft(state),peek};
}
function publicView(state){
  const s=clone(state);delete s.drawPile;delete s.deckRng;
  s.weather=s.weather.map((v,i)=>i+1<=s.day+2?v:null);
  if(isHarbor(state)){s.peeksLeft=peeksLeft(state);s.peek=s.peek??null;delete s.peekUsed;delete s.offerPositions;}
  s.backs=state.offer.map(id=>backFor(state,id));delete s.offer;
  return s;
}
function availablePlace(s,actions=[]){
  const freed=new Set(actions.filter(a=>a.type==='retire').map(a=>a.slot));
  const taken=new Set(actions.filter(a=>a.type!=='retire').map(a=>a.slot));
  return s.slots.findIndex((p,i)=>(!p||freed.has(i))&&!taken.has(i));
}
function autoPlace(state,actions,card,dir){
  const slot=availablePlace(state,actions);
  if(slot<0)return fail('FULL','场位已满');
  const a={type:'place',slot,card,dir},p=prepare(state,[...actions,a]);
  if(!p.ok)return p;
  return {ok:true,action:a,actions:[...actions,a]};
}
return {newGame,classicOpening,prepare,prepareDay,replayTrusted,replayLegacy,preview,confirm,replenish,nextSeason,restart,replay,publicView,drawView,autoPlace,availablePlace,canResolveNow,
  active,variant,createProject,settleDay,empty,hash,next,randomize,validDeck,canBuild,openingCard,validTargets,clone,cardFor,projectFor,immediateFor,immediateDelta,
  continueFree,step,reveal,peek,returnPeek,peeksLeft,discard,initialTargets,eligibleRenew,eligibleRetire,projectOptions,directionRights,backFor,seasons,groups,caps,dateFor,harborCards,
  currentLimit,projectWindow,isHarbor};
});
