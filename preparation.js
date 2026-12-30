// Shared illustrated side of the two preparation screens, in 480 × 270 coordinates.
;(()=>{
 const {sin,cos,round,PI}=Math
 const left=87,scale=.89
 window.prepX=x=>(x-left)/scale
 window.prepFrame=function(g,t,{text,title,subtitle,weapon,boss,group,stage=0,design,formArt,accent},content){
   const c=accent||'#ffd38c',ink='#091628'
   function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(round(x),round(y),w,h)}
   function wash(x,y,w,h,colors){
     const grad=g.createLinearGradient(0,y,0,y+h)
     colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color))
     rect(x,y,w,h,grad)
   }
   function disc(x,y,r,color){
     for(let j=-r;j<=r;j++){
       const w=round(Math.sqrt(r*r-j*j))
       rect(x-w,y+j,w*2+1,1,color)
     }
   }
   g.save()
   rect(9,12,462,248,'#030916b0')
   wash(11,13,458,244,['#172b40','#0a182b','#0b1728'])
   g.save();g.translate(13,15)
   g.beginPath();g.rect(0,0,121,240);g.clip()
   wash(0,0,121,240,['#122039','#304663','#172839',ink])
   const haze=g.createRadialGradient(60,83,5,60,83,83)
   haze.addColorStop(0,c+'db');haze.addColorStop(1,c+'00')
   rect(0,0,121,180,haze)
   disc(61,78,36,c);disc(61,78,32,'#fff6d843')
   for(let j=0;j<21;j++){
     const x=(j*63+t*(2+j%4))%181-53,y=38+(j*17)%75
     rect(x,y,28+j%23,1+j%2,'#fff8dc55');rect(x+12,y-2,14,1,'#fff8dc33')
   }
   for(let layer=0;layer<3;layer++){
     for(let x=0;x<121;x+=2){
       const y=98+layer*18+sin(x*.08+layer*8)*11+sin(x*.17)*5+cos(x*.74)*2
       rect(x,y,2,90,['#415574','#293854','#15263b'][layer])
     }
   }
   // Tiered rooftops recede into the mountain mist.
   for(const [x,y,s] of [[106,90,1],[12,111,.8]]){
     g.save();g.translate(x,y);g.scale(s,s)
     rect(0,-16,1,20,ink)
     for(let j=0;j<4;j++){
       rect(-6-j,0,13+2*j,12,ink)
       for(let n=-1;n<=1;n++)rect(n*4,6,2,3,c)
       for(let k=0;k<6;k++)rect(-k*2-j,-3+k,4*k+j*2+1,2,ink)
       for(const d of [-1,1])rect(d*(12+j)-2,0,4,2,ink)
       g.translate(0,11)
     }
     g.restore()
   }
   for(let i=0;i<25;i++){
     const x=(i*37+sin(i+t)*4+135)%123,y=175-(i*19+t*8)%147
     rect(x,y,1+i%2,1+i%2,c)
   }
   // Gilded summoning circle, stone dais and reflection.
   for(let j=0;j<12;j++){
     const a=j*PI/6+t*.14
     g.beginPath();g.arc(61,108,49,a,a+.43);g.lineWidth=.7;g.strokeStyle=c+'9c';g.stroke()
     rect(60+49*cos(a),107+49*sin(a),2,2,c)
   }
   rect(0,164,121,78,ink)
   for(let i=0;i<10;i++)rect(2+(i*17)%44,165+i*2,85-i*6,1,'#304359')
   for(let i=0;i<3;i++){
     const w=42+i*6
     rect(61-w,157+i*6,w*2,6,'#0c1929')
     rect(61-w,157+i*6,w*2,1,i?'#495570':c)
   }
   function actor(x,y,k,kind,role){
     g.save();g.translate(x,y);g.scale(k,k)
     const a={kind,formArt,design,x:0,y:0,stage,role,angle:kind==='hero'?0:PI/2,elite:role==='c',walk:0,wind:0,hit:0}
     if(kind==='minion'){
       if(role==='c')window.drawMinion(g,a,t)
       else window.drawRaider(g,a,t)
     }else window.drawFighter(g,a,t)
     g.restore()
   }
   if(boss)actor(61,149,1.83,'boss')
   else if(group!=null){
     if(group.count>1)actor(27,146,1.5,'minion',group.id===0?'h':group.id===2?'c':'i')
     if(group.count>2)actor(94,145,1.45,'minion',group.id===0?'m':group.id===2?'c':'i')
     actor(61,157,2.45,'minion',group.id===2?'c':'i')
   }else{
     actor(52,156,3,'hero')
     g.save();g.translate(61,130);g.scale(1.45,1.45)
     const trophy=weapon?.startsWith('boss')&&window.bossArms[+weapon.slice(4)]
     if(trophy?.form)window.drawGun(g,trophy.form,0,0,-.26,t,trophy.color)
     else if(['rifle','storm','crossbow'].includes(weapon))window.drawGun(g,weapon,0,0,-.26,t)
     else if(weapon&&weapon!=='sunblade'){
       // Use the item's own silhouette for fans, polearms and boss trophies.
       g.translate(12,-10);g.scale(1.65,1.65)
       window.drawDrop(g,0,12,weapon,t)
     }else{
       g.rotate(-.88+sin(t*2)*.025)
       rect(-5,-1,12,3,'#652d26');rect(5,-4,2,9,'#ffcb79')
       rect(7,-2,33,4,c);rect(7,-2,33,1,'#fff9eb')
       for(let i=0;i<5;i++)rect(40+i,-2,1,4-Math.floor(i*.7),c)
     }
     g.restore()
   }
   for(let i=0;i<12;i++){
     const x=(i*51+t*7)%130-5,y=175-(i*19+t*11)%111
     rect(x,y,3,1.5,c);rect(x+2,y-1,1.5,1,c)
   }
   g.restore()
   rect(134,15,1,240,'#987652')
   for(const d of [0,1]){
     rect(11,13+d*243,458,1,'#9b794b')
     for(const x of [11,467]){
       rect(x,13+d*233,2,11,'#f6cd81');rect(x===11?11:456,13+d*243,13,1,'#f6cd81')
     }
   }
   text(title,74,210,13,c)
   text(subtitle,74,232,8.5,'#d9e6ee')
   g.translate(left,0);g.scale(scale,1)
   content()
   g.restore()
 }
})()
