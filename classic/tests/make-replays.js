'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const R=require('../reference/rules'),S=require('./strategies'),{SEEDS}=require('./balance');
const evidence=path.join(__dirname,'../evidence');
const read=file=>fs.readFileSync(path.join(evidence,file),'utf8').replaceAll('\r\n','\n');
function fixture(name,config,operations){
  assert.deepEqual(config,S.opening(config.route,config.seed));
  const {values,hand,goals,slots}=R.newGame(config);
  const replay=R.replay(config,operations);
  assert(replay.ok,name+' operation '+replay.index+' '+replay.code);
  for(const rec of replay.records)if(rec.type==='day'){
    assert.equal(rec.record.auto.length,0,name);
    assert.equal(rec.record.actions.filter(a=>a.card).length,3,name);
  }
  const s=replay.state;
  if(name==='failure-restart')assert.deepEqual(s,R.newGame(config));
  else {
    assert.equal(s.phase,'end');
    assert.equal(s.day,20);
    assert.equal(s.result.win,name.endsWith('-clear')||name.endsWith('-win'));
  }
  return {name,config,initial:{values,hand,goals,slots},operations,
    expected:{values:s.values,result:s.result,day:s.day,phase:s.phase}};
}

// Five recorded sequences come from the 180 games. The two alternate directions
// and the restart are follow-up checks, never included in the balance totals.
function make(getOperations){
  const [header,...lines]=read('balance-games.csv').trim().split('\n').map(line=>line.split(','));
  const games=lines.map(row=>Object.fromEntries(header.map((key,i)=>[key,row[i]])));
  function recorded(name,route,number,kind){
    const config=S.opening(route,SEEDS[number-1]);
    const ops=getOperations(name,config,kind);
    const f=fixture(name,config,ops);
    const row=games.find(x=>x.seed===config.seed&&x.route===route&&x.strategy===kind);
    assert(row,name);
    assert.equal(R.hash(JSON.stringify(ops)),Number(row.operation_hash),name);
    assert.equal(config.deck.join('|'),row.opening_deck,name);
    for(const [key,n] of Object.entries(f.expected.values))assert.equal(n,Number(row[key]),name);
    return f;
  }
  const failure=recorded('failure','service',1,'random');
  const replays=[
    recorded('service-clear','service',1,'planner'),
    recorded('trade-clear','trade',1,'planner'),failure,
    fixture('failure-restart',failure.config,[...failure.operations,{type:'restart'}])
  ];
  const decisions=[];
  for(const [route,n,kind,day,card,winDir,loseDir] of [
    ['service',3,'random',7,'rescue',2,3],
    ['trade',15,'greedy',17,'tax',0,2]
  ]){
    const win=recorded(route+'-decision-win',route,n,kind);
    const {config,operations}=win;
    const op=operations.filter(x=>x.type==='day')[day-1];
    const operationIndex=operations.indexOf(op);
    const actionIndex=op.actions.findIndex(a=>a.type==='place'&&a.card===card);
    assert(actionIndex>=0);
    const action=op.actions[actionIndex];
    assert.equal(action.dir,winDir);
    const alternate=structuredClone(operations);
    const changed=alternate[operationIndex].actions[actionIndex];
    changed.dir=loseDir;
    const lose=fixture(route+'-decision-lose',config,alternate);
    const left=R.replay(config,operations).state,right=R.replay(config,alternate).state;
    assert.deepEqual(left.weather,right.weather);
    assert.deepEqual(left.replacements,right.replacements);
    assert.deepEqual(left.history.map(h=>h.hand),right.history.map(h=>h.hand));
    assert.deepEqual(left.history.slice(0,day-1),right.history.slice(0,day-1));
    const impact=state=>{
      const tx=state.history[day-1].transactions.find(x=>x.id===card);
      const daily=state.history.flatMap(h=>{
        const entries=h.ledger.filter(x=>x.kind==='project'&&x.serial===tx.serial);
        return entries.length?[{day:h.day,effects:Object.fromEntries(entries.map(x=>[x.metric,x.amount]))}]:[];
      });
      return {fees:tx.fees,gains:tx.gains,daily};
    };
    replays.push(win,lose);
    decisions.push({route,operationIndex,day,actionIndex,card,win:action,lose:changed,
      winValues:left.values,loseValues:right.values,
      goals:left.result.checks.map(({metric,goal})=>({metric,goal})),seed:config.seed,
      baseStrategy:kind,winPosting:impact(left),losePosting:impact(right)});
  }
  return {'replays-beta5.json':replays,'decision-comparisons.json':decisions};
}
function write(files){
  for(const [name,data] of Object.entries(files))
    fs.writeFileSync(path.join(evidence,name),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
}
function main(){
  if(process.argv.includes('--record')){
    write(make((name,config,kind)=>S.run(config,kind).operations));
    console.log('R14 / R18 已生成 8 条回放和 2 组单决策对照。');
  }else{
    const existing=JSON.parse(read('replays-beta5.json'));
    const files=make(name=>existing.find(f=>f.name===name).operations);
    for(const [file,data] of Object.entries(files))assert.deepEqual(data,JSON.parse(read(file)),file);
    console.log('R14 / R18 8 条回放与 2 组单决策对照一致。');
  }
}
if(require.main===module)main();
module.exports={make,write};
