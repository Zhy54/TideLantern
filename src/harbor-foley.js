/* 潮灯港 · 结算动作拟音。只读可见事件和动画进度，不读随机流或数值账本。 */
(function(root, build) {
  'use strict';
  const api = build(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.HarborFoley = api;
})(globalThis, function(root) {
  'use strict';

  // at is relative to the displayed batch, not to a real-time timeout.
  function actions({id, dir = 0}, closed) {
    switch (id) {
      case 'dock':
        if (dir === 2) return [[.16,'rope'],[.44,'steps']];
        if (dir === 1) return [[.25,'timber'],[.52,'steps']];
        return [[.25,'timber'],[dir === 3 ? .49 : .65,'mallet']];
      case 'tower': return dir === 2 ? [[.35,'wash']] : [[.12,'rope'],[.58,'stone']];
      case 'boatyard': return [[.21,'mallet'],[.69,'wash']];
      case 'breakwater': case 'steps':
        return [[.32,'stone'],[.62,id === 'steps' ? 'steps' : 'stone']];
      case 'swing': return dir === 2 ? [[.21,'wash']] : [[.21,'rope'],[.79,'timber']];
      case 'merchant': case 'exchange': case 'grain': case 'mail':
        if (closed || (dir === 2 && id !== 'mail')) return [[.18,'wash']];
        return [[.16,'wash'],[.88,id === 'grain' ? 'sack' : id === 'mail' ? 'paper' : 'crate']];
      case 'buoy': case 'rescue': return dir === 2 ? [[.24,'wash']] : [[.25,'wash'],[.76,'splash']];
      case 'pilot': case 'patrol': case 'ferry': return [[.32,'wash']];
      case 'twins': return [[.12,'wash'],[.44,'cloth']];
      case 'flags': case 'dye': case 'awning': return [[.22,'cloth']];
      case 'bells': return [[.28,dir === 1 ? 'cloth' : 'bell']];
      case 'mirror': return [[.5,'timber']];
      case 'well': return [[.15,'rope'],[.54,'splash']];
      case 'gutter': case 'fire': return [[.2,'splash'],[.65,'wash']];
      case 'warehouse': case 'coldstore': case 'barrels': case 'rats': case 'fuel': {
        const hit=({rats:'sack',barrels:'timber',fuel:'stone'})[id] || 'crate';
        return [[.36,hit],[.75,hit]];
      }
      case 'scale': case 'tax': return [[.53,'metal']];
      case 'supper': return [[.4,'pot']];
      case 'market': return [[.31,'splash']];
      case 'sample': case 'clinic': return [[.55,'sack']];
      // ocean(): route spans .03–.97, the cargo lift ends at .93.
      case 'tow': case 'mooring': return [[.14,'wash'],[.47,'rope']];
      case 'soundings': case 'anchorage': return [[.22,'rope'],[.47,'splash']];
      case 'salvage': return [[.13,'splash'],[.43,'rope']];
      case 'driftwood': case 'fishrun': return [[.19,'wash'],[.57,'splash']];
      case 'canal': return [[.19,'wash'],[.54,'timber']];
      case 'shoal': case 'convoy': case 'relay':
      case 'charter': case 'tidewindow': return [[.26,'wash']];
      case 'spotcheck': return [[.12,'wash'],[.35,'steps']];
      case 'lighter': return dir===2 ? [[.19,'wash']] : [[.19,'wash'],[.9,'crate']];
      // Workshops, hoists and masonry. A stopped furnace still has a worker.
      case 'kiln': case 'foundry': case 'waste':
        return dir===2 ? [[.34,'steps']] : [[.18,'steps'],[.57,id==='foundry'?'metal':'stone']];
      case 'resin': return [[.23,'steps'],[.76,'pot']];
      case 'capstan': case 'heavyload': case 'apprentice': return [[.11,'rope'],[.53,'timber']];
      case 'lime': case 'drywall': case 'boundary': case 'subsidence': {
        const post=id==='boundary'||(id==='drywall'&&dir===2);
        return [[.37,post?'timber':'stone'],[.78,post?'mallet':'stone']];
      }
      case 'ration': case 'surplus': case 'reserve': case 'granary': case 'hay': case 'saltpan':
        return [[.22,'steps'],[.79,id==='granary'&&dir===0?'crate':'sack']];
      case 'curfew': case 'turnstile':
        return id==='curfew'&&dir===2 ? [[.21,'steps']] : [[.28,'steps'],[.83,'timber']];
      case 'keys': return [[.21,'steps'],[.56,'metal']];
      case 'missingnets': return [[.19,'steps'],[.54,'rope']];
      case 'infirmary': case 'lodging': case 'nursery': case 'volunteers':
      case 'recruits': case 'overtime': case 'council': return [[.33,'steps']];
      case 'parade': return dir===1 ? [[.32,'steps']] : [[.16,'cloth'],[.41,'steps']];
      case 'stables': return [[.21,'timber'],[.52,'steps']];
      // Counter handovers: follow the visible object, including exceptions.
      case 'auction': return [[.29,'mallet'],[.82,'crate']];
      case 'splitlot': return [[.81,'crate']];
      case 'insurance': return [[.81,dir===2?'crate':'metal']];
      case 'lostfound': return [[.79,'sack']];
      case 'advance': return [[.81,dir===1?'sack':'metal']];
      case 'pension': return [[.81,dir===2?'sack':'metal']];
      case 'broker': case 'credit': return [[.81,'metal']];
      case 'dice': return [[.51,'timber']];
      case 'lettersack': case 'tariff': case 'bond': case 'charts': case 'archive':
        return [[.43,'paper']];
      case 'school': case 'ledger': return [[.32,'paper']];
      default: return [];
    }
  }

  const clip = (v, min, max) => Math.max(min, Math.min(max, v));
  const durations = {timber:.19,mallet:.16,crate:.24,stone:.2,sack:.19,steps:.3,
    metal:.24,pot:.22,bell:.49,rope:.32,cloth:.27,paper:.21,wash:.55,splash:.34};

  function plan(events, options = {}) {
    if (options.skip || options.muted) return [];
    const group = Array.isArray(events) ? events.slice(0,4).filter(e => e && typeof e.id === 'string' && e.id) : [];
    const state = options.state;
    const limited = e => e?.id === 'dock' && e.dir === 2;
    const closed = group.some(limited) || state?.slots?.some(e =>
      limited(e) && !(e.start > state.day || e.end < state.day));
    let list;
    if (Array.isArray(options.cues)) {
      list = options.cues.filter(c => c && Object.hasOwn(durations,c.kind) &&
        Number.isFinite(c.at) && c.at >= 0 && c.at < 1).map(c => ({at:c.at,kind:c.kind}));
    } else {
      list = group.flatMap(e => actions(e,closed).map(([at,kind]) => ({at,kind})));
      if (!group.length && options.tail) list.push({at:.42,kind:'paper'});
    }
    // Simultaneous projects share a few acoustic accents. Never sonify hidden fees.
    const picked = [];
    for (const c of list.sort((a,b) => a.at-b.at)) {
      if (picked.some(p => c.at-p.at < .16 || (p.kind === c.kind && c.at-p.at < .38))) continue;
      picked.push(c);
      if (picked.length === (options.hard || group.length > 1 ? 3 : 2)) break;
    }
    return picked;
  }

  // Impulse responses of wood, stone and metal; rubbing and water use filtered
  // noise. All decays are in seconds. No notes, recordings or external assets.
  function samples(kind, hz = 48000) {
    if (!Object.hasOwn(durations,kind) || !(hz >= 8000 && hz <= 192000)) throw new RangeError('Invalid foley material or sample rate');
    const data = new Float32Array(Math.round(durations[kind]*hz));
    let seed = 271828 + kind.charCodeAt(0);
    const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1);
    function burst(start,length,amp,low,high,attack=.002,rough=0) {
      const a = 1-Math.exp(-6.283*low/hz), b = 1-Math.exp(-6.283*high/hz);
      let slow=0,fast=0;
      for(let j=0,i=Math.round(start*hz);i<data.length && j<length*hz;i++,j++) {
        const t=j/hz, n=rand();
        slow+=a*(n-slow);fast+=b*(n-fast);
        const env=Math.min(1,t/attack)*Math.exp(-3.6*t/length)*Math.min(1,(length-t)*240);
        data[i]+=(fast-slow)*amp*env*(1+rough*Math.sin(113*t+2*Math.sin(69*t)));
      }
    }
    function ring(start,amp,decay,modes) {
      for(const [f,gain] of modes) {
        const speed=6.2831853*f/hz;
        for(let j=0,i=Math.round(start*hz);i<data.length;i++,j++){
          const t=j/hz;
          data[i]+=amp*gain*Math.sin(speed*j)*Math.exp(-t*(1+f/4000)/decay)*Math.min(1,t*1800);
        }
      }
    }
    switch(kind) {
      case 'bell': case 'metal': case 'pot':
        burst(0,.044,.4,390,4300);
        if(kind==='bell')ring(0,.28,.127,[[338,1],[549,.68],[918,.44],[1487,.23],[2182,.1]]);
        if(kind==='metal'){
          ring(0,.18,.043,[[870,1],[1441,.7],[2362,.27]]);
          burst(.052,.06,.29,540,4080);ring(.052,.1,.03,[[673,1],[2060,.46]]);
        }
        if(kind==='pot')ring(0,.22,.055,[[272,1],[706,.73],[1027,.39]]);
        break;
      case 'wash': case 'splash':
        burst(0,data.length/hz,1.6,64,730,kind==='wash' ? .115 : .028,.14);
        for(let j=0;j<16;j++)burst((rand()+1)*.123,.045+.032*rand(),.12,430,2200+rand()*620,.005);
        break;
      case 'cloth': case 'paper':
        burst(0,.18,.57,380,kind==='cloth'?1780:3170,.033,.35);
        burst(.081,.12,.28,560,2400,.011,.39);
        break;
      case 'rope':
        burst(0,.31,.7,170,1670,.042,.54);
        burst(.135,.18,.51,80,720,.024,.46);
        break;
      case 'sack': case 'steps':
        for(const at of kind==='steps'?[0,.154]:[0]){
          burst(at,.145,1.18,46,520,.008);
          burst(at+.012,.095,.28,510,2210,.004);
          ring(at,.21,.028,[[at?111:94,1],[196,.48]]);
        }
        break;
      default: {
        const modes={
          timber:[[124,1],[276,.58],[462,.36]],
          mallet:[[218,1],[495,.69],[851,.41]],
          stone:[[134,.77],[379,.47],[1163,.28]],
          crate:[[88,1],[177,.58],[346,.41]]
        }[kind];
        burst(0,.082,.79,147,kind==='stone'?3600:2080);
        ring(0,.33,kind==='crate' ? .051 : .035,modes);
        if(kind==='crate'||kind==='stone')burst(.04,.11,.42,180,2200,.002,.33);
      }
    }
    let peak=.001;
    for(const v of data)peak=Math.max(peak,Math.abs(v));
    const target=({paper:.15,cloth:.16,metal:.15,bell:.19,steps:.21,wash:.24})[kind]||.27;
    for(let i=0;i<data.length;i++)data[i]*=target/peak*Math.min(1,(data.length-1-i)/(hz*.015));
    return data;
  }

  function create(config = {}) {
    const volumeOf = v => Number.isFinite(v) ? clip(v,0,1) : 0;
    let ctx=config.context||config.output?.context, bus=null, armed=false, disposed=false;
    let muted=!!config.muted, volume=volumeOf(config.volume??.55);
    let cues=[],cursor=0,rate=1,progress=0,last=-Infinity,lastMetal=-Infinity;
    const cache=new Map(), voices=new Set();
    function silence(){
      for(const voice of voices){
        try{voice.stop();}catch{}
        voice.disconnect();
      }
      voices.clear();
    }
    function stop(){
      silence();cues=[];cursor=0;progress=0;
    }
    function hidden(){if(root.document?.hidden)stop()}
    async function unlock(){
      if(disposed || root.document?.hidden || root.navigator?.userActivation?.isActive===false)return false;
      try{
        if(!ctx)ctx=new root.AudioContext({latencyHint:'interactive'});
        if(!bus){
          const gain=ctx.createGain();
          gain.gain.value=muted?0:volume;
          gain.connect(config.output||ctx.destination);
          bus=gain;
          root.document?.addEventListener('visibilitychange',hidden);
          root.addEventListener?.('pagehide',stop);
        }
        if(ctx.state==='suspended')await ctx.resume();
        armed=!disposed && ctx.state==='running';
      }catch{armed=false}
      return armed;
    }
    function setVolume(v){
      volume=volumeOf(v);
      if(!volume)silence();
      if(bus)bus.gain.value=muted?0:volume;
    }
    function setMuted(v){
      muted=!!v;
      setVolume(volume);
      if(muted)silence();
    }
    function begin(events,options={}){
      stop();
      if(disposed)return [];
      if(options.muted!=null)setMuted(options.muted);
      if(options.volume!=null)setVolume(options.volume);
      rate=options.rate??1;
      cues=plan(events,options);
      return cues.map(c=>({...c}));
    }
    function tick(p,speed=rate){
      if(disposed||!Number.isFinite(p))return;
      if(p>=1||root.document?.hidden){stop();return}
      rate=speed;
      if(p<progress){
        silence();cursor=0;
        while(cursor<cues.length&&cues[cursor].at<=p)cursor++;
      }
      progress=Math.max(0,p);
      let cue;
      while(cursor<cues.length&&cues[cursor].at<=progress)cue=cues[cursor++];
      if(!(speed>0)){silence();return}
      if(!cue||muted||!volume||!armed||ctx.state!=='running'||progress-cue.at>.12)return;
      const t=ctx.currentTime,metal=['bell','metal','pot'].includes(cue.kind);
      if(t-last<.145||(metal&&t-lastMetal<.82)||voices.size>=2)return;
      try{
        let buffer=cache.get(cue.kind);
        if(!buffer){
          const data=samples(cue.kind,ctx.sampleRate);
          buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);
          buffer.getChannelData(0).set(data);
          cache.set(cue.kind,buffer);
        }
        const voice=ctx.createBufferSource();
        voice.buffer=buffer;
        voice.playbackRate.value=clip(Math.sqrt(speed),.88,1.28);
        voice.connect(bus);
        voice.onended=()=>{voices.delete(voice);voice.disconnect()};
        voice.start();
        voices.add(voice);
        last=t;
        if(metal)lastMetal=t;
        return cue.kind;
      }catch{stop()}
    }
    function dispose(){
      if(disposed)return;
      disposed=true;armed=false;stop();
      root.document?.removeEventListener('visibilitychange',hidden);
      root.removeEventListener?.('pagehide',stop);
      bus?.disconnect();cache.clear();
      if(ctx&&!config.context&&!config.output)ctx.close().catch(()=>{});
    }
    return Object.freeze({unlock,begin,tick,stop,setMuted,setVolume,dispose});
  }
  return Object.freeze({create,plan,samples});
});
