// Offline card painting. The UI owns focus, gestures, text alternatives and rotation.
(function(root,build){
  'use strict';
  const api=build(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.HarborCardCanvas=api;
})(globalThis,function(root){
  'use strict';
  const ink='#133d49',gold='#d59c50',light='#ffe6a3',rust='#983f30',paper='#f5e2b8';
  const kinds=['works','rescue','storage','trade','service','order'];
  const tau=2*Math.PI;
  function path(c,d,fill,stroke,w=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function ring(c,x,y,r,fill,stroke,w=1){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function waves(c,x,y,n,color,w){
    let d='M'+x+' '+y;
    for(let i=0;i<n;i++)d+='q6 -5 12 0t12 0';
    path(c,d,null,color,w);
  }
  // A fixed seed keeps the same fibres in place when the sheet is re-mounted.
  function grain(c,w,h,count){
    let seed=317;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    c.save();
    for(let i=0;i<count;i++){
      c.fillStyle=i%3?'rgba(81,39,12,.09)':'rgba(255,255,226,.3)';
      c.fillRect(random()*w,random()*h,.35+random()*2,.18+random()*.62);
    }
    c.restore();
  }
  function ground(c,type){
    const g=c.createRadialGradient(95,133,10,110,147,194);
    const cool=type==='commerce';
    g.addColorStop(0,cool?'#fffdf1':'#fff3da');
    g.addColorStop(.72,cool?'#e4e6d9':'#fad9b1');
    g.addColorStop(1,cool?'#b6a37a':'#ce8c51');
    c.fillStyle=g;c.fillRect(0,0,200,300);
    path(c,'M0 0H200V64L175 55H18L0 62Z',ink);
    path(c,'M0 272Q41 253 86 266T160 266L200 257V300H0Z',rust);
    grain(c,200,300,2250);
    path(c,'M9 232V23L23 8H165Q188 8 192 32V246L182 253M16 277V286H159L181 276',null,gold,1.65);
    path(c,'M5 250V17L18 4H177Q196 8 196 29V270L176 295H9V269M0 65L18 58H174L200 67M0 268Q41 249 86 262T160 262L200 253',null,gold,.9);
    path(c,'M12 71V217L24 228M187 85V210L171 226M26 14H82M118 14H175',null,gold,1);
    for(let j=0;j<2;j++)waves(c,32+j*7,277+j*6,5,j?gold:light,1.35);
    ring(c,100,13,9,ink,gold,1);
    path(c,'M100 5L102 11L108 13L102 15L100 21L98 15L92 13L98 11Z',light);
    for(let j=0;j<4;j++){
      const x=184-j*4,y=270+j*6;
      ring(c,x,y,2.3,light,gold);
    }
  }
  function crest(c,kind){
    c.lineJoin='round';c.lineCap='round';
    switch(kind){
      case 'service': // beacon
        path(c,'M-38 -18L-6 -26V-14L-38 -6M38 -18L6 -26V-14L38 -6',gold);
        path(c,'M-14 21L-8 -14H8L14 21ZM-8 -14V-26H8V-14Z',paper,light,2);
        path(c,'M-15 -26L0 -38L15 -26ZM-10 -5H10L11 4H-11Z',rust,light,1.4);
        ring(c,0,-20,4,gold);break;
      case 'trade':
        path(c,'M-32 9H33L20 22H-20ZM-6 -33L-26 2H-6Z',gold,light,1.8);
        path(c,'M0 8V-36Q19 -24 27 2Q9 -1 0 5Z',paper,light,2);
        path(c,'M0 -35L17 -30L0 -26Z',rust,light);break;
      case 'rescue':
        ring(c,0,-4,29,null,paper,12);
        c.lineCap='butt';c.strokeStyle='#e56643';c.lineWidth=12;
        for(let i=0;i<4;i++){
          c.beginPath();c.arc(0,-4,29,i*tau/4-.32,i*tau/4+.32);c.stroke();
        }break;
      case 'works':
        path(c,'M-34 18L8 -24L14 -18L-26 25ZM-15 -24L-5 -34L29 0L19 10Z',gold,light,2);
        path(c,'M-28 -12Q-11 -28 9 -23L31 -1L20 10L-3 -13Q-15 -18 -28 -12Z',paper,light,2);break;
      case 'storage':
        path(c,'M-29 -19L0 -33L29 -19V13L0 26L-29 13Z',gold,light,2);
        path(c,'M-29 -19L0 -6L29 -19M0 -6V26M-13 -25L15 -12V19M13 -25L-15 -12V19',null,ink,3);break;
      case 'order':
        path(c,'M0 -34V21M-18 21H18M-30 -17H30M-29 -16L-40 6H-18L-29 -16M29 -16L18 6H40L29 -16',null,light,3);
        path(c,'M-41 6Q-30 24 -17 6ZM17 6Q29 24 41 6Z',gold);
        ring(c,0,-26,4,gold);break;
      default:
        path(c,'M0 -20V25M-13 -11H13M-27 1Q0 48 27 1M-33 7L-27 1L-21 9M21 9L27 1L33 7',null,light,5);
        ring(c,0,-27,7,null,light,4);
    }
  }
  function compass(c,x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);
    ring(c,0,0,11,ink,gold,1.5);
    for(let i=0;i<4;i++){
      path(c,'M0 -13L3 0H-3Z',i?gold:light);c.rotate(tau/4);
    }
    ring(c,0,0,2,paper);c.restore();
  }
  function badge(c,kind){
    for(let i=0;i<32;i++){
      c.rotate(tau/32);c.fillStyle=i%4?gold:light;c.fillRect(-.9,-61,1.8,i%4?4:8);
    }
    ring(c,0,0,52,ink,gold,3);ring(c,0,0,47,null,light,.9);
    crest(c,kind);waves(c,-23,33,2,light,1.8);
  }
  function backWash(c,w,h,trade){
    const g=c.createLinearGradient(0,0,w,h);
    g.addColorStop(0,trade?'#103c72':'#813320');
    g.addColorStop(.56,trade?'#1465a2':'#b54929');
    g.addColorStop(1,trade?'#0c325e':'#772a20');
    return g;
  }
  // Lift only the dark ground once per cached back. Preserve the bright
  // engraved lines and restore the original transparent silhouette.
  function tintBack(c,img,w,h,trade){
    c.save();
    c.globalCompositeOperation='lighten';
    c.globalAlpha=.84;
    c.fillStyle=backWash(c,w,h,trade);c.fillRect(0,0,w,h);
    c.globalCompositeOperation='destination-in';
    c.globalAlpha=1;c.drawImage(img,0,0,w,h);
    c.restore();
  }
  // Quote edition uses a chart and civic/trade seals. No URI, image or font fetches.
  function chart(c,back,kind){
    const h=back?300:180;
    if(back)c.fillStyle=backWash(c,180,h,kind==='trade');
    else{
      const sea=c.createLinearGradient(0,0,180,h);
      sea.addColorStop(0,'#174356');sea.addColorStop(.56,'#126769');sea.addColorStop(1,'#0e3446');
      c.fillStyle=sea;
    }
    c.fillRect(0,0,180,h);
    for(let i=0;i<12;i++){
      const x=i*6-31;
      path(c,'M'+x+' -5q42 46 8 97t-4 92t22 132',null,'#83c9b580',.85);
      path(c,'M'+(180-x)+' -5q-40 72 -4 124t-10 93t12 108',null,'#63bba879',.7);
    }
    path(c,'M-8 32L15 40L29 72L23 97L6 108L-8 102ZM192 164L169 181L155 179L142 211L160 222L190 219Z','#a98350',light,1.4);
    grain(c,180,h,1050);
    c.save();c.translate(90,h/2);
    for(let i=0;i<16;i++){
      c.rotate(tau/16);c.fillStyle='#ebcf885c';c.fillRect(0,-185,.8,181);
    }
    if(!back)c.scale(1.32,1.32);
    badge(c,kind);c.restore();
    if(back){
      path(c,'M9 21L21 8H161L172 20V278L160 292H20L8 279ZM13 30V272M167 28V270',null,gold,1.8);
      compass(c,40,46,1.35);compass(c,140,254,1.35);
      waves(c,75,49,3,light,1.8);waves(c,32,251,3,light,1.8);
      for(let i=0;i<2;i++){
        c.save();if(i){c.translate(180,300);c.rotate(Math.PI)}
        path(c,'M88 67L90 56L92 67L90 82Z',light);
        path(c,'M23 152L32 148V156Z',gold);c.restore();
      }
    }
  }
  function tag(id,kind){
    const k=kind||root.HarborRules?.harborCards?.find(c=>c.id===id)?.tag;
    return kinds.includes(k)?k:'harbor';
  }
  function attr(value){
    return String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
  }
  function element(role,cls,id,dir,kind,w,h){
    return '<canvas aria-hidden="true" draggable="false" class="'+cls+'" width="'+w+'" height="'+h+
      '" data-paint="'+role+'" data-event="'+attr(id)+'" data-face="'+attr(dir??'base')+'" data-kind="'+attr(kind)+'"></canvas>';
  }
  function face(id,dir,mini=false,kind){
    return element('face','illustration'+(mini?' thumbnail':''),id,dir,tag(id,kind),96,96);
  }
  function body(id,kind){return element('body','engraving',id,null,tag(id,kind),100,150)}
  function back(type){return element('back','card-back',type,null,type==='commerce'?'trade':'service',90,150)}
  const mounts=new WeakMap();
  function mounted(win){
    return !!(win?.isConnected&&win.parentElement&&typeof win.querySelector==='function');
  }
  // Only the adjacent cover belongs to this window, even during a remount.
  function waitingBack(win){
    const cover=win?.nextElementSibling;
    return cover?.classList?.contains('waitingBack')?cover:null;
  }
  function mount(scope=root.document,{edition=root.HarborBuild?.art==='canvas'?'quote':'full',backOf,reduced}={}){
    if(!['full','quote'].includes(edition))throw RangeError('Unknown card edition');
    mounts.get(scope)?.destroy();
    const doc=scope.ownerDocument||scope;
    const quote=edition==='quote',selector='canvas[data-paint]';
    const cache=new Map(),jobs=new Map(),stamps=new WeakMap();
    const queue=[];
    let busy=0,disposed=false,wanted='';
    // Retain only downsampled textures, never the full set of decoded originals.
    function pump(){
      while(!disposed&&busy<3&&queue.length){
        const job=queue.shift(),{src,targets}=job;
        if(src!==wanted&&![...targets].some(el=>el.isConnected)){jobs.delete(src);continue}
        busy++;
        const img=new root.Image();
        img.decoding='async';
        // Release the queue even if the platform never settles a decode.
        const timeout=root.setTimeout(fail,6000);
        img.onload=async()=>{
          try{await img.decode()}catch{return fail()}
          if(disposed||jobs.get(src)!==job)return;
          const tile=doc.createElement('canvas');
          const scale=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight));
          tile.width=Math.round(img.naturalWidth*scale);tile.height=Math.round(img.naturalHeight*scale);
          const g=tile.getContext('2d');
          if(!g)return fail();
          g.imageSmoothingQuality='high';
          try{
            g.drawImage(img,0,0,tile.width,tile.height);
            if(src.startsWith('art/backs/'))tintBack(g,img,tile.width,tile.height,src==='art/backs/01-commerce.webp');
          }catch{return fail()}
          cache.set(src,tile);
          // The two common backs stay inside the same 18-tile budget.
          if(cache.size>18){
            for(const key of cache.keys())if(!key.startsWith('art/backs/')){cache.delete(key);break}
          }
          finish();
        };
        function fail(){
          if(disposed||jobs.get(src)!==job)return;
          failed.add(src);
          finish();
        }
        img.onerror=fail;
        function finish(){
          root.clearTimeout(timeout);
          img.onload=img.onerror=null;
          busy--;jobs.delete(src);
          for(const node of targets)if(node.isConnected)draw(node,true);
          pump();
        }
        img.src=src;
      }
    }
    const failed=new Set();
    function texture(src,el){
      if(!src||failed.has(src))return;
      const tile=cache.get(src);
      if(tile){cache.delete(src);cache.set(src,tile);return tile}
      if(!jobs.has(src)){
        const job={src,targets:new Set()};
        jobs.set(src,job);
        if(!el||el.closest('.stage'))queue.unshift(job);else queue.push(job);
      }
      if(el)jobs.get(src).targets.add(el);
      pump();
    }
    // Only a requested direction of an already exposed card is warmed.
    function prepare(id,dir){
      if(quote)return;
      wanted=root.HarborArt?.card(id,dir);
      texture(wanted);
    }
    // A newly exposed card may still be decoding. Keep its own back over
    // the art, below the text and grips, never inside the blend snapshot.
    function waitOnBack(win,id){
      let cover=waitingBack(win);
      if(!cover){
        win.insertAdjacentHTML('afterend',back(backOf(id)));
        cover=win.nextElementSibling;
        cover.className='waitingBack';
        Object.assign(cover.style,{position:'absolute',inset:'0',width:'100%',height:'100%',
          borderRadius:'inherit',background:'#143946',pointerEvents:'none'});
        draw(cover);
      }
      for(const a of cover.getAnimations())a.cancel();
    }
    function uncover(win){
      const cover=waitingBack(win);
      if(!cover)return;
      if(reduced?.()||!win.closest('.stage')){cover.remove();return}
      if(cover.getAnimations().length)return;
      cover.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease-out',fill:'forwards'}).onfinish=()=>{
        if(!disposed&&waitingBack(win)===cover)cover.remove();
      };
    }
    function reveal(el){
      const win=el.parentElement,old=win?.querySelector?.('.previous');
      if(!old||old.getAnimations().length)return;
      if(old.dataset.instant){old.remove();return}
      old.animate([{opacity:1},{opacity:0}],{duration:340,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>{
        if(!disposed&&old.parentElement===win)old.remove();
      };
    }
    function draw(el,force=false){
      if(disposed||!el?.isConnected)return;
      const {paint,kind,event,face}=el.dataset;
      if(paint==='face'&&(!mounted(el.parentElement)||frozen.has(el.parentElement)))return;
      const w=el.clientWidth,h=el.clientHeight;
      if(!w||!h)return;
      // Slight oversampling on standard displays keeps rotating linework crisp.
      const ratio=Math.min(3,Math.max(1.5,root.devicePixelRatio||1),900/Math.max(w,h));
      const width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio));
      // A pilot can belong to different suits across the two rulesets.
      const suit=paint==='body'?backOf?.(event):undefined;
      const stamp=[width,height,paint,kind,event,face,suit].join('/');
      if(!force&&stamps.get(el)===stamp)return;
      stamps.set(el,stamp);
      if(el.width!==width)el.width=width;
      if(el.height!==height)el.height=height;
      const c=el.getContext('2d');
      if(!c)return;
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,width,height);c.save();
      const src=!quote&&paint!=='body'&&(paint==='back'?'art/backs/01-'+event+'.webp':root.HarborArt?.card(event,face));
      let tile=texture(src,el);
      const pending=src&&!tile&&!failed.has(src);
      if(paint==='back')el.dataset.ready=pending?'0':'1';
      if(paint==='face'){
        const win=el.parentElement;
        if(!quote&&!tile){
          // The rack can have the real Up art before the independent base.
          // Never fetch a different face to use as a stand-in.
          tile=cache.get(root.HarborArt?.card(event,'base'))||cache.get(root.HarborArt?.card(event,0));
        }
        el.dataset.ink=tile?'art':quote?'program':pending?'pending':'fallback';
        if(pending&&!tile&&backOf){
          const old=win.querySelector('.previous');
          el.dataset.ready='0';
          if(old)c.drawImage(old,0,0,width,height);
          else{
            el.dataset.ink='back';
            waitOnBack(win,event);
          }
          c.restore();
          return;
        }
        uncover(win);
      }
      if(paint==='body'){
        c.scale(width/200,height/300);ground(c,suit);
      }else if(tile){
        const scale=Math.min(width/tile.width,height/tile.height);
        const tw=tile.width*scale,th=tile.height*scale;
        c.imageSmoothingQuality='high';c.drawImage(tile,(width-tw)/2,(height-th)/2,tw,th);
      }else{
        c.scale(width/180,height/(paint==='back'?300:180));
        if(paint==='back')chart(c,true,kind);
        else if(!root.HarborStandardArt?.draw(c,event,face,kind))chart(c,false,kind);
      }
      c.restore();
      if(paint==='face'){
        el.dataset.ready=pending?'0':'1';
        if(!pending)reveal(el);
      }
    }
    const resize=new root.ResizeObserver(entries=>{for(const entry of entries)draw(entry.target)});
    function visit(node,fn){
      if(node.matches?.(selector))fn(node);
      node.querySelectorAll?.(selector).forEach(fn);
    }
    function watch(el){resize.observe(el);draw(el)}
    function forget(el){
      if(el.isConnected)return;
      resize.unobserve(el);
      stamps.delete(el);
      for(const job of jobs.values())job.targets.delete(el);
    }
    const observer=new root.MutationObserver(records=>{
      for(const m of records){
        for(const node of m.removedNodes)visit(node,forget);
        for(const node of m.addedNodes)visit(node,watch);
      }
    });
    function refresh(){visit(scope,el=>draw(el,true))}
    function destroy(){
      disposed=true;observer.disconnect();resize.disconnect();
      root.removeEventListener('resize',refresh);cache.clear();queue.length=0;jobs.clear();
      mounts.delete(scope);
    }
    const api=Object.freeze({refresh,destroy,prepare,draw,stats:()=>({edition,cached:cache.size,pending:jobs.size,failed:failed.size})});
    mounts.set(scope,api);
    observer.observe(scope,{childList:true,subtree:true});
    root.addEventListener('resize',refresh);visit(scope,watch);
    return api;
  }
  const stats=(scope=root.document)=>mounts.get(scope)?.stats();
  const frozen=new WeakSet();
  function freeze(win){
    if(!mounted(win))return;
    frozen.add(win);
    win.querySelector('.previous')?.getAnimations?.().forEach(a=>a.pause());
    waitingBack(win)?.getAnimations?.().forEach(a=>a.pause());
  }
  function resume(win){
    frozen.delete(win);
    if(!mounted(win))return;
    const el=win.querySelector('[data-paint="face"]');
    if(el)mounts.get(win.ownerDocument)?.draw(el,el.dataset.ready!=='1');
    win.querySelector('.previous')?.getAnimations?.().forEach(a=>a.play());
    waitingBack(win)?.getAnimations?.().forEach(a=>a.play());
  }
  // Flatten the visible blend before changing orientation. An interrupted
  // fade costs one small bitmap, never an unbounded stack of older layers.
  function snapshot(win){
    if(!mounted(win))return;
    const live=win.querySelector('canvas.illustration');
    if(!live?.dataset?.ready||live.dataset.ink==='back')return;
    const shot=win.ownerDocument.createElement('canvas');
    shot.width=live.width;shot.height=live.height;
    shot.className='illustration previous';shot.setAttribute('aria-hidden','true');
    const ctx=shot.getContext('2d');
    if(!ctx)return;
    ctx.drawImage(live,0,0);
    const old=win.querySelector('.previous');
    if(old){
      ctx.translate(shot.width/2,shot.height/2);
      ctx.rotate(Number(old.dataset.angle)*Math.PI/180);
      ctx.globalAlpha=Number(root.getComputedStyle(old).opacity);
      ctx.drawImage(old,-shot.width/2,-shot.height/2,shot.width,shot.height);
    }
    return shot;
  }
  function replace(win,markup,delta,instant){
    frozen.delete(win);
    if(!win||win.isConnected===false)return;
    const old=snapshot(win);
    win.innerHTML=markup;
    if(!mounted(win)||!win.querySelector('canvas.illustration'))return;
    if(old){
      old.style.transform='rotate('+delta+'deg)';old.dataset.angle=delta;
      if(instant)old.dataset.instant='1';
      win.append(old);
      waitingBack(win)?.remove();
    }
    // A second pointer may arrive before MutationObserver delivery.
    mounts.get(win.ownerDocument)?.draw(win.firstElementChild);
  }
  return Object.freeze({mount,body,face,back,stats,freeze,resume,replace,snapshot});
});
