/* One gesture-authorized element, two independent queues, no game RNG. */
(function(root,build){
  'use strict';
  if(typeof module==='object'&&module.exports) module.exports=build;
  else if(!root.HarborMusic) root.HarborMusic=build(root);
})(globalThis,function createPlayer(env){
  'use strict';
  const key='tide13.music.v1', queueKey=key+'.queues2';
  const seasons=['summer','autumn','winter','spring'];
  const pools=['normal','endless'], lists=env.HarborPlaylist||{};
  const valid=s=>typeof s==='string' &&
    /^music\/(?:[^\\/:?#%\x00-\x1f]+\/)*[^\\/:?#%\x00-\x1f]+\.(mp3|ogg|oga|wave?|m4a|opus|flac)$/i.test(s) &&
    s.split('/').every(p=>p.trim()===p&&!/^\.+$/.test(p));
  const catalog={normal:[],endless:[]}, used=new Set();
  for(const pool of pools){
    const source=lists[pool];
    if(!Array.isArray(source))continue;
    for(const group of source){
      if(!Array.isArray(group))continue;
      const paths=[];
      for(const src of group){
        if(!valid(src)||used.has(src))continue;
        used.add(src);
        paths.push(src);
      }
      if(paths.length)catalog[pool].push(paths);
    }
  }
  // Legacy editions without a mode-aware manifest can only supply the regular campaign.
  if(!lists.normal&&!lists.endless){
    const all=[lists.default,...seasons.map(s=>lists[s])].filter(Array.isArray).flat().filter(valid);
    const paths=[...new Set(all)];
    while(paths.length)catalog.normal.push(paths.splice(0,paths.length===4?2:3));
  }
  const theme=src=>src?.replace(/^music\/enchanted-valley\/(01|17)\.(flac|opus)$/,
    (_,n,ext)=>'music/enchanted-valley/'+(n==='01'?'20':'15')+'.'+ext);
  const clash=(a,b)=>a&&b&&theme(a)===theme(b);
  const clamp=n=>Math.min(1,Math.max(0,n));
  function read(k){try{return JSON.parse(env.localStorage.getItem(k));}catch(_){return null;}}
  function store(k,v){try{env.localStorage.setItem(k,JSON.stringify(v));}catch(_){}}
  const prefs=read(key);
  let muted=prefs?.muted===true,volume=Number.isFinite(prefs?.volume)?clamp(prefs.volume):.18;
  let scene='default',mode='normal',started=false,status='idle',audio,current;
  let generation=0,fadeTimer,timeout,ready=false,local=[],localIndex=0,restored=false;
  const listeners=new Set(),failed=new Set();
  const queues={};
  function restoreQueues(data){
    for(const name of pools){
      const old=data?.[name], paths=catalog[name].flat();
      const ok=old&&(old.size===paths.length||(old.size===undefined&&name==='normal'))&&
        Array.isArray(old.todo)&&old.todo.length<=paths.length&&
        old.todo.every(x=>paths.includes(x))&&new Set(old.todo).size===old.todo.length&&
        paths.includes(old.last)&&Number.isSafeInteger(old.round)&&old.round>=1;
      queues[name]=ok?{todo:old.todo.slice(),last:old.last,round:old.round}:{todo:[],last:null,round:0};
      queues[name].size=paths.length;
    }
  }
  restoreQueues(read(queueKey));
  const localOnly=()=>local.length>0&&mode==='normal';
  function available(){
    return (localOnly()?local:catalog[mode].flat()).filter(x=>!failed.has(x));
  }
  function getState(){
    return {scene,mode,started,muted,volume,status,local:localOnly(),available:available().length};
  }
  function notify(){
    for(const fn of listeners){try{fn(getState());}catch(_){}}
  }
  function snapshot(){
    return {scene,mode,queues:JSON.parse(JSON.stringify(queues))};
  }
  function indexOfGroup(src){return catalog[mode].findIndex(group=>group.includes(src));}
  function select(newSession){
    const paths=available();
    if(paths.length<2)return null;
    if(localOnly())return paths[localIndex%paths.length];
    const q=queues[mode], groups=catalog[mode];
    q.todo=q.todo.filter(src=>!failed.has(src));
    if(!q.todo.length){
      const first=q.round===0&&mode==='normal'?({autumn:1,winter:2}[scene]||0):0;
      const order=groups.map((_,i)=>(first+i)%groups.length);
      // A full cycle exhausts every group. Rotate the leading song on later cycles.
      for(const i of order){
        const g=groups[i],offset=q.round%g.length;
        q.todo.push(...g.slice(offset),...g.slice(0,offset));
      }
      q.todo=q.todo.filter(src=>!failed.has(src));
      q.round++;
    }
    // On a short restart defer the interrupted group; do not refill the queue.
    const todo=q.todo;
    const previous=indexOfGroup(q.last);
    if(newSession&&previous>=0&&indexOfGroup(todo[0])===previous){
      const cut=todo.findIndex(src=>indexOfGroup(src)!==previous);
      if(cut>0)todo.push(...todo.splice(0,cut));
    }
    if(clash(todo[0],q.last)){
      const other=todo.findIndex(src=>indexOfGroup(src)!==indexOfGroup(todo[0])&&!clash(src,q.last));
      if(other>0){
        let end=other+1;
        while(end<todo.length&&indexOfGroup(todo[end])===indexOfGroup(todo[other]))end++;
        todo.unshift(...todo.splice(other,end-other));
      }else{
        const i=todo.findIndex(src=>!clash(src,q.last));
        if(i>0)todo.unshift(...todo.splice(i,1));
      }
    }
    // A restart may defer two related tracks to the end. Keep the third track between them.
    if(todo.length===3&&clash(todo[1],todo[2])&&!clash(todo[1],q.last)){
      [todo[0],todo[1]]=[todo[1],todo[0]];
    }
    // With only a theme pair left in a damaged pool, stop instead of alternating versions.
    return !todo.length||clash(todo[0],q.last)?null:todo[0];
  }

  function cancel(){
    generation++;
    env.clearInterval(fadeTimer);
    env.clearTimeout(timeout);
    if(audio){
      audio.onerror=audio.onended=audio.onplaying=audio.onwaiting=null;
      audio.pause();
    }
  }
  function release(){
    cancel();
    if(audio&&current){audio.removeAttribute('src');audio.load();}
    current=null;ready=false;
  }
  function silent(){return muted||volume===0;}
  function play(resume=false){
    const token=++generation,src=current;
    status='loading';
    function fail(error){
      if(token!==generation)return;
      if(error?.name==='NotAllowedError'){
        cancel();status='blocked';notify();return;
      }
      failed.add(src);
      next();
    }
    function waiting(){
      if(token!==generation)return;
      env.clearTimeout(timeout);
      timeout=env.setTimeout(fail,15000);
    }
    try{
      if(!audio)audio=new env.Audio();
      if(!resume){audio.loop=false;audio.preload='auto';audio.src=src;}
      audio.muted=false;
      audio.volume=0;
      audio.onended=()=>{
        if(token!==generation)return;
        if(!ready)failed.add(src);
        next();
      };
      audio.onerror=fail;
      audio.onwaiting=waiting;
      audio.onplaying=()=>{
        if(token!==generation)return;
        env.clearTimeout(timeout);
        if(!ready){
          ready=true;
          if(localOnly())localIndex++;
          else{
            const q=queues[mode];
            q.todo.shift();q.last=src;
            store(queueKey,queues);
          }
        }
        if(status!=='playing'){
          let gain=0;
          fadeTimer=env.setInterval(()=>{
            if(token!==generation)return;
            gain=clamp(gain+.05);audio.volume=volume*gain;
            if(gain===1)env.clearInterval(fadeTimer);
          },30);
        }
        status='playing';notify();
      };
      waiting();
      const pending=audio.play();
      if(pending?.catch)pending.catch(fail);
      if(token===generation)notify();
    }catch(error){fail(error);}
  }
  function next(newSession=false){
    release();
    if(!started)return;
    if(silent()){status='paused';notify();return;}
    current=select(newSession);
    if(!current||typeof env.Audio!=='function'){status='empty';notify();return;}
    play();
  }
  function setScene(name,phase=mode){
    const value=Number.isInteger(name)?seasons[name]:name;
    const target=seasons.includes(value)?value:'default';
    const pool=phase==='endless'?'endless':'normal';
    if(scene===target&&mode===pool)return;
    const changed=mode!==pool;
    scene=target;mode=pool;
    if(changed&&started)next();
    else notify();
  }
  function start(name=scene,phase=mode){
    setScene(name,phase);
    if(!started){started=true;next(!restored);restored=false;}
    else if(status==='blocked'&&!silent())play(true);
  }
  function stop(){
    started=false;restored=false;release();status='idle';mode='normal';notify();
  }
  function restore(data){
    stop();
    restoreQueues(data?.queues);
    restored=true;
    store(queueKey,queues);
    setScene(data?.scene,data?.mode);
  }
  function adjust(){
    store(key,{muted,volume});
    if(started&&silent()){
      cancel();
      if(audio)audio.muted=true;
      status='paused';
    }else if(started&&status==='paused'){
      if(current)play(true);
      else next();
      return;
    }else if(audio&&!silent())audio.volume=volume;
    notify();
  }
  function useFiles(files){
    const selected=[];
    if(files!==null){
      const seen=new Set();
      for(const file of Array.from(files||[])){
        if(!valid('music/'+file.name))continue;
        const id=JSON.stringify([file.name,file.size,file.lastModified]);
        if(!seen.has(id))selected.push(file);
        seen.add(id);
        if(selected.length===3)break;
      }
      if(selected.length<2)return 0;
    }
    const fresh=[];
    try{for(const file of selected)fresh.push(env.URL.createObjectURL(file));}
    catch(_){for(const src of fresh)env.URL.revokeObjectURL(src);return 0;}
    if(!fresh.length&&!local.length)return 0;
    if(mode==='normal')release();
    for(const src of local){failed.delete(src);env.URL.revokeObjectURL(src);}
    local=fresh;localIndex=0;
    if(started&&mode==='normal')next();else notify();
    return local.length;
  }
  env.addEventListener?.('pagehide',stop);
  return Object.freeze({
    start,stop,setScene,useFiles,getState,snapshot,restore,
    setMuted(value){muted=!!value;adjust();},
    setVolume(value){if(Number.isFinite(value)){volume=clamp(value);adjust();}},
    subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
  });
});
