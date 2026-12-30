/* Local files only. A save carries a replay plus the uncommitted table. */
(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  if(node)module.exports=factory(require('./rules'),require('./play-log'),require('./harbor-story'));
  else root.HarborSave=factory(root.HarborRules,root.HarborPlayLog,root.HarborStory);
})(globalThis,function(R,L,story){
'use strict';
const words={
  save:['下载存档','Save to file','セーブを保存'],
  load:['读取存档','Load save','セーブを開く'],
  help:['存档含署名和今天的安排，仅保存在下载文件中。操作记录只供复盘。','Saves include your name and today’s plans. Keep the downloaded file to resume. Action logs are for review only.','署名と本日の手配を含むファイルを端末に保存します。操作記録からは再開できません。'],
  retry:['同种子重开','Retry same seed','同じシードで再開'],
  season:['重开本季','Restart season','今季をやり直す'],
  all:['重开整程','Restart campaign','最初の季節から'],
  scope:['重开本季保留前季纪要，重开整程回到最初开局。','Restarting this season keeps previous seasons. Restarting the campaign returns to its first day.','今季のみなら前季までの記録を残します。全行程なら最初の初日に戻ります。'],
  replace:['当前进度将被替换。需要保留时请先下载存档。','This will replace your current game. Save it first to keep your progress.','現在の進行状況が置き換わります。残す場合は先に保存してください。'],
  win:['重开会清除本季已锁定的胜利。','Restarting will erase this season’s secured victory.','やり直すと今季の確定した勝利も失われます。'],
  resume:['继续这份存档','Resume this save','このセーブから続ける'],
  REPLAY:['这是操作记录。继续游戏请选择存档文件。','This is an action log. Choose a save file to resume.','これは操作記録です。セーブファイルを選んでください。'],
  VERSION:['版本或版型不符。请用原版游戏读档，旧记录用原版复盘工具回看。','Version or edition mismatch. Use the original game for saves or its original replay tool for logs.','バージョンまたは製品版が異なります。元の版で読み込み、旧記録は当時のツールで確認してください。'],
  LIMIT:['文件过大或操作过多。请选择本版存档（最大 4 MiB）。','Too much data. Choose a save from this edition (up to 4 MiB).','容量または操作数が上限を超えています。この版のセーブ（最大4 MiB）を選んでください。'],
  EXPORT:['无法核对操作记录，未生成文件。当前进度保留。','The action log could not be verified. No file was saved. Your game is unchanged.','操作記録を確認できないため保存できませんでした。進行状況は変わっていません。'],
  FORMAT:['无法核对存档，当前进度未变。','Could not verify the save. Your game is unchanged.','セーブを確認できません。進行状況は変わっていません。']
};
function text(key,lang){
  return (words[key]||words.FORMAT)[Math.max(0,['zh','en','ja'].indexOf(lang))];
}
// This is corroborating evidence only. Never assign it to the engine.
function checkpoint(s,plans){
  const {seed,ruleset,difficulty,campaign,route,season,day,mode,phase,values,goals,slots,deck,hand,drawn,peekUsed,won,result,past,storySeen,spent}=s;
  return {seed,ruleset,difficulty,campaign,route,season,day,mode,phase,values,goals,slots,deck,hand,drawn,
    peekUsed:peekUsed??0,won,result,past,storySeen,spent,plans};
}
function create(log,state,{player,plans,dirs,seats,exchange}){
  const known=knownDirections(state,log.operations);
  const held=Object.fromEntries(Object.entries(dirs).filter(([id])=>known.includes(id)));
  const access=typeof HarborSeasonAccess!=='undefined'&&HarborSeasonAccess.portable(log.config);
  return R.clone({...log,kind:'save',...(access?{access}:{}),checkpoint:checkpoint(state,plans),
    table:{player,plans,dirs:held,seats,exchange}});
}
function tableSeats(ops){
  const seats=Array.from({length:10},(_,i)=>i),seen=new Set();
  for(let i=ops.length-1;i>=0;i--){
    if(['day','season','restart'].includes(ops[i].type)){
      ops=ops.slice(i+1);break;
    }
  }
  for(const op of ops){
    if(op.type==='peek')seen.add(seats[op.index]);
    if(op.type==='draw')seats.splice(op.index,1);
  }
  return {seats,seen};
}
// A returned look remembers its direction for this day. Derive known backs
// from confirmed peek operations and original seats, not from client IDs.
// Never persist a direction for a face that has not been seen.
function knownDirections(s,ops){
  if(s.phase!=='plan')return [];
  if(!R.isHarbor(s))return s.hand;
  const {seen}=tableSeats(ops);
  return [...s.hand,...s.offer.filter((_,i)=>seen.has(s.offerPositions[i]))];
}
function validTable(t,s,ops){
  if(!L.shape(t,['player','plans','dirs','seats','exchange'])||!L.short(t.player,24)||
     !L.actions(t.plans)||!L.shape(t.dirs,[],knownDirections(s,ops))||
     !L.same(t.seats,tableSeats(ops).seats)||s.peek)return false;
  if(s.phase==='plan'){
    if(R.isHarbor(s)&&!L.same(t.seats,s.offerPositions))return false;
    if(!L.shape(t.exchange,[]))return false;
    if(!Object.values(t.dirs).every(d=>Number.isInteger(d)&&d>=0&&d<4))return false;
    if(!t.plans.every(a=>!['place','instant'].includes(a.type)||a.dir===(t.dirs[a.card]??0)))return false;
    return R.prepare(s,t.plans).ok;
  }
  if(t.plans.length||Object.keys(t.dirs).length)return false;
  const e=t.exchange;
  return s.phase==='supply'?L.shape(e,[],['newCard','oldCard','choiceId'])&&
    (!Object.hasOwn(e,'newCard')||s.supply.includes(e.newCard))&&
    (!Object.hasOwn(e,'oldCard')||s.deck.includes(e.oldCard))&&
    (!Object.hasOwn(e,'choiceId')||R.isHarbor(s)&&story.page('milestone',s).choices.some(c=>c.id===e.choiceId)):
    L.shape(e,[]);
}
function read(raw){
  try{
    if(typeof raw!=='string')return {ok:false,code:'FORMAT'};
    if(raw.length>L.maxBytes||new TextEncoder().encode(raw).length>L.maxBytes)return {ok:false,code:'LIMIT'};
    const file=JSON.parse(raw);
    if(file?.kind==='replay')return {ok:false,code:'REPLAY'};
    if(file?.kind!=='save')return {ok:false,code:'VERSION'};
    const {table,checkpoint:expected,access,...log}=file;
    // A real restart truncates the log to the chosen opening.
    if(Array.isArray(log.operations)&&log.operations.some(op=>op?.type==='restart'))return {ok:false,code:'OPERATION'};
    const r=L.replay({...log,kind:'replay'});
    if(!r.ok)return r;
    if(!validTable(table,r.state,r.ops)||!L.same(checkpoint(r.state,table.plans),expected))return {ok:false,code:'MISMATCH'};
    if(access!==undefined){
      const {ruleset,season}=r.initial;
      const prior=prerequisites(ruleset,season);
      if(!L.shape(access,['version','proofs'])||access.version!==1||!prior.length||
          !Array.isArray(access.proofs)||access.proofs.length!==prior.length||
          !prior.every((i,j)=>L.verifyClearance(access.proofs[j],ruleset,i)))return {ok:false,code:'MISMATCH'};
      return {...r,table,access};
    }
    return {...r,table};
  }catch{return {ok:false,code:'FORMAT'};}
}
// Rebuild the actual transition, including the inherited deck and locked
// victory, even when the first playable season followed a spring tutorial.
function restart(initial,ops,receipts,seasonOnly){
  const cut=seasonOnly?ops.findLastIndex(o=>o.type==='season')+1:0;
  const prefix=ops.slice(0,cut),r=R.replayTrusted(initial,prefix);
  return r.ok?{ok:true,state:r.state,initial,ops:prefix,receipts:receipts.slice(0,cut)}:r;
}
function prerequisites(mode,season){
  const order=mode==='harbor'?[3,0,1,2]:[0,1,2];
  return order.slice(0,order.indexOf(season));
}
return {text,create,read,restart,prerequisites};
});
