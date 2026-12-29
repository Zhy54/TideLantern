'use strict';
// 固定算例核对手算期望。随附回放另做端到端一致性检查。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
let D,R,S;
try{
 D=require('../reference/cards');R=require('../reference/rules');S=require('./strategies');
}catch(e){
 console.error('FAIL R01/R15 | 加载卡表、规则和策略模块\n预期: 三个模块均可读取\n实际: '+e.message);
 process.exit(1);
}
let failures=0,total=0;
function test(req,step,fn){
 const id='T'+String(++total).padStart(2,'0');
 try{fn();console.log('PASS '+id+' '+req+' | '+step)}
 catch(e){
  failures++;
  const expected='expected' in e?String(JSON.stringify(e.expected)):'不抛异常';
  const actual='actual' in e?String(JSON.stringify(e.actual)):e.message;
  console.error('FAIL '+id+' '+req+' | '+step+'\n预期: '+expected+'\n实际: '+actual);
 }
}
// 构造牌组只走规则入口。种子 443 另从实际首抽复验，不使用自定义牌组。
const fixedDeck='tower pilot warehouse merchant rescue market breakwater patrol grain clinic buoy dock'.split(' ');
const init=()=>R.newGame({seed:'换牌-454',deck:fixedDeck.slice()});
const day=(s,a=[])=>{const r=R.confirm(s,a);assert.equal(r.ok,true,r.message);return r.state;};
const p=(id,dir,placed,start,end,serial,renewed=false)=>({id,dir,placed,start,end,serial,renewed});
test('R01/R04','数据：20 事件×4朝向、每向三种非零属性，时间范围',()=>{
 assert.equal(D.CARDS.length,20);assert.equal(new Set(D.CARDS.map(c=>c.id)).size,20);
 for(const c of D.CARDS){assert.equal(c.variants.length,4);for(const v of c.variants){assert.equal(Object.keys(v.effect).length,3);assert.ok(Object.values(v.effect).every(n=>Number.isInteger(n)&&n!==0));assert.ok([0,1,2].includes(v.delay));assert.ok([2,3].includes(v.duration));assert.ok(Object.values(v.cost).every(n=>n>=0&&Number.isInteger(n)));}}
 // 基表保留修塔四向的原值。经典规则另行覆盖费用、即时收益和部分持续效果。
 const tower=D.BY_ID.tower.variants;
 assert.equal(new Set(tower.map(v=>v.title.trim()).filter(Boolean)).size,4);
 assert.deepEqual(tower.map(v=>[v.delay,v.duration,v.cost,v.effect]),[
  [0,3,{money:3,stock:1},{works:4,sail:1,trust:1}],
  [1,3,{money:2,stock:2},{works:5,sail:1,order:1}],
  [0,2,{money:1},{sail:3,trust:2,works:-1}],
  [0,3,{money:2},{works:2,sail:2,trust:1}]
 ]);
 assert.equal(fs.readFileSync(path.join(__dirname,'../starter/cards.js'),'utf8'),fs.readFileSync(path.join(__dirname,'../reference/cards.js'),'utf8'));
 {
  const s=R.newGame({ruleset:'standard'});
  const starter=require('../starter/rules');
  for(const {id} of D.CARDS){
   for(const [dir,v] of R.cardFor(s,id).variants.entries()){
    const {gains,...data}=starter.cardFor(s,id).variants[dir];
    assert.deepEqual(data,v,id+' '+dir);
    const net={...gains};
    for(const [key,n] of Object.entries(v.cost))net[key]=(net[key]||0)-n;
    assert.deepEqual(R.immediateDelta(s,id,dir),net,id+' '+dir);
   }
   assert.deepEqual(R.cardFor(s,id).variants[2].cost,{});
   const gains=Object.values(R.immediateDelta(s,id,2));
   assert.ok(gains.length && gains.every(x=>x>=0) && gains.some(x=>x>0),id);
  }
  assert.deepEqual(R.cardFor(s,'tower').variants.map(v=>v.cost),
   [{money:3,stock:1},{money:2,stock:2},{},{money:2}]);
  assert.deepEqual(R.immediateDelta(s,'tower',2),{sail:1});
 }
});
test('R02/R03/R05','三季各 15 对目标，三档起始均值 20/15/10，绝对目标固定，种子首抽与重试',()=>{
 assert.deepEqual(D.SEASONS.map(x=>x.days),[12,20,24]);let s=init();assert.deepEqual(s.values,{money:19,stock:19,works:13,trust:13,order:13,sail:13});
 assert.deepEqual(s.goals,{trust:84,sail:84});assert.equal(s.day,1);assert.equal(s.slots.length,12);assert.deepEqual(s.slots[0],p('buoy',2,-1,0,1,1));assert.deepEqual(s.slots[1],p('tower',1,0,2,4,2));
 assert.deepEqual(s.hand,['grain','tower','clinic']);
 const easy=R.newGame({difficulty:'easy',season:1,targets:['money','stock']});assert.equal(easy.values.money,25);assert.deepEqual(easy.goals,{money:105,stock:94});
 const hard=R.newGame({difficulty:'hard',season:2,targets:['order','works']});assert.deepEqual(hard.values,{money:13,stock:15,works:7,trust:8,order:9,sail:8});assert.deepEqual(hard.goals,{order:149,works:154});
 assert.throws(()=>R.newGame({targets:['trust','trust']}));
 assert.equal(R.preview(hard,[]).code,'PREVIEW');
 const keys=['money','stock','works','trust','order','sail'];
 const starts=[[19,19,13,13,13,13],[20,18,13,13,14,12],[18,20,12,13,14,13]];
 const goals=[[70,63,79,84,77,84],[105,94,128,136,124,136],[125,111,154,164,149,164]];
 for(const season of [0,1,2])for(const [difficulty,offset] of [['easy',5],['medium',0],['hard',-5]]){
  for(let i=0;i<5;i++)for(let j=i+1;j<6;j++){
   const game=R.newGame({season,difficulty,targets:[keys[i],keys[j]]});
   assert.deepEqual(keys.map(k=>game.values[k]),starts[season].map(n=>n+offset));
   assert.equal(Object.values(game.values).reduce((a,b)=>a+b,0),6*(15+offset));
   assert.deepEqual(game.goals,{[keys[i]]:goals[season][i],[keys[j]]:goals[season][j]});
   assert.equal(game.deadline,[12,20,24][season]);
  }
 }
 for(const [seed,ids] of [
  ['42','grain school rescue clinic patrol breakwater ledger ferry buoy warehouse market tax'],
  ['13531','ferry exchange grain patrol school fire buoy clinic tax warehouse fuel rescue'],
  ['5416','buoy market tax grain breakwater school rescue ledger fire exchange tower coldstore']
 ]){
  const deck=R.classicOpening(seed);
  assert.deepEqual(deck,ids.split(' '));assert.equal(new Set(deck).size,12);
  deck.pop();assert.deepEqual(R.classicOpening(seed),ids.split(' '));
 }
});
test('R05/R06/R10','换牌-454 与直接开局 443，4 日换出商船，5 日无，6 日单笔 9，5–8 日新一次旧零',()=>{
 // 443：晴夏、单季、简单、民生（服务线），直接开始。画面场位 03–05 留给第 4 日。
 // 第 1–3、5–8 日手牌从左到右朝下放入其余编号最小的空位。逐张表见 ui-smoke.js 的 merchant443。
 // 第 4 日商船夜靠 ↑03、引航员请班 →04、货栈扩容 →05，补给选冰库检修换出商船。
 // 商船等两天，第 6–8 日生效。引航、货栈各等一天，第 5–7 日生效。
 // 第 5 日没有商船入账，第 6、7 日各一笔 (4+2)×3/2=9，第 8 日只剩基础收入 4。
 const other=s=>{
  const slots=s.slots.flatMap((p,i)=>p||[2,3,4].includes(i)?[]:[i]);
  return s.hand.map((card,i)=>({type:'place',slot:slots[i],card,dir:2}));
 };
 for(const [seed,deck,hand,supply,d6,d8] of [
  ['换牌-454',fixedDeck.slice(),['warehouse','merchant','pilot'],['fire','fuel'],[23,23,38,22,75,48],[35,26,39,28,91,61]],
  ['443',R.classicOpening('443'),['pilot','merchant','warehouse'],['coldstore','fire'],[24,22,31,43,50,56],[41,21,31,55,62,66]]
 ]){
 const incoming=supply[0];
 const vector=v=>[v.money,v.stock,v.works,v.trust,v.order,v.sail];
 let s=R.newGame({seed,deck,difficulty:'easy'});
 const first=[];for(let d=1;d<=3;d++){first.push(...s.hand);s=day(s,other(s));}assert.equal(s.day,4);assert.deepEqual(s.hand,hand);first.push(...s.hand);assert.equal(new Set(first).size,12);
 const actions=[{type:'place',slot:2,card:'merchant',dir:0},{type:'place',slot:3,card:'pilot',dir:1},{type:'place',slot:4,card:'warehouse',dir:1}];
 const before=JSON.stringify(s),preview=R.preview(s,actions);
 assert.equal(preview.ok,true);assert.equal(JSON.stringify(s),before);
 assert.deepEqual(preview.days.map(d=>d.day),[4,5,6]);
 assert.deepEqual(preview.fees,{...R.empty(),money:3,stock:4});
 assert.deepEqual(preview.slots.slice(2,5).map(x=>[x.start,x.end]),[[6,8],[5,7],[5,7]]);
 assert.deepEqual(preview.days.map(d=>d.ledger.filter(x=>x.id==='merchant'&&x.metric==='money').map(x=>x.amount)),[[],[],[9]]);
 s=day(s,actions);assert.equal(s.phase,'supply');assert.deepEqual(s.supply,supply);assert.deepEqual(s.slots[2],p('merchant',0,4,6,8,12));
 const bad=R.replenish(s,'merchant',incoming);assert.equal(bad.ok,false);
 s=R.replenish(s,incoming,'merchant').state;assert.deepEqual(s.slots[2],p('merchant',0,4,6,8,12));assert.equal(s.deck.includes(incoming),true);assert.equal(s.deck.includes('merchant'),false);
 const next=[];for(let d=5;d<=8;d++){assert.equal(s.day,d);next.push(...s.hand);let r=R.confirm(s,other(s));let m=r.record.ledger.filter(x=>x.id==='merchant'&&x.metric==='money');if(d===5)assert.deepEqual(m,[]);if(d===6){assert.deepEqual(m,[{kind:'project',day:6,serial:12,slot:2,id:'merchant',metric:'money',base:4,add:2,multNum:3,multDen:2,amount:9}]);assert.deepEqual(vector(r.state.values),d6);}if(d>=7)assert.deepEqual(m.map(x=>x.amount),[d===7?9:4]);s=r.state;}
 assert.equal(next.filter(x=>x===incoming).length,1);assert.equal(next.filter(x=>x==='merchant').length,0);assert.equal(new Set(next).size,12);assert.deepEqual(vector(s.values),d8);
 }
});
test('R07/R08/R09','点按/自动同槽/倒序提交相同，取消预览/无效拖放不扣费',()=>{
 let s=R.newGame({seed:'x'}),before=JSON.stringify(s);const a={type:'place',slot:2,card:s.hand[0],dir:2},b={type:'place',slot:3,card:s.hand[1],dir:2};
 const auto=R.autoPlace(s,[],a.card,a.dir);assert.equal(auto.ok,true);assert.deepEqual(auto.action,a);
 assert.equal(R.preview(s,[a]).ok,true);assert.equal(JSON.stringify(s),before);
 assert.equal(R.preview(s,[{...a,slot:0}]).ok,false);assert.equal(R.confirm(s,[a,{...b,card:a.card}]).ok,false);assert.equal(R.confirm(s,[{...a,slot:12}]).ok,false);assert.equal(JSON.stringify(s),before);
 const x=R.confirm(s,[a,b]),y=R.confirm(s,[b,a]);assert.deepEqual(x,y);assert.deepEqual(R.preview(s,[a,b]).days[0].values,x.state.values);
 for(const difficulty of ['easy','medium','hard']){
  const config={seed:'42',difficulty,deck:R.classicOpening('42')},start=R.newGame(config);
  for(let n=0;n<=3;n++){
   const actions=start.hand.slice(0,n).map((card,i)=>({type:'place',card,slot:2+i,dir:2}));
   const {ok,record,state}=R.confirm(start,actions);
   assert.equal(ok,true);assert.deepEqual(record.manualActions,actions);
   assert.equal(record.auto.length,3-n);
   assert.deepEqual(record.drawn,start.hand);assert.deepEqual(record.hand,start.hand);
   assert.deepEqual(record.actions.filter(a=>a.card).map(a=>a.card).sort(),start.hand.slice().sort());
   for(const a of actions)assert.ok(record.actions.some(b=>b.card===a.card&&b.slot===a.slot&&b.dir===a.dir));
   assert.deepEqual(R.replay(config,[{type:'day',actions}]).state,state);
  }
  assert.equal(R.confirm(start,[{type:'discard',card:start.hand[0]}]).ok,false);
 }
});
test('R08/R09','总成本超预算原子拒绝、等待仍占位',()=>{
 const s=R.newGame();s.hand=['tower','warehouse','merchant'];s.values.money=2;s.values.stock=2;
 const before=JSON.stringify(s);const actions=[{type:'place',card:'tower',slot:2,dir:1},{type:'place',card:'warehouse',slot:3,dir:0}];
 assert.equal(R.confirm(s,actions).code,'COST');assert.equal(JSON.stringify(s),before);assert.equal(R.prepare(s,[{type:'place',card:'merchant',slot:1,dir:2}]).code,'OCCUPIED');
});
test('R10','两个加算、倍率顺序、等待无收入、每日仅记一次',()=>{
 let s=R.newGame({difficulty:'easy'});s.day=5;s.slots=Array(12).fill(null);s.slots[0]=p('merchant',0,3,5,7,1);s.slots[1]=p('pilot',0,5,5,7,2);s.slots[2]=p('pilot',1,4,5,7,3);s.slots[3]=p('warehouse',1,4,5,7,4);s.slots[4]=p('warehouse',0,5,5,7,5);s.slots[5]=p('merchant',0,4,6,8,6);
 const r=R.settleDay(s),ledger=r.ledger.filter(x=>x.id==='merchant'&&x.metric==='money');assert.equal(ledger.length,1);assert.equal(ledger[0].amount,18);assert.equal(ledger[0].add,4);assert.equal(ledger[0].multNum,9);assert.equal(ledger[0].multDen,4);
});
test('R11','连续同类生效一天一奖，隔一天不奖',()=>{
 let s=R.newGame({difficulty:'easy'});s.day=5;s.previousStarts=['works'];s.slots=Array(12).fill(null);s.slots[1]=p('tower',0,5,5,7,1);s.slots[2]=p('dock',0,5,5,7,2);const r=R.settleDay(s);assert.deepEqual(r.ledger.filter(x=>x.kind==='chain'),[{kind:'chain',day:5,tag:'works',metric:'works',amount:1}]);const after=R.settleDay(r.state,6);assert.equal(after.ledger.filter(x=>x.kind==='chain').length,0);
});
test('R12','满场续期、一次限制、提前终止未生效，消耗原手牌而非费用',()=>{
 const s=R.newGame();s.day=5;s.slots=Array.from({length:12},(_,i)=>p('pilot',0,3,3,i===0?5:7,i+1));s.hand=['tower','warehouse','merchant'];const before=JSON.stringify(s);
 const plans=[{type:'renew',slot:0,card:'tower'}];
 assert.deepEqual(R.prepare(s,plans).fees,R.empty());
 const r=R.confirm(s,plans);assert.equal(r.ok,true);assert.equal(r.state.slots[0].end,6);assert.equal(r.state.slots[0].renewed,true);
 assert.deepEqual(r.record.auto.map(a=>[a.type,a.card,a.slot,a.dir]),[
  ['replace','warehouse',4,1],['replace','merchant',9,3]
 ]);
 // Warehouse right costs 2 money + 1 stock, merchant left costs 2 stock.
 assert.deepEqual(r.record.fees,{...R.empty(),money:2,stock:3});
 assert.equal(r.state.slots.filter(Boolean).length,12);assert.equal(R.autoPlace(s,[],'merchant',0).code,'FULL');assert.equal(JSON.stringify(s),before);
 let next=r.state;assert.equal(R.confirm(next,[{type:'renew',slot:0,card:next.hand[0]}]).code,'RENEW');
 const t=R.newGame();t.slots[2]=p('merchant',0,0,2,4,3);let u=R.confirm(t,[{type:'retire',slot:2}]);assert.equal(u.state.slots[2],null);assert.equal(u.record.ledger.filter(x=>x.id==='merchant').length,0);
});
test('R13','季末最后日结算、越界不生效、仅一项目标达标判负、重开无残留',()=>{
 let s=R.newGame({difficulty:'easy',targets:['money','sail'],campaign:true});s.day=12;s.slots=Array(12).fill(null);s.goals={money:20,sail:20};s.values.money=19;s.values.sail=10;s.slots[0]=p('merchant',0,10,12,14,3);s.slots[1]=p('merchant',0,12,14,16,4);
 // All three jobs start beyond the deadline. Neither their delayed rewards
 // nor the second ship's may count towards the goal.
 s.hand=['merchant','breakwater','grain'];
 const plans=s.hand.map((card,i)=>({type:'place',slot:2+i,card,dir:0}));
 s.values.money+=6; // Breakwater and grain each charge three.
 s.serial=4;
 const r=R.confirm(s,plans);assert.equal(r.state.phase,'end');assert.deepEqual(r.state.result.checks,[{metric:'money',goal:20,value:22,pass:true},{metric:'sail',goal:20,value:11,pass:false}]);assert.equal(r.state.result.win,false);assert.equal(r.record.ledger.filter(x=>x.serial===4).length,0);assert.equal(R.nextSeason(r.state).ok,false);
 const reset=R.restart(r.state);assert.deepEqual(reset,R.newGame({seed:s.seed,difficulty:'easy',campaign:true,targets:['money','sail']}));
});
test('R02/R03','两目标达标进秋并携牌、秋定线冬保持、季节日程重置',()=>{
 let s=R.newGame({campaign:true});s.day=12;s.values.trust=100;s.values.sail=100;s.deck[0]='fire';s.slots[2]=p('merchant',0,12,14,16,9);const end=R.confirm(s,[]).state;assert.equal(end.result.win,true);
 let n=R.nextSeason(end,{route:'trade',targets:['money','stock']}).state;assert.equal(n.season,1);assert.equal(n.route,'trade');assert.equal(n.deck[0],'fire');assert.equal(n.day,1);assert.equal(n.slots[2],null);assert.equal(n.past.length,1);n.day=20;n.values.money=999;n.values.stock=999;const end2=R.confirm(n,[]).state;const w=R.nextSeason(end2,{route:'service'}).state;assert.equal(w.route,'trade');assert.equal(w.season,2);assert.equal(w.past.length,2);
});
test('R14/R17','回放相同种子动作确定、不依赖隐藏牌序的策略视图',()=>{
 const c={seed:'replay-test',route:'trade'};const s=R.newGame(c),v=S.view(s);assert.equal(Object.hasOwn(v,'drawPile'),false);assert.equal(Object.hasOwn(v,'deckRng'),false);assert.equal(v.weather.slice(3).every(x=>x===null),true);const ops=[{type:'day',actions:[]},{type:'day',actions:[]}];
 assert.deepEqual(R.replay(c,ops),R.replay(c,ops));assert.equal(R.replay(c,[{type:'supply'}]).ok,false);assert.throws(()=>S.choose(s,'random',S.rand('test')));
});
test('R14/R18','八条规则回放和两线单次决策反事实',()=>{
 const rec=require('../evidence/replays-beta5.json'),diff=require('../evidence/decision-comparisons.json');
 assert.equal(rec.length,8);assert.equal(diff.length,2);
 const find=name=>rec.find(f=>f.name===name);
 const runs={};
 for(const f of rec){
  const start=R.newGame(f.config);
  assert.deepEqual(f.config.deck,R.classicOpening(f.config.seed));
  const {values,hand,goals,slots}=start;
  assert.deepEqual({values,hand,goals,slots},f.initial,f.name);
  const r=R.replay(f.config,f.operations);
  assert.equal(r.ok,true,f.name);runs[f.name]=r.state;
  assert.deepEqual(r.state.values,f.expected.values,f.name);
  assert.deepEqual(r.state.result,f.expected.result,f.name);assert.equal(r.state.day,f.expected.day,f.name);
  if(f.name!=='failure-restart'){
   assert.equal(r.state.day,20);
   assert.equal(r.state.history.length,20);
   for(const h of r.state.history){
    assert.equal(h.hand.length,3);
    assert.deepEqual(h.actions.filter(a=>a.card).map(a=>a.card).sort(),h.hand.slice().sort());
   }
  }
 }
 const failed=find('failure'),retry=find('failure-restart');
 assert.deepEqual(runs.failure.result.checks.map(x=>x.pass),[true,false]);
 assert.equal(runs.failure.result.win,false);
 assert.deepEqual(retry.config,failed.config);
 assert.deepEqual(retry.operations,[...failed.operations,{type:'restart'}]);
 assert.deepEqual(runs[retry.name],R.newGame(failed.config));
 for(const [route,day,card,win,lose] of [['service',7,'rescue',2,3],['trade',17,'tax',0,2]]){
  const clear=runs[route+'-clear'];
  assert.equal(clear.route,route);assert.equal(clear.result.win,true);
  assert.deepEqual(clear.result.checks.map(x=>x.pass),[true,true]);
  const a=find(route+'-decision-win'),b=find(route+'-decision-lose'),d=diff.find(x=>x.route===route);
  assert.equal(a.expected.result.win,true);assert.equal(b.expected.result.win,false);
  assert.deepEqual(a.config,b.config);
  assert.deepEqual([d.seed,d.day,d.card,d.win.dir,d.lose.dir],[a.config.seed,day,card,win,lose]);
  const alternate=structuredClone(a.operations),op=alternate[d.operationIndex];
  assert.equal(op.type,'day');
  assert.equal(alternate.slice(0,d.operationIndex+1).filter(x=>x.type==='day').length,day);
  const action=op.actions[d.actionIndex];
  assert.deepEqual(action,d.win);assert.equal(action.type,'place');assert.equal(action.card,card);
  action.dir=lose;assert.deepEqual(action,d.lose);
  assert.deepEqual(alternate,b.operations,'全局只改一张牌的方向');
  for(const [side,f] of [['win',a],['lose',b]]){
   const s=runs[f.name],h=s.history[day-1],t=h.transactions.find(x=>x.id===card);
   assert.deepEqual(s.values,d[side+'Values']);
   assert.deepEqual(s.result.checks.map(({metric,goal})=>({metric,goal})),d.goals);
   const daily=[];
   for(const record of s.history){
    const lines=record.ledger.filter(x=>x.kind==='project'&&x.serial===t.serial);
    if(lines.length)daily.push({day:record.day,effects:Object.fromEntries(lines.map(x=>[x.metric,x.amount]))});
   }
   assert.deepEqual({fees:t.fees,gains:t.gains,daily},d[side+'Posting']);
  }
 }
});
test('R01','独立 starter 可执行空壳，不引用参考项目',()=>{
 const vm=require('node:vm'),dir=path.join(__dirname,'../starter'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
 const map=Object.fromEntries(['scene','seed','season','difficulty','route','start','step','status'].map(id=>{
  assert.ok(html.includes('id="'+id+'"'),id);
  return [id,{value:'',textContent:''}];
 }));
 map.seed.value='starter-test';map.season.value='0';map.route.value='service';map.difficulty.value='medium';
 let calls=0;map.scene.getContext=()=>new Proxy({},{get:()=>()=>{calls++;},set:()=>true});
 const sandbox=vm.createContext({document:{getElementById:id=>map[id]}});
 for(const [,f] of html.matchAll(/<script\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']/gi)){
  const file=fs.realpathSync(path.resolve(dir,f));
  assert.ok(file.startsWith(fs.realpathSync(dir)+path.sep),'starter 外部脚本 '+f);
  vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:f});
 }
 assert.ok(calls>30);
 const rules=sandbox.HarborRules,confirm=rules.confirm;
 let response;
 rules.confirm=(...args)=>response=confirm(...args);
 map.step.onclick();
 assert.equal(response.ok,false);assert.equal(response.code,'TODO');
 assert.ok(response.message.trim());assert.equal(map.status.textContent,response.message);
});
test('R07/R08/R12/R14','经典入口、换三张、解锁、点按拖放、预览权限、硬核锁定、重开和实录（Node 模拟事件）',()=>{
 const cp=require('node:child_process').spawnSync(process.execPath,[path.join(__dirname,'ui-smoke.js')],{encoding:'utf8',cwd:path.join(__dirname,'..')});
 if(cp.status!==0)throw Error(cp.stderr||cp.stdout||String(cp.error));
 process.stdout.write(cp.stdout);
});
test('R14','标准构筑冻结回放逐条核对终值、结局、日期和阶段',()=>{
 const fixtures=require('../evidence/replays-beta5.json');
 assert.deepEqual(fixtures.map(f=>f.name).sort(),['failure','failure-restart','service-clear','service-decision-lose','service-decision-win','trade-clear','trade-decision-lose','trade-decision-win']);
 for(const f of fixtures){
  const replay=R.replay(f.config,f.operations);
  assert.equal(replay.ok,true,f.name);
  const {values,result,day,phase}=replay.state;
  assert.deepEqual({values,result,day,phase},f.expected,f.name);
 }
});
console.log(`\n${total-failures}/${total} 组通过；${failures} 失败；Node ${process.version}`);if(failures)process.exitCode=1;
