// Shared by both rulesets, the preview stage and the starter canvas.
(function(root){
  'use strict';
  const doc=root.document, html=doc?.documentElement;
  const primary='Harbor MiSans',jp='Harbor JP',latin='Harbor Latin';
  const listeners=new Set();
  const isJapanese=lang=>lang===2||String(lang??html?.lang).toLowerCase().split('-')[0]==='ja';
  function family(lang){
    if(root.HarborBuild?.embeddedFonts===false)return '"MiSans", "MiSans VF", sans-serif';
    const stack=isJapanese(lang)?[latin,jp,primary]:[latin,primary,jp];
    return stack.map(name=>'"'+name+'"').join(', ')+', "MiSans", "MiSans VF", sans-serif';
  }
  function font(lang,px,weight=400){
    const size=Number(px),w=Number(weight);
    return (w>=1&&w<=1000?w:weight==='bold'?700:400)+' '+(size>0&&Number.isFinite(size)?size:16)+'px '+family(lang);
  }
  function onChange(redraw){
    listeners.add(redraw);
    return ()=>listeners.delete(redraw);
  }
  function notify(){
    for(const fn of listeners)try{fn()}catch(err){console.error(err)}
  }
  let status='fallback',timer;
  const ready=new Promise(resolve=>{
    const faces=Array.from(doc?.fonts||[]).filter(f=>
      [primary,jp,latin].includes(f.family.replaceAll('"','').replaceAll("'",'')));
    function finish(value){
      if(timer!==undefined)clearTimeout(timer);
      status=value;
      if(html)html.dataset.harborFonts=status;
      resolve(status);
      notify();
    }
    if(root.HarborBuild?.embeddedFonts===false||!faces.length){finish('fallback');return}
    status=html.dataset.harborFonts='loading';
    timer=setTimeout(()=>finish('timeout'),400);
    Promise.allSettled(faces.map(f=>f.load())).then(results=>{
      const count=results.filter(r=>r.status==='fulfilled').length;
      finish(count===faces.length?'loaded':count?'partial':'fallback');
    });
  });
  if(html&&root.MutationObserver){
    let lang=html.lang;
    new root.MutationObserver(()=>{
      if(lang!==html.lang){lang=html.lang;notify()}
    }).observe(html,{attributes:true,attributeFilter:['lang']});
  }
  const api=Object.freeze({family,font,ready,onChange,get status(){return status}});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.HarborFonts=api;
})(globalThis);
