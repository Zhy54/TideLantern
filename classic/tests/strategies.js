'use strict';
const R=require('../reference/rules'), D=require('../reference/cards');

// Only the executor and the separate random-choice generator need the seed.
function view(state){
  const v=R.publicView(state);
  delete v.seed;
  v.history=[]; v.past=[]; v.replacements=[];
  return v;
}
function rand(seed){
  let x=R.hash(seed);
  return {int(n){x=R.next(x);return Math.floor(x/4294967296*n);},get state(){return x;}};
}
function opening(route,seed,season=1){
  return {seed,season,difficulty:'medium',ruleset:'standard',campaign:false,route,
    targets:D.ROUTES[route].targets.slice(),deck:R.classicOpening(seed)};
}

// Enumerate a common, restricted action space. Use increasing empty slots, then
// the first removable old slot. A card may instead extend an eligible project.
function candidates(s){
  const out=[], renew=s.slots.flatMap((p,i)=>R.eligibleRenew(s,p)?[i]:[]);
  function extend(i,actions){
    if(i===s.hand.length){
      if(R.prepare(s,actions).ok)out.push(actions);
      return;
    }
    const card=s.hand[i],busy=j=>actions.some(a=>a.slot===j);
    let slot=R.availablePlace(s,actions),prefix=actions;
    if(slot<0){
      slot=s.slots.findIndex((p,j)=>!busy(j)&&p&&R.eligibleRetire(s,p));
      if(slot>=0)prefix=actions.concat({type:'retire',slot});
    }
    if(slot>=0)for(let dir=0;dir<4;dir++)
      extend(i+1,prefix.concat({type:'place',card,slot,dir}));
    for(const j of renew)if(!busy(j))extend(i+1,actions.concat({type:'renew',card,slot:j}));
  }
  extend(0,[]);
  if(!out.length)throw Error('No complete classic plan');
  return out;
}

// No hypothetical draws, no automatic assignment. Simulate only the known
// projects and weather, including fees, immediate gains and simultaneous effects.
function score(v,actions,horizon){
  let s=R.prepare(v,actions).state;
  for(let day=v.day;day<=Math.min(v.day+horizon-1,v.deadline);day++){
    s=R.settleDay(s,day).state;
    if(!s.values.money&&!s.values.stock)return -Infinity;
  }
  let value=0;
  for(const k of v.targets){
    const utility=n=>10*Math.min(n,v.goals[k])+Math.max(0,n-v.goals[k]);
    value+=utility(s.values[k])-utility(v.values[k]);
  }
  if(horizon===3)for(const k of ['money','stock']){
    if(!v.targets.includes(k))value+=Math.min(4,s.values[k])*5;
  }
  return value;
}
function bestPlan(v,horizon){
  const plans=candidates(v);
  let best=plans[0],top=-Infinity;
  for(const actions of plans){
    const n=score(v,actions,horizon);
    if(n>top){best=actions;top=n;}
  }
  return best;
}
function supply(v){
  const merit=id=>Math.max(...R.cardFor(v,id).variants.map((x,d)=>{
    const immediate=R.immediateDelta(v,id,d);
    return v.targets.reduce((sum,k)=>sum+(immediate[k]||0)+(x.effect[k]||0)*x.duration,0)-x.delay/4;
  }));
  const tie=(a,b)=>a<b?-1:a>b?1:0;
  const add=v.supply.slice().sort((a,b)=>merit(b)-merit(a)||tie(a,b))[0];
  const drop=v.deck.slice().sort((a,b)=>merit(a)-merit(b)||tie(a,b))[0];
  return merit(add)>merit(drop)?{newCard:add,oldCard:drop}:{newCard:null,oldCard:null};
}
function choose(v,kind,rng){
  if('drawPile' in v||'deckRng' in v||v.weather.slice(v.day+2).some(w=>w!==null))
    throw Error('Strategy must receive a public view');
  if(v.phase==='supply')return {type:'supply',...supply(v)};
  if(kind==='random'){
    const plans=candidates(v);
    return {type:'day',actions:plans[rng.int(plans.length)]};
  }
  if(kind!=='greedy'&&kind!=='planner')throw Error('Unknown strategy');
  return {type:'day',actions:bestPlan(v,kind==='greedy'?1:3)};
}
function run(config,kind){
  const rng=rand([config.seed,config.route,'strategy',kind].join('|')),operations=[];
  let state=R.newGame(config);
  while(state.phase!=='end'){
    const op=choose(view(state),kind,rng),r=R.step(state,op);
    if(!r.ok||r.record?.auto.length)throw Error('Incomplete or illegal strategy action: '+kind+' '+state.day);
    operations.push(op);state=r.state;
  }
  return {state,operations};
}
module.exports={view,candidates,choose,run,supply,rand,bestPlan,opening};
