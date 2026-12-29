// Quote edition. The UI owns time, state, canvas dimensions and pixel density.
(function(root){
  'use strict'
  const seasons={
    spring:[3,15,'初春','Spring','春'],
    summer:[12,30,'晴夏','Summer','夏'],
    autumn:[20,45,'雾秋','Autumn','秋'],
    winter:[24,60,'寒冬','Winter','冬']
  }
  const modes={
    normal:['常规','Regular','通常'],
    grace:['宽限期','Grace period','猶予期間'],
    endless:['自由经营','Free play','自由経営']
  }
  const labels=[
    ['今日','已过','每四日','截止'],
    ['Day','Past','Every 4 days','Last'],
    ['本日','経過','4日ごと','最終日']
  ]
  function paint(ctx,{x=0,y=0,w,h},opts={}){
    if(!(w>0&&h>0))return
    const lang=Math.max(0,['zh','en','ja'].indexOf(opts.lang))
    const season=seasons[opts.season]||seasons.summer
    const [today,past,stage,last]=labels[lang]
    const day=opts.day??opts.current??1
    const limit=opts.limit??(opts.mode==='endless'?(opts.cap??season[1]):(opts.regular??season[0]))
    const columns=limit<=12?Math.min(6,limit):limit<=32?8:12
    const rows=Math.ceil(limit/columns)
    const unit=Math.min(w/300,h/150)
    const pad=8*unit,top=31*unit
    const dx=(w-pad*2)/columns,dy=(h-top-26*unit)/rows
    const ink='#153c43',sea='#12545b',rust='#9b411e',paper='#fff8e8',mint='#bed7cc'
    ctx.save()
    try{
      ctx.translate(x,y)
      ctx.beginPath()
      ctx.rect(0,0,w,h)
      ctx.clip()
      function box(color,l,t,width,height){
        ctx.fillStyle=color
        ctx.fillRect(l,t,width,height)
      }
      function text(value,cx,cy,size,color,align='center'){
        ctx.font=root.HarborFonts?.font(lang,size,700)||'700 '+size+'px sans-serif'
        ctx.fillStyle=color
        ctx.textAlign=align
        ctx.textBaseline='middle'
        ctx.fillText(String(value),cx,cy)
      }
      box(paper,0,0,w,h)
      box(ink,0,0,w,top-4*unit)
      const mid=13*unit
      text(season[lang+2],pad,mid,Math.min(32,15*unit),paper,'left')
      text((modes[opts.mode]||modes.normal)[lang],w*.46,mid,Math.min(24,12*unit),'#ffda95')
      text(today+' '+day+' / '+limit,w-pad,mid,Math.min(30,14*unit),paper,'right')
      for(let n=1;n<=limit;n++){
        const left=pad+((n-1)%columns)*dx+unit
        const edge=top+Math.floor((n-1)/columns)*dy+unit
        const a=dx-2*unit,b=dy-2*unit
        const selected=n===day
        box(selected?sea:n<day?mint:'#f2e5cc',left,edge,a,b)
        if(n===limit){
          ctx.strokeStyle=selected?'#ffcf72':rust
          ctx.lineWidth=1.5*unit
          ctx.strokeRect(left+unit,edge+unit,a-2*unit,b-2*unit)
        }
        text(n,left+a/2,edge+b*.48,Math.min(32,16*unit,b*.68,a*.61),selected?paper:ink)
        if(n%4===0)box(selected?'#ffcf72':rust,left+a*.31,edge+b-2.8*unit,a*.38,1.7*unit)
      }
      const cy=h-13*unit,size=Math.min(21,11*unit)
      box(mint,pad,cy-4*unit,9*unit,8*unit)
      text(past,pad+12*unit,cy,size,ink,'left')
      box(rust,w*.29,cy-unit,10*unit,2*unit)
      text(stage,w*.29+14*unit,cy,size,ink,'left')
      text(last+' '+limit,w-pad,cy,size,rust,'right')
    }finally{ctx.restore()}
  }
  const api={paint}
  if(typeof module==='object'&&module.exports)module.exports=api
  else root.HarborCalendar=api
})(globalThis)
