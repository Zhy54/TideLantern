/* Export confirmed receipts without simulating. Import only by rebuilding from the opening. */
(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  const api=node?factory(require('./rules'),require('./harbor-library'),require('./harbor-build'),require('./cards')):
    factory(root.HarborRules,root.HarborLibrary,root.HarborBuild,root.HarborData);
  if(node)module.exports=api;else root.HarborPlayLog=api;
})(globalThis,function(R,library,build,D){
'use strict';
const labels={
  none:['全部未操作（空过）','No manual assignments','手動の手配なし'],
  partial:['部分手动','Partly manual','一部を手動で手配'],
  all:['全部手动','All manual','すべて手動で手配'],
  other:['其他主动操作','Other manual actions','その他の手動操作'],
  manual:['手动','Manual','手動'],auto:['随机代办','Automatic','自動手配'],system:['系统','System','システム'],
  place:['落牌','Placed','配置'],renew:['消耗手牌续期','Spent to extend a project','手札を使って延長'],
  replace:['撤换','Replaced a project','撤去して配置'],retire:['提前终止','Ended early','早期終了'],
  discard:['主动弃牌','Discarded','手動で破棄'],skip:['无合法去处','No legal action','手配先なし'],
  clear:['简单模式未用牌清空','Unused in Easy mode','かんたんモードの未使用札を回収'],
  unused:['港务未安排，日终收回','Unused commission returned','未手配の依頼を返却'],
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
function header(kind,ruleset){
  const {machineVersion,edition}=build;
  return {kind,formatVersion:1,machineVersion,edition,buildId:machineVersion+'-'+edition,
    rulesetVersion:ruleset+'-'+machineVersion};
}
function operation(op){
  const out=select(op,['type','card','index','newCard','oldCard','choiceId']);
  if(op.config)out.config=config(op.config);
  if(op.actions)out.actions=op.actions.map(a=>select(a,['type','card','slot','dir']));
  return out;
}
function create(initial,ops,receipts=[],lang='zh'){
  const l=Math.max(0,['zh','en','ja'].indexOf(lang)),label=k=>labels[k][l];
  let previous=[],exploring=false,interacted=false;
  function day(op,receipt){
    const {season,ruleset,difficulty,phase,result,record:r}=receipt;
    const mode=receipt.mode??(exploring?'endless':r.day>R.seasons[season].days?'grace':'normal');
    const manual=op.actions||[],jobs=r.auto||[],tx=r.transactions;
    // The two founding projects are the only entities without a placement receipt.
    const prior=receipt.slots??(r.day===1?[{id:'buoy',serial:1,dir:2},{id:'tower',serial:2,dir:1}]:previous);
    previous=prior.slice();
    const card=id=>({id,name:library.text(id,lang)?.name||R.cardFor({ruleset},id).name});
    function project(p){
      if(!p)throw Error('Missing project receipt on day '+r.day);
      const {id,serial,dir}=p;
      return {...card(id),serial,dir,direction:directions[l][dir],
        option:library.text(id,lang)?.titles?.[dir]||R.cardFor({ruleset},id).variants[dir].title};
    }
    const row=(source,type,slot)=>({source,by:label(source),type,action:label(type),
      ...(Number.isInteger(slot)?{slot,slotNumber:slot+1}:{})});
    const stops=manual.filter(a=>a.type==='retire').map(({slot})=>{
      previous[slot]=null;
      return {...row('manual','retire',slot),removed:project(prior[slot])};
    });
    const hand=r.hand.map(id=>{
      const job=jobs.find(j=>j.card===id);
      const a=job||manual.find(x=>x.card===id&&x.type!=='retire');
      if(!a){
        const type=ruleset==='harbor'?'unused':'clear';
        if(type==='clear'&&difficulty!=='easy')throw Error('Missing assignment receipt for '+id);
        return {...card(id),...row('system',type),reason:type};
      }
      const {type,slot}=a,item={...card(id),...row(job?'auto':'manual',type,slot)};
      if(type==='skip')return {...item,reason:a.code||'NO_LEGAL_ACTION'};
      if(type==='renew')return {...item,renewed:project(prior[slot])};
      const placed=tx.find(t=>t.slot===slot&&t.id===id);
      if(!placed)throw Error('Missing placement receipt for '+id);
      previous[slot]=placed;
      if(type==='replace')item.removed=project(prior[slot]);
      return {...item,placed:project(placed),fees:placed.fees,gains:placed.gains};
    });
    const discarded=(r.discarded||[]).map(id=>({...card(id),...row('manual','discard')}));
    const used=hand.filter(x=>x.source==='manual').length;
    const control=used?(used===hand.length?'all':'partial'):
      stops.length||discarded.length||interacted||hand.length&&ruleset==='harbor'?'other':'none';
    const reason=result&&(result.reason||(result.prologue?'prologue':result.win?
      mode==='endless'?'exploration':'victory':'deadline'));
    return {season,day:r.day,ruleset,difficulty,mode,phase,control,summary:label(control),
      hand,discarded,stops,fees:r.fees,gains:r.gains,daily:r.actual,net:r.net,values:r.values,
      result:result?{...select(result,['win','day','played','checks','prologue']),reason,description:label(reason)}:null};
  }
  const operations=ops.map((raw,i)=>{
    const op=operation(raw);
    if(op.type==='day'){
      if(!receipts[i]?.record)throw Error('Missing confirmed day at '+i);
      op.resolution=day(op,receipts[i]);
      interacted=false;
    }else if(op.type==='restart'||op.type==='season'){
      previous=[];exploring=false;interacted=false;
    }else if(op.type==='endless')exploring=true;
    else if(['peek','return','draw','discard'].includes(op.type))interacted=true;
    return op;
  });
  const first=opening(initial);
  return R.clone({...header('replay',first.ruleset),language:lang,config:first,operations});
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
  return Array.isArray(list)&&list.length<=15&&list.every(a=>object(a)&&index(a.slot,12)&&(
    a.type==='retire'?shape(a,['type','slot']):
    a.type==='renew'?shape(a,['type','card','slot'])&&short(a.card):
    a.type==='place'&&shape(a,['type','card','slot','dir'])&&short(a.card)&&index(a.dir,4)));
}
const route=r=>r==='service'||r==='trade';
function validOpening(c){
  return shape(c,['seed','ruleset','difficulty','season','campaign','route','targets','deck'])&&short(c.seed)&&
    (c.ruleset==='standard'||c.ruleset==='harbor'&&build.edition==='full')&&
    ['easy','medium','hard'].includes(c.difficulty)&&route(c.route)&&typeof c.campaign==='boolean'&&
    index(c.season,R.isHarbor(c)?4:3)&&R.validTargets(c.targets)&&
    R.validDeck(c.deck,R.isHarbor(c))&&c.deck.every(id=>short(id));
}
function validOperation(o,harbor){
  if(!object(o))return false;
  switch(o.type){
    case 'peek':case 'draw':return harbor&&shape(o,['type','index'])&&index(o.index,10);
    case 'discard':return harbor&&shape(o,['type','card'])&&short(o.card);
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
    mode:s.mode,slots:s.slots,phase:r.state.phase,result:r.state.result??null}:null;
}
// Never trust a serialized balance, choice text, phase or outcome. Receipts
// must match in full, including localized options and automatic dispositions.
function replay(file){
  try{
    if(!object(file)||file.kind!==undefined&&file.kind!=='replay')return {ok:false,code:'FORMAT'};
    const {config:c,operations:ops,language}=file;
    const expected=header('replay',c?.ruleset);
    if(!same(expected,select(file,Object.keys(expected))))return {ok:false,code:'VERSION'};
    if(!shape(file,[...Object.keys(expected),'config','operations','language'])||!validOpening(c)||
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
    if(!same(create(c,inputs,receipts,language),file))return {ok:false,code:'MISMATCH'};
    return {ok:true,state,initial:R.clone(c),ops:inputs,receipts};
  }catch{return {ok:false,code:'FORMAT'};}
}
return {create,replay,receipt,filename,header,maxBytes,shape,same,short,actions};
});
