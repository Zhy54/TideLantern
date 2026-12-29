(function(root){
  'use strict';
  const scenes=new Map();
  const palette=Object.freeze({ink:'#153c45',sea:'#238487',deep:'#135967',foam:'#a9dfc9',
    paper:'#f4dfac',sun:'#ffca62',red:'#b74732',wood:'#a46339',cream:'#fff1c7',slate:'#62787a'});
  function pens(c){
    function paint(shape,fill,stroke,width=1){
      if(fill){c.fillStyle=fill;c.fill(shape)}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(shape)}
    }
    return {palette,
      path(svg,...style){paint(new Path2D(svg),...style)},
      box(x,y,w,h,...style){const s=new Path2D();s.rect(x,y,w,h);paint(s,...style)},
      oval(x,y,rx,ry,...style){const s=new Path2D();s.ellipse(x,y,rx,ry,0,0,2*Math.PI);paint(s,...style)},
      line(color,width,x,y,...points){
        c.beginPath();c.moveTo(x,y);
        for(let n=0;n<points.length;n+=2)c.lineTo(points[n],points[n+1]);
        c.strokeStyle=color;c.lineWidth=width;c.stroke();
      }
    };
  }
  function register(table){
    for(const [id,fn] of Object.entries(table)){
      if(scenes.has(id)||typeof fn!=='function')throw new Error('Invalid standard scene '+id);
      scenes.set(id,fn);
    }
  }
  function draw(c,id,face,kind){
    const scene=scenes.get(id);
    if(!scene)return false;
    const d=Number(face)||0;
    c.save();
    try{
      c.beginPath();c.rect(0,0,180,180);c.clip();
      c.lineCap=c.lineJoin='round';
      c.fillStyle=palette.paper;c.fillRect(0,0,180,180);
      c.save();
      try{scene(c,[1,2,3].includes(d)?d:0,pens(c))}finally{c.restore()}
      // Fine, stationary flecks in the paper. No random state or texture files.
      for(let i=0;i<2;i++){
        c.fillStyle=i?'#fff2ba29':'#4f38251a';
        let n=791+i;
        for(let j=0;j<340;j++){
          n=n*16807%2147483647;
          c.fillRect(n%180,(n>>>10)%180,1+n%3,.7);
        }
      }
    }finally{c.restore()}
    return true;
  }
  const api=Object.freeze({draw,register,palette,ids:()=>Array.from(scenes.keys())});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.HarborStandardArt=api;
})(globalThis);
