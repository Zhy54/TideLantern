;(function (root) {
  'use strict'
  const paths = new Map()
  // Depicted work, not the project's rule duration. Columns follow N/E/S/W.
  // D = daylight, N = night, L = an activity explicitly spanning shifts.
  const shifts=Object.freeze({
    tower:'DDDD',pilot:'NNNN',warehouse:'DDDN',merchant:'NNNN',
    rescue:'NNNN',market:'DDDD',breakwater:'DDDD',patrol:'NNNN',
    grain:'DDDD',clinic:'NDND',buoy:'DNNN',dock:'DDDD',
    school:'DDDD',tax:'DDDD',coldstore:'DDDD',fire:'LDDN',
    fuel:'DDDD',ferry:'DDDD',exchange:'DDDD',ledger:'DDDD',
    bells:'DDDD',well:'DDDD',swing:'DDDD',dye:'DDDD',
    rats:'DNDD',twins:'DDDD',mirror:'NNNN',steps:'DDDD',
    supper:'NNDN',barrels:'DDDD',sample:'DDDD',scale:'DDDD',
    gutter:'DDDD',flags:'DDDD',awning:'DDDD',mail:'DLDD',
    boatyard:'LLDD',auction:'DDDD',credit:'DDDD',resin:'DDDD',
    hay:'DDDD',kiln:'NDDD',mooring:'DDDD',lodging:'NNNN',
    nursery:'DDDD',lostfound:'DDDD',tow:'DDDD',soundings:'DDDD',
    driftwood:'DDDD',broker:'DDDD',lime:'DDDD',lettersack:'DDDD',
    curfew:'NNDN',dice:'DDDD',keys:'NNNN',advance:'DDDD',
    bond:'DDDD',ration:'NDDD',surplus:'DDDD',shoal:'DDDD',
    tidewindow:'DDDD',capstan:'DDDD',heavyload:'DDDD',recruits:'NDDN',
    volunteers:'NNNN',missingnets:'DDDD',spotcheck:'DDDD',anchorage:'DDDD',
    lighter:'DDDD',convoy:'DDDD',fishrun:'DDDD',splitlot:'DDDD',
    turnstile:'DDDD',parade:'DDDD',stables:'DDDD',charter:'DDDD',
    granary:'DDDD',canal:'DDDD',saltpan:'DDDD',drywall:'DDDD',
    foundry:'DDDD',apprentice:'DDDD',boundary:'DDDD',infirmary:'DDDD',
    insurance:'DDDD',reserve:'DDDD',charts:'DDDD',relay:'NNNN',
    salvage:'DDDD',tariff:'DDDD',subsidence:'DDDD',pension:'DDDD',
    archive:'DDDD',council:'DDDD',overtime:'DDDD',waste:'DDDD'
  })
  function period(event){
    const code=shifts[event?.id]?.[event?.dir??0]
    return code==='L'?'long':code==='N'?'night':'day'
  }
  function groupPeriod(events){
    if(!events?.length)return 'close'
    const periods=events.map(period)
    // A shared horizon must not move while a brief task is visible.
    if(periods.includes('night'))return 'night'
    return periods.includes('day')?'day':'long'
  }
  function schedule(batches){
    // Stable presentation order only. Keep each ledger slice, serial and hard
    // group intact, including any cross-project consequences.
    const order={day:0,long:1,night:2,close:3}
    const result=batches.map(g=>({...g,period:groupPeriod(g.events)}))
      .sort((a,b)=>order[a.period]-order[b.period])
    let afterDark=false
    for(const g of result){
      if(afterDark)g.period='night'
      if(g.period!=='day')afterDark=true
    }
    return result
  }
  function lightAt(group,progress){
    const phase=group.period||groupPeriod(group.events)
    if(phase==='day')return 0
    if(phase==='night')return 1
    const u=Math.max(0,Math.min(1,(progress-.08)/.84))
    return u*u*(3-2*u)
  }
  // Reuse the caller's clock. Opening a panel or taking a card must not
  // restart the queue, even when the UI replaces the entire canvas.
  function dayFrame(state,t,opts={}){
    if(!state||state.phase!=='plan'||!state.slots||opts.menu||opts.reducedMotion||
      opts.nightProgress!=null||opts.daylight===false||!Number.isFinite(t))return null
    const active=[]
    for(let i=0;i<state.slots.length;i++){
      const s=state.slots[i]
      if(s&&s.start<=state.day&&state.day<=s.end)active.push(i)
    }
    if(!active.length)return null
    const phase=Math.max(0,t)/2.8
    const index=Math.floor(phase),slot=active[index%active.length],item=state.slots[slot]
    return {slot,id:item.id,dir:item.dir,serial:item.serial,progress:phase-index,
      count:active.length,preparing:period(item)==='night'}
  }
  const seasons = [
    ['#258abc','#95dcdf','#ffe6ad','#76c9bd','#156488','#083653','#21625a','#80aa51'],
    ['#706887','#e7a17c','#ffdf99','#bc9988','#495e79','#222e4e','#813c37','#ec9239'],
    ['#45588b','#96bad5','#ffe2d5','#96bfd5','#435f91','#182947','#315074','#ecfaff'],
    ['#58a7b9','#e0ede1','#ffcbbe','#92d7ca','#268895','#184769','#34776a','#ffa8a0']
  ]
  // Shared 540-unit world coordinates. The quay exists even between shifts.
  function workQuay(W){
    const k=Math.min(1.06,W/1040),reach=.205*W
    return {x:-.7*W+reach,y:405,k,edge:-reach/k-2,tip:89}
  }
  // Local y=0 is the water surface. Hull and ripples share translation and
  // scale, but only the hull rolls. Its keel extends below the clipping plane.
  function waterline(c,ripple,roll,phase,paint){
    c.save()
    try{
      const above=new Path2D()
      above.rect(-100,-170,200,170)
      c.clip(above)
      c.rotate(roll)
      paint()
    }finally{c.restore()}
    const u=4*Math.sin(phase),v=3*Math.cos(phase)
    ripple('#062d4799',-6,0,36,1.8)
    ripple('#ddfff0bd',-46+u,-.3,16,1.3)
    ripple('#ddfff0b5',37+v,0,12,1.1)
    ripple('#0d405d70',-19-v,2.7,15,1.1)
    ripple('#f8c47880',9+u,3.1,9,.9)
    ripple('#c9f8f479',25-u,5,11,.9)
  }
  function draw(c, rect, state = {}, t = 0, opts = {}) {
    const {x,y,w,h} = rect
    if (!(w > 0 && h > 0)) return
    if (opts.reducedMotion) t = 0
    const {season=0,day=1,values={},slots=[],route,weather=[]} = state
    const {works=30,sail=26,trust=22,stock=20} = values
    const sky = weather[Math.max(0,day-1)] || ''
    const winter = season === 2, rain = /雨/.test(sky), snow = /雪|寒潮/.test(sky)
    const fog = /雾/.test(sky), gray = /阴|雨|寒潮|雪/.test(sky)
    const wind = /风|寒潮/.test(sky), speed = wind ? 3 : 1
    const active = id => slots.find(s => s && s.id === id && !(s.start > day || s.end < day))
    const dock = active('dock'), focus = opts.highlight
    const [top,mid,low,sea,blue,deep,leaf,tip] = seasons[season] || seasons[0]
    const ink='#123448', rust='#ac4031', cream='#fff0be', gold='#ffb646'
    const {sin,cos,PI} = Math
    const night=Math.min(1,Math.max(0,Number(opts.nightProgress)||0))
    const dusk=sin(PI*night),dark=night*night*(3-2*night)
    const lamps=[]
    let seed=51
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    const box=(f,a,b,u,v)=>{c.fillStyle=f;c.fillRect(a,b,u,v)}
    function oval(f,a,b,u,v=u) {
      c.beginPath(); c.ellipse(a,b,u,v,0,0,2*PI); c.fillStyle=f;c.fill()
    }
    function path(d,f,s,n=1) {
      let p=paths.get(d)
      if (!p) {p=new Path2D(d);paths.set(d,p)}
      if (f) {c.fillStyle=f;c.fill(p)}
      if (s) {c.strokeStyle=s;c.lineWidth=n;c.stroke(p)}
    }
    function at(a,b,k,fn,r=0) {
      c.save(); c.translate(a,b);c.scale(k,k);c.rotate(r)
      try {fn()} finally {c.restore()}
    }
    function gradient(g,...colors) {
      colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f))
      return g
    }
    const wash=(a,b,...fs)=>gradient(c.createLinearGradient(0,a,0,b),...fs)
    function glow(a,b,r,f) {
      oval(gradient(c.createRadialGradient(a,b,0,a,b,r),f,f.slice(0,7)+'00'),a,b,r)
    }
    // Keep the skyline in a common 540-unit frame. Extend the coast on wide displays.
    const W=w*540/h, L=-W*.70, R=L+W, sun=-Math.min(200,W*.21)
    c.save()
    try {
      const clip=new Path2D();clip.rect(x,y,w,h);c.clip(clip)
      c.translate(x+w*.70,y);c.scale(h/540,h/540)
      c.lineJoin=c.lineCap='round'
      box(wash(0,309,gray?'#445775':top,gray?'#95a7b4':mid,gray?'#d9d5c6':low),L,0,W,310)
      glow(sun,215+108*night,210,gray?'#ffeed444':'#ffdf85db')
      oval(gray?'#fffbee70':'#fffdcf',sun,215+108*night,36)
      for(let i=0;i<13;i++){
        const a=L-300+((rand()*(W+600)+t*speed*(2+i%3))%(W+600))
        at(a,38+rand()*190,.4+rand()*1.25,()=>{
          path('M-134 7Q-120 1 -78 0Q-65 -16 -45 -11C-35 -48 1 -38 6 -25Q25 -31 36 -5Q58 -14 74 0L147 6Q58 14 -134 7',gray?'#51677c66':'#fff7dc94')
          path('M-81 8Q-25 -2 22 1L113 7L35 9L60 13L-99 12',gray?'#677688':'#ffd7ac70')
        })
      }
      for(let j=0;j<3;j++){
        for(let a=L-180;a<R+240;a+=130+rand()*120){
          at(a,308,.56+rand()*.72,()=>{
            c.scale(1,[1,.69,.39][j])
            path('M-320 0L-208 -32L-181 -31L-110 -76L-96 -73L-57 -107L-44 -109L-24 -127L-8 -126L40 -96L62 -93L104 -53L139 -51L240 0Z',['#828fa4','#507d90','#295e70'][j])
            path('M-181 -31L-110 -76L-96 -73L-57 -107L-44 -109L-24 -127L-8 -126L-46 -89L-40 -91L-125 -37L-86 -67Z',winter?'#dae6ec':'#ffdfbb47')
          })
        }
        box(wash(141,309,'#ffeac000',fog?'#e6e6dafa':low+'aa'),L,141,W,170)
      }
      box(wash(306,540,sea,blue,deep),L,306,W,235)
      box(wash(306,397,'#fff4d69f','#ffffee00'),L,306,W,91)
      for(let i=0;i<490;i++){
        const z=rand(), a=L+rand()*W, b=308+229*z*z
        const phase=t*speed*1.4+i
        oval(i%3?'#c4fffa46':'#042d5040',a+6*sin(phase),b+z*2*cos(phase),3+rand()*z*52,.4+z*z*2.3)
      }
      for(let i=0;i<110;i++){
        const z=rand(),a=sun+(rand()-rand())*(40+z*103)
        oval(i%4?'#ffdd8670':'#fff5bddd',a+5*cos(i+t),310+z*z*225,2+(1+sin(i+2*t))*13,.6+z)
      }
      function boat(a,b,k,sails) {
        const phase=1.7*t+a,roll=.035*sin(a+1.9*t)
        const level=b+k*sin(phase)*(wind?4:2)
        at(a,level,k,()=>waterline(c,oval,roll,phase,()=>{
          path('M-61 -22Q-12 -27 6 -141Q26 -73 61 -22M-47 -26L6 -126L50 -28',null,ink,1.35)
          box(ink,4,-150,3,134)
          path('M5 -148Q18 -151 34 -144L5 -138',gold)
          if(sails){
            path('M0 -126Q-11 -84 -55 -41Q-23 -51 1 -39Z',cream)
            path('M10 -125Q44 -93 52 -35Q33 -46 10 -40Q21 -68 10 -125','#fff5d6')
            path('M12 -109Q30 -79 46 -43L14 -48Q21 -74 12 -109','#ee9b54')
          } else {
            path('M-32 -25L-29 -53H0L7 -26Z',cream,ink,2)
            box(rust,-35,-56,40,5);box(ink,-25,-48,21,12);box(cream,-17,-48,3,13)
            path('M8 -103L49 -44L51 -26M44 -50L17 -20',null,ink,2)
            box(ink,-23,-72,6,17)
          }
          path('M-77 -34Q-45 -22 68 -29L57 -3Q4 10 -54 1Z',ink)
          path('M-73 -31Q-9 -19 66 -27L63 -20Q-8 -14 -66 -24Z','#f56e42')
          for(let i=-2;i<3;i++)oval(cream,i*18,-13,2)
        }))
      }
      const count= Math.min(6,Math.max(0,Math.floor(sail/10)))+(route==='trade'?1:0)
      for(let i=0;i<count;i++)boat(-155-i*92+12*sin(t*.2+i),318+i%2*12,.21+i%3*.07,true)
      if(fog)box(wash(64,365,'#efebea00',sky==='浓雾'?'#f0edead9':'#f8efe67a','#edece84a'),L,64,W,301)
      for(let i=0;i<7;i++){
        at(-141-i*22+26*sin(t*.3+i),110+27*cos(i)+10*sin(t+i),.32+i*.084,()=>{
          c.scale(1,.8+.59*sin(i+3*t))
          path('M-16 -6Q-6 -8 0 -2Q6 -10 17 -7Q8 -6 0 3Q-5 -4 -16 -6',ink)
        },.32*sin(i+t))
      }
      if(night){
        const alpha=c.globalAlpha
        c.globalAlpha=alpha*dusk
        box(wash(0,365,'#5a315678','#ff794589','#ffc44b55','#f6935c00'),L,0,W,365)
        c.globalAlpha=alpha*dark
        box(wash(0,540,'#081637fa','#1a2559dd','#34336899','#031737b3'),L,0,W,540)
        c.globalAlpha=alpha*dark*((gray||fog) ? .18 : 1)
        for(let j=1;j<110;j++){
          const a=L+(j*.61803398875%1)*W,b=7+(j*j*7.297%185)
          oval('#fff7d8ba',a,b,.74+.47*cos(t*1.8+j))
        }
        const moon=L+.27*W,b=190-99*dark
        glow(moon,b,86,'#ffc67655')
        oval('#fff5c7',moon,b,20)
        for(let j=0;j<34;j++){
          oval('#ffdd9077',moon+sin(5*j+t)*j,312+j*5.9,9+7*sin(j+t*1.4),.95)
        }
        c.globalAlpha=alpha
      }
      // Reflections below the breakwater.
      oval('#092f48a6',R/2,369,R/2+140,23)
      for(let i=0;i<110;i++){
        const z=rand()
        oval(i%3?'#082e4b66':'#ffa04499',sin(i+t)*z*32,360+z*162,rand()*22+1,1.4)
      }
      box(ink,38,294,R,68)
      for(let a=58;a<R+80;a+=13){
        at(a,322,(rand()+.58)*(.81+.21*sin(a*.029)),()=>{
          if(season===3 || (a%4 && !winter)){
            oval(leaf,0,-32,24,41)
            oval(tip,-6,-57,17,21)
            oval(tip,9,-48,11,13)
            oval(leaf,5,-36,12,12)
            path('M0 0L-2 -40L-12 -55L0 -43L8 -53L2 -39L5 0',ink)
            return
          }
          path('M-23 0L-9 -39L-15 -36L-2 -77L2 -96L13 -44L9 -47L23 0',leaf)
          path('M-15 -36L-2 -77L2 -96L1 -60L6 -55L-5 -61L-3 -50',tip)
        })
      }
      function house(a,b,k,i){
        at(a,b,k,()=>{
          const opacity=c.globalAlpha
          for(let j=0;j<8;j++){
            const z=(j+t*1.3)%8
            c.globalAlpha=opacity*.28*(1-z/8)
            oval('#fff8e5',20+speed*z*4+3*sin(z),-75-z*7,3+z,5+z*.6)
            c.globalAlpha=opacity
          }
          box(ink,16,-75,9,29);box(cream,15,-76,11,3)
          box(i%2?'#8e5551':'#477082',-30,-43,75,43)
          path('M-35 0V-42L-12 -70L10 -42V0Z',i%2?cream:'#ffbd75')
          path('M-42 -39L-13 -71H30L52 -39L8 -36L-13 -64L-37 -37Z',rust,ink,2)
          path('M-42 -39L-13 -71H30L35 -64H-11Z',winter?'#fff': '#fc8850')
          box(ink,-20,-26,14,26)
          for(const u of [-28,17,32]){
            if(night&&(trust>=12||i===0))lamps.push([a+(u+4)*k,b-25*k])
            box(ink,u,-32,9,15);box(trust>=12||i===0?gold:'#7496a1',u+1,-30,6,10)
            box(ink,u,-26,9,1)
          }
          oval(ink,-13,-45,6);oval(cream,-13,-45,3)
        })
      }
      for(let i=0;i<Math.min(8,2+Math.floor(works/9));i++)house(78+i*68,315-i%2*18,.88+i%3*.18,i)
      path('M-143 355L-112 327L-81 324L-51 289L-19 279L46 291L80 336L138 364Z',ink)
      path('M-120 336L-81 324L-51 289L-19 279L46 291L-35 312L-56 333L-55 313Z','#56777a')
      path('M-87 325L-50 282L6 271L64 290L8 294L-12 311L-34 305L-63 309Z',winter?tip:leaf)
      house(-47,301,.62,1)
      // Lantern, masonry and cast shadow.
      path('M-33 287L-19 125H19L34 287Q0 297 -33 287',gradient(c.createLinearGradient(-28,0,31,0),cream,'#f3be88','#77636a'),ink,3)
      path('M-23 161Q0 166 23 161L26 194Q0 200 -26 194ZM-30 236Q0 244 30 236L33 269Q0 278 -33 269Z',rust)
      path('M4 131L18 130L33 286L7 292Z','#18274864')
      for(const b of [144,207,254]){
        box(ink,-10,b,7,14);oval(ink,-6.5,b,3.5);box(gold,-9,b,4,10)
      }
      path('M-33 118H33L20 137H-20Z',ink)
      box(ink,-21,80,42,39)
      const bright=works>=14||active('tower')||focus==='tower'
      box(bright?gold:'#bf7446',-17,85,34,27)
      for(const u of [-10,8])box(ink,u,83,2,32)
      path('M-28 83Q-18 63 0 59Q19 64 28 83Z',rust,ink,3)
      path('M-22 78Q-14 64 0 61L-9 78Z','#ff9050')
      box(ink,-1,39,2,24);oval(ink,0,58,4)
      // The mast stays anchored; only the free end follows the wind.
      at(1,45,1,()=>{
        c.scale(.94+.06*cos(t*3*speed),1)
        path('M0 -5Q8 -7 15 -3L28 0Q17 1 12 4L0 5Z',rust)
      },.22*sin(t*3*speed)+.06*sin(t*5*speed))
      path('M-33 119V104H33V119M-27 104V119M27 104V119',null,ink,2)
      if(bright){
        at(0,98,1,()=>path('M0 0L-460 -49V49Z',gradient(c.createLinearGradient(0,0,-460,0),'#ffeb88ac','#fff7be00')),.13*sin(t*.76))
      }
      glow(0,98,(bright?71:26)+5*sin(t*2),'#ffbc37e6')
      oval('#fffbd2',0,98,bright?10:5)
      house(54,323,.82,0)
      box('#385361',46,327,R,34)
      for(let a=46;a<R;a+=33)box('#17394b',a,332,3,28)
      for(let i=0;i<14;i++){
        at(-135+i*14,361+5*sin(i),.38+rand()*.6,()=>{
          c.scale(i%3===0?-1:1,.5+rand())
          path('M-25 0L-16 -21L2 -27L25 -12L33 0Z',ink)
          path('M-25 0L-16 -21L2 -27L-7 -13Z','#759093')
        })
      }
      const fresh=dock?.dir===0, closed=dock?.dir===2
      for(let a=53;a<R;a+=42){
        box(ink,a,332,10,56);box('#b57448',a,332,3,46);box(cream,a,335,10,3)
        oval('#dffffa99',a,388,17,1)
      }
      box(ink,43,345,R,14);box(fresh?gold:'#ae6849',43,344,R,6)
      if(closed)path('M58 330Q79 349 100 330Q121 349 142 330',null,'#ff5329',5)
      // The left bank, piles and their reflections belong to the harbour.
      // Only the wet line moves with the water, never the deck or its feet.
      const quay=workQuay(W)
      at(quay.x,quay.y,quay.k,()=>{
        const {edge,tip}=quay,span=tip-edge
        const beam='#102f44',timber=winter?'#896454':'#b36335'
        const tide=39+1.6*sin(.78*t)
        oval('#052c4188',edge+span*.43,tide+2,span*.59,10)
        function pile(a,brace){
          const water=tide+sin(t*1.9+a*.04)
          if(brace){
            c.beginPath();c.moveTo(a+5,29);c.lineTo(a+40,5)
            c.strokeStyle=beam;c.lineWidth=4;c.stroke()
          }
          box(beam,a,-6,10,water+6)
          box(timber,a,-6,3,water-4)
          box(winter?'#ecfaff':'#fff4cb',a,-5,10,3)
          oval('#bcfffa9c',a+5,water,15,1.5)
          for(let j=1;j<=3;j++)oval('#052c4177',a+5+3*sin(j+t*2+a),water+5*j,10-j,1.1)
        }
        for(let a=-111;a>edge;a-=51)pile(a,true)
        for(const a of [-78,-28,25,74])pile(a,false)
        box(beam,edge,0,span,13)
        box(timber,edge,0,span,6)
        for(let a=tip-17;a>edge;a-=18)box('#704831',a,0,1.6,6)
        box(winter?'#d8ecf7':'#e99d5c',edge,0,span,winter?2.5:1)
        c.globalAlpha*=dark
        box('#08153c99',edge,0,span,13)
      })
      for(let i=0;i<Math.min(8,Math.floor(stock/5));i++){
        at(121+i%4*25,344-Math.floor(i/4)*21,1,()=>{
          box('#db914a',0,-21,23,21)
          path('M0 -21H23V0H0ZM0 -21L23 0M0 0L23 -21',null,'#754541',2)
        })
      }
      boat(115,411,.83,false)
      if(sail>=10||(active('merchant')&&active('merchant').dir!==2))boat(-127,451,.93,true)
      // Long-lived changes between settlement performances.
      if(works>=20){
        path('M-36 116H36M-35 109H35',null,gold,2)
        for(let a=55;a<R;a+=126){
          box(ink,a,303,4,41);box(ink,a-5,301,14,4)
          box(cream,a-3,305,10,12);glow(a,310,trust>=18?31:13,'#ffbe51ca')
        }
      }
      if(active('market')||trust>=25){
        for(let i=0;i<6;i++)box(i%2?cream:rust,44+i*10,307,10,11)
        box(ink,46,318,3,23);box(ink,99,318,3,23)
        box('#df8940',44,332,60,10)
      }
      if(active('clinic')){
        box(cream,61,270,26,26);box(rust,70,274,8,18);box(rust,65,279,18,8)
      }
      if(active('buoy')||focus==='buoy'){
        at(-275,414+3*sin(t*2),1,()=>{
          box(ink,-2,-23,4,20);oval(rust,0,-4,10,5);oval(gold,0,-23,3)
          glow(0,-23,15,'#ffc55599')
        })
      }
      if(focus){
        const [a,b]=({tower:[0,98],merchant:[-127,423],pilot:[-127,423],dock:[77,344],warehouse:[153,318],buoy:[-275,391]})[focus]||[61,289]
        glow(a,b,59+19*sin(t*5),'#fff49da6')
      }
      if(gray||fog)box(fog?'#dbebed29':'#19346233',L,0,W,540)
      if(snow||rain||wind){
        for(let i=0;i<155;i++){
          const a=L+(rand()*W+t*speed*39)%W
          const b=(rand()*540+t*(rain?363:snow?51:6))%540
          if(snow)oval('#ffffffc2',a,b,rand()*2+.7)
          else at(a,b,rand()+.4,()=>box('#ffffff61',0,0,rain?16:44,1),rain?1.21:-.09)
        }
      }
      if(night){
        const alpha=c.globalAlpha
        // Only the near shore needs a second wash; sky and open water are already lit.
        c.globalAlpha=alpha*dark
        box(gradient(c.createLinearGradient(-225,0,20,0),'#07143900','#08153c8a'),-225,0,R+225,540)
        for(const [a,b] of lamps){
          box('#ffe99d',a-2,b-5,5,9)
          glow(a,b,23+sin(t*2+a),'#ffb5348a')
        }
        for(let a=55;a<R;a+=126){
          if(works>=20){
            glow(a,310,41,'#ffbf4799')
            for(let j=0;j<12;j++)oval('#ffb94077',a+6*sin(j+t*2),392+5*j,4+3*cos(t+j),1)
          }
        }
        glow(0,98,bright?99:42,'#ffb62de0')
        oval('#fff7ba',0,98,bright?10:5)
        if(bright)at(0,98,1,()=>path('M0 0L-630 -38V38Z',gradient(c.createLinearGradient(0,0,-630,0),'#ffec938a','#ffe48700')),.13*sin(t*.76))
        c.globalAlpha=alpha
        // The night watch crosses the quay; do not use the event clock for gait.
        const end=Math.min(365,R-12),u=55+(end-55)*(.5-.5*cos(t*.77))
        const gait=sin(t*9),dir=sin(t*.77)>=0?1:-1
        c.globalAlpha=alpha*night
        at(u,343,1,()=>{
          c.scale(dir,1)
          for(const z of [-1,1])at(0,-9,1,()=>box(ink,-1.7,0,3.5,10),z*gait*.57)
          box('#d17139',-4,-20,8,13);oval(cream,0,-23,4);box(ink,-5,-28,11,4)
          box(ink,2,-17,10,3);box(gold,9,-14,6,7);glow(12,-11,22,'#ffb946a1')
        })
        c.globalAlpha=alpha
      }
      if(opts.menu)box(gradient(c.createLinearGradient(L,0,L+W*.55,0),'#06273eaa','#0a345866','#103f5700'),L,0,W*.55,540)
    } finally {c.restore()}
    const current=dayFrame(state,t,opts)
    if(current)actors(c,rect,state,[current],current.progress,true)
  }
  // Settlement is stateless. Actions use the existing quays, tower or open sea.
  function effects(c,rect,state,events,progress) {
    actors(c,rect,state,events,progress,false)
  }
  function actors(c,rect,state,events,progress,daytime) {
    const {x,y,w,h}=rect
    if(!(w>0&&h>0&&progress>0&&progress<1&&events?.length))return
    const p=progress, {sin,cos,PI}=Math
    function ease(a,b) {
      const q=Math.max(0,Math.min(1,(p-a)/(b-a)))
      return q*q*(3-2*q)
    }
    const W=w*540/h,L=-.7*W,quay=workQuay(W)
    const ink='#102f44', red='#d8462d', gold='#ffb639', ivory='#fff4cb', wood='#b36335', aqua='#67e4db'
    const near=events.slice(0,4)
    const freight=['merchant','mail','grain','exchange']
    const closed=near.some(e=>e.id==='dock'&&e.dir===2) ||
      state?.slots?.some(s=>s?.id==='dock'&&s.dir===2&&!(s.start>state.day||s.end<state.day))
    function at(a,b,k,fn,r=0){
      c.save()
      try{c.translate(a,b);c.rotate(r);c.scale(k,k);fn()}finally{c.restore()}
    }
    function box(f,a,b,u,v){c.fillStyle=f;c.fillRect(a,b,u,v)}
    function dot(f,a,b,u,v=u){
      c.beginPath();c.ellipse(a,b,u,v,0,0,PI*2);c.fillStyle=f;c.fill()
    }
    function line(f,n,...xy){
      c.beginPath();c.moveTo(xy[0],xy[1])
      for(let j=2;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1])
      if(n){c.lineWidth=n;c.strokeStyle=f;c.stroke()}else{c.fillStyle=f;c.fill()}
    }
    function light(a,b,r,f='#ffcc49'){
      const g=c.createRadialGradient(a,b,0,a,b,r)
      g.addColorStop(0,f);g.addColorStop(1,f+'00');dot(g,a,b,r);dot(ivory,a,b,5)
    }
    function worker(a,b,f=red,standing=true){
      if(standing)line(ink,4,a-4,b,a,b-12,a+5,b)
      box(f,a-6,b-23,12,16);dot('#ffcf94',a,b-27,6)
      box(ink,a-7,b-34,14,5);box(ink,a-6,b-30,16,2)
    }
    function walk(a,b,from,to,coat=red,k=1,carry=false){
      const u=from+(to-from)*a
      const stride=sin(2*PI*a*Math.max(1,Math.round(Math.abs(to-from)/30)))
      at(u,b,k,()=>{
        c.scale(to<from?-1:1,1)
        const bob=2*Math.abs(stride)
        for(const side of [-1,1]){
          const leg=stride*side
          line(ink,4,0,-12-bob,leg*5+2,-7,leg*8,-2-Math.max(0,-leg*4))
        }
        worker(0,-bob,coat,false)
        line(ink,3,-3,-20-bob,carry?8:-7*stride,-12-bob)
        if(carry)at(11,-10-bob,.55,()=>crate(0,0))
      })
      return u
    }
    function crate(a,b,f=wood){
      box(ink,a-15,b-28,30,29);box(f,a-13,b-26,26,24)
      line(ivory,2,a-11,b-24,a+11,b-4);line(ivory,2,a+11,b-24,a-11,b-4)
    }
    function sack(a,b){
      dot('#e6a849',a,b-14,13,16)
      line(ivory,0,a-9,b-36,a+8,b-36,a,b-24);box(wood,a-6,b-30,12,4)
      line(ivory,3,a-7,b-10,a-7,b-17,a-4,b-22)
    }
    function flag(a,b,f){
      box(ink,a,b-60,4,60)
      at(a+3,b-59,1,()=>{
        line(f,0,0,0,40,3,29,12,40,21,0,19)
        box(ivory,6,0,6,19)
      },.17*sin(18*p))
    }
    function hull(a,b,k,f,cabin=true){
      at(a,b,k,()=>{
        for(let i=0;i<3;i++)dot('#dcfffaad',-50-14*i-9*sin(28*p+i),i*3,19-i*2,1.4)
        waterline(c,dot,.04*sin(p*15),28*p,()=>{
          if(cabin){
            box(ivory,-39,-55,43,34);box(ink,-44,-59,50,7)
            box(ink,-33,-48,30,13);box(ivory,-19,-48,4,13)
            box(ink,-31,-74,9,16);box(red,-32,-75,11,6)
            for(let i=0;i<3;i++)dot('#fff6e596',-32-i*10,-81-i*7+4*sin(14*p+i),4+i*2)
          }
          line(ink,0,-66,-29,32,-29,69,-40,48,4,-47,4)
          line(f,0,-62,-26,32,-26,63,-35,56,-23,26,-16,-56,-16)
          for(let i=-2;i<3;i++)dot(ivory,16*i,-11,2)
        })
      })
    }
    const move=ease(.04,.58),lift=ease(.48,.93),arc=sin(lift*PI),wave=sin(p*16)
    const shipping=['tow','soundings','driftwood','shoal','tidewindow','anchorage','lighter','convoy',
      'fishrun','charter','canal','salvage','spotcheck','relay','mooring']
    const water=['merchant','pilot','rescue','ferry','buoy','patrol','twins','mail','grain','exchange','boatyard',...shipping]
    const route=ease(.03,.97)
    // Daytime activity uses the same boats, figures and structures as settlement.
    // No receipts, deliveries at night, lit furnaces on hold or money effects.
    function daytimeWork(e){
      const {id,dir:d}=e
      const bob=2*sin(13*p)
      const rope=(x,y)=>{
        dot('#d89e52',x,y,12,10);dot(wood,x,y,8,6);dot(ink,x,y,5,3)
        line(gold,2,x+8,y+3,x+17,y+9,x+24,y+8)
      }
      const lantern=(x,y)=>{
        line(ink,2,x-5,y-11,x,y-17,x+5,y-11)
        box(ink,x-7,y-12,14,16);box('#e2ae69',x-4,y-9,8,10)
      }
      if(id==='exchange'||id==='grain'){
        const u=-63+84*route
        hull(u,bob,.85,id==='grain'?gold:aqua)
        if(id==='grain'){
          if(d===2)flag(61,-7,red)
          else{
            sack(u+16,-24+bob)
            if(d===3)for(let j=0;j<3;j++)box(wood,u-17,-26-5*j,23,4)
            if(d===1)walk(route,-23+bob,u-2,u+26,ivory,.66)
          }
        }else if(d===2)crate(u+17,-24+bob)
        else{
          rope(u+17,-35+bob)
          if(!d)rope(u+35,-33+bob)
          if(d===3)flag(u+6,-23+bob,ivory)
        }
        return
      }
      if(id==='coldstore'||id==='warehouse'){
        const ice=id==='coldstore'
        const shade=ice?'#96d9e3':'#ae4d31'
        box(ink,-61,-71,122,71)
        line(shade,0,-78,-68,0,-106,78,-68)
        line(ivory,3,-78,-68,0,-106,78,-68)
        line(ink,3,-58,-69,0,-98,58,-69)
        for(const x of [-35,-10,15,40])line('#663d2f77',2,x,-70,x+9,-82)
        for(const a of [-59,48])box(wood,a,-67,11,67)
        if(d===1)box(shade,-3,-67,6,67)
        for(let j=0;j<3;j++){
          const a=-33+j*33
          if(ice){
            line('#c6eff9',0,a-14,0,a-14,-23,a-5,-31,a+13,-26,a+13,0)
            line('#6fc2d6',0,a-14,-23,a+4,-19,a+13,-26,a+13,0,a-14,0)
            line(ivory,2,a-14,-23,a+4,-19,a+13,-26)
          }else crate(a,0,j===2&&d===1?'#dc9146':wood)
        }
        const x=walk(route,5,d===2?13:-79,d===2?80:38,ice?'#317987':red,.93,!ice&&d!==2)
        if(ice){
          box(wood,x-14,-16,29,11)
          dot(aqua,x,-18,10,4);line(ivory,0,x-6,-18,x-13,-24,x-13,-12)
        }
        return
      }
      if(id==='kiln'){
        box(ink,-45,-99,22,99);box(wood,-48,-99,28,8)
        dot('#9a4a30',-24,-35,44,36);box('#ad6040',-68,-33,88,33)
        dot(ink,-24,-22,21,19);box(ink,-45,-22,42,20)
        if(d===2){
          // Bricks remain stacked while the windsock streams in the crosswind.
          box(ink,43,-103,4,105)
          at(46,-99,1,()=>{
            line(red,0,0,0,43,6,43,15,0,21);box(ivory,11,3,8,15)
          },-.21+.14*wave)
          for(let j=0;j<6;j++)box('#d8774a',30+j%2*24,-10-11*Math.floor(j/2),22,9)
        }else{
          if(d===1)box(wood,-45,-128,22,31)
          const a=walk(route,0,83,13,gold,.9)
          box('#d8774a',a-17,-20,25,11)
        }
        return
      }
      if(id==='tower'){
        line(wood,6,-54,-5,-54,-97,43,-97)
        line(ink,2,32,-97,32,-22-50*move)
        box('#8198a4',17,-27-50*move,30,22)
        walk(route,0,-76,2,gold,.9)
        return
      }
      if(id==='buoy'){
        const x=32-43*route
        hull(-41,bob,.5,red,false)
        line(ivory,2,-15,-9,x,-8+bob)
        dot(red,x,-7+bob,17,8);box(ink,x-3,-43+bob,6,39)
        box(ivory,x-7,-29+bob,14,6)
        if(d===2)flag(61,-6,red)
        if(d===3)dot(red,65,-7-bob,14,8)
        return
      }
      if(e.preparing){
        if(['pilot','patrol','rescue','volunteers','relay','merchant'].includes(id)){
          // The boats are tied up. Night crews check gear on the wharf.
          const crew=id==='pilot'&&d===0?2:1
          for(let j=0;j<crew;j++){
            const a=crew===2?j*89-44:0
            line(ivory,2,a-32,1,a-26,19+bob)
            hull(a,32+bob,.58,id==='pilot'?aqua:id==='merchant'?wood:red,false)
            if(id==='rescue'){dot(red,a,11+bob,14);dot(ivory,a,11+bob,8)}
          }
          const a=walk(route,-4,-70,43,id==='patrol'?ink:gold,.94)
          if(id==='merchant'&&d!==2)crate(62,-2)
          else if(id==='pilot'&&d!==3)line(wood,5,a-15,-10,a+19,-40+wave*4)
          else lantern(a+10,-15)
          if(crew===2)worker(64,-3,aqua)
        }else{
          box(ink,-62,-69,115,68);line(wood,0,-77,-69,-6,-96,71,-69)
          box('#985c43',-55,-65,32,65);box('#47717a',11,-60,32,32)
          if(id==='clinic'){box(ivory,22,-57,9,26);box(ivory,14,-49,25,9)}
          else if(id==='lodging')box(ivory,-9,-30,49,20)
          else if(id==='mirror')box(wood,8,-58,38,29*move)
          else if(id==='supper'||id==='ration')sack(-26,-2)
          else if(id==='keys'){dot(gold,4,-42,9);dot(ink,4,-42,6);box(gold,2,-37,4,17)}
          else if(id==='rats')sack(37,-2)
          else if(id==='curfew')box(red,-59,-32,117,7)
          else if(id==='fire')box(aqua,0,-22,25,22)
          const a=walk(route,1,76,-17,red,.88)
          lantern(a-8,-11)
        }
        return
      }
      if(['tax','broker','bond','credit','pension','advance','insurance','dice'].includes(id)){
        // Keep the counting house at work without playing payout beats.
        worker(36,0,ivory)
        box(wood,5,-24,67,25);box(ink,1,-26,75,6)
        box(ivory,7,-30,33,6)
        line(ink,2,14+13*move,-30,22+13*move,-43+wave*3)
        walk(route,-2,-82,-13,aqua,.88,d===2)
        return
      }
      perform(e)
    }
    function ocean(id,d){
      const offset=sin(12*p)*3,stop=d===2
      const sail=-72+144*route,u=-68+75*move
      switch(id){
        case 'tow':{
          const v=stop?-32:sail*.55
          hull(v-38,offset,.66,wood)
          line(ivory,2,v,-9,v+23,-8,v+40,-15)
          if(d===3){
            box(ink,67,-34,38,60);dot(gold,80,-40,12)
            line(ink,4,80,-40,80+12*cos(35*p),-40+12*sin(35*p))
          }else{
            hull(v+51,-4,.45,red)
            if(!d)hull(v+42,-39,.41,aqua)
          }
          break
        }
        case 'soundings':case 'salvage':case 'anchorage':{
          hull(-41,-39+offset,.76,red)
          line(wood,5,-28,-63,17,-107,39,-107)
          const b=-70+86*(id==='salvage'?1-route:sin(PI*route))
          line(ivory,2,39,-107,39,b)
          if(id==='salvage')crate(39,b+24)
          else if(id==='anchorage'){
            line(ink,5,39,b-18,39,b+7);line(ink,4,25,b,39,b+8,53,b)
            if(d===1)dot(gold,62-35*move,offset,9)
            if(d===3)dot(red,38,offset-6,16,8)
          }else{
            for(let j=-92;j<b;j+=11)box(gold,35,j,8,3)
            dot(ink,39,b,6)
          }
          for(let j=0;j<3;j++)dot('#bcfffb99',42+sin(j+p*9)*7,16+j*7,18-j*4,1.7)
          break
        }
        case 'driftwood':case 'fishrun':{
          hull(-13,-39,.69,gold,false)
          worker(-15,-55,red)
          if(!stop)for(let j=0;j<10;j++)line('#fff7d59e',1,-13,-57,-72+16*j,20-52*lift)
          for(let j=0;j<7;j++){
            const a=-89+j*27+11*sin(j+13*p),b=8+12*sin(j*2+p*7)-(stop?0:lift*53)
            if(id==='fishrun'){
              dot(aqua,a,b,10,5);line(ivory,0,a-8,b,a-14,b-6,a-14,b+6);dot(ink,a+4,b-1,1.6)
            }else line(wood,7,a-11,b+4,a+11,b-4)
          }
          break
        }
        case 'shoal':case 'canal':{
          const open=id==='canal'||!stop
          const center=open?sail: -65
          if(id==='shoal'){
            dot('#dbac61',24,8,72,16)
            if(!d)dot('#357e96',28,10,63*move,8)
            if(d===1)walk(route,-8,-32,74)
          }else for(const a of [-37,42]){
            box(ink,a,-58,11,79);box(wood,a+2,-55,3,70)
            at(a,-51,1,()=>box(gold,0,0,44,6),-1.43*move)
          }
          hull(center,-26+offset,.53,aqua)
          break
        }
        case 'mooring':case 'spotcheck':case 'lighter':{
          const v=id==='lighter'&&stop?u-lift*115:u
          box(ink,58,-38,52,66);box(wood,54,-39,58,7)
          hull(v-23,offset,.86,ivory)
          if(id==='mooring'){
            for(let j=0;j<(stop?1:3);j++){
              box(wood,61+j*16,-62,7,28)
              line(ivory,2,v+15,-22,38,-19,64+j*16,-31-21*move)
            }
          }else if(id==='spotcheck'){
            const x=walk(move,-39,95,65)
            light(x-13,-56,20+12*lift)
            if(d===2)crate(v,-25)
          }else if(!stop){
            const x=50-lift*44
            hull(x,29,.5,gold,false);at(x,14-55*arc,.77,()=>crate(0,0))
          }
          break
        }
        default:{
          const count=id==='convoy'?(stop?1:3):2
          for(let j=count-1;j>=0;j--){
            const lead=id==='tidewindow'&&d===1?j===0:j!==0
            const hold=(id==='convoy'&&!d)||(id==='relay'&&stop)
            const q=hold?move*.38:ease(.04+(lead?0:.25),.74+(lead?0:.23))
            const x=-66+140*q-j*23,y=-51*j+offset
            hull(x,y,.59,j?gold:aqua)
            if(id==='relay')light(x,y-26,22)
            else if((id==='tidewindow'&&!j)||id==='charter')at(x+9,y-15,.66,()=>crate(0,0))
            else if(id==='convoy')flag(x,y-15,ivory)
            else at(x+12,y-15,.68,()=>worker(0,0))
          }
        }
      }
    }
    function ashore(id,d){
      const stopped=d===2
      const transfer=stopped?move-lift:route
      const x=-62+124*transfer
      switch(id){
        case 'kiln':case 'foundry':case 'resin':case 'waste':{
          const chimney=id==='kiln'&&d===1?119:82
          box(ink,-44,-chimney,18,chimney)
          box(wood,-48,-chimney,27,7)
          dot('#8f4433',-27,-23,43,39)
          box('#a95436',-72,-28,88,28)
          dot(ink,-29,-14,28,26)
          if(!stopped||id==='resin'){
            for(let j=0;j<9;j++){
              const q=(j/9+p*2)%1
              dot('#ece4cc48',-34+38*q,-chimney-46*q,5+9*q)
              dot(gold,-28+sin(j+12*p)*19,-11-34*q,3)
              if(id==='foundry')dot(gold,-25+63*q,-51-44*sin(q*PI),2)
            }
            light(-28,-20,42+12*wave)
          }
          const u=walk(route,0,84,28,gold)
          if(id==='resin'){dot(ink,u-12,-21,13,12);box(gold,u-25,-31,26,4)}
          if(id==='waste')for(let j=0;j<6;j++)dot('#847873',u-19+j*6,-6,6)
          break
        }
        case 'capstan':case 'heavyload':case 'apprentice':{
          line(wood,8,68,-1,68,-106,-42,-106);line(gold,3,67,-67,29,-106)
          const v=-9-(id==='heavyload'&&!d?9:47)*move+4*wave
          const u=stopped?-42-24*lift:-42+49*lift
          line(ivory,2,66,-39,66,-104,u,-104,u,v-29)
          if(d===1)line(gold,2,u+8,-105,u+8,v-28)
          if(id==='heavyload'){
            box('#abb4b0',u-18,v-25,37,25);dot('#cfcebc',u-7,v-30,13)
            box(ink,u-20,v,42,5)
          }else crate(u,v)
          at(64,-29,1,()=>{
            dot(ink,0,0,21);dot(wood,0,0,17)
            for(let j=0;j<4;j++)at(0,0,1,()=>box(gold,-2,-24,4,27),PI*j/2)
          },move*9)
          walk(route,0,-93,id==='apprentice'?38:-52,red)
          break
        }
        case 'lime':case 'drywall':case 'subsidence':case 'boundary':{
          for(let j=0;j<6;j++){
            const a=-85+29*j,b=-5-ease(.09*j,.09*j+.4)*18
            if(id==='boundary'||(id==='drywall'&&stopped)){
              box(wood,a,b-15,6,36);box(ivory,a,b-10,6,6)
            }else{
              box('#778992',a,b,27,27);box(ivory,a,b,27,4)
            }
          }
          if(id==='subsidence'&&stopped)for(let j=0;j<8;j++)box(gold,64,-80+j*7,j%2?7:14,3)
          if(id==='lime'&&!d)flag(-71,-20,red)
          else walk(route,-24,-75,74,gold,1,id==='subsidence'&&!d)
          break
        }
        case 'ration':case 'surplus':case 'reserve':case 'granary':case 'hay':case 'saltpan':{
          for(let j=0;j<4;j++){
            const a=2+j*22,b=-3-((j+1)%2)*6
            if(id==='hay'||id==='saltpan'){
              const tint=id==='hay'?'#dba047':'#ebf2ea'
              line(tint,0,a-21,b,a,b-21-9*move,a+21,b)
              if(id==='hay')line(wood,2,a-11,b-7,a+12,b-7)
            }else sack(a,b)
          }
          const a=walk(route,1,66,-65,red)
          at(a-9,-13,.66,()=>id==='granary'&&!d?crate(0,0):sack(0,0))
          if(id==='ration'){
            dot(ink,-68,-20,21,17);dot(ivory,-68,-29,20,6)
            for(let j=0;j<4;j++)dot('#fff9e899',-80+j*8,-44+7*sin(11*p+j),5)
          }else if(id==='reserve'){
            line(ink,5,54,-5,54,-76,-12,-76,-12,-5)
            line(wood,6,-13,-45,55,-45)
            const q=stopped?move*.38:route
            at(33-101*q,-49+43*q-17*sin(PI*q),.74,()=>sack(0,0),q*1.4)
            if(d===3)line(gold,4,-10,-45,-64,-3)
          }else if(id==='surplus'){
            for(let j=0;j<16;j++)dot(gold,-33+4*sin(j),-54+(p*100+j*7)%49,2)
          }
          break
        }
        case 'curfew':case 'turnstile':case 'missingnets':case 'keys':{
          box(ink,-42,-94,8,94);box(ink,31,-94,8,94)
          box(wood,-48,-97,92,9)
          if(id==='missingnets'){
            for(let j=0;j<7;j++){
              line(ivory,1,-35+j*10,-88,-24+j*8,-22-32*lift)
              line(ivory,1,-35,-84+j*5,31,-84+j*5)
            }
          }else if(id==='keys'){
            dot(wood,0,-52,19);dot(ink,0,-52,11)
            at(-33+32*move,-49,1,()=>{
              line(gold,5,-28,0,0,0,-1,8);dot(gold,-34,0,9)
            },1.3*lift)
          }else at(-36,-37,1,()=>box(red,0,0,67,7),stopped&&id==='curfew'?0:-1.19*sin(route*PI))
          walk(stopped&&id==='curfew'?route*.23:route,1,-85,85,aqua)
          break
        }
        case 'infirmary':case 'lodging':case 'nursery':case 'volunteers':case 'recruits':case 'overtime':case 'parade':case 'council':{
          const beds=id==='infirmary'||id==='lodging'
          if(beds){
            line(wood,5,-3,-3,-3,-28,75,-28,75,-3)
            dot(ivory,10,-34,13,7);box(aqua,23,-44,51,15)
            if(id==='infirmary'){box(ivory,12,-93,44,40);box(red,29,-87,10,28);box(red,21,-78,26,10)}
          }
          if(id==='council'){
            for(let j=0;j<3;j++)line(wood,5,-44+j*40,-38,-44+j*40,-14,-19+j*40,-14,-19+j*40,-2)
          }
          const count=beds?1:id==='volunteers'?2:4
          if(id==='overtime'){
            box(wood,-6,-87,9,87);dot(ink,0,-79,24);dot(ivory,0,-79,19)
            line(ink,3,0,-79,13*sin(route*5),-79-13*cos(route*5))
            line(red,3,0,-79,-9,-83)
          }
          for(let j=0;j<count;j++){
            const q=ease(j*.07,.83+j*.05)
            const leave=id==='overtime'&&(d===0||j<2)
            const u=walk(leave?1-q:q,-2,-88+j*20,(beds?-9:82-j*28),[gold,red,aqua,ivory][j],
              id==='nursery'&&j>0 ? .65 : 1)
            if(id==='volunteers')light(u+9,-18,21)
            if(id==='parade'&&!j&&d!==1){dot(red,u+8,-11,13,10);line(ivory,3,u,-22,u+14,-17+wave*8)}
          }
          break
        }
        case 'stables':{
          const a=-64+108*route
          for(let j=0;j<4;j++)line(ink,5,a-18+j*11,-27,a-17+j*11+9*sin(26*p+3*j),-2)
          dot('#914f36',a,-32,30,14);line(wood,14,a+16,-33,a+26,-58,a+38,-54)
          dot(ink,a+29,-59,2);line(ink,5,a-27,-32,a-39,-17+5*wave)
          walk(route,0,-15,89,gold)
          break
        }
        case 'auction':case 'splitlot':case 'insurance':case 'credit':case 'broker':
        case 'advance':case 'pension':case 'bond':case 'dice':case 'tariff':
        case 'charts':case 'lettersack':case 'lostfound':case 'archive':{
          box(wood,-52,-25,104,26);box(ink,-55,-29,110,6)
          worker(-72,-1,gold)
          walk(move,0,94,68,aqua)
          const a=x*.66,b=-31-14*sin(route*PI)
          if(id==='auction'||id==='splitlot'||(id==='insurance'&&stopped)){
            crate(a,b)
            if(id==='auction')at(-57,-63,1,()=>{box(wood,0,-23,4,32);box(gold,-11,-26,26,11)},.98*wave)
            else if(!stopped)crate(-a,-31)
          }else if(id==='lostfound'){
            line(ink,13,a,b-28,a,b-6,a+18,b-6);box(red,a-7,b-33,14,7)
          }else if(id==='archive'){
            box(wood,-43,-68,85,39);box(ivory,-40,-65,79,34)
            for(let j=0;j<4;j++){
              box(ink,-34,-59+j*7,27,2);box(ink,6,-59+j*7,26,2)
            }
            const angle=PI*(stopped ? .34 : route),u=36*cos(angle),v=17*sin(angle)
            line('#ffe5a3',0,0,-65,u,-65-v,u,-31-v,0,-31)
            line(wood,2,0,-66,0,-30)
          }else if(id==='lettersack'||id==='charts'||id==='tariff'||id==='bond'){
            box(ivory,a-21,b-32,42,31)
            if(id==='lettersack'){sack(-47,-29);line(red,2,a-21,b-31,a,b-15,a+21,b-31)}
            else if(id==='charts')line('#237988',3,a-17,b-8,a-3,b-27,a+4,b-11,a+16,b-18)
            else{
              for(let j=0;j<3;j++)box(ink,a-16,b-26+6*j,26,2)
              if(id==='tariff')dot(red,a+12,b-10,7)
            }
          }else if((id==='advance'&&d===1)||(id==='pension'&&stopped))sack(a,b)
          else if(id==='dice'){
            at(a,b-11,1,()=>{box(ivory,-11,-11,22,22);dot(ink,-4,-4,3);dot(ink,4,4,3)},14*move)
          }else{
            for(let j=0;j<5;j++)dot(gold,a,b-j*5,10,4)
            if(id==='broker')worker(0,-27,red)
            if(id==='credit'&&d===3)dot(aqua,-a,-33,17,6)
          }
          break
        }
        default:return false
      }
      return true
    }
    function perform({id,dir:d=0}){
      if(id==='tower'){
        const beam=sin(p*PI)
        if(d!==2){
          line(ink,4,-41,212,-41,48,-4,48)
          line(gold,2,-41,50,-41,191-115*move)
          if(d===1)box(wood,-63,195-115*move,45,8)
          box('#7b9299',-58,177-115*move,34,19)
          box(ivory,-58,177-115*move,34,4)
          walk(route,207,-108,-40,gold,.84,true)
        }else hull(-123+105*route,263,.65,gold)
        at(0,0,1,()=>line('#fff3a480',0,0,0,-260,-33,-260,33),.48-.95*p)
        light(0,0,32+82*beam)
        return
      }
      if(shipping.includes(id)){ocean(id,d);return}
      if(water.includes(id)){
        const refuse=d===2&&['merchant','exchange','grain'].includes(id)
        const queue=closed&&freight.includes(id)
        const a=-73+75*move-(refuse?75*lift:0)
        if(id==='buoy'){
          for(let i=0;i<(d===3?2:1);i++){
            const u=70-87*move-i*55
            dot(ivory,u,0,32,3);dot(red,u,-7,18,8);box(ink,u-3,-48,6,40)
            box(ivory,u-8,-32,16,6);light(u,-48,24+7*wave,d===1?gold:'#ff7439')
          }
          if(d===2)flag(49,0,red)
        }else if(id==='rescue'){
          for(let j=0;j<6;j++){
            const u=-90+j*33
            line('#52b7c6',0,u,9,u+22,-21-8*sin(j+19*p),u+18,-4,u+41,8)
            line(ivory,3,u+9,-7,u+22,-21-8*sin(j+19*p),u+20,-12)
          }
          hull(62,-7+wave*5,.46,wood,false)
          line(ink,4,58,-20,77,-49)
          hull(-77+46*move,8,.67,red)
          if(d!==2){
            const u=-17+66*lift,b=-12-42*arc
            line(ivory,2,-24,-18,u,b);dot(red,u,b,13);dot(ink,u,b,7)
            box(ivory,u-3,b-13,6,6);box(ivory,u-3,b+7,6,6)
          }else flag(-46,-32,gold)
        }else if(id==='boatyard'){
          for(let j=0;j<(d===3?2:1);j++)line(wood,9,-89,-55+j*22,73,12+j*17)
          hull(-41+85*lift,-42+38*lift,d===2?.69:.93,d===2?aqua:gold,d!==2)
          worker(-67,-48);line(ink,5,-64,-64,-45,-81+10*wave)
          box(gold,-54,-85+10*wave,19,8)
          if(d===1)light(65,-65,22+wave*9)
        }else if(id==='twins'){
          for(let j=0;j<2;j++){
            hull(-52+j*98,0,.66,ivory)
            if(move>.4)flag(-42+j*98,-18,j?red:aqua)
          }
        }else if(id==='pilot'||id==='patrol'||id==='ferry'){
          const u=-55+110*ease(.02,.98),b=12*sin(6*p)
          line('#e1fffbad',4,-94,10,u-42,b+6,u,b)
          hull(u,b,.74,id==='patrol'?red:gold)
          if(id==='pilot'){light(u-12,b-42,36);hull(u-61,b-42,.47,ivory)}
          if(id==='patrol')at(u,b-40,1,()=>line('#ffed9faa',0,0,0,95,-15,95,15),.7*wave)
          if(id==='ferry')for(let j=0;j<3;j++)worker(u+8+j*12,b-20,[red,aqua,gold][j])
        }else{
          hull(a-(queue?36:0),wave*2,.9,id==='mail'?aqua:red)
          if(queue||refuse){
            flag(61,-37,red)
            line(red,5,18,-38,39,-27,66,-38)
            if(queue)hull(-76,-55,.5,gold)
          }else{
            if(move>.86)line(ivory,2,a+45,-25,66,-39)
            const u=a+21+59*lift,b=-26-14*lift-67*arc
            if(id!=='mail'){
              line(ink,6,94,-39,94,-146,14,-146)
              line(wood,4,94,-107,51,-146)
              const hook=Math.max(20,u)
              const z=-129+(b+102)*ease(.25,.5)
              line(ink,2,hook,-146,hook,z)
              box(gold,hook-6,-150,12,9)
              dot(ink,hook,z,4)
            }
            walk(route,-41,97,73,gold,.8)
            if(id==='grain')sack(u,b)
            else if(id==='mail'){
              box(ivory,u-18,b-24,36,24);line(red,3,u-17,b-22,u,b-9,u+17,b-22)
            }else crate(u,b)
            if(id==='exchange')crate(80-93*lift,-40+13*lift-27*arc,aqua)
            if(id==='merchant'&&d===0)light(75,-76,30)
          }
        }
        return
      }
      if(ashore(id,d))return
      switch(id){
        case 'dock':
          if(d===2){
            line(red,6,-73,-32,0,-13,78,-32)
            for(const u of [-76,76])box(ink,u,-42,6,44)
            for(let j=0;j<3;j++)worker(-68+j*23+18*move,-2,j?gold:aqua)
            hull(-39+34*move,44,.48,red)
          }else{
            for(let j=0;j<8;j++){
              const q=ease(.08*j,.08*j+.25)
              if(q)box(d===1?'#d49a62':gold,-84+21*j,-11-68*(1-q),19,13)
            }
            if(d===3)line(ivory,3,-78,-6,78,-6)
            walk(move,-12,-78,70,red,1,true)
          }
          break
        case 'breakwater': case 'steps':
          for(let j=0;j<6;j++){
            const b=-(id==='steps'?j*9:12)-60*(1-ease(.1*j,.1*j+.32))
            box('#617988',-82+j*28,b,27,62);box(ivory,-82+j*28,b,27,5)
          }
          if(id==='steps')worker(-65+124*move,-12-41*move)
          else if(d===2)flag(0,-18,red)
          else for(let j=0;j<11;j++)dot(ivory,7*j-41,-13-29*Math.abs(sin(9*p+j)),3)
          break
        case 'swing':
          box(ink,-85,-28,12,40)
          at(-77,-24,1,()=>{box(wood,0,-9,152,12);box(gold,0,-9,152,4)},d===2?0:-.84*sin(PI*p))
          hull(-46+(d===2?16:112)*move,29,.57,aqua)
          break
        case 'bells': case 'flags':
          if(id==='bells'&&d!==1){
            box(ink,-42,-91,8,91);box(ink,-43,-95,74,7)
            at(0,-89,1,()=>{
              dot(gold,0,26,19,24);line(gold,0,-18,23,-28,50,28,50,18,23)
              dot(wood,0,52,7);box(ivory,-26,45,52,4)
            },.53*wave)
          }else {flag(-46,0,red);flag(26,0,aqua)}
          worker(58,0)
          break
        case 'mirror':
          box(ink,-44,-84,88,84);box(gold,-38,-76,76,64)
          light(0,-45,65-54*move)
          for(let j=0;j<6;j++)box(wood,-38,-76+j*11,76,10*move)
          if(d===3)light(60,-32,32,red)
          break
        case 'well': case 'gutter': case 'fire':
          worker(-62,0)
          if(id==='well'){
            box('#768f99',-30,-31,64,31);box(ink,-26,-89,6,60);box(wood,-34,-92,74,7)
            line(ink,2,8,-87,8,-29-32*move);box(wood,-4,-39-32*move,24,21)
            box(aqua,-4,-39-32*move,24,5)
          }else{
            if(id==='fire')for(let j=0;j<5;j++)dot(j%2?gold:red,27+j*9,-18,10,(29+wave*8)*(1-lift)+1)
            else {box(ink,11,-19,62,24);for(let j=0;j<6;j++)box('#95b6bf',16+j*10,-20,4,25)}
            for(let j=0;j<28;j++){
              const q=(j/28+p*3)%1
              dot(j%2?aqua:ivory,-56+106*q,-17-53*sin(q*PI)+14*q,3)
            }
          }
          break
        case 'dye': case 'awning':
          for(const u of [-74,74])box(ink,u,-86,5,86)
          box(wood,-74,-83,149,5)
          for(let j=0;j<5;j++)at(-72+j*29,-78,1,()=>{
            box(id==='dye'?(d===2?ivory:'#3753bc'):j%2?red:ivory,0,0,28,id==='dye'?62:48-36*move)
          },.15*sin(14*p+j))
          break
        case 'warehouse': case 'coldstore': case 'fuel': case 'rats': case 'barrels':
          if(id==='warehouse')line(wood,7,-73,0,-73,-68,0,-104,73,-68,73,0)
          for(let j=0;j<4;j++){
            const a=-52+j*35,b=-51*(1-ease(.13*j,.13*j+.36))
            if(id==='rats')sack(a,b)
            else if(id==='barrels'){
              dot(wood,a,b-20,15,21);for(const v of [10,29])box(ink,a-14,b-v,28,4)
            }else if(id==='fuel'){
              for(let k=0;k<5;k++)dot(ink,a+(k%2)*9,b-6-k*5,10,7)
            }else crate(a,b,id==='coldstore'?aqua:wood)
          }
          if(id==='rats'){dot(ink,-70+140*lift,5,13,7);line(ink,3,-75+140*lift,6,-95+140*lift,0)}
          break
        default: {
          // Street stalls share their timber frame, but not the work on the counter.
          const clinic=id==='clinic'
          for(const u of [-67,61])box(ink,u,-74,6,74)
          for(let j=0;j<8;j++)box(j%2?ivory:clinic?aqua:red,-76+j*19,-84,19,10+15*move)
          worker(-45,-16,clinic?ivory:gold,false);worker(88-33*move,0,aqua)
          box(wood,-62,-21,104,21);box(ink,-66,-23,113,5)
          if(clinic){
            light(0,-52,38+wave*9)
            box(ivory,-18,-71,36,36);box(red,-5,-67,10,28);box(red,-14,-58,28,10)
            box(ivory,8+31*lift,-32-12*arc,14,11)
          }else if(id==='market'){
            for(let j=0;j<3;j++){
              const a=-43+j*31,b=-29-11*Math.abs(sin(10*p+j))
              dot(aqua,a,b,11,6);dot(ink,a+6,b-1,2);line(ivory,0,a-7,b,a-17,b-7,a-17,b+7)
            }
          }else if(id==='supper'){
            dot(ink,0,-33,24,13);box(gold,-26,-42,52,4)
            for(let j=0;j<4;j++)dot('#fffbe3aa',j*9-15,-46-14*Math.abs(sin(p*7+j)),5,8)
          }else if(id==='scale'){
            box(ink,-2,-59,4,38)
            at(0,-51,1,()=>{
              box(gold,-31,0,62,4)
              for(const u of [-28,28]){box(ink,u,1,2,15);dot(gold,u,16,12,4)}
            },.32*(1-move)*wave)
          }else if(id==='sample'){
            for(let j=0;j<3;j++)dot([red,gold,ink][j],j*24-21,-26,12,5+9*move)
          }else if(id==='tax'){
            for(let j=0;j<5;j++)dot(gold,34-56*move,-27-5*j-16*sin(move*PI),10,4)
          }else if(id==='ledger'||id==='school'){
            box(ivory,-26,-56,50,32)
            if(id==='school')line('#286486',3,-22,-29,-9,-44,1,-38,18,-50)
            else for(let j=0;j<4;j++)box(ink,-19,-51+j*7,36*ease(.12*j,.12*j+.3),2)
            box(red,-21+36*move,-54+wave*3,6,15)
          }else walk(route,0,-79,83,ivory,.8,true)
        }
      }
    }
    // Freight scenes start at the vessel's waterline, 40 below the deck.
    // Keep the hoist and stevedores on the last planks at the outer end.
    function unload(a,b,k,e){
      at(a-14*k,b+40*k,k,()=>perform(e))
    }
    c.save()
    try{
      const clip=new Path2D();clip.rect(x,y,w,h);c.clip(clip)
      c.translate(x+.7*w,y);c.scale(h/540,h/540)
      if(daytime){
        c.globalAlpha*=ease(0,.15)*(1-ease(.85,1))
        c.lineCap=c.lineJoin='round'
        const e=near[0]
        const afloat=['exchange','grain','buoy'].includes(e.id)||(!e.preparing&&water.includes(e.id))
        if(e.id==='mail')unload(quay.x,quay.y,quay.k,e)
        else at(quay.x,afloat?451:quay.y,quay.k,()=>daytimeWork(e))
        return
      }
      c.globalAlpha*=ease(0,.09)*(1-ease(.94,1))
      c.lineCap=c.lineJoin='round'
      const rank=e=>e.id==='tower'?0:e.id==='dock'?1:water.includes(e.id)?3:2
      near.sort((a,b)=>rank(a)-rank(b))
      // Hard mode may show four simultaneous jobs. Split the two real decks
      // into work areas instead of creating a temporary platform in each lane.
      const moored=e=>e.id!=='tower'&&(!water.includes(e.id)||freight.includes(e.id))
      const count=near.filter(moored).length
      const banks=.3*W>43?2:1
      const lanes=count?[1,2,3]:[1,0,2,3]
      let job=0
      for(const e of near){
        if(e.id==='tower'){at(0,98,1,()=>perform(e));continue}
        if(moored(e)){
          const right=job%banks===1
          const slots=right?Math.floor(count/2):Math.ceil(count/banks)
          const start=right?43:L
          const end=right ? .3*W : quay.x+quay.tip*quay.k
          const width=(end-start)/slots
          const k=Math.min(right?1.22:quay.k,width/210)
          const a=!right&&slots===1?quay.x:start+(Math.floor(job/banks)+.5)*width
          const b=right?344:quay.y
          if(freight.includes(e.id))unload(a,b,k,e)
          else at(a,b,k,()=>perform(e))
          job++
          continue
        }
        const k=Math.min(1.22,W/907)
        const lane=lanes.shift(),center=L+W*(lane+.5)/4
        const a=lane===2?Math.max(center-.08*W,center-W/4+216*k):center
        at(a,465,k,()=>perform(e))
      }
    }finally{c.restore()}
  }
  const api=Object.freeze({draw,effects,period,schedule,lightAt,dayFrame})
  if(typeof module!=='undefined' && module.exports) module.exports=api
  if(root) root.HarborScene=api
})(typeof window==='undefined'?null:window)
