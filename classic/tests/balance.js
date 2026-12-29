'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const R=require('../reference/rules'),D=require('../reference/cards'),S=require('./strategies');
const SEEDS=Array.from({length:30},(_,i)=>'潮灯港-秋季基准-'+String(i+1).padStart(2,'0'));
const KINDS=['random','greedy','planner'],ROUTES=['service','trade'];
const headers=['route','strategy','seed','win','target_1','goal_1','final_1','margin_1','target_2','goal_2','final_2','margin_2',
  ...D.METRICS,'days','supplies','operation_hash','end_reason','opening_deck'];
const summaryHeaders=['route','strategy','games','wins','win_percent','target_1','mean_margin_1','target_2','mean_margin_2','depleted'];
const csv=rows=>rows.map(row=>row.join(',')).join('\n')+'\n';

function compute(){
  const rows=[],summary=[],paired=new Map();
  for(const route of ROUTES)for(const kind of KINDS){
    const targets=D.ROUTES[route].targets;
    let wins=0,delta1=0,delta2=0,depleted=0;
    for(const seed of SEEDS){
      const config=S.opening(route,seed);
      const {state:s,operations}=S.run(config,kind);
      const key=route+'|'+seed;
      const draw={deck:config.deck,weather:s.weather,targets,goals:s.goals,hands:s.history.map(d=>d.hand),changes:s.replacements};
      if(!paired.has(key))paired.set(key,draw);
      const first=paired.get(key);
      for(const field of ['deck','weather','targets','goals'])assert.deepEqual(draw[field],first[field]);
      for(const field of ['hands','changes']){
        const n=Math.min(first[field].length,draw[field].length);
        assert.deepEqual(draw[field].slice(0,n),first[field].slice(0,n));
        if(draw[field].length>first[field].length)first[field]=draw[field];
      }
      const diff=targets.map(k=>s.values[k]-s.goals[k]);
      const reason=s.result.reason==='depleted'?'depleted':'season';
      if(reason==='depleted')depleted++;else assert.equal(s.day,20);
      if(s.result.win)wins++;
      delta1+=diff[0];delta2+=diff[1];
      rows.push([route,kind,seed,+s.result.win,...targets.flatMap((k,i)=>[k,s.goals[k],s.values[k],diff[i]]),
        ...D.METRICS.map(k=>s.values[k]),s.history.length,s.replacements.length,R.hash(JSON.stringify(operations)),reason,config.deck.join('|')]);
    }
    summary.push([route,kind,SEEDS.length,wins,(100*wins/SEEDS.length).toFixed(2),targets[0],(delta1/SEEDS.length).toFixed(2),
      targets[1],(delta2/SEEDS.length).toFixed(2),depleted]);
  }
  assert.equal(rows.length,180);
  return {rows,summary};
}
function main(){
  const dir=path.join(__dirname,'../evidence'),record=process.argv.includes('--record');
  const {rows,summary}=compute();
  const files={
    'balance-seeds.csv':csv([['index','seed'],...SEEDS.map((seed,i)=>[i+1,seed])]),
    'balance-games.csv':csv([headers,...rows]),
    'balance-summary.csv':csv([summaryHeaders,...summary])
  };
  for(const [file,value] of Object.entries(files)){
    const target=path.join(dir,file);
    if(record)fs.writeFileSync(target,value,{flag:'wx'});
    else {
      const actual=fs.readFileSync(target,'utf8').replaceAll('\r\n','\n').split('\n');
      const expected=value.split('\n');
      for(let i=0;i<Math.max(expected.length,actual.length);i++)
        assert.equal(expected[i],actual[i],'R17 '+file+' 第 '+(i+1)+' 行与记录不符');
    }
  }
  const output=files['balance-summary.csv']+'R17 中等雾秋 180 局，'+(record?'首次记录':'三份 CSV 复算一致')+'，Node '+process.version+'。\n';
  if(record)fs.writeFileSync(path.join(dir,'balance-output.txt'),output,{flag:'wx'});
  process.stdout.write(output);
}
if(require.main===module)main();
module.exports={SEEDS,KINDS,ROUTES,compute};
