// Native 16:9 story plates. All coordinates are local to the caller's rectangle.
// State is read only; neither the game clock nor the deck RNG is advanced.
(function(root) {
  'use strict';
  const scenes = ['summer-open','autumn-open','winter-open','summer-close','autumn-close','winter-close','supply','deed','quay'];
  const ink='#293945',deep='#193b4c',hull='#804736',wood='#a96742',honey='#e6a35d';
  const paper='#ffe4ad',sun='#ffcd66',cream='#fff1cf',rust='#af4937',teal='#33716f';
  const snow='#e7f1e8',ice='#a3c5cf',skin='#edb379',shadow='#633837';
  const skies = [
    ['#4d9eb3','#ffe6a8','#58aaa8','#246075'],
    ['#879fa4','#f7d6a1','#789a9b','#354f60'],
    ['#7a9cba','#ffefda','#76a4b0','#486483'],
    ['#664e73','#ffaf64','#b57359','#263c55'],
    ['#354c68','#e7966a','#627085','#213c50'],
    ['#122e46','#64819c','#476584','#162b45']
  ];
  function draw(ctx,rect,key,state={},focus='') {
    const index=scenes.indexOf(key);
    if(index<0 || !ctx || !(rect?.w>0 && rect.h>0))return false;
    const season=index>=6?Math.trunc(Number(state?.season)||0):index%3;
    const plate=paint(ctx,Math.min(2,Math.max(0,season)),key==='quay'||index>=3&&index<6,state||{},focus);
    ctx.save();
    try {
      ctx.translate(rect.x||0,rect.y||0);
      ctx.scale(rect.w/640,rect.h/360);
      ctx.clip(new Path2D('M0 0H640V360H0Z'));
      ctx.lineCap='round';ctx.lineJoin='round';
      plate[index]();
      return true;
    } finally {ctx.restore()}
  }

  function paint(c,season,evening,state,focus){
    const autumn=season===1,winter=season===2,trade=state.route==='trade';
    const win=state.result?.win===true;
    const [zenith,horizon,waves,sea]=skies[season+(evening?3:0)];
    // Local repeating marks on water, timber and snow. Same frame on every redraw.
    let seed=107;
    function random(){seed=seed*16807%2147483647;return seed/2147483647}
    function at(x,y,s,fn,rot=0,mirror=false){
      c.save();
      try {c.translate(x,y);c.rotate(rot);c.scale(mirror?-s:s,s);fn()}
      finally {c.restore()}
    }
    function path(d,fill,edge,width=2){
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
    }
    function line(d,color=ink,width=2){path(d,null,color,width)}
    function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
    function oval(x,y,a,b,f){
      c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()
    }
    function fade(y,end,top,bottom){
      const g=c.createLinearGradient(0,y,0,end);g.addColorStop(0,top);g.addColorStop(1,bottom);return g
    }
    function halo(x,y,r){
      const g=c.createRadialGradient(x,y,3,x,y,r);
      g.addColorStop(0,'#fff1a8c0');g.addColorStop(1,'#ffac4700');
      rect(x-r,y-r,2*r,2*r,g)
    }
    function bird(x,y,s){
      at(x,y,s,()=>path('M-18 -5Q-4 -6 0 0Q6 -9 20 -9Q5 -5 1 5Q-4 0 -18 -5',ink))
    }
    function light(){
      halo(0,0,67);
      path('M0 -40C-30 -31 -38 14 -11 29L11 29C38 14 30 -31 0 -40Z',null,ink,9);
      line('M0 -40C-30 -31 -38 14 -11 29M0 -40C30 -31 38 14 11 29',honey,5);
      path('M0 -31Q-2 -21 -11 -4C-19 18 16 21 12 -3Q10 -11 0 -31Z','#79ddd0',deep);
      path('M0 -25L-8 0L0 9L5 -5Z','#d5ffff');
      path('M-15 30L-9 18H9L15 30H20V36H-20V30Z',honey,ink);
      path('M0 23Q-9 17 1 6Q0 13 5 15Q7 20 0 23',sun);
      oval(0,17,3,5,cream)
    }
    function cape(){
      path('M-101 97L-75 77L-58 74L-35 44L7 34L49 33L70 60L99 77L119 97Z',evening?'#2d3d52':'#426169',ink);
      path('M-88 90L-66 79L-39 48L-45 79L-32 64L-19 81L-8 43L5 38L-1 78L24 60L15 87Z',evening?'#515065':'#6c817c');
      path('M-43 55L-22 33L20 28L47 33L67 60L38 48L14 43L-3 49L-16 42Z',winter?snow:autumn?'#b4804a':'#8d9d56');
      path('M-24 41L-15 -43H15L24 41Z',evening?'#c49a79':cream,ink,2.4);
      path('M5 -42H15L24 41H8Z',evening?'#614c57':'#b6afa0');
      line('M-20 16H18M-17 -16H16',evening?'#853d35':rust,7);
      rect(-8,-5,5,10,deep);rect(-12,25,9,16,deep);
      path('M-24 -42H24V-49H-24ZM-16 -49V-75H16V-49Z',ink,ink);
      rect(-12,-70,24,18,sun);rect(-6,-71,6,20,cream);
      line('M-21 -46V-57H21V-46M-7 -49V-73M7 -49V-73',ink,2.5);
      path('M-22 -73L-9 -83L0 -91L8 -83L22 -73Z',rust,ink);
      line('M0 -91V-101M-10 -74L0 -90L10 -74',honey);
      oval(0,-100,3,3,sun);
      if(evening||autumn)halo(0,-61,42);
      path('M-166 108L-145 93L-130 105L-108 101L-99 111H-166Z',ink);
      line('M-201 112H-113M-129 98H-61M-55 98H64',cream,2)
    }
    function house(x,y,s,roof=rust,lit=false){
      at(x,y,s,()=>{
        path('M-26 0V-54L0 -77L25 -54V0Z',evening?'#996853':'#eed3a1',ink);
        path('M25 -54L55 -59V-6L25 0Z',evening?'#564055':'#ba8562',ink);
        path('M-32 -50L0 -85L31 -50H25L0 -74L-23 -50Z',roof,ink,3);
        path('M0 -85L32 -90L63 -55L31 -50Z',roof,ink);
        if(winter)line('M-31 -52L0 -85L33 -90L63 -55L30 -50L0 -85',snow,6);
        line('M-24 -27H26L54 -33M-23 -48H24M0 -72V-27M-23 -49V-3M23 -49V-3M-23 -47L-1 -27L23 -47',hull,4);
        for(const a of [-19,5,32,46]){
          rect(a,-43,10,13,deep);rect(a+2,-42,5,10,lit?sun:'#658087')
        }
        path('M-10 0V-16Q0 -30 10 -16V0Z',wood,ink);
        rect(31,-23,15,12,lit?sun:deep)
      })
    }
    function water(y,sunX,towerX,towerScale,port=true){
      rect(-2,-3,645,y+7,fade(0,y,zenith,horizon));
      if(evening&&winter)for(let i=0;i<39;i++)oval(640*random(),random()*y,1,1,snow);
      const sy=evening?y-42:y-93;
      if(!autumn||evening){
        halo(sunX,sy,96);oval(sunX,sy,evening?32:24,evening&&winter?snow:cream)
      }
      for(const [x,a,s] of [[80,55,1],[244,84,0.58],[420,40,0.64],[610,112,1.3]]){
        at(x,a,s,()=>path('M-82 0Q-61 -7 -43 -6Q-37 -23 -17 -15C-4 -48 34 -36 40 -16Q64 -21 73 -6L131 0Z',evening?'#fbb27f45':'#fff3d47a'))
      }
      at(0,y,1,()=>{
        path('M0 -60L93 -42L164 -80L203 -58L234 -62L285 -29L308 -34L336 -20L407 -52L431 -40L533 -69L644 -24V3H-5Z',evening?'#5e596b':'#829c99');
        path('M0 -37L98 -50L208 -12L251 -21L305 -2L401 -24L445 -20L537 -41L640 -47V5H0Z',evening?'#414659':'#527d81')
      });
      rect(0,y,640,365-y,fade(y,329,waves,sea));
      for(let i=0;i<132;i++){
        const f=random(),Y=y+f*(353-y),len=(.6+f)*(4+random()*18);
        rect(random()*640,Y,len,f*2+.6,i%3===0?'#123d5547':'#fff4ca48')
      }
      for(let i=0;i<43;i++){
        const n=random(),a=(n+.4)*random()*52;
        rect(sunX-a+random()*32-15,y+3+n*159,1.4*a+4,1+n*2,evening?'#ffc374ac':'#ffffdef0')
      }
      if(port){
        for(let i=0;i<6;i++)house(i*36-11,y+4-i%2*4,.7-.045*i,i%2?rust:'#915347',!evening||win);
        rect(0,y+2,208,10,ink);
        for(let i=0;i<12;i++)rect(12+i*16,y+12,7,2+random()*18,'#51373954')
      }
      at(towerX,y-87*towerScale,towerScale,cape);
      if(autumn){
        rect(0,y-115,640,190,fade(y-110,y+61,'#dce6da00','#dce6da77'));
        at(0,y-35,1,()=>path('M0 20Q72 -14 163 10T364 0T660 -4V9Q546 0 362 21T0 27Z','#f8eed584'))
      }
      bird(274,49,.83);bird(243,63,.54);bird(310,53,.36)
    }

    // The hull's origin sits on the waterline. The rail and oar locks sit above it.
    function boat(x,y,s,sail=true,reverse=false){
      at(x,y,s,()=>{
        oval(3,5,89,5,'#102a4080');
        if(sail){
          line('M-29 -142V-24M35 -111V-19M-86 -28L-29 -128L35 -97L105 -46',shadow,3);
          path('M-29 -140Q-11 -147 10 -135L-1 -132L6 -125L-28 -129Z',rust,shadow);
          path('M-26 -126L-77 -38L-36 -45Z',paper,ink);
          path('M-24 -122Q40 -99 12 -43L-42 -38Q-20 -65 -24 -122Z',cream,ink);
          path('M-21 -117Q7 -90 -13 -48L-37 -41L12 -43Q37 -95 -21 -117Z','#d4b081');
          path('M38 -94Q53 -55 25 -33L90 -45Z',paper,ink);
          line('M-68 -106L11 -118M-46 -37L18 -44M28 -32L94 -44',hull,3);
          line('M-20 -78Q0 -80 17 -90M40 -89L63 -44',wood,1.4)
        }
        path('M-88 -39Q0 -13 99 -38L72 -5Q32 10 -56 -2Z',hull,ink,3);
        path('M-81 -34Q14 -9 92 -34L86 -26Q5 -5 -74 -26Z',honey);
        path('M-66 -18Q12 -3 82 -19L70 -5Q23 7 -56 -3Z',deep);
        line('M-84 -37Q14 -11 98 -37L115 -52M-73 -7L-81 13',ink,4);
        for(let i=0;i<6;i++)oval(-50+i*20,-18+Math.sin(i*.55)*5,3,3,sun);
        line('M-104 4H-54M-69 9H7M35 5H95M-57 16H-30',cream,2)
      },0,reverse)
    }
    function timber(y){
      rect(-1,y,643,370-y,fade(y,360,wood,'#593a35'));
      rect(0,y,640,5,honey);
      for(let i=0;i<4;i++){
        const a=y+19+i*27;
        rect(0,a,640,3,'#402f32');rect(0,a+3,640,1.5,honey);
        for(let j=0;j<19;j++)rect(random()*630,a-5-random()*11,8+random()*32,1,'#f8c77f40')
      }
    }
    function crate(x,y,s,fish=false){
      at(x,y,s,()=>{
        path('M-34 -43H27L40 -36V-7L27 0H-34Z',wood,ink);
        rect(-31,-38,55,34,honey);rect(-29,-34,52,27,fish?deep:wood);
        if(fish){
          for(let i=0;i<3;i++)at(-3,-31+i*10,.86,()=>{
            path('M-25 0Q-18 -10 13 -3L24 -7L22 0L25 5L13 2Q-16 10 -25 0Z',ice,ink,1);
            path('M-23 1L15 0Q-14 10 -23 1',cream);
            oval(-18,-1,1.8,1.8,ink)
          },0,i===1)
        }else line('M-29 -34L22 -8M22 -34L-29 -8',paper,4);
        line('M-34 -42H28V0M28 -32L39 -28M29 -15L39 -12',shadow,2)
      })
    }
    function seafarer(x,y,s,coat,flip=false){
      at(x,y,s,()=>{
        path('M-9 -32H8L14 0H6L0 -22L-5 -1H-14Z',deep,ink);
        path('M-8 -57L1 -59Q11 -58 13 -29H-13Z',coat,ink);
        oval(-2,-64,9,10,skin);path('M-12 -61Q-15 -78 1 -75Q7 -74 12 -65L2 -68L-7 -61V-57Z',ink);
        line('M-13 -67L13 -70',rust,5);
        line('M-3 -50L6 -35L21 -40',shadow,9);
        line('M-3 -50L6 -35L21 -40',paper,6);
        oval(22,-40,4,4,skin)
      },0,flip)
    }
    function market(x,y,s){
      at(x,y,s,()=>{
        rect(0,-130,6,130,hull);rect(144,-130,6,130,hull);
        seafarer(71,-4,1.27,rust);
        for(let i=0;i<7;i++)at(i*24,-119,1,()=>{
          const f=i%2?paper:rust;
          path('M0 -26H22L5 8Q-9 23 -19 8Z',f,shadow,1.4);
          rect(-18,3,22,5,i%2?'#ddaa73':'#7a3531')
        });
        line('M0 -145H162',hull,5);
        rect(-9,-43,170,44,hull);rect(-15,-45,184,9,honey);
        crate(30,-6,.99,true);crate(107,-6,1.01,true)
      })
    }
    function pole(x,y,s){
      at(x,y,s,()=>{
        path('M-21 16L-17 -93H17L21 20Z',hull,ink);
        rect(-13,-88,9,99,wood);oval(0,-93,19,7,honey);
        for(let i=0;i<4;i++)at(0,-64+7*i,1,()=>{
          path('M-22 -8Q0 1 22 -9V-1Q-2 10 -22 -1Z',honey,shadow,1.6)
        })
      })
    }
    function pier(y){
      for(let i=0;i<6;i++)rect(13+i*48,y,11,30+10*i,shadow);
      rect(0,y-6,280,14,hull);rect(0,y-8,279,5,honey);
      for(let i=0;i<4;i++)pole(i*81+16,y,.41);
      if(win){
        seafarer(103,y-5,.9,rust);seafarer(150,y-4,.85,teal,true);
        if(trade)crate(177,y-5,.75);else crate(69,y-3,.68,true);
        at(258,y-59,.44,light)
      }
    }
    function leaves(){
      for(let i=0;i<23;i++)at(640*random(),20+random()*320,.35+random()*.74,()=>{
        path('M-8 0Q-3 -8 7 -1Q4 5 -4 3Z',random()>.5?'#e68a35':'#bd5035');
        line('M-6 0L10 0',hull,1.2)
      },random()*3)
    }
    function flakes(){
      for(let i=0;i<91;i++)oval(random()*640,random()*360,.9+random()*2,1.1+random()*2,snow)
    }
    function ledger(x,y,s){
      at(x,y,s,()=>{
        oval(2,10,104,10,'#231d28a6');
        path('M-85 -43L76 -45L104 -3L93 10H-93L-104 -4Z',rust,ink,3);
        path('M-83 -50Q-20 -53 0 -38Q25 -51 74 -50L99 -4Q27 -11 0 4Q-42 -6 -99 -4Z',paper,shadow,2);
        path('M-94 -7L-79 -46Q-53 -50 -4 -36V-1Z',cream);
        line('M0 -38L0 4M-98 0Q-55 -5 0 6Q43 -7 98 0',wood,2);
        path('M-14 -2L-8 15L-21 11L-25 15L-31 -5Z',teal);
        line('M-72 -38Q-40 -39 -14 -30M-76 -29Q-43 -31 -14 -22M-81 -19Q-45 -23 -14 -14M-42 -42L-46 -12',honey,1.7);
        if(evening&&win){
          // Lise circles the date twice on the same page.
          line('M36 -26L54 -28','#b4936c',3);
          line('M60 -41C14 -45 0 -9 54 -11C91 -14 73 -45 47 -41M47 -35C24 -34 24 -16 49 -17C77 -18 64 -38 45 -35','#b9342d',3.6)
        }else if(evening){
          // The unpaid wage entry stays empty even if one goal was achieved.
          path('M12 -36L66 -42L83 -15L15 -11Z',cream,wood,2);
          line('M33 -38L39 -12',wood,2);
          oval(25,-26,8,6,honey);oval(24,-27,6,4,sun)
        }else{
          line('M14 -32Q39 -39 68 -39M14 -21L73 -29M14 -12L77 -19M45 -40L51 -14',honey,1.8)
        }
      },-.045)
    }
    function quill(x,y,s){
      at(x,y,s,()=>{
        path('M0 -12Q4 -50 18 -80L35 -96Q42 -59 14 -39L22 -42L8 -26Z',cream,shadow);
        line('M0 -4Q5 -53 31 -85',wood);
        path('M-13 2L-17 -5L-10 -17V-23H8V-16L15 -5L11 2Z',deep,ink);
        rect(-12,-20,20,5,honey)
      })
    }

    // Lise faces the harbour. The cream sleeve and hand hold the ledger to her chest.
    function lise(x,y,s,book=true){
      at(x,y,s,()=>{
        path('M-28 6L-20 -105L17 -101Q45 -62 39 -24L43 10Z',paper,ink,3);
        path('M-37 -113L-69 -34L-89 24L-34 12L-8 -51L21 -91L1 -113Z','#245451',ink,3);
        path('M-22 -131L12 -125L9 -99L23 -91L1 -73L-18 -96Z',skin,shadow);
        path('M-41 -162Q-16 -215 21 -181Q38 -174 35 -149L42 -136L35 -135L34 -122Q33 -108 10 -112L-18 -124Z',skin,shadow,2.6);
        path('M14 -168L31 -162L31 -147L40 -136L34 -136L33 -121L20 -118L13 -138Z','#ffd7a4');
        path('M-15 -199Q25 -205 43 -169L26 -177L36 -158L10 -176Q14 -151 -10 -143L-3 -139L-14 -131L-6 -102L-22 -114L-35 -102L-47 -119L-61 -108Q-52 -124 -55 -148Q-68 -184 -28 -198Z','#cb7937',shadow,3);
        path('M-50 -147Q-49 -199 -4 -196L26 -182L7 -184L-5 -158L-7 -178L-26 -151L-37 -120L-33 -148L-53 -122Z','#e9a74d');
        path('M-43 -172Q-26 -194 -1 -189L-15 -181L3 -182L-19 -172L-23 -178Z',paper);
        path('M-22 -138Q-50 -151 -70 -182Q-42 -180 -28 -156Z',cream,shadow);
        line('M-20 -130L-61 -175M-39 -160L-50 -162',wood,2);
        oval(-8,-137,8,9,skin);oval(-8,-127,4,5,sun);
        line('M16 -154L29 -153M18 -147L26 -148L30 -146M26 -124L33 -125',shadow,2.3);
        oval(25,-144,2.9,4.5,ink);oval(24,-146,1.1,1.4,cream);
        line('M15 -135L22 -136','#ce7852',2.7);
        path('M-21 -106Q-52 -111 -70 -68L-87 -34L-47 -40L-12 -52L10 -89L30 -66L24 -92Z','#37766a',ink,3);
        path('M-46 -109Q-4 -88 16 -100L23 -88Q-17 -74 -50 -94Z',teal,ink,2);
        line('M-84 -41Q-28 -44 7 -86M18 -84L28 -73',honey,3);
        oval(11,-88,7,7,honey);oval(11,-89,4,4,sun);
        if(book){
          path('M26 -72L67 -83L81 -15L34 -5Z',rust,ink,3);
          line('M32 -68L62 -76L75 -20L39 -11Z',honey,2);
          path('M38 -45L57 -49L73 -56Q79 -56 76 -50L66 -46L77 -42Q77 -27 56 -29L37 -27Z',skin,shadow,2);
          path('M-37 -56Q-26 -10 -5 -13L43 -23L39 -49L7 -42L-3 -66Z',cream,ink,3);
          path('M-29 -39L1 -26L41 -33L41 -24L-3 -16Z','#dcaa70');
          line('M30 -47L34 -24',wood,3)
        }else{
          path('M-31 -50L-13 -60L8 -31L42 -27L40 -4H-7Q-21 -5 -31 -50Z',cream,ink,2.5);
          path('M-22 -29L-8 -15H39L38 -6H-6Z','#ddaa73');
          path('M42 -25L70 -23L85 -12L79 -7L59 -12L40 -9Z',skin,shadow,2);
          line('M66 -17L79 -11M34 -26L33 -8',wood,2)
        }
      })
    }
    // Captain Ivo, in profile. Use the same hat and ochre cape at both calls.
    function ivo(x,y,s,whistle){
      at(x,y,s,()=>{
        path('M-18 -107L-47 -81L-58 0H55L39 -76L22 -117Z','#b26a32',ink,3);
        path('M-28 -151L-33 -131L-47 -118L-34 -117L-30 -99L-14 -98L-14 -86L16 -98L24 -152Z',skin,shadow,2.5);
        path('M-5 -153Q-8 -127 6 -123L1 -113L13 -98Q42 -104 32 -127Q42 -144 20 -161Z',ink,shadow);
        path('M-2 -153L3 -125L18 -135L21 -114L29 -132L29 -153Z','#897d70');
        path('M-43 -150Q-56 -170 -21 -177Q12 -202 34 -167L45 -151L11 -157Z','#405880',deep,3);
        path('M-50 -145L-41 -155Q8 -168 36 -154L30 -144Q6 -151 -50 -139Z','#253b61',ink);
        line('M-40 -150L9 -159L34 -151',honey,2.4);
        line('M-29 -134L-16 -138M-36 -111L-23 -110',shadow,3);
        oval(-28,-129,2.6,3,ink);
        path('M-33 -117Q-18 -121 -6 -109L-16 -111L-9 -98L-27 -89L-33 -103L-22 -100L-17 -105L-36 -112L-43 -105Z','#a6a394',ink);
        path('M-13 -88L28 -111Q57 -86 70 -45L28 -48L-20 -66Z','#da913d',ink,3);
        line('M-12 -84L43 -63L26 -85M-49 -79L-37 -86',paper,3);
        if(whistle){
          path('M-61 -107L-36 -112L-30 -107L-46 -99L-62 -100Z',ice,ink);
          line('M-57 -99Q-66 -61 -23 -61L-8 -85',deep);
          path('M-42 -62L-56 -92L-61 -98Q-58 -106 -50 -103L-41 -95L-32 -66Z',skin,shadow,2);
          path('M11 -65Q6 -26 -29 -33L-53 -70L-33 -78L-17 -64L-13 -80Z',paper,ink,3)
        }else{
          line('M-34 -68Q-46 -21 -8 -82',deep);
          path('M-35 -60L-25 -60L-27 -42H-35Z',ice,ink)
        }
      })
    }
    function cat(x,y,s){
      at(x,y,s,()=>{
        oval(0,3,48,6,'#522f3559');
        path('M16 -11Q46 -5 38 -35Q31 -48 42 -51Q61 -50 53 -22Q50 -2 23 -2',null,shadow,13);
        path('M16 -11Q46 -5 38 -35Q31 -48 42 -51Q61 -50 53 -22Q50 -2 23 -2',null,'#db793f',8);
        path('M-27 1Q-33 -28 -18 -47L-24 -63L-7 -53L7 -53L21 -64L20 -41Q23 -34 14 -28L25 -17Q33 7 0 2Z','#e18a48',shadow,2.8);
        path('M-22 -4L-16 -35Q-3 -22 10 -32L8 -11L20 -6L20 0L-3 0L-2 -18L-8 0Z',cream);
        line('M-15 -42L-8 -40M6 -40L13 -42M-2 -35H1',shadow,3.2);
        line('M-4 -51L-2 -46M13 -23L19 -24M18 -17L23 -19',rust,3)
      })
    }
    function chestnuts(x,y,s){
      at(x,y,s,()=>{
        path('M-42 -47L-17 -35L8 -45L39 -40L29 0H-27Z',honey,shadow,2.5);
        path('M-42 -47L-16 -16L-19 -3L-31 -18ZM4 -38L26 -18L5 -6L-19 -24Z',paper);
        for(const [a,b] of [[-24,-40],[-11,-53],[17,-50],[29,-38],[5,-38],[-11,-31]]){
          oval(a,b,10,9,hull);oval(a+2,b-4,6,3,'#d48942')
        }
        line('M-21 -64C-36 -81 2 -83 -17 -102M8 -67Q-4 -79 13 -90','#fff0ccaa',4)
      })
    }
    function garland(x,y,s){
      at(x,y,s,()=>{
        line('M-20 -30Q113 39 249 -12',ink,3);
        for(let i=0;i<8;i++){
          const x=8+i*28,y=8-(x-126)**2*.00163;
          at(x,y,1,()=>path('M-8 -2L9 1L2 24Z',i%2===0?paper:rust,shadow,1.3),.002*(x-120))
        }
      })
    }

    function summerMorning(){
      water(173,364,561,.86);
      boat(290,189,.3);boat(430,240,.91,true,true);
      rect(184,256,178,14,hull);rect(211,263,13,36,shadow);rect(339,262,13,36,shadow);
      market(218,259,.78);
      // From the office balcony both the market and the approaching cargo are visible.
      rect(0,0,34,360,hull);rect(20,0,7,360,honey);
      path('M0 0H246Q147 13 115 26Q46 53 32 166L0 184Z',hull,shadow,3);
      line('M0 52L220 0M18 19L86 0',wood,7);
      for(let i=0;i<8;i++)rect(i*81+32,293,14,70,shadow);
      rect(0,278,640,23,hull);rect(0,273,640,7,honey);
      rect(0,300,640,6,shadow);
      crate(539,360,1.5,true);crate(627,345,1.17);
      lise(116,357,1.38);
      garland(54,11,1.09)
    }
    function summerEvening(){
      water(169,374,528,.79);
      pier(224);
      boat(win?331:273,win?222:182,win ? .74 : .38,true,win);
      if(win)boat(86,241,.49,trade);
      path('M0 0H640V360H612V104Q612 24 521 11H119Q24 20 24 109V360H0Z',shadow);
      rect(33,0,10,274,wood);rect(590,0,8,269,wood);
      if(win)garland(50,30,1.08);
      else line('M38 16Q121 57 241 27',ink,3);
      timber(267);
      if(win){
        crate(121,326,1.14,!trade);
        crate(177,312,.95,trade);
        crate(143,274,.96,trade)
      }else{
        if(trade)crate(137,326,1.38);
        else supper(147,310,.7)
      }
      ledger(340,326,1.28);quill(501,323,1.02);
      at(83,246,1.4,light)
    }
    function autumnMorning(){
      water(180,412,515,.87);
      boat(222,202,.36);
      rect(0,0,640,234,fade(0,225,'#e5e1c44d','#e7e2c8b5'));
      path('M320 92Q444 48 527 71T669 64V87Q589 110 512 90T320 92Z','#f8eed57a');
      // Chestnut stall under a canvas hood. The whistle and the smoke face each other.
      timber(256);
      path('M0 10L202 0L135 66L0 111Z',rust,shadow,3);
      path('M34 3L99 0L30 100H-2Z',paper);
      rect(21,54,12,211,hull);
      path('M28 250Q32 156 55 153L85 152L113 216L108 254Z',teal,ink,3);
      path('M49 119L90 121L95 132L101 137L95 140Q95 153 80 153L77 163L58 157Z',skin,shadow,2.5);
      path('M35 157L43 116Q62 91 97 115L104 124L73 123L68 140L55 129L55 153Z',rust,shadow,3);
      path('M44 111Q67 88 102 120L72 114Z',honey);
      oval(86,132,2.6,3,ink);line('M88 145L98 145',shadow,2);
      path('M90 164L100 146Q102 140 111 143L122 151L102 176Z',skin,shadow);
      path('M47 178Q49 211 85 208L115 168L92 156L76 179L69 163Z',paper,ink,3);
      line('M89 166L107 176',wood,2);
      rect(0,215,162,47,hull);rect(0,212,168,7,honey);
      path('M46 229Q29 250 62 277H136Q158 253 151 229Z',deep,shadow,3);
      oval(98,228,57,14,wood);chestnuts(115,225,.89);
      line('M62 251H134',rust,7);line('M79 251H110',sun,4);
      leaves();
      pole(227,330,1.15);
      path('M275 360L260 292Q437 332 644 259V368Z','#a55d36',ink,4);
      ivo(509,319,1.28,true);
      path('M275 356L251 277Q404 344 658 274V363Z',hull,ink,4);
      line('M255 286Q425 346 649 282',honey,9);
      line('M261 312Q438 366 654 301',shadow,5)
    }
    function autumnEvening(){
      water(173,414,543,.89);
      if(win){
        boat(423,219,.93,false);
        seafarer(440,202,.94,teal,true);seafarer(469,197,.98,wood);
        if(trade)crate(380,204,.72);else seafarer(388,197,.91,rust);
        line('M335 185Q260 265 205 215',hull,5)
      }else boat(347,175,.3,true,true);
      leaves();timber(267);
      pole(213,278,.97);pole(590,279,1.08);
      if(win){
        at(588,147,.94,light);
        line('M213 221Q418 306 592 220',honey,6)
      }
      // Wind the last hawser onto the quay.
      for(let i=0;i<5;i++){
        oval(236,312-i*6,46,12,hull);oval(236,309-i*6,42,9,honey);oval(236,309-i*6,29,5,shadow)
      }
      at(110,358,1,()=>ivo(0,0,1.47,false),0,true);
      ledger(436,329,1.08);
      if(trade)crate(295,331,.83);
      else if(win)chestnuts(319,323,.88);else quill(551,331,1)
    }
    function snowyMorning(){
      water(158,346,421,.68,false);
      boat(322,197,.41,true,true);
      path('M-5 193L98 164L315 190L367 214L650 188V370H-5Z',snow);
      path('M0 215L198 175L308 195L157 210L213 243L0 302ZM636 343L428 294L525 265L648 260Z',ice);
      house(192,184,1.15);house(90,200,1.86);house(-19,247,2.45);
      path('M465 228V41L640 -9V266Z','#c49069',ink,3);
      path('M446 60L506 -8H660V29Z',hull,ink,4);line('M445 54L504 -7',snow,15);
      rect(470,52,14,177,hull);rect(479,74,162,10,hull);
      path('M491 234V145Q536 56 589 145V245Z',shadow,ink,4);
      path('M505 230V147Q536 83 577 147V238Z',fade(128,238,wood,sun),hull,4);
      line('M603 114H641M609 114V237',hull,9);
      path('M482 236L597 246L610 258L462 248Z',hull);
      line('M460 248L606 259',snow,6);
      halo(540,185,84);cat(538,231,.87);
      at(486,96,.57,light);
      for(let i=0;i<11;i++){
        const a=i/10;
        at(280+226*a,351-102*a+(i%2?6:0),1.26-.87*a,()=>{
          oval(0,0,6,5,'#7192a6');
          for(let j=-1;j<2;j++)oval(j*5,-7+Math.abs(j)*2,1.8,2.4,'#7192a6')
        },.78)
      }
      lise(123,356,1.07);flakes()
    }
    function hearthNight(){
      water(167,365,241,.72,false);
      boat(109,199,.55,trade);
      if(win)house(52,184,.94,rust,true);
      flakes();
      // Night in the office. The stove, rather than a badge, changes with the outcome.
      path('M0 0H640V360H0ZM33 222H336V64Q185 -14 33 64Z',hull);
      line('M37 229V64Q184 -11 333 64V229ZM181 30V224M35 92H331',shadow,12);
      line('M36 217H330M186 43V92',ice,5);
      rect(359,0,281,356,'#835447');
      rect(381,0,33,295,shadow);
      for(let i=0;i<6;i++){
        rect(436+i%2*24,i*35,222,31,'#a3684d');
        rect(540+i%2*28,i*35,4,34,shadow)
      }
      path('M423 302V178Q509 22 614 178V302Z','#342d36',shadow,6);
      line('M419 301V176Q510 6 620 176V301',honey,11);
      rect(367,60,274,20,shadow);rect(371,60,278,6,honey);
      for(let j=0;j<3;j++)at(507,244+j*12,1,()=>{
        rect(-62,-7,127,16,wood);oval(-62,1,12,10,honey);oval(-62,1,5,4,shadow)
      },j%2 ? .21 : -.12);
      at(513,248,win?1:.35,()=>{
        halo(0,-42,118);
        path('M-48 0Q-66 -25 -38 -82Q-28 -47 -20 -58Q8 -79 -1 -117Q29 -93 25 -45L45 -70Q67 -29 45 0Z','#ef7040');
        path('M-28 0Q-41 -32 -20 -46Q-24 -29 -10 -26L9 -77Q31 -42 25 -4Z',sun);
        path('M-15 0L9 -38L17 -4Z',cream)
      });
      rect(285,97,15,204,wood);rect(390,97,15,200,wood);
      rect(295,105,103,40,wood);
      line('M289 111H398M289 139H398M292 231H401',honey,3);
      line('M297 133L343 118L394 133M298 224H384',hull,3);
      oval(293,100,10,9,honey);oval(397,100,10,9,honey);
      rect(278,224,137,21,honey);
      cat(346,223,1.02);
      lise(133,283,1.08,false);
      timber(277);
      ledger(257,325,1.16);quill(87,315,.78);
      at(555,301,1.02,light);
      if(trade)crate(425,336,1.18);
      else if(win)chestnuts(420,331,.76)
    }
    function deed(){
      water(172,403,516,.91);
      boat(435,242,.64,true);
      if(autumn)leaves();if(winter)flakes();
      // The open side window, looking out over the harbor.
      for(const x of [0,568]){
        rect(x,0,72,360,shadow);
        for(let j=0;j<9;j++)rect(x+6,8+j*34,60,28,teal);
        rect(x?x-9:x+65,0,16,294,wood)
      }
      rect(75,0,494,24,hull);rect(80,23,484,6,honey);
      lise(197,287,1.22,false);
      timber(273);
      if(winter)line('M14 271H113M419 271H638',snow,9);
      path('M102 286L326 279L359 341L118 352Z',cream,shadow,3);
      line('M136 300L257 294M145 313L241 308M149 329L196 326',wood,4);
      oval(295,320,24,18,rust);oval(295,316,13,10,honey);oval(295,316,8,6,rust);
      at(427,307,1,()=>{
        oval(0,0,36,27,shadow);oval(0,0,33,24,sun);oval(0,0,27,19,hull);
        for(const r of [-.56,.04,.5])at(28,-4,.87,()=>{
          path('M9 -4H90V16H79V7H70V15H60V4H9Z',honey,shadow,3);
          oval(0,0,14,12,sun);oval(0,0,8,7,hull)
        },r)
      })
    }
    function supper(x,y,s){
      at(x,y,s,()=>{
        path('M-126 -42H111L147 26H-135Z',paper,hull,3);
        for(let j=-2;j<=2;j++)line('M'+(49*j)+' -42l'+(j*6)+' 68',rust,6);
        for(const a of [-76,5,85]){
          oval(a,0,33,14,teal);oval(a,-2,29,11,cream);
          if(win||!evening){
            oval(a,-10,26,13,wood);oval(a,-14,24,11,honey);
            for(const b of [-8,5])line('M'+(a+b)+' -21l6 10',cream,3)
          }
        }
      })
    }
    function quay(){
      water(179,353,543,.89);
      if(trade){
        boat(384,win?246:212,win?1.35:.78,true);
        if(win){boat(207,212,.68);boat(121,190,.45)}
        timber(270);
        crate(86,321,1.66);crate(203,335,1.54);
        if(win){crate(147,260,1.48);crate(317,320,1.21)}
        ledger(464,338,1.02);quill(591,326,.8)
      }else{
        boat(323,219,.54,false);
        timber(247);
        market(23,254,1.34);
        if(win){
          garland(35,14,1.11);
          seafarer(281,262,1.48,teal);seafarer(362,260,1.34,rust,true);
          seafarer(413,268,1.5,wood,true)
        }
        at(536,331,1,()=>ivo(0,0,1.18,false),0,true);
        supper(289,312,1.63);
        at(53,287,.95,light);
        if(autumn&&win)chestnuts(293,312,.98)
      }
      if(autumn)leaves();if(winter)flakes()
    }
    function provisions(){
      const entries=(state.history||[]).slice(-4).flatMap(r=>r.ledger||[]);
      const active=id=>entries.some(e=>e.kind==='project'&&e.id===id);
      water(171,301,548,.85);
      if(active('merchant')||active('exchange'))boat(335,218,.83,true);
      else boat(397,216,.58,false);
      rect(0,233,199,13,hull);rect(52,246,14,31,shadow);rect(164,246,14,31,shadow);
      market(16,238,1.15);
      timber(260);pole(615,262,.87);
      if(focus==='trust')supper(126,312,.89);
      else if(focus==='money'){
        for(const [x,y,n] of [[61,305,5],[129,320,3],[178,297,7]]){
          for(let j=0;j<n;j++){
            oval(x,y-j*6,22,10,hull);oval(x,y-j*6-3,21,8,sun);
            oval(x,y-j*6-4,13,5,honey)
          }
        }
      }else if(focus==='works'){
        for(let j=0;j<3;j++)rect(13,265+j*23,186,19,honey);
        at(86,273,1,()=>{
          rect(-7,0,14,78,hull);
          path('M-38 -15H30V13H-8Q-28 -4 -48 4Z',deep,ink,3)
        },-.76)
      }else{
        if(active('market')||active('coldstore'))crate(113,261,1.22,true);
        crate(66,327,1.28);crate(157,327,1.11,focus!=='stock')
      }
      ledger(351,326,1.14);quill(226,311,1.07);
      at(536,341,1,()=>focus==='sail'?ivo(0,0,1.28,true):lise(0,0,1.27,false),0,true);
      if(autumn)leaves();if(winter)flakes()
    }
    return [summerMorning,autumnMorning,snowyMorning,summerEvening,autumnEvening,hearthNight,provisions,deed,quay]
  }
  const api=Object.freeze({draw});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.StandardStoryArt=api;
})(globalThis);
