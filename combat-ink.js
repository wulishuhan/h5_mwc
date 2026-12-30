// Draw in world space. All motion comes from the owning attack's clock.
// No random calls, per-particle timers, shadows or full-screen filter passes.
;(()=>{
 const {sin,cos,PI,min,max}=Math,tau=PI*2,hot='#fffde9',ink='#100c22'
 function path(g,c,points,w=0){
   g.beginPath();g.moveTo(points[0],points[1])
   for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
   else{g.fillStyle=c;g.fill()}
 }
 function halo(g,x,y,r,c){
   if(r<=0)return
   const f=g.createRadialGradient(x,y,0,x,y,r)
   f.addColorStop(0,c+'ac');f.addColorStop(.4,c+'43');f.addColorStop(1,c+'00')
   g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function flare(g,x,y,r,c){
   path(g,c,[x-r,y,x-1,y-1,x,y-r*.62,x+1,y-1,x+r,y,x+1,y+1,x,y+r*.62,x-1,y+1])
 }
 function arc(g,r,a,b,c,w){
   g.beginPath();g.arc(0,0,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function slash(g,x,y,d,sign,r,span,c,fade){
   g.save();g.translate(x,y);g.rotate(d);g.scale(1,sign);g.globalAlpha*=fade
   const n=32
   function ribbon(radius,width,length,offset,color){
     g.beginPath()
     for(let j=0;j<=n*2;j++){
       const u=j<=n?j/n:2-j/n,h=-offset-u*length
       const v=radius-r*.19*u*u-(j<=n?0:width*(1-u)*(.52+sin(u*PI)))
       g.lineTo(v*cos(h),v*sin(h))
     }
     g.fillStyle=color;g.fill()
   }
   ribbon(r+1,15,span,0,ink+'ba')
   g.globalCompositeOperation='lighter'
   ribbon(r+4,25,span,0,c+'3b')
   ribbon(r,10,span,0,c+'c8')
   ribbon(r,4,span*.82,0,hot)
   ribbon(r+4,1.7,span*.75,.12,c)
   ribbon(r-12,2,span*.46,.18,c+'ad')
   halo(g,r,0,21,c);flare(g,r,0,11,hot)
   for(let i=1;i<14;i++){
     const u=i/14,h=-span*u,v=r+4+sin(i*17)*7+u*4
     const X=v*cos(h),Y=v*sin(h)
     path(g,i%3?c:hot,[X,Y,X+sin(h)*6,Y-cos(h)*6,X+cos(h)*1.6,Y+sin(h)*1.6])
   }
   g.restore()
 }
 function wheel(g,r,k,c,inward){
   if(r<2)return
   g.save();g.rotate((inward?-1:1)*k*2.8)
   const width=min(12,r*.21),n=r>65?12:8,step=tau/n
   arc(g,r,0,tau,ink+'ac',width*.7)
   arc(g,r,0,tau,c+'33',width*1.6)
   arc(g,r,0,tau,c,1.4)
   arc(g,r*.84,0,tau,c+'70',1)
   for(let i=0;i<n;i++){
     g.rotate(step)
     g.beginPath();g.moveTo(r-width,0)
     g.quadraticCurveTo(r+width*1.5,r*step*.15,(r+width)*cos(step*.89),(r+width)*sin(step*.89))
     g.arc(0,0,r,step*.89,0,true)
     g.fillStyle=i%2?c:c+'ae';g.fill()
     arc(g,r+1,.02,step*.56,hot,1.5)
     if(r>42){
       const x=r*.87
       path(g,ink,[x-6,0,x,-5,x+6,0,x,5])
       path(g,c,[x-5,0,x,-3,x+5,0,x,3])
       path(g,'#9a3022',[x-3,0,x,-1.6,x+3,0,x,1.6])
       if(!(i%3))flare(g,r+2,0,7,hot)
       for(let j=1;j<=3;j++)arc(g,r-width*(.38+j*.23),step*.28,step*(.88-j*.11),c+'99',1)
     }
   }
   g.restore()
 }
 function blast(g,r,k,c,charging){
   g.save()
   if(charging){
     arc(g,r*.76,0,tau,c+'98',1)
     path(g,c,[0,-r,-3,-r*.42,0,0,3,-r*.42])
     g.restore();return
   }
   const radius=r*(1-.82*(1-k)**3)
   halo(g,0,0,radius*1.16,c)
   g.rotate(.34+k*.18)
   for(let i=0;i<11;i++){
     g.rotate(tau/11)
     const l=radius*(.82+.22*sin(i*7)),base=l*k*.88
     path(g,ink+'a1',[base,-3,l,-4,l*.68,0,l*.87,5,base,2])
     path(g,c,[base,0,l,-4,l*.72,0,l*.78,2])
     path(g,hot,[base,0,l*.9,-3,base+2,1])
     arc(g,radius,.03,.22+(i%3)*.12,i%2?c:hot,1.6)
     path(g,c,[l+7,0,l+11,1,l+9,3])
   }
   flare(g,0,0,(1-k)*r,hot)
   g.restore()
 }
 function lance(g,len,k,c,bolt,charging){
   const w=charging?1:2+7*(1-k),cy=bolt?6:1
   const points=[0,0]
   for(let x=9;x<len-6;x+=9)points.push(x,cy*sin(x*63+k*4)*cos(x*17))
   points.push(len,0)
   path(g,ink+'ac',points,w+2)
   path(g,c+'44',points,w*2.4)
   path(g,c,points,w*.76)
   path(g,hot,points,max(1,w*.26))
   if(charging)return
   for(const s of [-1,1]){
     path(g,c,[len,0,len-26,s*7,len-19,s*2,len-35,0])
     for(let j=0;j<6;j++){
       const x=len*((j*.17+k*.3)%1),y=s*(4+sin(j*8)*3+k*12)
       path(g,j%2?c:hot,[x,y,x-8-j*2,y+s*2,x-4,y+s*1.5])
     }
   }
   flare(g,len,0,10,hot)
 }
 function dart(g,x,c){
   halo(g,x,0,13,c)
   path(g,c,[x+3,0,x-6,-4,x-15,-2,x-30,0,x-13,2,x-6,4])
   path(g,hot,[x+3,0,x-6,-2,x-18,0,x-6,2])
 }
 function lane(g,r,f,c,form,hit){
   const v=g.createLinearGradient(0,-r,0,r)
   for(const [k,s] of [[0,'#fc2755a6'],[.17,'#78082d85'],[.5,'#27072584'],[.83,'#78082d85'],[1,'#fc2755a6']])v.addColorStop(k,s)
   g.fillStyle=v;g.fillRect(-540,-r,1080,r*2)
   for(const s of [-1,1]){
     g.save();g.scale(s,s)
     path(g,'#ff4667',[-540,r,540,r],1.5)
     path(g,'#ffcccc',[-540,r*(1-f),540,r*(1-f)],1)
     for(let i=-6;i<=6;i++){
       const x=85*i+f*60,y=r*.49
       if(form==='needle'){
         g.beginPath();g.moveTo(x-93,y);g.bezierCurveTo(x-72,y-14,x-58,y+13,x-32,y)
         g.lineWidth=1.4;g.strokeStyle='#ff477f';g.stroke()
         path(g,c,[x-35,y,x-31,y-2.4,x+10,y,x-31,y+2.4])
         path(g,hot,[x-31,y-2,x+10,y,x-21,y])
         path(g,ink,[x-32,y,x-30,y-1,x-25,y,x-30,y+1])
       }else if(form==='bridal'){
         path(g,'#c5143a',[x-8,r,x-6,1,x,4,x+7,1,x+8,r])
         path(g,'#ffd087',[x,r-2,x+3,9,x,6,x-3,9,x,r-2],1)
       }else{
         for(let j=0;j<3;j++)path(g,c,[x-j*7-8,y-4,x-j*7,y,x-j*7-8,y+4,x-j*7-4,y])
       }
       flare(g,x-27,r,4,hot)
     }
     g.restore()
   }
   if(hit){
     g.fillStyle=c+'85';g.fillRect(-540,-r,1080,r*2)
     path(g,hot,[-540,0,540,0],4)
   }
 }
 function lantern(g,k,c){
   g.save();g.translate(0,-10-17*k);g.rotate(sin(5*k)*.16)
   halo(g,0,0,33,c)
   for(const s of [-1,1]){
     g.save();g.scale(s,1)
     path(g,c+'ac',[5,3,13,-6,9,-6,14,-18,6,-10,7,-20,1,-9])
     path(g,ink,[0,-13,8,-10,11,-5,11,6,6,11,0,11])
     path(g,c,[0,-9,7,-8,9,-4,9,5,5,9,0,9])
     path(g,'#134258',[4,-9,6,-3,5,5,3,9,4,2])
     path(g,'#ffcf76',[0,-13,4,-15,6,-12,11,-10,1,-10])
     path(g,c,[4,11,6,18,3,15])
     g.restore()
   }
   g.fillStyle=ink;g.fillRect(-6,9,12,4)
   g.fillStyle='#ffca6c';g.fillRect(-5,10,10,1);g.fillRect(-1,12,2,8)
   path(g,hot,[0,-10,3,-3,1,8,-3,4,-2,-4])
   path(g,'#153b42',[-2,-5,2,-3,0,0,2,2,-1,5],1.2)
   flare(g,0,-15,5,hot)
   g.restore()
 }
 function bloom(g,r,k,c,icy){
   g.save()
   halo(g,0,0,r,c)
   const n=icy?6:8
   for(let j=0;j<n;j++){
     g.rotate(tau/n)
     if(icy){
       const w=r*.1
       path(g,c+'a2',[0,0,r*.65,-w,r,0,r*.58,w])
       path(g,hot,[0,0,r*.65,w*.27,r,0,r*.63,w*.68])
       path(g,c,[r*.32,0,r*.54,-w*2,r*.51,-w*.73])
       path(g,c,[r*.32,0,r*.54,w*2,r*.51,w*.73])
     }else{
       for(const s of [1,-1]){
         g.beginPath();g.moveTo(0,0)
         g.bezierCurveTo(.48*r,-.08*r*s,.52*r,.41*r*s,r,0)
         g.quadraticCurveTo(.7*r,.48*r*s,0,0)
         g.fillStyle=s>0?c+'cf':c+'7a';g.fill()
         g.strokeStyle=s>0?'#ffedcf':c;g.lineWidth=.8;g.stroke()
       }
       path(g,c,[r*.24,0,r*.48,5,r*.74,0,r*.48,-5])
       flare(g,r*.56,0,5,hot)
     }
     flare(g,r,0,4,hot)
   }
   g.restore()
 }
 function ripple(g,r,k,c){
   g.save()
   const f=g.createRadialGradient(0,0,0,0,0,r)
   f.addColorStop(0,c+'00');f.addColorStop(.68,c+'0a');f.addColorStop(.98,c+'60');f.addColorStop(1,c+'00')
   g.fillStyle=f;g.fillRect(-r,-r,r*2,r*2)
   arc(g,r,0,tau,c,1.4)
   for(let j=0;j<8;j++){
     g.rotate(PI/4)
     arc(g,r*.96,0,.61,hot,1)
     arc(g,r*.86,.18,.75,c,1)
     const x=r*.93
     path(g,ink,[x-8,0,x,-4,x+7,0,x,4])
     path(g,c,[x-6,0,x,-3,x+6,0,x,3])
     flare(g,x,0,4,hot)
     path(g,c,[r+1,4,r+4+k*8,8,r+2,7])
   }
   g.restore()
 }
 function impact(g,x,y,a,k,c,heavy){
   g.save();g.translate(x,y);g.rotate(a)
   g.globalCompositeOperation='lighter'
   const r=heavy?39:24
   halo(g,0,0,r*(1-k),c)
   for(let i=0;i<(heavy?11:6);i++){
     const h=sin(i*17)*1.18,u=cos(h),v=sin(h)
     const l=r*(.74+sin(i*11)*.32),d=(1-(1-k)**3)*l,b=d-l*(1-k)*.46
     path(g,i%3?c:hot,[u*b,v*b,u*d-v*1.6,v*d+u*1.6,u*d+u*5,v*d+v*5])
   }
   g.restore()
 }
 function tide(g,r,k,c,inward){
   g.save()
   g.rotate(k*(inward?-1:1)*1.7)
   arc(g,r,0,tau,c+'55',min(9,r*.18))
   arc(g,r,0,tau,c,1.5)
   const n=r<52?4:8
   for(let i=0;i<n;i++){
     g.rotate(tau/n)
     g.save();g.scale(r/100,r/100)
     g.beginPath();g.moveTo(96,-29)
     g.quadraticCurveTo(100,-10,111,-7)
     g.bezierCurveTo(122,0,114,13,106,9)
     g.quadraticCurveTo(114,1,105,3)
     g.quadraticCurveTo(95,5,92,28)
     g.quadraticCurveTo(85,10,96,-29)
     g.fillStyle=c+'99';g.fill();g.strokeStyle=hot;g.lineWidth=1.5;g.stroke()
     arc(g,86,.04,.51,c,2);arc(g,82,-.15,.26,c+'89',1)
     flare(g,117,-11,4,hot);flare(g,102,21,3,c)
     g.restore()
   }
   g.restore()
 }
 function wisp(g,x,c,k){
   g.save();g.translate(x,0)
   halo(g,0,0,17,c)
   for(const s of [1,-1]){
     g.scale(1,-1)
     const h=4+3*sin(k*22+s*2)
     g.beginPath();g.moveTo(4,0)
     g.quadraticCurveTo(0,7,-10,h)
     g.quadraticCurveTo(-14,h-2,-24,h+2)
     g.quadraticCurveTo(-18,h-2,-14,0)
     g.lineTo(-30,-h*.6);g.quadraticCurveTo(-16,-6,4,0)
     g.fillStyle=c+'ae';g.fill()
   }
   path(g,hot,[3,0,-2,-3,-14,-1,-8,0,-12,2,-2,3])
   g.restore()
 }
 window.combatInk={tide,wisp,lantern,bloom,ripple,impact,slash,wheel,blast,lance,dart,lane,halo,flare}
})()