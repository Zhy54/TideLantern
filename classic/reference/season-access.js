// Progress is local to this rules release and ruleset, independent of preferences,
// difficulty, language and the edition hosting the classic table.
const HarborSeasonAccess=(()=>{
 'use strict';
 const order=new Map([['standard',[0,1,2]],['harbor',[3,0,1,2]]]);
 const prefix='tide14.seasons.1.'+window.HarborBuild.machineVersion+'.';
 const cleared=new Map();
 let storage=null;
 const key=(mode,i)=>prefix+mode+'.'+i;
 function completed(mode,i){return order.get(mode)?.includes(i)===true&&cleared.has(key(mode,i))}
 function recommended(mode){
  const path=order.get(mode);
  return path?.find(i=>!completed(mode,i))??path?.at(-1)??-1
 }
 function available(mode,i){
  return order.get(mode)?.includes(i)===true&&(completed(mode,i)||recommended(mode)===i)
 }
 // Independent records let two open tabs finish different seasons without
 // overwriting each other. Only a complete, ordered prefix is accepted.
 function refresh(){
  if(!storage)return;
  try{
   for(const [mode,path] of order)for(const i of path){
    if(completed(mode,i))continue;
    const raw=storage.getItem(key(mode,i));
    if(!raw||raw.length>HarborPlayLog.maxBytes)break;
    let proof;
    try{proof=JSON.parse(raw)}catch{break}
    if(!HarborPlayLog.verifyClearance(proof,mode,i))break;
    cleared.set(key(mode,i),proof);
   }
  }catch{storage=null}
 }
 try{
  if(window.self===window.top&&!window.labClock)storage=window.localStorage;
 }catch{}
 refresh();
 window.addEventListener('storage',e=>{if(e.key?.startsWith(prefix))refresh()});
 window.HarborProgress=Object.freeze({available,completed,recommended,persistent:()=>!!storage});

 function credit(mode,i,proof){
  if(!available(mode,i)||completed(mode,i))return;
  cleared.set(key(mode,i),proof);
  if(storage)try{storage.setItem(key(mode,i),JSON.stringify(proof))}catch{storage=null}
 }
 // Called only after R.step succeeded. A supply reward can lock a victory
 // without creating a new day receipt.
 function settle(state,initial,ops){
  if(state.phase!=='end')return;
  const {season,ruleset,result}=state;
  if(season===3?result?.prologue===true:result?.win===true)
   credit(ruleset,season,HarborPlayLog.clearance(initial,ops))
 }
 // Include only seasons not already demonstrated by this run's own history.
 function portable({ruleset,season}){
  const proofs=HarborSave.prerequisites(ruleset,season).map(i=>cleared.get(key(ruleset,i)));
  return proofs.length&&proofs.every(Boolean)?{version:1,proofs}:null
 }
 // HarborSave.read has checked the entire run and any earlier clears.
 // Each transition requires a real ending, including the first three days.
 function restore({state,initial,ops,access}){
  const mode=state.ruleset;
  access?.proofs.forEach((proof,i)=>credit(mode,order.get(mode)[i],proof));
  let season=initial.season;
  ops.forEach((op,i)=>{
   if(op.type!=='season'&&op.type!=='endless')return;
   if(!completed(mode,season))credit(mode,season,HarborPlayLog.clearance(initial,ops.slice(0,i)));
   if(op.type==='season')season=(season+1)%4;
  });
  settle(state,initial,ops)
 }
 const locked=lang=>lang==='en'?'Complete the previous season or load its winning save first.':
  lang==='ja'?'先に前の季節をクリアするか、クリア済みのセーブを読み込んでください。':
  '请先完成上一季，或先读入上一季的通关存档。';
 return Object.freeze({settle,restore,portable,locked})
})();
