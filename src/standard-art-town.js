// Town scenes for the offline Canvas edition. All coordinates are on the 180-unit paper.
(function (art) {
  'use strict';
  const {ink:I,cream:C,sun:Y,red:R,wood:W,foam:F,sea:S,deep:D}=art.palette;
  const B='#713f2e',H='#d99047',A='#f2b479',V='#8f382a',L='#f8d58c',N='#22435b',G='#458575';
  function studio(c,p){
    const {path,box,oval,line}=p;
    const shape=(t,f,s=I,w=2)=>path(t,f,s,w);
    const rect=(x,y,w,h,f,s=I,k=2)=>box(x,y,w,h,f,s,k);
    const dot=(x,y,r,f,s=I,k=1.6)=>oval(x,y,r,r,f,s,k);
    const at=(x,y,z,fn,flip=false)=>{
      c.save();c.translate(x,y);c.scale(flip?-z:z,z);fn();c.restore();
    };
    function harbor(night=false){
      box(0,0,180,180,night?N:'#f8d28b');
      dot(139,26,16,night?C:'#fff1ad',null);
      if(night){
        for(const [x,y] of [[8,13],[48,9],[21,27],[71,20],[98,13],[116,33],[166,16],[159,40]])dot(x,y,1,C,null);
      }else{
        shape('M-5 26Q3 18 19 19Q31 4 47 18Q66 17 74 26Z M84 40Q96 30 104 34Q114 25 125 36L157 40Z',C,null);
        line(D,1.6,73,17,79,21,86,16);line(D,1.4,89,10,93,13,98,10);
      }
      shape('M0 52L21 40L49 51L67 40L85 49L113 35L147 53L173 37L183 41V90H0Z',night?'#285065':'#97b7a0',null);
      for(let i=0;i<11;i++){
        const h=[16,10,19,14,23][i%5];
        at(i*18-5,68-h,1,()=>{
          box(0,0,18,h,night?D:'#d4bd86');
          shape('M-2 1L7 -8L19 1Z',night?I:'#96705a',null);
          box(4,3,3,5,night?Y:'#567d77');box(11,3,3,5,night?Y:'#567d77');
        });
      }
      box(0,67,180,114,night?D:S);
      for(let i=0;i<26;i++){
        const x=(i*53)%179,y=70+(i*17)%95;
        line(i%3?F:L,1.2,x,y,x+4+i%12,y);
      }
    }
    function paving(y,night=false){
      box(0,y,180,180-y,night?'#52636a':'#d9aa70');
      line(I,2,0,y,180,y);
      for(let j=0;j<4;j++){
        const t=y+9+j*17;
        for(let i=0;i<5;i++){
          const x=i*44-(j%2)*21;
          line(night?'#384f59':'#af774e',1.4,x,t,x+29,t,x+33,t-6);
          line(night?'#758386':L,1,x+3,t+2,x+24,t+2);
        }
      }
    }
    function deck(y){
      rect(-2,y,185,180-y+2,H);
      for(let i=0;i<6;i++){
        const q=y+i*14;
        line(B,1.5,0,q,180,q);line(L,1,0,q+2,180,q+2);
        const x=17+(i*61)%130;
        line(B,1.2,x,q,x,q+14);dot(x+4,q+7,1,B,null);
        line(W,1,x+10,q+6,x+30,q+6);
      }
    }
    function lamp(x,y,z=1){at(x,y,z,()=>{
      oval(0,0,21,22,'#ffb6333b');oval(0,0,14,15,'#ffbd485c');
      line(I,2,0,-11,0,-15);shape('M-8 -7L0 -12L8 -7Z',H);
      shape('M-7 -6H7L5 8H-5Z',Y);box(-2,-5,4,11,C);line(I,2,-6,9,6,9);
    })}
    function bottle(x,y,z,f){at(x,y,z,()=>{
      shape('M-3 -15H3V-10L6 -7V0H-6V-7L-3 -10Z',f,I,1.6);
      box(-3,-17,6,3,W);line(C,1.5,-3,-7,-3,-3);
    })}
    // Feet are the origin. The near hand meets the prop at the supplied local coordinate.
    function person(x,y,z,coat,hat,flip=false,hand=[11,-15],walk=false){
      at(x,y,z,()=>{
        const skin=coat===W||coat===R?'#cd824e':A;
        oval(1,0,13,3,'#30271948');
        line(I,6,-4,-14,walk?-10:-5,-2,walk?-7:-2,-2);
        line(I,6,4,-14,walk?10:5,-2,walk?13:8,-2);
        shape('M-9 -11L-7 -28Q0 -35 7 -28L10 -11Z',coat);
        shape('M-8 -12L-6 -27L-1 -28L-3 -12Z','#0f32434a',null);
        line(B,2,-8,-16,8,-16);
        shape('M-7 -41Q2 -47 8 -40L8 -37L11 -34L8 -33Q7 -27 1 -28L-6 -32Z',skin);
        shape('M-8 -42Q-12 -34 -5 -29L-2 -30L-1 -39L6 -41Z',B,I,1.3);
        dot(5,-36,1.05,I,null);
        if(hat==='cap'){
          shape('M-10 -39Q-10 -53 5 -47L11 -40Z',C);line(I,3,-7,-40,11,-40);
        }else if(hat==='brim'){
          shape('M-15 -40L-8 -44L-6 -50H7L9 -44L16 -40Z',Y);
          line(R,2,-7,-44,8,-44);
        }else if(hat==='captain'){
          shape('M-12 -40L-14 -50L-6 -47L0 -54L8 -47L14 -50L10 -40Z',N);
          line(Y,2,-9,-43,9,-43);shape('M1 -30L9 -32L5 -24Z',C,I,1);
        }else{
          shape('M-9 -37L-11 -43Q-7 -51 4 -47L10 -40Z',hat);
          line(I,2,-9,-38,10,-40);
        }
        line(C,2,-5,-29,2,-26,7,-28);
        const [hx,hy]=hand;
        for(const [color,width] of [[I,8],[coat,4.6]])line(color,width,-4,-25,0,(hy-20)/2,hx,hy);
        dot(hx,hy,3.3,skin,I,1.4);
      },flip);
    }
    function basket(x,y,z=1){at(x,y,z,()=>{
      shape('M-11 -9Q0 -31 11 -9',null,B,2);
      bottle(-4,-5,.72,S);bottle(4,-6,.6,R);
      shape('M-14 -9H14L10 3H-10Z',Y);
      line(W,1.5,-11,-4,11,-4);line(W,1.3,-6,-8,-4,2,4,2,6,-8);
    })}
    function crate(x,y,z=1){at(x,y,z,()=>{
      rect(0,0,24,20,H);line(B,3,2,2,21,18);line(Y,2,3,18,21,2);
      line(B,1.5,0,4,24,4,24,16,0,16);
    })}
    function wheel(x,y){
      dot(x,y,13,H);dot(x,y,10,B);for(const [a,b] of [[9,0],[6,6],[0,9],[-6,6]])line(Y,2,x-a,y-b,x+a,y+b);
      dot(x,y,3,Y);
    }
    function roof(x,y,z){at(x,y,z,()=>{
      shape('M-6 2L13 -23H91L107 2L103 7H-4Z',R);
      shape('M77 -22L90 -22L106 2H90Z',V,null);
      for(let i=0;i<3;i++){
        const yy=-17+i*9;
        line(V,2,11-i*6,yy,94+i*5,yy);
        for(let j=0;j<6;j++)line('#e88547',1.5,15+j*13-i*3,yy-4,12+j*13-i*3,yy);
      }
      line(B,4,10,-23,92,-23);line(Y,1.6,10,-25,92,-25);
    })}
    function book(x,y,z=1,cover=R){at(x,y,z,()=>{
      shape('M-20 -15L0 -12L20 -15L24 11L0 15L-24 11Z',cover);
      shape('M-18 -17Q-6 -18 0 -13Q6 -18 18 -17L20 8Q8 7 0 12Q-9 7 -20 8Z',C,I,1.5);
      line(B,1.6,0,-13,0,11);
      shape('M-15 -11L-10 -11L-7 -7L-4 -8L-5 -4L-10 -3L-13 2L-16 1Z M6 -7L10 -6L13 -11L15 -10L17 1L12 1L10 5L7 3L9 -2Z',S,null);
      dot(-5,3,1.4,H,null);dot(4,-10,1.3,S,null);
      line(H,.9,-16,5,-11,3,-6,5,2,0,6,1);
    })}
    function skiff(x,y,z,sail,flag){at(x,y,z,()=>{
      if(sail){
        line(I,3,0,-5,0,-60);
        shape('M-3 -56L-26 -21L-3 -17Z',C);
        shape('M3 -51Q23 -43 26 -20L3 -16Z',flag);
        line(L,2,10,-43,17,-24);
      }
      shape('M-40 -14Q0 -7 40 -16L29 1Q0 8 -29 2Z',B);
      line(Y,3,-35,-10,0,-7,35,-12);
      line(F,2,-37,3,-11,5,30,4);
    })}
    return {shape,rect,dot,at,harbor,paving,deck,lamp,bottle,person,basket,crate,wheel,roof,book,skiff};
  }

  function clinic(c,d,p){
    const {shape,rect,at,harbor,paving,lamp,bottle,person,basket,wheel,roof}=studio(c,p);
    const {line,box,oval}=p;
    const night=d===0;
    harbor(night);paving(101,night);
    rect(-4,37,139,77,night?'#957560':'#edc382');
    box(0,43,133,13,'#422e3277');
    for(const x of [4,52,129])rect(x,42,6,72,B);
    roof(-4,35,1.36);
    rect(15,62,32,39,B);
    for(const y of [79,97]){
      for(let i=0;i<3;i++)bottle(21+i*10,y,.68,[F,R,Y][i]);
      line(L,2,16,y+1,45,y+1);
    }
    shape('M64 113V75A25 25 0 0 1 114 75V113Z',B);
    shape('M70 113V76A19 19 0 0 1 108 76V113Z',night?Y:I);
    rect(61,110,56,7,'#c78e59');
    if(d!==0){
      rect(69,74,d===2?19:8,36,G);
      if(d===3)rect(77,74,31,36,G);
    }
    line(I,3,134,57,155,57,155,63);
    lamp(155,74,1.08);
    if(night){
      shape('M70 114L108 114L163 182H18Z','#ffc76060',null);
      person(86,117,.99,C,'cap',true,[15,-23]);lamp(69,106,.62);
      person(43,157,1.27,R,W,false,[14,-26],true);
      person(128,170,1.32,S,'brim',true,[10,-18]);
      basket(111,165,1.05);
    }else if(d===1){
      person(94,118,.91,C,'cap',true,[13,-20]);
      person(33,154,1.1,S,'cap',false,[16,-18]);basket(51,149,.87);
      person(144,145,1.07,R,'cap',true,[13,-17]);basket(127,141,.81);
      person(85,172,1.19,H,'cap',false,[13,-18]);basket(101,165,.91);
    }else if(d===2){
      person(102,119,.86,C,'cap',false,[14,-30]);
      oval(91,158,65,6,'#4b322d55');
      person(35,163,1.11,S,'cap',false,[13,-24],true);
      person(145,163,1.11,S,'cap',true,[13,-24],true);
      oval(90,132,42,9,C,I,2);
      oval(63,123,10,9,A,I,2);
      shape('M52 124Q53 109 70 115L65 120Z',C);
      shape('M71 131L74 118Q90 114 119 126L126 132Z',R);
      line(I,6,45,136,136,136);line(Y,2,45,135,136,135);
    }else{
      line(B,5,85,139,138,125);
      person(142,158,1.2,C,'cap',false,[-8,-23],true);
      rect(17,112,79,29,H);line(B,2,18,125,95,125);
      for(let i=0;i<4;i++)bottle(31+16*i,112,1.2,[S,Y,R,G][i]);
      shape('M12 95Q21 74 36 74H80Q94 76 100 95Z',C);
      shape('M29 95L38 74H51L49 95Z M66 95L62 74H75L85 95Z',R,null);
      line(B,3,21,95,21,112);line(B,3,92,95,92,112);
      wheel(32,146);wheel(80,146);
    }
  }

  function school(c,d,p){
    const {shape,rect,at,harbor,deck,person,book,skiff}=studio(c,p);
    const {line,box,oval}=p;
    harbor(); deck(114);
    line(B,5,8,92,8,125);line(B,5,169,92,169,125);
    line(L,2,8,95,10,95);line(L,2,169,95,171,95);
    if(d===3){
      line(I,3,37,23,37,94);
      shape('M40 23Q70 25 95 46L40 46Z',R);
      person(47,93,1.04,N,'captain',false,[14,-28]);
      person(95,94,.86,Y,R,true,[10,-18]);
      person(119,95,.88,R,H,true);
      person(143,93,.84,G,'brim',true);
      book(71,76,.76);
      skiff(91,104,1.86,false);
    }else skiff(149,94,.73,true,R);
    // A fixed pier-side classroom. The two benches stay empty during the boat lesson.
    for(const x of [22,102]){
      for(const q of [x+4,x+49])rect(q,148,6,17,B);
      shape('M'+x+' 147l5 -7h54l3 7v5h-62Z',H);
      line(Y,2,x+3,146,x+58,146);
    }
    if(d===0){
      person(86,113,1.48,G,'cap',false,[20,-18]);
      at(85,113,1.23,()=>{c.rotate(-.1);book(0,0,1.6)});
      for(const [x,f,k,h] of [[20,false,S,R],[55,false,R,Y],[124,true,Y,S],[158,true,S,'brim']])
        person(x,166,.9,k,h,f,[11,-21]);
    }else if(d===1){
      rect(60,105,58,21,W);rect(55,99,68,8,Y);
      person(46,136,1.46,N,'captain',false,[22,-26]);
      person(132,136,1.46,R,'captain',true,[22,-26]);
      at(91,95,1,()=>{
        c.rotate(-.27);
        rect(-18,-5,36,10,C);line(R,4,0,-4,0,4);oval(-18,0,3,5,L,I,1.4);
      });
      person(31,170,.8,Y,G);person(149,170,.8,G,'brim',true);
    }else if(d===2){
      rect(66,111,48,27,W);
      for(let j=0;j<4;j++)rect(64+j%2*4,105-6*j,49,6,j%2?C:R,I,1.5);
      for(const [x,y,z,f,k,h] of [[34,141,.95,true,G,Y],[145,140,.93,false,H,S],[87,172,1.03,false,R,'brim']]){
        person(x,y,z,k,h,f,[9,-18],true);book(x+(f?-8:8),y-18*z,.65);
      }
    }
  }

  function tax(c,d,p){
    const {shape,rect,dot,at,harbor,person,deck,roof,skiff}=studio(c,p);
    const {line,oval}=p;
    harbor();
    rect(7,33,6,57,W);rect(62,33,6,57,W);roof(-2,32,.77);
    rect(0,72,75,17,H);line(B,3,0,78,75,78);
    if(d>1)person(27,74,.84,S,'cap',false,[13,-25]);
    for(const x of [13,57])line(B,4,x,90,x,105);
    deck(126);
    function coins(x,y,n,z=1){
      at(x,y,z,()=>{
        for(let j=0;j<n;j++){
          oval(0,-5*j,12,4.6,'#df8822',B,1.6);
          oval(0,-5*j-2,12,4,Y,B,1.3);
          line(C,1.6,-7,-5*j-3,2,-5*j-4);
        }
      });
    }
    function dish(x,closed=false){
      oval(x,159,34,7,'#66381f60');
      if(closed){
        at(x,152,1,()=>{
          shape('M-31 3L-19 -12H19L31 3Q1 15 -31 3Z',S);
          oval(0,-12,19,5,F,I,2);oval(0,-12,12,3,D);
        });
      }else{
        oval(x,151,32,11,D,I,2);oval(x,148,31,10,F,I,2);
      }
    }
    if(d===1){
      skiff(128,103,1.21,true,C);
      person(136,157,1.35,N,'captain',true,[19,-25]);
      person(40,157,1.38,S,'cap',false,[23,-25]);
      line(I,8,72,122,92,123,110,123);line(A,5,72,122,92,123,110,123);
      coins(92,117,2,.77);dish(90);coins(90,149,1);
    }else{
      if(d===0){
        skiff(42,109,.86,true,C);skiff(139,109,.86,true,R);
        for(const x of [9,170])rect(x,68,5,79,W);
        shape('M2 69L14 49H166L178 69Z',C);
        for(let i=0;i<5;i++){
          const x=14+i*34;
          shape('M'+x+' 50h15l'+(i-2)*4+' 18h-18Z',R,null);
        }
        line(B,3,2,69,178,69);
        for(let i=0;i<10;i++){
          const x=2+i*17.6;
          shape('M'+x+' 70q8.8 14 17.6 0Z',i%2?C:R,B,1.2);
        }
      }else{
        skiff(45,113,.84,true,C);
        skiff(131,110,1.22,true,R);
      }
      if(d===0){
        // The flat levy is on public display: one long counter and two identical raised samples.
        for(const x of [17,77,147])rect(x,146,13,35,B);
        rect(5,145,170,16,R);line(Y,3,6,149,174,149);line(Y,2,6,158,174,158);
        for(const x of [45,132]){
          rect(x-21,139,42,8,H);
          oval(x,138,24,6,C,I,2);
          coins(x,135,3,1.22);
        }
      }else if(d===3){
        // The two boat sizes line up with separate tiers of the tariff bench.
        shape('M4 153H87V139H175V180H4Z',W);
        line(Y,4,5,155,88,155,88,141,174,141);
        for(const x of [14,71,102,160])line(B,3,x,158,x,180);
        oval(45,152,29,6,F,I,2);oval(132,138,29,6,F,I,2);
        coins(45,151,1);coins(132,137,5);
      }else for(const x of [45,132])dish(x,true);
      if(d===2){
        for(const x of [44,130])at(x,102,1,()=>{
          shape('M-6 -15L-12 -23L9 -23L5 -15Q24 5 0 5Q-25 4 -6 -15Z',Y);
          line(B,3,-6,-15,6,-15);line(C,2,-7,-7,-8,-2);
        });
      }
    }
  }

  function fire(c,d,p){
    const {shape,rect,dot,at,harbor,paving,lamp,roof,person,crate}=studio(c,p);
    const {line,box,oval}=p;
    const night=d===3;
    harbor(night);paving(99,night);
    rect(12,47,122,58,night?'#695247':'#c98342');
    for(let i=0;i<10;i++)line(B,1,19+12*i,48,19+12*i,104);
    rect(48,58,49,47,I);
    for(const x of [50,73]){
      rect(x,60,22,43,W);
      line(B,4,x+2,62,x+20,100);line(L,1.5,x+2,65,x+19,101);
    }
    for(const x of [22,102]){
      rect(x,62,20,20,night?Y:D);
      line(B,2,x+10,62,x+10,82);line(B,2,x,72,x+20,72);
    }
    roof(7,45,1.31);
    line(I,4,7,51,138,51);
    crate(130,83);crate(151,83);crate(140,63);
    if(night){box(0,0,180,180,'#15263e40');lamp(22,85,.8)}
    function pail(x,y,z=1){
      at(x,y,z,()=>{
        shape('M-10 -10Q0 -35 10 -10',null,I,2);
        shape('M-11 -11H11L8 4H-8Z',R);
        line(Y,2,-8,-1,8,-1);oval(0,-11,11,4,F,I,1.5);
      });
    }
    if(d===0){
      for(let i=0;i<5;i++){
        const x=14+i*36,y=165-i*9;
        if(i) {
          line(I,8,x-4,y-24,x-18,y-15);
          line([N,G,W,S,N][i],4.5,x-4,y-24,x-18,y-15);
          dot(x-18,y-15,3,A);
        }
        person(x,y,1.04,[N,G,W,S,N][i],R,false,[17,-24],true);
        if(i%2===0)pail(x+17,y-8,.88);
      }
      oval(10,172,24,5,S,I,1.5);
    }else if(d===1){
      for(const [x,cap] of [[40,Y],[139,R]]){
        person(x-16,145,.97,S,cap,false,[10,-17]);
        person(x+16,145,.97,N,cap,true,[10,-17]);
        pail(x,159,1.24);
      }
    }else if(d===2){
      pail(16,106,.85);pail(37,106,.85);
      person(90,144,1.24,N,R,false,[15,-21]);
      rect(96,111,22,13,C);
      for(const [x,flip] of [[28,false],[151,true]]){
        person(x,168,1.18,G,Y,flip,[14,-24]);
        at(x+(flip?-22:22),146,1,()=>{
          c.rotate(flip?-.23:.23);
          shape('M-14 -14H9L14 -10V14H-14Z',C);
          shape('M8 -13V-7H14Z',L,I,1);
          line(H,1.6,0,-13,0,13);
          line(R,3,-11,-8,-3,-8);
        });
      }
      rect(70,118,29,12,C);line(H,2,71,124,98,124);
    }else{
      shape('M60 130L87 181H7Z M138 115L164 170L113 162Z','#ffd36b44',null);
      person(40,163,1.28,N,R,false,[17,-29],true);
      lamp(62,144,1.17);
      person(153,134,.94,N,R,true,[17,-27],true);
      lamp(137,121,.85);
      pail(158,166);pail(132,166);
    }
  }

  function ledger(c,d,p){
    const {shape,rect,dot,at,harbor,person,bottle}=studio(c,p);
    const {line,oval,box}=p;
    harbor();
    // An open counting house looking across the lane.
    rect(0,0,39,95,B);rect(147,-2,35,105,B);
    for(const x of [6,153]){
      for(let i=0;i<3;i++)rect(x+i*8,9+i*4,8,35-i*4,[G,H,R][i],I,1.4);
      rect(x-4,43,31,5,W);
      for(let i=0;i<3;i++)rect(x+3*i,55+6*i,20,6,L,I,1);
    }
    rect(38,-3,7,89,W);rect(140,-3,7,89,W);
    if(d===1){
      person(59,91,.72,G,Y);person(128,91,.74,R,H,true);
      rect(71,21,5,77,B);rect(113,21,5,77,B);
      rect(64,19,62,7,H);
      shape('M73 24H117V82Q97 89 73 82Z',C);
      line(H,2,81,26,81,79);line(H,2,106,26,106,79);
      for(let i=0;i<6;i++)line('#9d7048',1.6,77,35+i*7,113,35+i*7);
      dot(96,73,5,R,B,1.2);
    }else{
      person(89,92,1.46,G,'cap',false,[21,-10]);
      shape('M72 41Q56 54 66 75L74 69L80 45Z',B);
    }
    shape('M0 84H180V181H0Z',W);
    for(let i=0;i<5;i++){
      const y=86+20*i;
      box(0,y,180,17,i%2?'#c88145':'#d89250');
      line(B,1.3,0,y-1,180,y-1);line(L,1,0,y+1,180,y+1);
      line(W,1,6,y+6,26,y+8,33,y+7);line(W,1,132,y+9,175,y+7);
    }
    function slip(x,y,angle,z=1){
      at(x,y,z,()=>{
        c.rotate(angle);rect(-13,-18,26,36,C);
        line(H,1.5,-9,-10,9,-10);line(H,1.5,-9,-3,9,-3);
        dot(4,9,5,R,B,1);dot(3,8,2,Y,null);
      });
    }
    function open(x,y,z){
      at(x,y,z,()=>{
        shape('M-49 -28H49L57 30L0 34L-57 30Z',V);
        shape('M-44 -29Q-14 -34 0 -26Q19 -34 44 -29L50 24Q18 20 0 28Q-16 22 -50 24Z',C);
        for(const a of [-1,1])at(0,0,1,()=>{
          for(let i=0;i<5;i++)line('#cb9954',1.3,5,-17+8*i,42,-19+8*i);
          line(W,1.2,31,-26,35,20);
        },a<0);
        line(B,2,0,-25,0,28);line(R,3,-4,17,-4,36);
      });
    }
    function shut(x,y,z){
      at(x,y,z,()=>{
        c.rotate(-.13);
        rect(-36,-27,72,61,B);rect(-33,-25,69,55,L);
        rect(-36,-32,72,56,V);rect(-35,-32,10,56,B);
        rect(-20,-27,51,45,null,Y,1.5);
        rect(-37,-8,74,11,W);rect(6,-9,15,13,Y);dot(13,-3,2,B,null);
      });
    }
    if(d===0){
      open(104,119,.91);
      for(let i=0;i<4;i++)slip(25+i*2,110-i*3,-.25+i*.09,.85);
      slip(33,151,-.45);slip(66,148,.06);slip(99,153,.24);
    }else if(d===1){
      at(77,131,1,()=>{
        shape('M-45 -24H40V25H-45Z',C);
        for(let j=0;j<5;j++)line(H,1.5,-36,-17+j*8,30,-17+j*8);
        line(H,1.5,15,-20,15,22);
        for(const x of [-46,40]){
          rect(x-6,-29,12,58,L);oval(x,-29,6,3,C,B,1.4);
          line(H,2,x+2,-24,x+2,24);
        }
      });
    }else if(d===2){
      shut(58,130,1.16);slip(143,142,.16,1.02);
    }else{
      open(70,130,1.13);
      dot(99,143,7,R,B,1.4);dot(97,141,3,Y,null);
      slip(143,131,-.08,1.34);
    }
    if(d!==1){
      shape('M119 69Q111 40 134 28Q138 49 119 69Z',C);
      line(B,2,131,34,115,96);dot(120,76,4,A);
    }
    if(d===1){
      shape('M153 92Q149 68 177 50Q178 75 153 92Z',C);
      line(B,1.7,174,56,151,98);
    }
    bottle(158,100,1.03,N);
  }

  art.register({clinic,school,tax,fire,ledger});
})(HarborStandardArt);
