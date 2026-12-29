/* Read-only harbour calendar. Canvas units are CSS pixels. */
(function(root,build){
 const node=typeof module==='object'&&module.exports;
 const api=build(node?require('./rules'):root.HarborRules,node?require('./harbor-library'):root.HarborLibrary);
 if(node)module.exports=api;else root.HarborTimeline=api;
})(globalThis,function(R,L){
'use strict';
// locale.js declares a shared lexical "words" after this module loads.
// Resolve it at paint time. Node and isolated calendar previews have no UI.
const metricFallback={
 money:'资金|Funds|資金',stock:'库存|Stock|在庫',works:'基建|Works|設備',
 trust:'民心|Trust|民心',order:'治安|Order|治安',sail:'通航|Passage|航路'
};
const labels={
 cut:'已截短|Shortened|短縮',extra:'须宽限或自由经营|Grace or free play only|猶予・自由経営のみ',
 springExtra:'须自由经营|Free play only|自由経営のみ',
 title:'项目时间带|Project calendar|事業日程',paid:'支付|Pay|支払',prep:'筹备|Prep|準備',run:'生效|Active|有効',
 end:'到期|Last|満了',stop:'终止|Stop|中止',renew:'续期|Extend|延長',draft:'暂排|Draft|仮置',
 total:'即付合计|Upfront total|即時支払計',
 posted:'已结算|Posted|確定',forecast:'预计|Estimate|見込',closed:'到期|Ended|満了',empty:'暂无在排项目|No projects|予定なし',
 link:'联动|Link|連携',
 invalid:'暂排尚未生效，显示原计划|Draft unavailable. Existing schedule shown.|仮案は未反映。元の予定を表示',
 later:'超出本期限|Beyond current term|期限外',free:'安排|Assign|配置',now:'今天|Today|今日',
 chain:'接力|Chain|連続',waiting:'未起效|Pending|開始前'
};
function model(s,plans=[],opts={}){
 const lang=['zh','en','ja'].includes(opts.lang)?opts.lang:'zh',idx=['zh','en','ja'].indexOf(lang);
 const ui=typeof words==='undefined'?null:words;
 const t=k=>(labels[k]??ui?.[k]??metricFallback[k]).split('|')[idx];
 const easy=s.difficulty==='easy',hard=s.difficulty==='hard';
 const name=(id,placed)=>L.text(id,lang,s,placed)?.name||R.cardFor(s,id).name;
 const today=s.day,history=s.history||[],last=history.at(-1),planning=s.phase==='plan';
 // The forecast already includes validated replacements. A second manual
 // prepare would reject them or paint a different set of projects.
 const forecast=!hard&&opts.forecast?.ok?opts.forecast:null;
 const ready=planning&&!s.peek?(forecast||R.prepare(s,plans)):null;
 const slots=ready?.ok?(forecast?.slots||ready.state.slots):s.slots;
 const preview=easy&&ready?.ok&&!opts.calendarOnly?(forecast||R.preview(s,plans)).days:[];
 const days=[...history.slice(-3),...preview];
 const first=Math.max(1,today-2),dates=Array.from({length:7},(_,i)=>first+i);
 const rows=[],notes=[];
 if(!hard){
   const payment=ready?.ok?ready.fees:last?.day===today?last.fees:null;
   if(payment){
     const costs=Object.entries(payment).filter(([,n])=>n>0).map(([k,n])=>t(k)+' −'+n);
     if(costs.length)notes.push('D'+today+'  '+t(ready?.ok?'draft':'posted')+'  ·  '+t('total')+'  '+costs.join('  ·  '));
   }
 }
 // Restore recently closed rows from committed actions. Never replay a draw
 // or settle the state. New placements receive serials in normalized order.
 let serial=s.serial-history.reduce((n,h)=>n+h.actions.filter(a=>a.type==='place').length,0);
 const past=new Map(),bySlot=new Map();
 for(const h of history){
   for(const a of h.actions){
     const old=bySlot.get(a.slot);
     if(a.type==='place'){
       const p=R.createProject(a.card,a.dir,h.day,++serial,s);
       bySlot.set(a.slot,p);past.set(serial,{p,slot:a.slot});
     }else if(a.type==='renew'&&old){old.end++;old.renewed=true}
     else if(a.type==='retire'){
       if(old)old.stop=h.day;
       else if(h===last)notes.push('D'+h.day+'  ·  '+t('posted')+'  ·  '+t('stop')+'  #'+(a.slot+1));
       bySlot.delete(a.slot);
     }
   }
 }
 const seen=new Set();
 function row(p,slot,stop,draft){
   if(!p||seen.has(p.serial))return;
   p=R.projectWindow(s,p);
   seen.add(p.serial);
   const cost=p.placed>0&&p.dir!=null?R.cardFor(s,p.id).variants[p.dir].cost:{};
   const fees=Object.entries(cost).filter(([,n])=>n>0);
   const pay=fees.length?t('paid')+(hard?'':' '+fees.map(([k,n])=>t(k)+'−'+n).join(' ')):t('free');
   const done=last&&last.day>=p.end;
   const status=stop?t('stop'):done?t('closed'):today<p.start?t('waiting'):t('run');
   const term=p.shortened?'cut':p.crosses?s.season===3?'springExtra':'extra':p.end>s.deadline?'later':'';
   const info=[draft?t('draft'):'',status,p.renewed?t('renew'):'',term&&!stop?t(term):''].filter(Boolean);
   const range=stop?'D'+stop+' '+t('stop'):'D'+Math.max(1,p.start)+(Math.max(1,p.start)===p.end?'':'–'+p.end);
   const cells=dates.map(d=>{
     if(d===stop)return 'stop';
     if(d<p.placed||d>p.end||d>stop)return '';
     if(d<p.start)return 'prep';
     return d===p.end?'end':'run';
   });
   rows.push({slot,serial:p.serial,label:String(slot+1).padStart(2,'0')+'  '+name(p.id,p.placed),
     detail:[p.placed>0?'D'+p.placed+' '+pay:'',range,...info.filter(x=>!stop||x!==t('stop'))].filter(Boolean).join('  ·  '),
     cells,start:p.start,paid:p.placed,renewed:p.renewed});
 }
 for(let i=0;i<slots.length;i++){
   const actions=ready?.ok?(forecast?.actions||plans).filter(a=>a.slot===i):[];
   if(actions.some(a=>a.type==='retire'))row(s.slots[i],i,today,true);
   row(slots[i],i,undefined,actions.length>0);
 }
 if(last){
   for(const {p,slot} of past.values())if((p.stop||p.end)===last.day)row(p,slot,p.stop,false);
   // The two inherited projects have no placement action in the current run.
   for(const l of last.ledger)if(l.kind==='project'&&!seen.has(l.serial)){
     const start=history.find(h=>h.ledger.some(x=>x.serial===l.serial)).day;
     const renewed=history.some(h=>h.actions.some(a=>a.slot===l.slot&&a.type==='renew'));
     row({id:l.id,serial:l.serial,placed:0,start,end:last.day,renewed},l.slot);
   }
 }
 for(const h of days){
   const actual=h.day<=(last?.day||0);
   const prefix='D'+h.day+'  '+t(actual?'posted':'forecast')+'  ·  ';
   for(const l of h.ledger){
     if(l.kind==='chain'){
       if(!hard)notes.push(prefix+t('chain')+'  '+t(l.metric)+(easy?' +'+l.amount:''));
       continue;
     }
     if(l.kind!=='project'||(l.metric!=='money'&&!(easy&&l.support)))continue;
     const causes=l.causes?[...l.causes]:[];
     if(s.ruleset==='standard'&&l.id==='merchant'){
       if(l.add)causes.push('pilot');
       if(l.multNum!==l.multDen)causes.push('warehouse');
     }
     if(!causes.length)continue;
     const sources=causes.map(k=>k==='order'?t(k):name(k));
     const title='#'+(l.slot+1)+' '+name(l.id);
     const formula=(l.add?'('+l.base+(l.add>0?'+':'')+l.add+')':l.base)+
       (l.multNum===l.multDen?'':' × '+l.multNum/l.multDen)+' → '+l.amount;
     notes.push(prefix+title+'  ·  '+t('link')+(hard?'':'  '+sources.join(' + '))+
       (easy?'  ·  '+t(l.metric)+' '+formula:''));
   }
 }
 if(plans.length&&!ready?.ok)notes.unshift(t('invalid'));
 return {today,dates,rows,notes,legend:['prep','run','end','stop'].map(t),title:t('title')+'  ·  '+t('now')+' D'+today,empty:t('empty')};
}
function layout(m,w){
 const narrow=w<800,unit=narrow?88:58;
 const cols=7;
 const count=Math.max(14,Math.floor((w-32)/15));
 const lines=[];
 for(const note of m.notes){
   let line='',length=0;
   for(const part of note.split('  ')){
     const cost=Array.from(part).reduce((n,ch)=>n+(ch.charCodeAt(0)<128 ? .59 : 1),0);
     if(line&&length+cost+1>count&&part!=='·'){
       lines.push(line);line='';length=0;
     }
     line+=(line?'  ':'')+part;length+=cost+1;
   }
   if(line)lines.push(line);
 }
 return {narrow,unit,cols,lines,height:108+unit*Math.max(1,m.rows.length)+lines.length*24+12};
}
function measure(s,plans=[],opts={}){
 return layout(opts.model||model(s,plans,opts),opts.width||800).height;
}
function paint(c,r,s,plans=[],opts={}){
 const w=r.w||r.width,m=opts.model||model(s,plans,opts),{narrow,unit,cols,lines,height}=layout(m,w);
 const left=narrow?10:Math.min(380,w*.44),cell=(w-left-10)/cols;
 const ink='#f6ead0',gold='#ffdc85',colors={prep:'#735335',run:'#16645e',end:'#285379',stop:'#903e37'};
 const box=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
 function text(v,x,y,limit,color=ink,size=15,center=false){
   c.fillStyle=color;c.font=globalThis.HarborFonts?.font(opts.lang||'zh',size,600)||'600 '+size+'px sans-serif';
   c.textAlign=center?'center':'left';c.textBaseline='middle';
   c.fillText(v,x,y,Math.max(1,limit));
 }
 c.save();
 try{
   c.translate(r.x||0,r.y||0);
   box(0,0,w,height,'#102934');
   text(m.title,12,20,w-24,gold,18);
   m.legend.forEach((v,i)=>{
     const dx=(w-16)/4;
     box(8+i*dx,38,dx-4,26,Object.values(colors)[i]);text(v,6+(i+.5)*dx,51,dx-8,ink,14,true);
   });
   m.dates.slice(0,cols).forEach((d,i)=>{
     const x=left+i*cell;
     if(d===m.today)box(x,71,cell-2,25,'#ffdc85');
     text('D'+d,x+cell/2-1,84,cell-5,d===m.today?'#102934':ink,14,true);
   });
   let y=102;
   if(!m.rows.length){text(m.empty,12,y+22,w-24);y+=unit}
   for(const row of m.rows){
     box(6,y,w-12,unit-4,'#1c3945');
     const max=narrow?w-28:left-22;
     text(row.label,14,y+15,max,ink,16);
     text(row.detail,14,y+38,max,'#d3e3dd',14);
     const top=y+(narrow?51:10);
     row.cells.slice(0,cols).forEach((kind,i)=>{
       if(!kind)return;
       const x=left+i*cell,d=m.dates[i];
       box(x,top,cell-2,29,colors[kind]);
       if(d===row.start&&kind!=='stop')box(x,top,4,29,gold);
       if(d===m.today)box(x,top+27,cell-2,2,gold);
       const mark=kind==='stop'?'×':kind==='end'?(row.renewed?'+1':'◆'):kind==='prep'?'···':d===row.start?'▶':'━';
       text(mark,x+cell/2-1,top+14,cell-7,ink,16,true);
     });
     y+=unit;
   }
   for(const line of lines){text(line,14,y+15,w-28,ink,15);y+=24}
 }finally{c.restore()}
 return height;
}
return Object.freeze({measure,paint,model});
});
