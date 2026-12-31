'use strict'

window.createStrikeZones=function({g,px,arc,white}){
 const {PI,sin,cos,abs,hypot,max}=Math,TAU=2*PI
 // Each danger zone is frozen at wind-up. Its exact geometry also draws the tell.
 function signatureZones(realm,a,p){
  if(realm.design)return realm.design.strike(a,p)
  const disk=(x,y,r,inner=0)=>({x,y,r,inner})
  const lane=(h,w,x=p.x,y=p.y)=>({h,w,x,y})
  const cross=h=>[lane(h,14),lane(h+PI/2,14)]
  switch(realm.pattern){
    case 'quake':return [disk(a.x,a.y,109)]
    case 'ice':return [lane(PI/2,29)]
    case 'forge':return [-76,0,76].map(dx=>disk(p.x+dx,p.y,33))
    case 'wind':return cross(PI/4)
    case 'sand':return [disk(a.x,a.y,188,48)]
    case 'river':return [lane(0,34)]
    case 'mirror':return [disk(p.x,p.y,45),disk(480-p.x,303-p.y,45)]
    case 'bell':return cross(0)
    case 'eclipse':return [...cross(0),...cross(PI/4)]
    case 'storm':return [-79,0,79].map(dx=>lane(PI/2,19,p.x+dx))
    case 'dragon':return [disk(a.x,a.y,62),disk(a.x,a.y,228,110)]
  }
 }
 function marked(z,p){
  const x=p.x-z.x,y=p.y-z.y
  if(z.w)return abs(x*sin(z.h)-y*cos(z.h))<=z.w
  const d=hypot(x,y)
  return d>=z.inner&&d<=z.r
 }
 function drawMarks(zones,k,c,fill){
  for(const z of zones){
    const {x,y,h,w,r,inner}=z
    if(w){
      g.save();g.translate(x,y);g.rotate(h)
      px(-500,-w,1000,2*w,fill)
      for(const d of [-1,1]){
        px(-500,d*w,1000,2,c)
        px(-500,d*w*(1-k),1000,1,white)
      }
      g.restore()
    }else{
      g.beginPath();g.arc(x,y,r,0,TAU)
      if(inner){g.moveTo(x+inner,y);g.arc(x,y,inner,0,TAU)}
      g.fillStyle=fill;g.fill('evenodd')
      if(inner)arc(x,y,inner,0,TAU,c,2)
      arc(x,y,r,0,TAU,c,2)
      arc(x,y,max(1,r-(r-inner)*k),0,TAU,white)
    }
  }
 }
 // Repaint only the locked outline above dense player effects.
 function dangerEdge(a){
   const m=a.strike
   if(a.taboo||a.shift||a.fury||!a.hp||m?.hit)return
   const zones=m?m.zones:a.wind&&a.weaponMove?.beat.zones
   const k=m?m.age/m.wind:a.wind
   if(!(k>=.72&&k<=1))return
   const color=m?.intercept&&m.cue?'#67f6ed':'#ffe4a0'
   if(m?.kind==='F'){
     arc(m.safe.x,m.safe.y,m.radius,0,TAU,'#67f6ed')
   }else if(zones){
     for(const z of zones){
       if(z.w){
         g.save();g.translate(z.x,z.y);g.rotate(z.h)
         for(const d of [-1,1])px(-500,d*z.w,1000,1,color)
         g.restore()
       }else{
         if(z.inner)arc(z.x,z.y,z.inner,0,TAU,color)
         arc(z.x,z.y,z.r,0,TAU,color)
       }
     }
   }else if(m?.kind==='J')arc(m.X,m.Y,52,0,TAU,color)
 }
 return {signatureZones,marked,drawMarks,dangerEdge}
}
