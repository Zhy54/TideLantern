/* Tide Lantern · sea scenes for the procedural standard deck. */
(function (art) {
  'use strict';
  const {ink,sea,deep,foam,paper,sun,red,wood,cream}=art.palette;
  const tar='#263344', oak='#76432f', plank='#d99552', brass='#e9ac50';
  const night='#203852', wax='#fff9cd';

  function studio(c,p){
    const {path,box,oval,line}=p;
    function at(x,y,s,fn,angle=0,mirror=false){
      c.save();c.translate(x,y);c.rotate(angle);c.scale(mirror?-s:s,s);fn();c.restore();
    }
    function sky(y,light,water,hill,city){
      box(0,0,180,y,light);
      path('M0 12H32L45 16H15L6 20H0ZM180 24H142L129 28H164L173 31H180Z','#fff6d335');
      at(0,y,1,()=>{
        path('M0 -20L20 -14L33 -16L54 -9L77 -14L105 -6L126 -16L139 -15L159 -24L180 -19V3H0Z',hill);
        if(city){
          path('M0 0V-8L14 -12L26 -10L30 -15V-22L35 -28L40 -22V-13L52 -18L60 -11L65 -10V-30L69 -41L73 -31V-15L79 -21L87 -12V-6L99 -8L114 -3L125 -8V-16L133 -23L142 -17V-10L161 -16L180 -9V0Z',city);
          for(const x of [10,16,33,37,54,68,77,82,127,133,138,161])box(x,-9-(x%5),2,3,'#ffde8799');
        }
      });
      box(0,y,180,180-y,water);
      box(0,y,180,1.4,'#f2daa581');
      for(let i=0;i<49;i++){
        const x=(i*67)%184-5,t=y+4+i*17%(178-y);
        path('M'+x+' '+t+'l6 -1 12 1 -9 1Z',i%3?'#edffdd59':'#082f4d45');
      }
    }
    function lamp(x,y,s=1){
      at(x,y,s,()=>{
        oval(0,0,15,15,'#ffae3525');oval(0,0,10,10,'#ffd33451');
        box(-4,-5,8,11,sun,tar,1.5);box(-2,-4,4,8,wax);
        path('M-6 -5L0 -10L6 -5ZM-5 5H5V7H-5Z',oak,tar,1.3);
      });
    }
    function person(x,y,s,coat,role='',flip=false){
      at(x,y,s,()=>{
        line(tar,3,-3,0,-2,-9,2,-9,4,0);
        path('M-4 -18Q0 -21 4 -17L7 -5H-6Z',coat,tar,1.6);
        path('M-4 -17L-1 -15L-3 -6H-5Z','#ffdf915f');
        oval(0,-21,4.4,4.7,'#ffcb89',tar,1.2);
        if(role==='guard'){
          path('M-6 -22L-4 -26L0 -29L5 -25L6 -22Z','#719096',tar,1.5);
          line(brass,1.4,-4,-22,5,-22);
          line(tar,1.9,-7,-2,-7,-28);
          line(tar,2.3,-3,-14,-7,-12);oval(-7,-12,1.5,1.5,plank);
          path('M-10 -27L-7 -35L-4 -27Z',paper,tar,1);
        }else path('M-5 -17Q-9 -25 0 -27Q4 -27 6 -23L-1 -22L-2 -16Z',coat,tar,1.3);
        oval(2.3,-20.5,.8,1,tar);
        line(oak,1,-2,-16,3,-16);
        line(tar,2.6,3,-16,7,-12,10,-13);
        if(role==='guard'||role==='light'){
          line(tar,1.3,10,-13,12,-9);lamp(12,-5,.62);
        }
      },0,flip);
    }
    function wake(x,y,w){
      at(x,y,w/70,()=>{
        path('M-38 -4Q-20 2 -8 -2L6 -4L32 -1L42 -4L30 2L14 4L-10 3L-23 5L-43 3L-19 2Z',foam);
        path('M-39 7L-9 5L11 7L-22 9Z',deep);
      });
    }
    // Keel at (0,0), bow to the right. The forward fitting is the tow eye.
    function boat(x,y,s,hue,job,angle=0,mirror=false){
      at(x,y,s,()=>{
        wake(0,0,70);
        if(job==='wreck'){
          line(tar,6,1,-9,0,-28);
          path('M-2 -14L-3 -32L0 -28L2 -33L3 -15Z',plank,oak,1);
          person(-12,-9,.77,brass);
        }else if(job==='ferry'){
          for(const x of [-17,-5,7])person(x,-9,.52,x===-5?red:ink);
          for(const x of [-25,-4,17])line(oak,2.3,x,-11,x,-30);
          path('M-31 -24L-22 -35H11L24 -24Z',hue,tar,2);
          path('M-20 -34H-13L-17 -25H-25ZM0 -34H6L14 -25H3Z',cream);
          line(tar,2,-30,-24,23,-24);
        }else{
          person(-6,-9,.68,hue===red?brass:red);
          if(job==='guide'||job==='fog'){
            line(tar,2.5,13,-12,13,-40);
            if(job==='fog')lamp(13,-38,1.45);
            else path('M13 -40L-8 -35L13 -30Z',sun,ink,1.4);
          }
        }
        path('M-34 -17Q-9 -12 13 -16L34 -22L23 -5L12 0H-21L-29 -6Z',hue,tar,2.5);
        path('M-29 -9Q1 -5 29 -16L24 -7L12 -1H-21Z','#1d354568');
        path('M-33 -16Q-1 -11 32 -21L28 -16Q-2 -7 -31 -13Z',cream);
        line(tar,1.5,-25,-5,12,-5,21,-8);
        oval(25,-14,1.8,1.8,tar);
        if(job==='aid'){
          oval(-6,-11,7,7,cream,tar,1.4);oval(-6,-11,3.6,3.6,red);
          line(red,3,-6,-17,-6,-15);line(red,3,-6,-7,-6,-5);
          line(oak,3,9,-19,-1,3);line(plank,5,0,1,-3,6);
        }
      },angle,mirror);
    }
    function post(x,y,s=1){
      at(x,y,s,()=>{
        box(-4,-16,8,18,oak,tar,1.6);
        oval(0,-16,4.5,2.2,plank,tar,1.2);
        line(paper,1.5,-4,-10,4,-10);
      });
    }
    return {path,box,oval,line,at,sky,person,lamp,boat,post,wake};
  }

  function pilot(c,d,p){
    const {path,box,oval,line,sky,boat,lamp,person,post}=studio(c,p);
    sky(70,'#f3ba72',sea,'#90a58c','#527378');
    oval(118,29,19,19,'#fff2ab');
    path('M90 30H111L128 34H155L166 38H103Z','#f9d097');
    path('M0 66L16 57L46 66L60 83L75 93L58 109L24 117L0 108Z','#47656a',ink,2);
    path('M0 78L34 89L52 79L58 90L46 103L28 100L17 113H0Z',ink);
    path('M0 57L7 53L18 62L48 60L57 74L19 82L0 73Z','#788450',ink,2);
    // A striped headland light above the reef.
    path('M15 67L21 23H38L45 67Q30 73 15 67Z',cream,ink,2.3);
    path('M33 25L37 25L44 66L35 68Z','#c29870');
    path('M19 36L40 31L41 42L17 48Z',red);
    path('M25 69V58Q29 51 33 58V69Z',ink);
    box(19,14,21,12,sun,ink,2);
    line(cream,3,24,16,24,23,32,23);line(ink,2,29,14,29,24);
    path('M14 14L29 3L45 14ZM14 25H45V29H14Z',red,ink,2);
    path('M0 165L12 149L28 155L34 166L10 172H0ZM118 180L141 154L155 160L169 144L180 149V180Z',ink);
    path('M141 154L155 160L135 166ZM169 144L180 149L158 160ZM12 149L28 155L9 159Z','#788b7a');
    path('M7 142L29 148L36 157L54 159L31 160L26 151ZM126 157L143 146L152 149L165 138L146 141Z',foam);
    if(d===0){
      boat(68,142,1.1,red,'guide',-.12);boat(139,107,.85,red,'guide',-.12);
    }else if(d===1){
      path('M0 116L65 105L88 117L0 138Z',plank,ink,2);
      for(let i=0;i<5;i++)line(oak,1.6,3+13*i,117-2*i,20+13*i,133-3*i);
      person(32,118,1,red);person(51,115,.9,deep,'',true);
      boat(69,150,1,deep,'guide',0,true);boat(136,129,1,red,'guide');
    }else if(d===2){
      post(19,101,.8);
      boat(78,126,1.12,red,'guide');
      path('M20 94Q27 107 45 110',null,tar,3);
      path('M20 94Q27 107 45 110',null,paper,1.5);
    }else{
      path('M67 43Q86 19 103 41Q134 21 149 40L180 31V120Q140 99 114 111Q68 106 83 83Q48 81 67 43Z','#e6e5cbe6');
      path('M57 79H136L168 87H87ZM110 102H180V108H132Z',cream);
      path('M105 94L180 58V117Z','#ffe987bb');
      boat(90,139,1.18,red,'fog');
    }
  }

  function rescue(c,d,p){
    const {path,box,oval,line,at,sky,boat,lamp,person}=studio(c,p);
    sky(52,night,'#195c70','#335069');
    path('M0 29L42 13L61 20L91 7L122 12L154 1L180 6V20L127 30L97 23L49 33L33 26Z','#47637a');
    for(let i=0;i<19;i++)line('#aaccca80',1.3,(i*31)%197,(i*11)%54,(i*31)%197-8,(i*11)%54+13);
    function crest(x,y,s){
      at(x,y,s,()=>{
        path('M-19 12Q0 11 22 -8Q42 -25 55 -9L44 -10Q55 8 90 8L70 14L48 12L25 22Z','#167982');
        path('M-10 11Q4 8 22 -8Q46 -30 59 -6L46 -10L51 0L38 -6L32 -3L34 -10L25 -6L16 4Z',foam);
        path('M6 15L26 4L22 10L37 4L50 14L31 10Z',deep);
      });
    }
    crest(-5,67,.9);crest(103,66,1.2);crest(31,94,1);
    if(d===2){
      path('M17 83L133 34L127 102Z','#ffc95e85');
      path('M16 83L132 59L130 78Z','#ffe8a585');
    }
    boat(98,93,.99,wood,'wreck',-.23);
    crest(100,163,.9);crest(10,163,1);
    path('M0 101L35 105L50 136L27 151L0 162Z','#53606a',tar,2);
    path('M0 100L29 98L38 110L0 117Z',plank,tar,2);
    box(9,87,14,17,ink,tar,2);lamp(16,82,1.3);
    if(d===0){
      boat(57,140,1.05,red,'aid',-.16);boat(143,134,.95,red,'aid',.18,true);
    }else if(d===1){
      path('M0 112L39 102L115 146L76 162L0 130Z',oak,tar,2);
      for(let i=0;i<5;i++)line(plank,5,15+15*i,132+6*i,53+14*i,115+8*i);
      boat(67,132,1.18,red,'aid',.42);
    }else if(d===2){
      crest(55,137,1.17);lamp(16,82,1.75);
    }else{
      path('M0 117L49 116L69 133L0 150Z',plank,tar,2);
      person(14,126,1.12,brass);
      boat(133,141,1.16,red,'aid',-.12,true);
      line(tar,5,47,121,102,128);line(sun,2.5,47,121,102,128);
      oval(102,128,3,3,brass,tar,1.6);
      box(31,124,26,7,oak,tar,1.6);
      oval(44,115,12,12,brass,tar,2);oval(44,115,7,7,oak,tar,1.6);
      line(cream,2,44,105,44,124);line(cream,2,35,115,53,115);
      line(tar,3,44,115,33,103,28,103);
    }
    path('M36 168L60 162L81 167L118 156L142 163L180 148V180H0V171Z','#123e57');
    line(foam,2,40,167,60,162,79,166,116,155,133,159);
  }

  function patrol(c,d,p){
    const {path,box,oval,line,sky,lamp,person,post}=studio(c,p);
    sky(59,night,'#164b61','#415472','#283651');
    oval(135,23,14,14,paper);oval(141,18,13,13,night);
    for(const x of [61,77,95,109,158,173])oval(x,7+x%17,1,1,paper);
    for(let i=0;i<5;i++)line('#ffd57199',1.5,120+i%2*4,65+i*4,141-i,65+i*4);
    // Boardwalk narrows towards the watch post on the outer wharf.
    for(let i=0;i<5;i++)box(95+i*16,138-i*12,7,21,oak,tar,1.6);
    path('M31 145L129 70L178 81L105 155Z','#744b3d',tar,2);
    path('M32 134L127 64L178 74L105 147Z','#aa7252',tar,2);
    for(let i=1;i<=8;i++)line('#573d37',1.4,33+i*10,134-i*7.4,106+i*7.6,147-i*7.6);
    line(plank,2,36,134,127,66,174,75,104,144);
    for(let i=0;i<4;i++)post(106+i*22,146-i*22,1.18-i*.13);
    for(let i=0;i<3;i++)post(78+i*24,102-i*17,.93);
    path('M78 92Q92 91 102 76Q116 74 126 58',null,tar,2.4);
    path('M0 0H34L70 27V68L85 85V125L0 160Z','#786160',tar,2);
    path('M0 23L32 3L69 28L64 32L32 14L0 37ZM40 78L63 57L92 81L87 86L65 69Z','#ad503e',tar,2);
    box(13,39,27,32,d===3?sun:night,tar,2);
    line(tar,2,13,54,40,54);line(tar,2,26,40,26,71);
    path('M7 142V93Q23 67 41 89V137ZM56 129V98Q69 82 80 96V128Z',d===3?'#f7ad4d':night,tar,2);
    path('M0 135L64 111L139 155L162 180H0Z','#716568',tar,2);
    for(let i=0;i<4;i++)line('#473e4a',1.6,0,141+i*13,56,121+i*14,111,148+i*14);
    function guard(x,y,s,flip){
      oval(x,y,18*s,4*s,'#171e3299');person(x,y,s,'#48778c','guard',flip);
    }
    if(d===0){
      guard(147,80,.95);guard(120,103,1.15);guard(84,128,1.35);
      guard(32,151,1.62);
    }else if(d===1){
      guard(91,117,1.2);guard(122,107,1.15,true);
      guard(47,152,1.47);
      box(143,67,9,15,wood,tar,2);lamp(147,59);
    }else if(d===2){
      guard(29,150,1.48);guard(77,163,1.64);
    }else{
      path('M20 119L123 111L74 145ZM70 107L144 84L110 129Z','#fbd77a3b');
      person(21,135,1.55,red,'light');person(66,116,1.13,'#73904c','light');
      person(28,69,.8,wood,'light');guard(103,137,1.22);
    }
  }

  function ferry(c,d,p){
    const {path,box,oval,line,sky,boat,person,post,lamp}=studio(c,p);
    sky(55,'#bfd3bc','#3a9190','#8ba69e','#70958d');
    path('M0 27Q18 11 34 29Q58 10 76 30Q108 18 132 36H180V45L134 42H0Z','#ffefcf89');
    path('M0 49H110L169 54H35L0 58Z',cream);
    path('M0 82L50 78L88 109L85 180H0Z',oak,ink,2);
    path('M0 80L46 74L84 107L73 180H0Z',plank,ink,2);
    for(let i=0;i<9;i++){
      const edge=i===0?52:i===1?67:78;
      line(wood,1.6,0,89+i*12,edge,82+i*12);
    }
    box(4,47,6,68,wood,ink,1.5);box(54,47,6,57,wood,ink,1.6);
    path('M-8 25H53L70 48L-8 55Z',red,ink,2);
    path('M12 26H22L14 51L1 53ZM35 26H45L56 49L43 50Z',cream);
    line(ink,2,0,54,69,48);line(ink,2,55,27,55,11);lamp(55,14,.8);
    post(73,107,1.1);post(74,170,1.25);
    if(d===0)boat(123,80,.92,red,'ferry',-.11);
    boat(133,142,1.27,d===3?deep:red,'ferry');
    path('M62 139L112 126L122 144L69 160Z',paper,ink,2);
    for(let i=0;i<5;i++)line(wood,1.4,70+i*9,138-i*2.4,77+i*9,156-i*2.5);
    const crowd=[[19,90,red],[38,92,deep],[26,113,'#7e637c'],[50,119,wood],[16,142,red],[41,157,deep],[65,147,red]];
    function queue(indices){
      for(const i of indices){
        const [x,y,color]=crowd[i];
        oval(x,y,10,3,'#80412965');
        person(x,y,.90+(y-90)*.006,color);
      }
    }
    if(d===0){
      queue([2,5,6]);person(89,141,1.08,wood);
    }else if(d===1){
      // Hold the second group behind the shelter rail, clear of the gangway.
      path('M7 55L55 50V92L7 101Z','#663b3766');
      person(17,82,.9,red);person(42,81,.94,deep);person(29,92,1,brass);
      post(7,106,1);post(56,100,1);
      path('M7 88L56 82V91L7 97Z',wood,ink,2);
      line(sun,2,8,90,55,84);
      person(92,142,1.04,deep);person(68,153,1.18,red);
    }else if(d===2){
      queue([0,1,2,3,4,5,6]);person(87,141,1.12,wood);
    }else{
      queue([0,1,2]);
      person(41,159,1.18,deep);
      person(109,144,1.05,deep,'',true);
      path('M48 134L94 122L105 130L56 145Z',cream,ink,1.8);
      oval(60,134,5,5,'#f8ba78',ink,1.6);
      path('M64 137L69 128L91 123L98 130Z',red,ink,1.3);
      line(tar,4,50,145,102,131);line(plank,2,50,145,102,131);
      oval(52,144,2,2,paper,ink,1);oval(100,131,2,2,paper,ink,1);
    }
    path('M98 165L128 160L167 164L143 167ZM154 171L180 169L180 173Z',foam);
  }

  function exchange(c,d,p){
    const {path,box,oval,line,at,sky,person,post,wake}=studio(c,p);
    sky(64,'#f5d7a0',sea,'#9cb8a5','#6b9590');
    function ship(x,y,s,cloth){
      at(x,y,s,()=>{
        wake(0,0,96);
        line(ink,4,-6,-14,-6,-84);
        path('M-6 -84L17 -79L-6 -73Z',red,ink,1.4);
        path('M-5 -67L39 -28L5 -26Q8 -51 -5 -67Z',cream,ink,1.6);
        path('M-40 -66L-3 -66Q12 -48 -2 -28L-41 -29Q-27 -49 -40 -66Z',cloth,ink,2.1);
        path('M-32 -65H-23Q-12 -46 -22 -29H-31Q-20 -47 -32 -65Z','#fce6a9');
        line(oak,2.8,-43,-67,-1,-67);
        line(ink,1.4,-6,-74,45,-21);
        path('M-49 -25L-25 -23L-22 -17H19L49 -27L35 -5L25 0H-34L-43 -8Z',oak,ink,2.2);
        line(brass,2,-45,-20,-29,-14,15,-13,44,-21);
        for(let i=0;i<4;i++)box(-32+i*13,-11,6,5,tar);
        line(plank,1.6,-34,-3,26,-3,34,-7);
      });
    }
    if(d===2)ship(132,71,.74,red);
    else if(d===3){ship(82,79,.74,deep);ship(142,103,.87,red)}
    else ship(121,110,1.23,red);
    // A waterside store with a raised shutter, sea beyond the unloading apron.
    box(0,38,51,88,'#d2a269',ink,2);
    path('M0 11L61 38L55 47L0 26Z',red,ink,2);
    box(0,57,42,62,tar,ink,2);
    if(d===2){
      box(-4,58,45,62,wood,ink,2);
      for(let x=4;x<41;x+=9)line(oak,1.6,x,59,x,118);
      line(plank,4,1,62,37,110);line(ink,4,0,88,44,88);
      box(21,85,9,12,brass,ink,1.6);
    }else{
      path('M0 55L52 53L40 67L0 70Z',wood,ink,2);
      line(plank,2,2,60,44,58);
    }
    path('M0 115L55 102L180 143V180H0Z',plank,ink,2.5);
    for(let i=0;i<5;i++)line(wood,1.6,0,121+i*13,54,109+i*13,179,149+i*13);
    post(60,106);post(168,142);
    if(d!==2){
      path('M77 120L102 95L125 102L104 129Z',paper,ink,2);
      for(let i=0;i<4;i++)line(wood,1.4,82+i*5,115-i*5,109+i*4,124-i*5);
    }
    function crate(x,y,s,open=false){
      at(x,y,s,()=>{
        path('M0 0L-15 -6V-27L11 -30L24 -23V-4L0 0',wood,tar,2);
        path('M-15 -27L10 -31L24 -23L-1 -19Z',open?tar:paper,tar,1.6);
        path('M-1 -19L24 -23V-4L-1 0Z',plank,tar,1.6);
        line(oak,2,1,-17,21,-6);line(oak,2,2,-3,22,-20);
        line(brass,1.6,-12,-23,-12,-9,-4,-6);
        if(open){
          path('M-15 -27L-19 -44L7 -48L10 -31Z',wood,tar,2);
          for(const u of [0,11]){oval(u,-25,6,5,'#91a7a3',tar,1.7);oval(u,-25,2,2,tar)}
        }
      });
    }
    function coil(x,y,s){
      at(x,y,s,()=>{
        oval(0,0,17,13,ink,tar,2);
        for(let j=0;j<3;j++)oval(0,0,15-j*4,11-j*3,null,sun,2.6);
        line(ink,4,-5,-11,-3,-3);line(ink,4,3,3,5,11);
        path('M14 5Q18 15 27 9',null,oak,4);
        path('M14 5Q18 15 27 9',null,sun,2);
      });
    }
    if(d===0){
      crate(25,125,.85);crate(61,142,.94);crate(97,152,1.1);crate(139,163,1);
      coil(24,148,1.15);coil(55,163,1.18);
    }else if(d===1){
      crate(63,142,1);coil(98,148,.94);
    }else if(d===2){
      crate(21,140,1);crate(51,154,.95);coil(20,159,1.05);
      post(74,158,.94);post(104,123,.8);
      path('M74 146Q98 143 104 113',null,ink,4);
      path('M74 146Q98 143 104 113',null,cream,2);
    }else{
      person(37,144,1.55,deep);
      person(119,158,1.53,red,'',true);
      crate(72,159,1.15,true);coil(147,159,.83);
    }
  }

  art.register({pilot,rescue,patrol,ferry,exchange});
})(globalThis.HarborStandardArt);
