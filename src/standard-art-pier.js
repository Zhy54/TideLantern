(function(art){
  'use strict';
  const {ink:I,sea:T,deep:D,foam:F,paper:P,sun:Y,red:R,wood:W,cream:C,slate:S}=art.palette;
  const bark='#653e30', stone='#a9b4a1';
  function group(c,x,y,s,fn){
    c.save();c.translate(x,y);c.scale(s,s);fn();c.restore();
  }
  function coast(p,night=false){
    const {path,box,oval,line}=p;
    box(0,0,180,180,night?'#17324c':'#a6d9cb');
    oval(135,29,17,17,night?C:'#ffe398');
    if(night){
      oval(127,23,14,14,'#17324c');
      for(let i=1;i<=13;i++)oval(i*37%180,i*23%49,1,1,P);
    }else{
      path('M0 30Q14 20 21 23Q30 4 46 23Q57 20 67 30ZM98 39Q110 29 118 34Q132 22 147 36L180 40Z',C);
      path('M70 17q5 -2 9 4q3 -7 10 -7M91 26q4 -1 6 2q3 -5 7 -5',null,I,1.6);
    }
    path('M0 38L21 42L36 37L71 57L120 54L153 40L180 44V68H0Z',night?'#39516a':'#74a49b');
    box(0,59,180,121,night?D:T);
    box(0,59,180,9,night?'#357586':'#70bdac');
    for(let i=0;i<27;i++){
      const x=i*71%185-8,y=65+i*37%112;
      line(i%3?F:D,i%3?1.5:4,x,y,x+8+i%12,y);
    }
    for(let i=0;i<7;i++)line(night?Y:C,2,123+i%3*5,61+5*i,148-i%4*3,61+5*i);
  }
  function dock(c,d,p){
    const {path,box,oval,line}=p;
    coast(p);
    path('M0 53L25 48L65 55L109 51L133 58L180 53V72H0Z',D);
    for(const x of [12,39,135,164]){
      box(x-10,42,21,19,P,I,2);
      path('M'+(x-14)+' 44l14 -14l14 14Z',R,I,2);
      box(x-4,48,7,13,I);
    }
    box(0,60,180,7,W,I,2);
    path('M61 66V29H119V66M53 28H127',null,I,9);
    line(W,5,53,27,127,27);
    line(I,3,90,30,90,39);
    oval(90,53,4,4,I);
    path('M79 52Q83 49 83 43A7 7 0 0 1 97 43Q97 49 101 52Z',Y,I,2);
    path('M61 66H119L189 180H-9Z',bark,I,3);
    const ys=[66,73,81,91,104,120,139,161,185];
    function plank(a,b,f,wide){
      const x=wide?(a-66)*.60+29:(a-66)*.25+13;
      const y=wide?(b-66)*.60+29:(b-66)*.25+13;
      path('M'+(90-x)+' '+a+'H'+(90+x)+'L'+(90+y)+' '+b+'H'+(90-y)+'Z',f,bark,2);
      line(C,1.3,92-x,a+2,88+x,a+2);
      for(const k of [-1,1])oval(90+k*(x-4),(a+b)/2,1.5,1.4,I);
      line(bark,1,88-x/2,b-3,90+x/4,b-3);
    }
    ys.slice(1).forEach((y,i)=>plank(ys[i],y,d===0?(i%2?Y:'#e99e4d'):(i%2?'#997153':'#ad8865'),true));
    if(d===1||d===2){
      path('M87 91H130L124 99L141 101L131 108L149 116L134 122L154 134L145 139H85L94 129L79 123L97 113L86 106L101 100Z',I,bark,2);
      path('M93 134L108 120L99 111L121 110L137 132Z',D);
      line(F,2,105,126,121,126);
    }
    if(d===1){
      path('M99 81H122L147 153H101Z',bark,I,2);
      path('M99 78H122L147 146H101Z',Y,I,2);
      line(C,3,103,81,106,142);line(W,2,112,89,117,130,114,117);
    }
    if(d===3)for(let i=2;i<7;i++)plank(ys[i],ys[i+1],i%2?Y:'#efae55',false);
    for(const k of [-1,1]){
      path(k<0?'M53 66Q24 133 9 119':'M127 66Q156 133 171 119',null,I,4);
      for(const [dx,y] of [[37,81],[56,112],[80,155]]){
        const x=90+dx*k;
        box(x-6,y-33,12,37,W,I,2);oval(x,y-33,7,4,P,I,2);
        line(P,5,x-5,y-23,x+5,y-23);
      }
    }
    if(d===2){
      for(const x of [86,151])box(x,117,7,38,W,I,2);
      box(80,113,83,19,R,I,2.5);
      for(const x of [84,111,138])path('M'+x+' 130l10 -15h11l-10 15Z',C);
    }
  }
  function blocks(p,x,y){
    for(const [dx,dy] of [[0,0],[24,0],[12,-15]]){
      p.box(x+dx,y+dy,24,16,stone,I,2);
      p.line(C,3,x+dx+3,y+dy+3,x+dx+20,y+dy+3);
    }
  }
  function people(p,x,y){
    for(let i=0;i<3;i++){
      const a=x+16*i,b=y-5*(i%2);
      p.line(I,5,a-4,b,a+4,b,a+4,b-10,a-4,b-10,a-4,b);
      p.path('M'+(a-8)+' '+(b-4)+'l3 -18h10l4 18Z',[R,Y,F][i],I,2);
      p.oval(a,b-25,6,6,P,I,2);
      p.line(I,4,a-5,b-29,a+4,b-29);
    }
  }
  function tower(c,d,p){
    const {path,box,oval,line}=p;
    coast(p);
    path('M0 59L19 55L72 59L84 81L56 86L0 83Z',S,I,2);
    path('M20 67L27 23H48L55 67Z',C,I,2.5);
    path('M25 37H50L52 48H23Z',R);
    box(26,16,23,12,Y,I,2);line(I,2,37,16,37,27);
    path('M20 16L37 4L55 16ZM14 68H61V74H14Z',R,I,2);
    box(33,54,9,12,I);
    path('M0 148H180V180H0Z',W,I,3);
    line(P,3,0,153,180,153);line(bark,2,0,168,180,168);
    for(const x of [10,168])box(x-6,129,12,30,bark,I,2);
    group(c,d===3?66:93,d===3?113:138,d===3?.74:1,()=>{
      oval(0,1,68,6,D);
      if(d===1){
        path('M-44 -17L-32 -82L-8 -17M-46 -41L33 -80',null,I,10);
        line(W,5,-46,-41,33,-80);
        line(I,2,-32,-82,33,-80,33,-52,15,-33,51,-33,33,-52);
        box(14,-35,39,16,stone,I,2);line(C,2,16,-31,50,-31);
        oval(-31,-36,10,10,Y,I,3);
      }else if(d===2)people(p,-16,-11);
      else{blocks(p,-48,-31);blocks(p,0,-31)}
      path('M-68 -23L-45 -18H45L68 -26L48 0H-49Z',W,I,3);
      line(Y,3,-58,-16,-43,-11,45,-11,59,-18);
      line(F,2,-58,1,54,1);
    });
    if(d===2||d===1)blocks(p,108,149);
    if(d===3)people(p,110,164);
  }
  function merchant(c,d,p){
    const {path,box,oval,line}=p;
    coast(p,true);
    function ship(x,y,s){
      group(c,x,y,s,()=>{
        line(I,5,0,-85,0,-12);
        path('M0 -83L27 -79L0 -73ZM-52 -26L-32 -20H36L56 -31L40 -2H-34Z',R,I,2.5);
        line(Y,3,-40,-16,36,-11,49,-21);
        path('M-28 -70H24Q44 -54 28 -31Q0 -37 -30 -31Q-14 -56 -28 -70Z',P,I,2);
        path('M-11 -69H1Q16 -51 7 -35H-5Q0 -54 -11 -69Z',R);
        line(W,4,-32,-70,29,-70);
        line(F,2,-51,0,43,0);
        if(d===1){
          line(Y,3,0,-54,66,-49);
          line(C,1.6,66,-49,66,-23,54,-11,78,-11,66,-23);
          crate(55,-11);
        }
      });
    }
    function crate(x,y){
      box(x,y,22,21,W,I,2);
      line(Y,2,x+3,y+3,x+19,y+18);line(Y,2,x+19,y+3,x+3,y+18);
    }
    if(d===3)ship(145,83,.45);
    if(d===2){
      path('M0 139L126 86L121 80Z',F);
      ship(133,86,.62);
    }else ship(d===1?65:68,[100,119,0,128][d],[.9,1,0,.94][d]);
    box(0,143,180,37,bark,I,3);
    line(W,4,0,164,180,164);
    for(const x of [16,164]){
      box(x-6,114,12,42,W,I,2);
      oval(x,110,15,16,'#ffba473b');
      box(x-7,101,14,17,Y,I,2);box(x-3,104,6,11,C);
      line(I,4,x-9,100,x+9,100);
    }
    if(d===0)for(const x of [34,57,80,103,126]){
      crate(x,139);if(x===57||x===80)crate(x,117);
    }
    if(d===2){
      path('M16 123Q90 154 164 123M16 155Q90 120 164 155',null,Y,4);
    }
  }
  function breakwater(c,d,p){
    const {path,box,line,oval}=p;
    coast(p);
    path('M0 79Q18 32 56 65Q37 63 39 75Q54 89 78 79Q107 47 144 73Q125 71 132 85L180 65V115H0Z',F);
    path('M0 80Q25 42 49 63Q18 63 30 78T91 84Q105 67 126 72L114 85L180 75V116H0Z',D);
    box(0,87,180,57,S,I,3);
    box(0,83,180,13,stone,I,2);
    line(C,2,0,85,180,85);
    line(I,2,0,120,180,120);
    for(let i=0;i<4;i++){
      line(I,2,14+i*48,97,14+i*48,120);
      line(I,2,34+i*48,120,34+i*48,144);
    }
    path('M0 144H180V180H0Z','#cda771',I,2);
    path('M84 82L101 82L89 101L106 112L89 132L96 144H82L77 129L91 113L76 104Z',I);
    path('M84 105L100 113L85 131L95 143L130 159H57L85 148L80 130L95 114Z',T);
    oval(89,159,40,5,T);line(F,2,71,157,95,157);
    if(d===0){
      blocks(p,21,145);blocks(p,115,148);
      path('M37 126l17 -23l20 12l-9 11Z',P,I,2);
    }else if(d===1){
      for(const x of [40,137]){
        box(x-9,91,18,55,W,I,2);
        path('M'+(x-8)+' 104h16l-13 61h-23Z',Y,I,3);
        box(x-30,158,40,11,W,I,2);
      }
    }else if(d===2){
      for(const x of [64,120]){
        box(x-3,47,6,43,W,I,2);
        path('M'+x+' 45l27 8l-27 10Z',R,I,2);
        line(C,3,x-2,72,x+2,72);
      }
      line(I,1.5,64,75,120,75);
    }else{
      for(let i=0;i<3;i++){
        box(65+i%2*6,81+i*12,42,12,P,I,2);
        line(C,2,70+i%2*6,84+i*12,104,84+i*12);
      }
      blocks(p,123,148);
    }
  }
  function buoy(c,d,p){
    const {path,oval,line,box}=p;
    coast(p);
    path('M78 60H98L145 180H31Z',D);
    for(let i=0;i<6;i++)line(F,1.5,80-i*7,70+i*19,85-i*7,70+i*19);
    path('M180 45L153 53L137 83L145 96L132 114L160 133H180Z',S,I,2);
    path('M180 76L140 83L132 109L166 105L180 101Z',stone,I,2);
    function marker(x,y,s,color){
      group(c,x,y,s,()=>{
        oval(0,2,23,5,D,F,1.6);
        path('M-19 -11H19L12 1H-12ZM-12 -11L-6 -32H6L12 -11Z',color,I,2);
        box(-8,-22,16,6,C);
        line(I,3,0,-33,0,-43);oval(0,-45,5,5,color,I,2);
      });
    }
    if(d===3){
      for(let i=0;i<3;i++){
        marker(73-i*23,79+i*40,.45+i*.24,R);
        marker(103+i*23,79+i*40,.45+i*.24,Y);
      }
    }else if(d===0){
      marker(72,84,.55,R);marker(53,121,.84,R);marker(31,165,1.14,R);
    }else{
      marker(22,112,.81,R);
      if(d===1){
        line(I,6,84,90,84,139);
        oval(84,84,27,27,'#ffc64859');
        box(72,70,24,28,Y,I,3);box(78,75,12,18,C);
        path('M67 69L84 55L101 69Z',R,I,2);
        path('M36 126Q82 142 130 124L113 146H54Z',W,I,3);
        line(Y,3,61,141,109,141);line(F,2,41,148,126,148);
      }else{
        path('M139 98L166 75M166 98L139 75',null,I,6);
        path('M130 63H174L165 78H141Z',W,I,3);
        path('M140 63Q128 53 142 34L145 48Q155 35 151 14Q181 45 164 63Z',R,I,2);
        path('M148 62L154 42L161 62Z',Y);
      }
    }
  }
  art.register({dock,tower,merchant,breakwater,buoy});
})(typeof module==='object'&&module.exports?require('./standard-art.js'):globalThis.HarborStandardArt);
