;(function(root){
  'use strict'
  const active=new Set()
  const clamp=n=>Math.max(0,Math.min(1,n))
  const smooth=n=>n*n*(3-2*n)
  const px=n=>n+'px'
  const mix=(a,b,t)=>a+(b-a)*t

  // DOMRect supplies the projected centre, never the dimensions of the sheet.
  function capture(el){
    if(!el?.getBoundingClientRect)throw TypeError('Expected a mounted card or slot')
    const r=el.getBoundingClientRect(),css=getComputedStyle(el)
    const m=css.transform==='none'?new DOMMatrix():new DOMMatrix(css.transform)
    const angle=Math.atan2(m.b,m.a)
    const w=parseFloat(css.width)||el.offsetWidth,h=parseFloat(css.height)||el.offsetHeight
    if(!w||!h||!r.width||!r.height)throw Error('Card or slot has no layout')
    const node=el.cloneNode(true)
    const win=el.querySelector('.window')
    const art=win&&root.HarborCardCanvas?.snapshot(win)
    // Font sizes may have been selected by a container query on the game board.
    for(const child of el.querySelectorAll('strong,.caption')){
      const copy=node.querySelector(child.tagName),text=getComputedStyle(child)
      if(copy)Object.assign(copy.style,{fontSize:text.fontSize,lineHeight:text.lineHeight})
    }
    Object.assign(node.style,{width:px(w),height:px(h),font:css.font,boxShadow:css.boxShadow,
      position:'absolute',inset:'0',margin:'0',transform:'none',translate:'none',rotate:'none',
      scale:'none',transition:'none',animation:'none',pointerEvents:'none',visibility:'visible'})
    for(const key of ['--angle','--facing'])node.style.setProperty(key,css.getPropertyValue(key))
    const scale=r.width/(Math.abs(w*Math.cos(angle))+Math.abs(h*Math.sin(angle)))
    const snap={el,node,art,x:r.left+r.width/2,y:r.top+r.height/2,w,h,angle,scale,radius:css.borderRadius}
    if(el.matches('.slots button')){
      const ref=el.closest('.slots').querySelector('.token .tarot')
      if(ref){
        const rect=ref.getBoundingClientRect(),slot=ref.closest('button').getBoundingClientRect()
        snap.x=r.left+rect.left+rect.width/2-slot.left
        snap.y=r.top+r.height/2+rect.top+rect.height/2-slot.top-slot.height/2
        snap.tokenWidth=parseFloat(getComputedStyle(ref).width)
      }
    }
    return snap
  }
  function layer(parent,style){
    const el=document.createElement('div')
    Object.assign(el.style,{position:'absolute',pointerEvents:'none',boxSizing:'border-box'},style)
    parent.append(el)
    return el
  }
  const snapshot=v=>v?.node?v:capture(v)
  function sheet(parent,s){
    const el=layer(parent,{left:px(-s.w/2),top:px(-s.h/2),width:px(s.w),height:px(s.h)})
    const copy=s.node.cloneNode(true)
    if(s.art){
      copy.querySelector('.waitingBack')?.remove()
      const face=s.art.cloneNode()
      face.className='illustration'
      face.getContext('2d').drawImage(s.art,0,0)
      copy.querySelector('.window').replaceChildren(face)
    }
    el.append(copy)
    return el
  }
  function position(el,s,x,y,k){
    el.style.transform='translate('+px(x)+','+px(y)+') rotate('+s.angle+'rad) scale('+k+')'
  }
  // A detached visual copy cannot steal a later gesture or change a new board.
  function makeOverlay(kind){
    const overlay=layer(document.body,{position:'fixed',inset:'0',zIndex:'2147483600',overflow:'hidden'})
    overlay.inert=true
    overlay.setAttribute('aria-hidden','true')
    overlay.dataset.cardMotion=kind
    return overlay
  }
  function withdraw(el){
    const s=capture(el),overlay=makeOverlay('withdraw'),paper=sheet(overlay,s)
    position(paper,s,s.x,s.y,s.scale)
    const anim=paper.animate([{translate:'0 0',opacity:1},{translate:'0 24px',opacity:0}],{duration:190,easing:'ease-in'})
    const handle={cancel(){anim.cancel();overlay.remove();active.delete(handle)}}
    active.add(handle)
    anim.onfinish=handle.cancel
  }
  function play(options){
    const {source,target,renew=false,drag=false,speed=1,reducedMotion=false,onFinish}=options
    const a=snapshot(source),b=snapshot(target)
    const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)
    const centered=!drag||dist<Math.max(9,Math.min(a.w*a.scale*.09,24))
    const travel=renew&&drag?0:Math.min(580,245+.31*dist)
    const roll=renew?Math.min(1810,1560+(drag?dist*.65:0)):0
    const duration=(travel+roll)/Math.max(.1,Number(speed)||1)
    const start=performance.now()
    let done=false,raf,overlay,resolve
    const finished=new Promise(r=>{resolve=r})
    const prev=a.el.style.visibility
    function close(commit){
      if(done)return
      done=true
      active.delete(handle)
      if(raf!==undefined)cancelAnimationFrame(raf)
      try{
        if(commit)onFinish?.()
      }finally{
        a.el.style.visibility=prev
        overlay?.remove()
        resolve(commit)
      }
    }
    const handle={finished,finish:()=>close(true),cancel:()=>close(false),duration}
    if(reducedMotion||options.skip){handle.finish();return handle}
    overlay=makeOverlay(renew?'renew':'place')
    const moving=sheet(overlay,a),face=moving.firstChild
    const controls=face.querySelectorAll('.push,.corner')
    const isCard=b.node.classList.contains('tarot')
    const fit=options.targetWidth || b.tokenWidth || (isCard?b.w*b.scale:Math.min(b.w*.58,b.h*.57,45))
    const endScale=fit/a.w
    const land=renew?Math.min(a.scale,Math.max(endScale*2.65,Math.min(a.scale*.8,155/a.w))):endScale
    // In the sheet's coordinate system the fold travels along +u. Rotate the
    // crease, not the card, when entering a berth from a diagonal direction.
    const theta=centered?Math.PI/2:Math.atan2(dy,dx)-a.angle
    const ux=Math.cos(theta),uy=Math.sin(theta)
    const radius=(Math.abs(ux)*a.w+Math.abs(uy)*a.h)/2
    const span=Math.hypot(a.w,a.h)
    const curls=[]
    let receiver,halo
    if(renew){
      const surface=layer(moving,{inset:'0',borderRadius:a.radius||'7%',overflow:'hidden'})
      const axis=layer(surface,{left:'50%',top:'50%',transform:'rotate('+theta+'rad)'})
      for(const dir of centered?[1,-1]:[1]){
        const curl=layer(axis,{top:px(-span/2),height:px(span),left:'0',transformOrigin:'left center',
          background:'linear-gradient(to right,#4d2a1b 0%,#955831 5%,#d69756 11%,#ffedb6 21%,#fffcdf 28%,#ecc281 45%,#986033 63%,#563628 72%,#311e1759 75%,transparent 100%)'})
        layer(curl,{inset:'0 32% 0 12%',opacity:'.54',
          background:'repeating-linear-gradient(45deg,transparent 0 6px,#533f2659 6px 7px,transparent 7px 12px),repeating-linear-gradient(-45deg,transparent 0 6px,#fff4bb99 6px 7px,transparent 7px 12px)'})
        curls.push({curl,dir})
      }
      // A registered copy protects the destination from being obscured by the
      // sheet above it. The actual project stays mounted and is never hidden.
      halo=layer(overlay,{left:px(b.x),top:px(b.y),borderRadius:'50%',transform:'translate(-50%,-50%)',
        background:'radial-gradient(ellipse,#ffe49edb 12%,#ffc15663 43%,transparent 70%)'})
      if(isCard){
        receiver=sheet(overlay,b)
        position(receiver,b,b.x,b.y,b.scale)
      }
    }
    function fold(p){
      // Let the first edge travel while the paper still has its original size.
      const q=.68*smooth(p)+.32*p
      const extent=radius*(centered?1:2)
      const edge=-radius+extent*q
      const far=centered?-edge:radius+1
      const point=(u,v)=>px(a.w/2+ux*u-uy*v)+' '+px(a.h/2+uy*u+ux*v)
      face.style.clipPath='polygon('+[point(edge,-span),point(far,-span),point(far,span),point(edge,span)].join(',')+')'
      const shade=Math.min(14,extent*(1-q)*.3)
      const angle=(theta*180/Math.PI+90)+'deg'
      const near=radius+edge,limit=radius+far
      face.style.maskImage='linear-gradient('+angle+',transparent '+px(near)+',black '+px(near+shade)+
        ',black '+px(limit-shade)+',transparent '+px(limit)+')'
      moving.style.opacity=String(1-smooth(clamp((p-.83)/.17)))
      const thickness=Math.min(a.w*.23,extent*(1-q)*1.15,span*.14*Math.sin(Math.PI*p)**.55)
      for(const {curl,dir} of curls){
        curl.style.width=px(thickness)
        curl.style.transform='translateX('+px(dir*edge)+') scaleX('+dir+')'
      }
      const size=fit*(2.6+.65*Math.sin(Math.PI*p))
      halo.style.width=halo.style.height=px(size)
      halo.style.opacity=String(Math.sin(Math.PI*p))
    }
    function paint(elapsed){
      const ms=clamp(elapsed/duration)*(travel+roll)
      const f=travel?smooth(clamp(ms/travel)):0
      const p=roll?clamp((ms-travel)/roll):0
      const approach=renew&&drag?smooth(clamp((p-.1)/.9)):f
      const arc=drag?0:Math.min(55,dist*.079)*Math.sin(Math.PI*f)
      // On release retain the exact pose. Advance the trailing edge toward
      // the receiver while the whole strip is drawn in through its centre.
      let x=a.x+dx*approach,y=a.y+dy*approach-arc
      let scale=mix(a.scale,land,approach)
      if(renew){
        const q=smooth(p)
        scale=mix(scale,Math.min(scale,endScale*.7),q*q*q*q)
        if(!centered){
          const follow=radius*scale*q*q
          x-=dx/dist*follow;y-=dy/dist*follow
        }
        if(p>0)fold(p)
        if(receiver)receiver.style.visibility=drag||f>.1?'visible':'hidden'
      }
      position(moving,a,x,y,scale)
      for(const el of controls)el.style.opacity=String(1-clamp((travel?f:p)*3))
    }
    let cursor=start,elapsed=0
    function tick(now){
      if(done)return
      // Do not consume the entire roll in one frame during a cold GPU start.
      const delta=Math.max(0,now-cursor)
      cursor=Math.max(cursor,now)
      elapsed+=Math.min(delta,renew?75:60)
      if(elapsed>=duration){handle.finish();return}
      paint(elapsed)
      raf=requestAnimationFrame(tick)
    }
    paint(0)
    a.el.style.visibility='hidden'
    active.add(handle)
    raf=requestAnimationFrame(tick)
    return handle
  }
  root.HarborCardMotion=Object.freeze({capture,play,withdraw,cancelAll(){for(const h of active)h.cancel()}})
})(window)
