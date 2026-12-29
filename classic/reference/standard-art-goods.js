(function(art){
  'use strict';
  const {ink,sea,deep,foam,paper,sun,red,wood,cream,slate}=art.palette;
  const umber='#633e32',honey='#d89a56',tile='#df7040',pine='#24645d',ice='#d3f5e7';
  function tools(c,{box,oval,path,line}){
    function at(x,y,s,work,flip=false){
      c.save();c.translate(x,y);c.scale(flip?-s:s,s);work();c.restore();
    }
    function bay(night=false,winter=false){
      box(0,0,180,115,night?'#254561':winter?'#aeccd0':'#8acbc5');
      oval(135,22,14,14,night?cream:'#ffe298');
      if(night)for(let i=0;i<16;i++)oval(i*13,i*i%36,0.8,0.8,cream);
      else path('M-5 21Q0 13 19 15Q31 0 46 14Q58 10 64 18L83 21ZM90 32Q101 24 115 26Q125 14 136 26Q152 21 162 32Z',cream);
      path('M0 50L37 31L66 48L105 32L136 50L169 28L190 38V79H0Z',night?'#314963':'#699b9e');
      path('M0 47L21 40L51 59L96 47L124 62L181 42V75H0Z',night?ink:'#467878');
      for(let i=0;i<12;i++){
        const x=i*16,y=54+(i*7)%11;
        box(x,y,15,16,night?deep:paper);
        path('M'+x+' '+y+'l7 -7 9 7Z',night?ink:red);
        box(x+6,y+3,3,6,night?sun:deep);
      }
      box(0,70,180,110,night?ink:sea);
      for(let i=0;i<36;i++)box(i*41%181,72+i*i%68,5+i%18,1+i%2,i%3?deep:foam);
      path('M13 30q5 -2 9 3q3 -6 9 -5M66 10q5 0 7 4q2 -4 7 -4',null,ink,1.6);
    }
    function paving(y,snow=false){
      box(0,y,180,180-y,snow?'#c7d9cb':'#d5b182');
      for(let i=0;i<5;i++){
        const a=y+i*14;
        line(snow?'#97b2b5':'#b88960',1.4,0,a,180,a);
        for(let x=i%2?11:30;x<183;x+=42)line(snow?'#97b2b5':'#b88960',1.3,x,a,x-6,a+14);
      }
      for(let i=0;i<12;i++)box(i*29%178,y+3+i*19%49,7,1.4,snow?ice:paper);
    }
    function crate(x,y,s=1){
      at(x,y,s,()=>{
        path('M0 0V-23L10 -29H40V-6L30 0Z',honey,umber,1.6);
        path('M30 0V-23L40 -29V-6Z',wood,umber,1.5);
        box(4,-19,22,15,wood,umber,1);
        line(umber,5,4,-4,26,-19);line(paper,3,4,-4,26,-19);
        line(paper,2,2,-23,30,-23,38,-28);
      });
    }
    function sack(x,y,s=1){
      at(x,y,s,()=>{
        path('M-4 -24L-8 -31L8 -32L4 -24Q13 -18 12 -3Q12 2 -10 0Q-16 -2 -11 -15Z',paper,umber,1.5);
        path('M4 -23Q8 -4 -10 -3Q-5 0 10 -2Q13 -11 4 -23',honey);
        line(red,3,-5,-24,5,-25);line(cream,3,-8,-10,-5,-17);
      });
    }
    function worker(x,y,s,coat=red,flip=false,lift=false){
      at(x,y,s,()=>{
        oval(1,0,15,2.6,'#16374055');
        line(ink,6,-4,-17,-6,-2,-2,-2);line(ink,6,3,-17,7,-3,11,-3);
        path('M-10 -14L-8 -31Q0 -39 7 -30L10 -14Z',coat,ink,1.6);
        path('M-4 -35L-6 -44L6 -45L9 -39L6 -38L6 -34Z','#efae72',umber,1);
        path('M-8 -42Q-8 -54 5 -48L11 -44L0 -43L-3 -37L-7 -38Z',ink);
        line(sun,2,-8,-43,6,-45);line(cream,2,-7,-32,4,-31);
        line(ink,7,-4,-28,3,-20,14,lift?-31:-22);
        line(coat,4,-4,-28,3,-20,13,lift?-30:-22);
        oval(15,lift?-32:-22,3,3,'#efae72');
      },flip);
    }
    function fish(x,y,s=1){
      at(x,y,s,()=>{
        path('M-20 -2Q-10 -13 10 -3L20 -9L18 3L11 0Q-9 10 -20 -2Z',foam,ink,1.6);
        path('M-18 -3Q-8 -13 12 -3L4 -4L-8 -2Z',deep);
        line(cream,2,-11,1,4,-1);oval(-12,-3,1.6,1.6,ink);
      });
    }
    function bin(x,y,s,full=true){
      at(x,y,s,()=>{
        path('M-25 -11L-18 -26H25L19 -11V0H-25Z',umber,ink,1);
        if(full){fish(1,-22,.96);fish(-3,-13,1)}
        box(-25,-11,44,11,honey,umber,1.6);
        line(wood,2,-22,-6,16,-6);box(-20,-11,4,11,umber);box(10,-11,4,11,umber);
      });
    }
    function cart(x,y,s,cargo){
      at(x,y,s,()=>{
        oval(7,0,39,3,'#153c4555');
        box(-23,-20,49,7,umber);line(umber,4,18,-15,s>1.5?36:45,s>1.5?-21:-23);
        cargo();
        box(-24,-23,52,9,wood,umber,2);line(honey,2,-22,-20,26,-20);
        for(const a of [-14,19]){
          oval(a,-9,9,9,honey,ink,3);oval(a,-9,3,3,ink);
          line(umber,1.6,a,-16,a,-2);line(umber,1.6,a-7,-9,a+7,-9);
        }
      });
    }
    return {at,bay,paving,crate,sack,worker,fish,bin,cart,box,oval,path,line};
  }
  function warehouse(c,d,p){
    const {bay,paving,box,path,line,oval,sack,crate,cart,worker}=tools(c,p);
    bay(d===3);paving(112);
    path('M5 121V51L42 23L86 42L168 47V114Z',paper,umber,2);
    path('M88 57L168 48V114L88 118Z','#b97c51');
    path('M0 57L41 15L131 20L178 51L87 60L42 27L7 63Z',red,umber,2.3);
    path('M41 15L131 20L178 51L87 60Z',tile,umber,2);
    for(let x=49;x<132;x+=12)line(red,2,x,20,x+39,51);
    line(cream,3,3,55,42,18,130,22);
    box(35,41,18,11,ink,wood,2);line(honey,2,44,41,44,51);
    box(13,62,65,58,ink,umber,4);
    box(96,65,63,51,d===2?wood:ink,umber,4);
    line(wood,5,5,58,88,58,169,52);line(umber,5,86,58,86,118);
    if(d===0){
      crate(15,116,.82);sack(60,116);sack(41,119,.8);
      crate(115,110,.85);crate(118,87,.7);
      cart(51,155,1.1,()=>{sack(-10,-22);sack(11,-22,.9)});
      worker(118,154,1.14,red,true);
    }else if(d===1){
      for(const x of [14,97]){
        for(let i=0;i<2;i++){
          const y=116-i*26;
          for(let j=0;j<2;j++)x===14?crate(x+2+j*29,y,.72):sack(x+15+j*27,y,.75);
          box(x-2,y,66,4,honey,umber,1);
        }
        box(x+29,65,5,55,honey,umber,1);
      }
      path('M80 116L56 158V135L80 98ZM92 115L114 158V135L92 98Z',wood,umber,2);
      line(paper,2,56,135,80,98);line(paper,2,92,98,114,135);
      crate(9,159,1.1);sack(136,148);sack(154,162);
    }else if(d===2){
      for(let i=0;i<6;i++)line(umber,1.4,102+i*10,65,102+i*10,115);
      line(honey,5,100,70,154,110);
      path('M4 68L85 66L104 95L-5 100Z',pine,ink,2);
      line(umber,4,98,96,98,145);line(cream,2,1,99,103,94);
      for(let i=0;i<3;i++)crate(4+i*29,140,.85);
      crate(12,116,.72);sack(53,119,.7);sack(75,117,.75);sack(97,154);sack(122,162);
    }else{
      box(0,0,180,180,'#13295780');
      for(const x of [44,128]){
        oval(x,83,33,32,'#ffb34d42');line(umber,2,x,58,x,72);
        box(x-6,70,12,15,sun,umber,2);box(x-2,72,4,10,cream);
        path('M'+(x-6)+' 86l-30 78h75l-33 -78Z','#ffc45f44');
      }
      worker(64,138,.9,tile);crate(73,119,.55);
      cart(106,160,1,()=>{crate(-21,-22,.8);sack(17,-23,.8)});
      worker(166,158,.9,wood,true);
      worker(27,163,1.1,pine);
    }
  }
  function market(c,d,p){
    const {at,bay,paving,path,box,line,oval,worker,bin,fish,cart}=tools(c,p);
    bay();paving(103);
    function stall(x,y,s,color){
      at(x,y,s,()=>{
        line(umber,4,3,0,3,-84,64,-84,64,0);
        path('M-6 -60L5 -88H63L75 -60Z',cream,umber,2);
        for(let i=0;i<7;i++){
          const a=-6+i*11.5,b=5+i*8.3;
          path('M'+a+' -60L'+b+' -88h8.3L'+(a+11.5)+' -60q-5 13 -11.5 0Z',i%2?paper:color,umber,1);
        }
        worker(29,-10,.82,deep);
        box(-1,-25,70,25,wood,umber,2);
        for(let i=0;i<6;i++)box(i*11+2,-22,8,20,honey);
        line(umber,4,-4,-25,70,-25);fish(15,-29,.8);fish(48,-29,.83);
      });
    }
    stall(9,127,1,red);
    if(d===0){
      stall(96,128,1,pine);
      worker(82,151,1.14,red,true);bin(39,158,1.15);bin(138,155,1.1);
    }else if(d===1){
      line(umber,3,84,119,160,119);line(umber,3,155,108,155,131);
      worker(88,126,.98,red,true,true);worker(119,127,.95,pine,true);worker(151,126,.95,honey,true);
      cart(126,146,.88,()=>bin(2,-20,.94));cart(43,162,.95,()=>bin(2,-20,.94,false));
    }else if(d===2){
      for(const [i,x] of [93,117,145,79,63].entries())
        worker(x,126+Math.floor(i/4)*16,1+i*.018,[red,pine,honey,deep][i%4],true,i%3===0);
      bin(28,159,.9);bin(111,147,.95);bin(150,156,.87);bin(95,164,1);
    }else{
      worker(145,122,1.31,pine,true,true);
      path('M49 126Q90 108 161 120L154 155Q104 174 54 154Z','#758b83',ink,2);
      oval(105,128,57,17,ice,ink,2);oval(105,128,49,12,sea);
      line(foam,2,72,127,93,125,117,131,139,128);
      line(umber,4,132,79,91,136);line(honey,2,131,79,90,135);
      line(paper,7,79,131,103,137);
      for(const [x,y,r] of [[75,130,5],[86,125,6],[99,132,5],[83,116,3],[106,118,3],[117,130,4]])oval(x,y,r,r,cream,foam);
    }
  }
  function grain(c,d,p){
    const {at,bay,path,box,line,oval,sack,worker}=tools(c,p);
    bay();
    function boards(x,y,s){
      at(x,y,s,()=>{
        for(let i=0;i<3;i++){
          const a=i===1?4:0;
          path('M'+a+' '+(-i*6)+'h64l10 -6v-6h-64l-10 6Z',honey,umber,1.4);
          line(paper,1.6,a+2,-i*6-5,a+63,-i*6-5);
          box(a+1,-i*6-5,8,4,wood);
        }
        for(const x of [17,53])line(ink,3,x,0,x,-18,x+9,-24);
      });
    }
    function hull(x,y,s,out=false,lumber=false){
      at(x,y,s,()=>{
        oval(0,2,62,5,deep);
        line(umber,4,-9,-18,-9,-103);line(umber,2,-56,-30,-9,-95,54,-31);
        path('M-8 -103L19 -99L-8 -93Z',red);
        path('M-6 -89Q23 -78 37 -44Q12 -41 -6 -48Z',cream,umber,1.4);
        path('M-6 -82Q15 -75 22 -62L-6 -70Z',lumber?pine:tile);
        path('M-12 -85L-47 -44L-13 -50Z',paper,umber,1.2);
        if(lumber)boards(-40,-23,1.08);
        else for(const a of [-37,-17,4,25])sack(a,-24,.84);
        path('M-66 -37Q-8 -20 67 -42L49 -8Q-1 6 -51 -7Z',wood,ink,2.6);
        path('M-58 -23Q0 -11 59 -28L51 -13Q0 2 -52 -11Z',lumber?pine:red);
        path('M-62 -35Q-7 -19 65 -40M-56 -20Q0 -9 57 -24',null,paper,2.3);
        for(const a of [-35,-12,11,34])oval(a,-14-a*a*.002,3,3,ink);
        path('M-65 0Q-32 -5 -13 0T50 -2M-48 6H8',null,foam,2);
      },out);
    }
    if(d===3){hull(43,102,.67);hull(134,117,.72,true,true)}
    else if(d===2){
      hull(54,91,.65,true);
      path('M89 90Q119 95 154 87M89 94Q135 109 181 100M114 112L158 116',null,foam,2);
    }else hull(70,124,1.04);
    path('M0 145L180 119V180H0Z',wood,umber,2);
    for(let i=0;i<5;i++)line(honey,6,0,149+i*10,180,123+i*10);
    for(const x of [6,164]){
      box(x,118-x*.12,10,33,wood,umber,2);oval(x+5,118-x*.12,5,3,paper,umber);
    }
    if(d===0){
      line(umber,7,160,123,160,15,107,26);line(umber,5,160,58,122,25);
      line(honey,2,158,119,158,14,107,25);
      oval(111,27,5,5,honey,ink,2);line(ink,2,111,29,111,53);
      sack(100,87,.92);sack(121,88,1.04);
      line(umber,2,111,51,87,78,94,89,129,89,134,78,111,51);
      line(umber,1.6,92,77,130,77);boards(21,164,1.2);
    }else if(d===1){
      path('M48 106L76 106L113 147L81 147Z',honey,umber,2);
      worker(63,122,.85,pine,false,true);sack(47,98,.85);
      worker(105,153,1.24,red,false,true);sack(87,117,1.12);
      line(ink,7,104,126,92,118,91,103);line(cream,4,104,126,92,118,91,103);
      oval(91,103,3.2,3.2,honey);
      line(cream,6,110,128,116,121);
      boards(8,167,.93);sack(144,158);
    }else if(d===2){
      boards(60,148,1.13);boards(31,165,1.13);boards(42,142,.93);
    }else boards(98,159,.85);
  }
  function coldstore(c,d,p){
    const {at,bay,paving,box,path,line,oval,worker,cart,bin}=tools(c,p);
    bay(false,true);paving(108,true);
    function cellar(x,y,s,open){
      at(x,y,s,()=>{
        path('M0 0V-75Q55 -126 110 -75V0Z',slate,ink,2);
        for(let i=0;i<8;i++){
          const y=-i*10;
          line('#9ab8ae',2,1,y,108,y);
          for(let x=i%2?5:17;x<108;x+=24)line('#9ab8ae',1.4,x,y,x,y-9);
        }
        path('M-5 -72Q54 -135 115 -72L111 -63Q56 -112 -1 -63Z',deep,ink,2);
        path('M-5 -74Q53 -139 116 -74L106 -75L101 -65L99 -80L89 -78L86 -88Q55 -112 17 -85L12 -66L8 -79Z',ice,deep,1);
        box(14,-70,82,70,ink,ice,3);box(19,-65,72,62,open?deep:'#567d84',ink,2);
        if(!open){
          for(let i=1;i<7;i++)line(ink,1,19+i*10,-65,19+i*10,-3);
          for(const y of [-54,-14])box(17,y,75,6,'#96bcba',ink,1.5);
          oval(77,-32,5,6,null,sun,2.6);
        }else{
          path('M20 -4L37 -18H87L92 -4Z','#82bdbe');
          line(foam,2,22,-64,31,-53,36,-62,42,-56,45,-64,55,-58,59,-64);
        }
      });
    }
    cellar(2,121,1.1,d!==0);
    if(d===0){
      line(sun,4,21,113,21,46,104,46,104,81);
      line(honey,4,104,81,104,103);
      path('M104 101C104 148 158 108 157 142C156 164 112 165 121 145Q127 133 147 145',null,honey,5);
      worker(127,119,1.28,red,true,true);
      line(umber,3,104,81,104,68);oval(104,69,4,4,paper,ink);
      bin(53,156,1.27);
    }else if(d===1){
      box(60,51,6,71,honey,umber,2);box(63,96,40,5,honey,umber);
      path('M65 120L104 120L151 157H85Z',ice,deep,2);
      line(deep,2,78,135,119,135);line(deep,2,88,121,112,156);
      bin(42,113,.78);bin(41,91,.78);bin(39,156,1.18);
    }else if(d===2){
      worker(120,136,1.16,red,true);
      path('M64 83L83 62H169L180 83Z',red,umber,2);
      for(let i=0;i<4;i++)path('M'+(85+i*22)+' 62h10l'+(i*6-17)+' 21h-13Z',cream);
      line(umber,4,75,83,75,143);line(umber,4,167,83,167,143);
      box(69,133,103,19,wood,umber,2);bin(98,133,1);bin(147,133,.86);
      worker(46,158,1.21,pine,false,true);
    }else{
      cellar(120,105,.55,true);
      path('M154 105L168 105L130 169H36Z','#9cb8b0');
      cart(90,151,1.08,()=>{bin(2,-23,.95);bin(2,-49,.87)});
      worker(150,151,1.05,red,true);
      bin(39,128,.83);
    }
  }
  function fuel(c,d,p){
    const {at,bay,paving,path,box,oval,line,worker,cart}=tools(c,p);
    bay(false,true);paving(110,true);
    path('M114 61L143 48L180 69V109H114Z',slate,ink,2);
    box(149,77,18,23,sun,umber,3);
    line(umber,2,158,78,158,98);line(umber,2,149,86,167,86);
    path('M140 54V32H155V58Z',red,umber,2);
    line(ice,5,121,58,143,48,181,69);
    path('M145 32C121 15 160 16 128 -4H153C174 14 145 22 151 32Z','#fff3d5cc');
    line(cream,4,138,32,157,32);
    box(9,58,114,64,umber,ink,2);
    for(let x=12;x<120;x+=13)box(x,61,9,59,'#805137');
    path('M0 65L31 29L112 32L139 64Z',wood,umber,3);
    path('M0 60L28 24Q46 20 81 27L114 28L142 60L119 57Q111 68 101 57L60 56L54 67L50 55L15 61Z',ice,slate,1.5);
    for(const x of [10,113]){
      box(x,62,10,63,honey,umber,2);
      line(wood,5,x+5,89,x===10?42:92,64);
    }
    function coal(x,y,s){
      at(x,y,s,()=>{
        path('M-38 0L-35 -11L-22 -17L-18 -23L-8 -21L0 -31L13 -27L20 -17L29 -16L39 0Z','#152e39',ink,2);
        for(const [u,v] of [[-26,-10],[-14,-16],[-10,-6],[1,-24],[7,-14],[20,-10],[27,-5]])
          path('M'+u+' '+v+'l5 -4 6 5 -7 -1 -3 4Z','#58707b');
      });
    }
    function basket(x,y,s){
      at(x,y,s,()=>{
        oval(0,1,23,4,'#47606566');
        coal(0,-24,.52);
        path('M-21 -26Q0 -19 21 -26L15 0H-15Z',honey,umber,2);
        for(const i of [-12,-6,0,6,12])line(wood,1.7,i,-22,i*.72,-2);
        path('M-18 -17Q0 -11 18 -17M-17 -9Q0 -4 17 -9',null,umber,2);
        line(paper,2,-19,-25,0,-22,19,-25);
      });
    }
    if(d===2){
      coal(51,121,.66);coal(80,123,.34);
      line(honey,4,91,118,111,68);path('M82 108L101 115L93 133Q78 133 77 124Z',slate,ink,2);
      for(const [x,y] of [[41,134],[53,141],[75,132],[40,148]])oval(x,y,4,3,ink);
    }else{
      coal(66,122,d===0?.72:1.17);
      if(d===0){
        cart(74,158,1.66,()=>{coal(1,-28,.68);box(-24,-32,52,9,honey,umber,2)});
        worker(149,147,1.12,red,true);
      }else if(d===1){
        worker(135,130,1.08,pine,true,true);
        basket(34,157,1.35);basket(92,157,.96);basket(141,157,.61);
      }else{
        worker(146,124,1,red,true);
        for(const x of [26,68,110,152])basket(x,156,.93);
      }
    }
  }
  art.register({warehouse,market,grain,coldstore,fuel});
})(globalThis.HarborStandardArt);
