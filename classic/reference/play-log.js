/* Export confirmed receipts without simulating. Import only by rebuilding from the opening. */
(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  const api=node?factory(require('./rules'),require('./harbor-library'),require('./harbor-build'),require('./cards')):
    factory(root.HarborRules,root.HarborLibrary,root.HarborBuild,root.HarborData);
  if(node)module.exports=api;else root.HarborPlayLog=api;
})(globalThis,function(R,library,build,D){
'use strict';
const labels={
  none:['全部代办','All automatic','すべて自動手配'],
  partial:['部分手动','Partly manual','一部を手動で手配'],
  all:['全部手动','All manual','すべて手動で手配'],
  other:['其他主动操作','Other manual actions','その他の手動操作'],
  manual:['手动','Manual','手動'],auto:['随机代办','Automatic','自動手配'],
  dealt:['开日发牌','Morning deal','朝の配札'],draw:['手动取牌','Player draw','手動で取得'],
  fill:['系统补抽','Automatic draw','自動補充'],
  place:['落牌','Placed','配置'],renew:['消耗手牌续期','Spent to extend a project','手札を使って延長'],
  replace:['撤换','Replaced a project','撤去して配置'],retire:['提前终止','Ended early','早期終了'],
  instant:['当场办结','Settled immediately','その場で完了'],
  depleted:['资金和库存同时耗尽','Funds and stock exhausted','資金と在庫がともに尽きた'],
  deadline:['期限届满未达双目标','Targets missed at deadline','期限までに両目標を達成できず'],
  victory:['双目标达成','Both targets met','両目標達成'],
  exploration:['自由探索结束，保留胜利','Exploration complete, victory retained','自由探索終了、勝利は確定済み'],
  prologue:['教学结束','Tutorial complete','チュートリアル終了']
};
const directions=[['上','右','下','左'],['Up','Right','Down','Left'],['上','右','下','左']];
const select=(obj,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]]));
const config=c=>select(c,['seed','ruleset','difficulty','season','campaign','route','targets','deck']);
function opening(c){
  const route=c.route??'service',harbor=c.ruleset==='harbor';
  return config({...c,seed:String(c.seed??'潮灯港'),ruleset:c.ruleset??'standard',difficulty:c.difficulty??'medium',
    season:c.season??0,campaign:c.campaign??false,route,targets:c.targets??R.initialTargets(route,harbor),
    deck:c.deck??D.ROUTES[route].deck});
}
const maxBytes=4*1024*1024;
const formatVersion=2;
function header(kind,ruleset){
  const {machineVersion,edition}=build;
  return {kind,formatVersion,machineVersion,edition,buildId:machineVersion+'-'+edition,
    rulesetVersion:ruleset+'-'+machineVersion};
}
function operation(op){
  const out=select(op,['type','card','index','newCard','oldCard','choiceId']);
  if(op.config)out.config=config(op.config);
  if(op.actions)out.actions=op.actions.map(a=>select(a,['type','card','slot','dir']));
  return out;
}
// Optional human-readable ending. It is corroborating evidence only: the
// reader reconstructs it from confirmed operations, just like day receipts.
function finalSummary(state,ops){
  if(state?.phase!=='end'||!state.result)return null;
  const {season,day,mode,values,goals,result}=state;
  const last=ops.at(-1)?.type,entry=last==='supply'?state.replacements.at(-1):null;
  return {season,day,mode,values,goals,result,
    ...(entry?{supply:select(entry,['story','choiceId','reward','newCard','oldCard'])}:{})};
}
function create(initial,ops,receipts=[],lang='zh',finalState){
  const l=Math.max(0,['zh','en','ja'].indexOf(lang)),label=k=>labels[k][l];
  let previous=[],exploring=false,interacted=false,draws=[];
  function day(op,receipt){
    const {season,ruleset,difficulty,phase,result,record:r}=receipt;
    const mode=receipt.mode??(exploring?'endless':r.day>R.seasons[season].days?'grace':'normal');
    const manual=op.actions||[],jobs=r.auto||[],tx=r.transactions;
    const autoDraws=(r.autoDraws||[]).map(d=>select(d,['card','index','position']));
    // Index is relative to the remaining backs. Position is the original
    // seat. Only use confirmed picks, never the contents of any other back.
    const seats=Array.from({length:10},(_,i)=>i);
    const picks=new Map();
    if(r.hand.length!==3||new Set(r.hand).size!==3||!same(r.drawn,r.hand))
      throw Error('Expected three cards on day '+r.day);
    if(ruleset==='harbor'){
      if(draws.length+autoDraws.length!==3)throw Error('Missing draw receipt');
      for(const [i,id] of r.drawn.entries()){
        const fill=autoDraws[i-draws.length],idx=fill?fill.index:draws[i];
        if(!index(idx,seats.length))throw Error('Invalid draw index');
        const position=seats.splice(idx,1)[0];
        if(fill&&(fill.card!==id||fill.position!==position))throw Error('Draw position mismatch');
        picks.set(id,{drawSource:fill?'auto':'manual',drawnBy:label(fill?'fill':'draw'),index:idx,position,positionNumber:position+1});
      }
    }else if(draws.length||autoDraws.length)throw Error('Unexpected draw');
    // The two founding projects are the only entities without a placement receipt.
    const prior=receipt.slots??(r.day===1?[{id:'buoy',serial:1,dir:2,placed:-1},{id:'tower',serial:2,dir:1,placed:0}]:previous);
    previous=prior.slice();
    // A new card uses today's text. Existing projects retain the action
    // they were accepted under, including when renewed after an upgrade.
    const context={ruleset,season,day:r.day,stage:receipt.stage};
    const copy=(id,placed)=>library.text(id,lang,context,placed)||R.cardFor(context,id);
    const card=id=>({id,name:copy(id,r.day).name});
    function project(p){
      if(!p)throw Error('Missing project receipt on day '+r.day);
      const {id,serial,dir,placed}=p,c=copy(id,placed);
      return {id,name:c.name,serial,dir,direction:directions[l][dir],placedDay:placed>0?placed:null,
        option:c.titles?.[dir]||R.cardFor(context,id).variants[dir].title};
    }
    const row=(source,type,slot)=>({source,by:label(source),type,action:label(type),
      ...(Number.isInteger(slot)?{slot,slotNumber:slot+1}:{})});
    const stops=manual.filter(a=>a.type==='retire').map(({slot})=>{
      previous[slot]=null;
      return {...row('manual','retire',slot),removed:project(prior[slot])};
    });
    const hand=r.hand.map(id=>{
      const job=jobs.find(j=>j.card===id);
      const player=manual.find(x=>x.card===id&&x.type!=='retire');
      const a=job||player;
      if(!a||job&&player||!job&&picks.get(id)?.drawSource==='auto')throw Error('Bad assignment receipt for '+id);
      const draw=picks.get(id)||{drawSource:'dealt',drawnBy:label('dealt')};
      const {slot}=a;
      const type=player?.type==='place'&&stops.some(x=>x.slot===slot)?'replace':a.type;
      const item={...card(id),...draw,...row(job?'auto':'manual',type,slot)};
      if(type==='instant'){
        const payment=tx.find(t=>t.id===id&&t.type==='instant');
        if(slot!==null||a.dir!==2||payment?.slot!==null||payment.serial!==null||payment.dir!==2)
          throw Error('Bad instant receipt for '+id);
        const option=copy(id,r.day).titles?.[2]||R.cardFor(context,id).variants[2].title;
        return {...item,slot:null,dir:2,direction:directions[l][2],option,fees:payment.fees,gains:payment.gains};
      }
      if(type==='renew')return {...item,renewalDay:r.day,renewed:project(prior[slot])};
      const placed=tx.find(t=>t.slot===slot&&t.id===id);
      if(!placed)throw Error('Missing placement receipt for '+id);
      previous[slot]={...placed,placed:r.day};
      if(type==='replace')item.removed=project(prior[slot]);
      return {...item,placed:project(previous[slot]),fees:placed.fees,gains:placed.gains};
    });
    const effective=[],seen=new Set();
    for(const {kind,serial,slot,day} of r.ledger){
      if(kind!=='project'||seen.has(serial))continue;
      if(previous[slot]?.serial!==serial||day!==r.day)throw Error('Project ledger mismatch');
      seen.add(serial);
      effective.push({...project(previous[slot]),day,slot,slotNumber:slot+1});
    }
    const used=hand.filter(x=>x.source==='manual').length;
    const control=used?(used===hand.length?'all':'partial'):
      stops.length||interacted?'other':'none';
    const reason=result&&(result.reason||(result.prologue?'prologue':result.win?
      mode==='endless'?'exploration':'victory':'deadline'));
    return {season,day:r.day,ruleset,difficulty,mode,phase,control,summary:label(control),
      hand,autoDraws,stops,effective,fees:r.fees,gains:r.gains,daily:r.actual,net:r.net,values:r.values,
      result:result?{...select(result,['win','day','played','checks','prologue']),reason,description:label(reason)}:null};
  }
  const operations=ops.map((raw,i)=>{
    const op=operation(raw);
    if(op.type==='day'){
      if(!receipts[i]?.record)throw Error('Missing confirmed day at '+i);
      op.resolution=day(op,receipts[i]);
      interacted=false;draws=[];
    }else if(op.type==='restart'||op.type==='season'){
      previous=[];exploring=false;interacted=false;draws=[];
    }else if(op.type==='endless')exploring=true;
    else if(['peek','return','draw'].includes(op.type)){
      interacted=true;if(op.type==='draw')draws.push(op.index);
    }else if(op.type!=='supply')throw Error('Unknown player operation');
    return op;
  });
  const first=opening(initial);
  const final=finalSummary(finalState,operations);
  return R.clone({...header('replay',first.ruleset),language:lang,config:first,operations,...(final?{final}:{})});
}
function filename(kind,s,date=new Date()){
  const stamp=date.toISOString().replace(/[-:.]/g,'');
  const seed=Array.from(s.seed.replace(/[^\p{L}\p{N}_-]/gu,'_')).slice(0,40).join('')||'empty';
  return ['TideLantern',build.machineVersion,build.edition==='quote'?'Standard':'Full',s.ruleset,
    R.seasons[s.season].id,'D'+s.day,seed,stamp,kind].join('-')+'.json';
}
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function shape(value,required,optional=[]){
  return object(value)&&required.every(k=>Object.hasOwn(value,k))&&
    Object.keys(value).every(k=>required.includes(k)||optional.includes(k));
}
function same(a,b){
  if(a===b)return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
}
const short=(x,n=64)=>typeof x==='string'&&x.length<=n&&!/[\r\n\0]/.test(x);
const index=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
function actions(list){
  return Array.isArray(list)&&list.length<=15&&list.every(a=>{
    if(!object(a))return false;
    if(a.type==='instant')return shape(a,['type','card','slot','dir'])&&short(a.card)&&a.slot===null&&a.dir===2;
    if(!index(a.slot,12))return false;
    if(a.type==='retire')return shape(a,['type','slot']);
    if(a.type==='renew')return shape(a,['type','card','slot'])&&short(a.card);
    return a.type==='place'&&shape(a,['type','card','slot','dir'])&&short(a.card)&&index(a.dir,4);
  });
}
const route=r=>r==='service'||r==='trade';
function withinOpeningSwaps(c){
  if(c.ruleset!=='standard')return true;
  const original=new Set(R.classicOpening(c.seed));
  return c.deck.filter(id=>!original.has(id)).length<=3;
}
function validOpening(c){
  return shape(c,['seed','ruleset','difficulty','season','campaign','route','targets','deck'])&&short(c.seed)&&
    (c.ruleset==='standard'||c.ruleset==='harbor'&&build.edition==='full')&&
    ['easy','medium','hard'].includes(c.difficulty)&&route(c.route)&&typeof c.campaign==='boolean'&&
    index(c.season,R.isHarbor(c)?4:3)&&R.validTargets(c.targets)&&
    R.validDeck(c.deck,R.isHarbor(c))&&c.deck.every(id=>short(id))&&
    // This is the first opening of a user file, not a later inherited deck.
    // Independent later-season starts still use the same three-swap picker.
    withinOpeningSwaps(c);
}
function validOperation(o,harbor){
  if(!object(o))return false;
  switch(o.type){
    case 'peek':case 'draw':return harbor&&shape(o,['type','index'])&&index(o.index,10);
    case 'return':case 'endless':return harbor&&shape(o,['type']);
    case 'restart':return shape(o,['type']);
    case 'season':return shape(o,['type','config'])&&shape(o.config,['route'],['targets'])&&
      route(o.config.route)&&(!Object.hasOwn(o.config,'targets')||R.validTargets(o.config.targets));
    case 'supply':return shape(o,['type'],harbor?['newCard','oldCard','choiceId']:['newCard','oldCard'])&&
      (o.newCard===null&&o.oldCard===null||!Object.hasOwn(o,'newCard')&&!Object.hasOwn(o,'oldCard')||
        short(o.newCard)&&short(o.oldCard))&&(!Object.hasOwn(o,'choiceId')||short(o.choiceId));
    case 'day':return shape(o,['type','actions','resolution'])&&actions(o.actions)&&object(o.resolution);
    default:return false;
  }
}
function receipt(s,r){
  return r.record?{record:r.record,season:s.season,ruleset:s.ruleset,difficulty:s.difficulty,
    mode:s.mode,slots:s.slots,...(s.stage?{stage:s.stage}:{}),phase:r.state.phase,result:r.state.result??null}:null;
}
// Never trust a serialized balance, choice text, phase or outcome. Receipts
// must match in full, including localized options and automatic dispositions.
function replay(file){
  try{
    if(!object(file)||file.kind!==undefined&&file.kind!=='replay')return {ok:false,code:'FORMAT'};
    const {config:c,operations:ops,language}=file;
    const expected=header('replay',c?.ruleset);
    if(!same(expected,select(file,Object.keys(expected))))return {ok:false,code:'VERSION'};
    if(!shape(file,[...Object.keys(expected),'config','operations','language'],['final'])||!validOpening(c)||
       (Object.hasOwn(file,'final')&&!object(file.final))||
       !['zh','en','ja'].includes(language)||!Array.isArray(ops)||ops.length>2048||
       JSON.stringify(file).length>maxBytes||!ops.every(o=>validOperation(o,R.isHarbor(c))))return {ok:false,code:'FORMAT'};
    let state=R.newGame(c),days=0;
    const receipts=[],inputs=[];
    for(const [i,raw] of ops.entries()){
      const op=operation(raw);
      if(op.type==='day'&&++days>180)return {ok:false,code:'LIMIT'};
      const result=R.step(state,op);
      if(!result.ok)return {ok:false,code:'OPERATION',index:i};
      receipts.push(receipt(state,result));inputs.push(op);state=result.state;
    }
    // Old format-2 files lack a final summary; verify both shapes exactly.
    const final=Object.hasOwn(file,'final')?state:undefined;
    if(!same(create(c,inputs,receipts,language,final),file))return {ok:false,code:'MISMATCH'};
    return {ok:true,state,initial:R.clone(c),ops:inputs,receipts};
  }catch{return {ok:false,code:'FORMAT'};}
}
// Portable season evidence contains inputs only. No balances, choices from
// hidden backs, player names, or nested saves. Always replay before credit.
function clearance(initial,ops){
  return R.clone({config:opening(initial),operations:ops.map(operation)});
}
function verifyClearance(proof,mode,season){
  try{
    if(!shape(proof,['config','operations'])||!validOpening(proof.config)||proof.config.ruleset!==mode||
       !Array.isArray(proof.operations)||proof.operations.length>2048)return false;
    let state=R.newGame(proof.config),days=0;
    for(const op of proof.operations){
      if(op?.type==='day'){
        if(++days>180||!shape(op,['type','actions'])||!actions(op.actions))return false;
      }else if(!validOperation(op,mode==='harbor')||op.type==='restart')return false;
      const r=R.step(state,op);
      if(!r.ok)return false;
      state=r.state;
    }
    return state.season===season&&state.phase==='end'&&
      (season===3?state.result?.prologue===true:state.result?.win===true);
  }catch{return false}
}
return {create,replay,receipt,filename,header,maxBytes,shape,same,short,actions,clearance,verifyClearance};
});
