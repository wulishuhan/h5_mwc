// Materials are drawn at the 480×270 scene resolution. No gameplay RNG or timers.
;(()=>{
 const {sin,cos,PI,round:R,abs,min,max,floor}=Math,T=2*PI
 const white='#fffcec',ink='#170e22'
 const sat=x=>max(0,min(x,1))
 const hash=i=>{const x=sin(i*127.13+73.71)*43758.545;return x-floor(x)}
 function pixel(g,x,y,w,h,c){
   g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))
 }
 function poly(g,c,p,w=0){
   g.beginPath();g.moveTo(R(p[0]),R(p[1]))
   for(let i=2;i<p.length;i+=2)g.lineTo(R(p[i]),R(p[i+1]))
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
   else{g.fillStyle=c;g.fill()}
 }
 function glow(g,x,y,r,c){
   if(r>1)window.combatInk.halo(g,x,y,r,c)
 }
 // Horizontal slices keep the flame tips sharp. The root stays planted
 // while each successive sheet drifts with the cut and curls back.
 function tongue(g,x,y,w,height,lean,seed,phase){
   const steps=max(4,R(height/2))
   const wave=phase*13+seed
   for(let j=0;j<steps;j++){
     const u=j/steps,v=1-u
     const mid=x+lean*u+sin(wave-u*6)*w*u*.79+sin(wave*1.7-u*12)*u*2
     const half=max(.6,w*v*(.85+.24*cos(u*10-wave)+.15*sin(j*3+seed)))
     const Y=y-j*2
     pixel(g,mid-half-1,Y,half*2+2,2,u>.65?'#f13a17':'#c62814')
     pixel(g,mid-half,Y,half*2,2,u>.58?'#ff6616':'#ff8c0d')
     if(u<.72)pixel(g,mid-half*.72,Y,half*1.3,2,u>.42?'#ffb913':'#ffe755')
     if(u<.41)pixel(g,mid-half*.48,Y,half*.8,2,'#ffffc9')
   }
 }
 function fire(g,o,age){
   if(age<-.09)return
   const h=o.h||0,seed=o.x*.3+o.y,dx=cos(h),dy=sin(h)
   const k=sat(age/.30),rise=sat((age+.045)*10),fade=sat((1-k)*2.7)
   g.save();g.translate(R(o.x),R(o.y))
   if(age<0){
     // The fuse runs between the three fixed impact centres.
     const d=age*42/.09
     g.save();g.rotate(h)
     poly(g,'#ce280f',[d-35,-3,d,-5,d+4,0,d,4,d-40,2])
     poly(g,'#ffe876',[d-31,0,d,-2,d+5,0,d,2])
     g.restore()
     glow(g,d*dx,d*dy,18,'#ff6b14')
     if(!rise){g.restore();return}
   }
   g.globalAlpha*=fade
   glow(g,0,-14,45,'#f2440c')
   for(let i=0;i<7;i++){
     const x=(hash(seed+i)-.5)*52,y=hash(seed-i)*9-6
     poly(g,'#581426',[x-12,y,x+1,y-4,x+13,y-1,x+5,y+3])
     pixel(g,x-5,y,11,2,'#ff6922')
   }
   // Soot drifts up behind the incandescent front.
   for(let i=0;i<8;i++){
     const u=hash(i+seed),x=(u-.5)*47+sin(i+k*4)*7,y=-10-44*k-u*13
     const s=3+u*6
     pixel(g,x-s,y,2*s,s,'#32152daf')
     pixel(g,x-s*.6,y-s*.5,s*1.35,s,'#64233592')
   }
   const lift=rise*(1-k*k)
   for(let i=-3;i<=3;i++){
     const u=hash(i+seed),w=6+u*4
     const height=(53-abs(i)*10+u*14)*lift
     tongue(g,i*8,3-u*6,w,height,dx*(7+u*8)+i*2,seed+i*5,k)
   }
   for(let i=0;i<19;i++){
     const u=hash(i*11+seed),v=hash(i+3-seed),f=(k*.96+v*.67)%1
     const x=(u-.5)*(28+f*51)+f*dx*12,y=1-f*(30+u*52)
     pixel(g,x,y,2,2+v*4,'#ff5611');pixel(g,x,y,1,2,white)
   }
   g.restore()
 }
 // A curved pressure front, with three offset wakes. Most of the travel
 // happens before the instant hit. The edge then disintegrates at the far end.
 function blade(g,len,age,c,delay){
   const flight=sat(1+age/delay),k=sat(age/.29)
   const X=len*(.04+.96*flight),s=sin(PI*flight)
   const r=(16+5*s+7*k)*(1-.28*k)
   g.save()
   g.globalAlpha=sat(1.15-1.25*k)
   const rear=X*.96
   for(let i=0;i<9;i++){
     const v=i/4-1,y=v*(r-3),x=X-v*v*17
     const n=rear*(.3+.7*hash(i))
     poly(g,i===4?c+'99':c+'56',[x-n,y*.4,x-2,y-2,x+3,y,x-2,y+2])
   }
   for(const f of [.36,.67]){
     const d=X*(f+k*.27)
     if(d<25)continue
     const pts=[]
     for(let j=-9;j<=9;j++)pts.push(d-j*j*.29,j*1.9)
     poly(g,c+'77',pts,4);poly(g,'#fff5c999',pts,1)
   }
   glow(g,X-7,0,26,c)
   for(let j=2;j>=0;j--){
     const d=X-13*j-k*13*j
     if(d<2)continue
     for(let y=-R(r);y<=R(r);y++){
       const u=y/r,half=max(0,1-u*u)
       const x=d-u*u*22,w=(j?4:11)*half*(1-.7*k)
       if(!j)pixel(g,x-w-2,y,w+4,1,'#8a3d19')
       pixel(g,x-w,y,w+1,1,j?c+'ad':c)
       if(!j)pixel(g,x-w*.44,y,w*.44+1,1,white)
     }
   }
   for(let i=0;i<13;i++){
     const y=(hash(i)-.5)*(38+k*18),x=X-8-hash(44+i)*min(X,85)
     pixel(g,x,y,2+hash(i+3)*8,1,i%2?white:c)
   }
   g.restore()
 }
 function thunder(g,len,age,c){
   if(len<2)return
   const k=sat(age/.29),step=floor(k*9)
   g.save()
   if(age<0){
     glow(g,4,0,17,c)
     window.combatInk.flare(g,4,0,10,white)
     g.restore();return
   }
   g.globalAlpha=(1-k)*(.84+.16*cos(32*k))
   const n=max(2,Math.ceil(len/12)),path=[0,0]
   for(let j=1;j<n;j++){
     const X=j*len/n,Y=(hash(j+step*31)-.5)*13
     path.push(X,Y)
     if(j%4===2){
       const side=j%8===2?1:-1
       const arm=[X,Y,X-5,Y+side*9,min(len,X+12),Y+side*7,min(len,X+19),Y+side*15]
       poly(g,'#513ffe99',arm,4);poly(g,c,arm,1.4)
     }
   }
   path.push(len,0)
   poly(g,'#5b30f556',path,13);poly(g,'#526fffaa',path,7)
   poly(g,'#57edff',path,4);poly(g,'#f5ffff',path,2)
   for(let j=2;j<n;j+=7)window.combatInk.flare(g,path[2*j],path[2*j+1],7*(1-k),white)
   g.restore()
 }

 // Attack debris is bound to the frozen weapon zones. The next warning
 // stays on top. Only the edge of a ring carries fragments.
 function material(id){
   if([3,26,35,46].includes(id))return 'silk'
   if([9,24,39,42,41,43].includes(id))return 'stone'
   if([7,16,4,11,21,29].includes(id))return 'brass'
   if([0,2,14,23,27,31,36,45,48,49].includes(id))return 'paper'
   if([6,10,20,25,33,37].includes(id))return 'petal'
   if([1,13,15,30,32,34,40].includes(id))return 'frost'
   if([22,28,38].includes(id))return 'ember'
   return 'bone'
 }
 function fragment(g,mat,x,y,s,a,c){
   g.save();g.translate(R(x),R(y));g.rotate(a)
   if(mat==='paper'||mat==='brass'){
     const w=mat==='paper'?s*.54:s
     pixel(g,-w*.5-1,-s-1,w+2,2*s+2,ink)
     pixel(g,-w*.5,-s,w,2*s,mat==='paper'?'#ffe6b2':'#ffb535')
     pixel(g,-w*.5,-s,w,2,'#ffffcb')
     pixel(g,-1,-s+2,2,s,mat==='paper'?'#b82314':ink)
     pixel(g,-w*.5,1,w,1,'#be381c')
   }else if(mat==='stone'){
     poly(g,ink,[-s,0,-s*.4,-s,s*.65,-s*.8,s,s*.5,0,s])
     poly(g,'#643c46',[-s,0,-s*.4,-s,s*.65,-s*.8,0,s*.65])
     poly(g,c,[-s,0,-s*.4,-s,s*.65,-s*.8,-s*.25,-s*.5])
   }else if(mat==='petal'){
     poly(g,c,[-s,0,0,-s*.62,s,-s*.48,s*.68,0,s,.44*s,0,.62*s])
     poly(g,'#fff1ea',[-s,0,s,-s*.4,0,0])
   }else{
     poly(g,mat==='bone'?'#d2b493':c,[-s,0,0,-s*.41,s*1.4,0,0,s*.42])
     poly(g,white,[-s,0,0,-s*.31,s,0])
   }
   g.restore()
 }
 function scar(g,z,mat,c,k,seed){
   const reach=z.w?540:z.r
   const pop=4*k*(1-k)
   g.save();g.translate(R(z.x),R(z.y))
   if(z.w)g.rotate(z.h)
   const N=z.w?35:min(38,Math.ceil(z.r/4))
   if(mat==='silk'&&z.w){
     for(const s of [-1,1]){
       const d=s*reach,gap=120*k
       for(const edge of [-1,1]){
         const pts=[d,0]
         for(let i=9;i>=0;i--){
           const u=i/10
           pts.push(s*(gap+u*(reach-gap)),edge*(1-u)*(4+sin(u*14+k*9)*19*pop))
         }
         poly(g,'#901331',pts,3);poly(g,'#ffafc5',pts,1)
       }
       fragment(g,mat,s*gap,0,12,s*.16,c)
     }
   }else if(mat==='brass'&&!z.w){
     for(let i=0;i<3;i++){
       const radius=max(1,z.r*(.87+.2*k)-i*5)
       g.beginPath();g.arc(0,0,radius,0,T)
       g.lineWidth=i?1:3;g.strokeStyle=i?c:'#fff7be';g.stroke()
     }
   }else if(z.w){
     const path=[]
     for(let i=-34;i<=34;i++)path.push(i*16,(hash(i+seed)-.5)*z.w*.81)
     poly(g,ink,path,z.w*.75);poly(g,c,path,z.w*.34);poly(g,white,path,1)
   }
   for(let i=0;i<N;i++){
     const u=hash(i+seed),v=hash(i*13+seed+11)
     const h=z.w?(i%2?1:-1)*PI/2:T*i/N
     const x=z.w?(i-N/2)*24:cos(h)*z.r,y=z.w?0:sin(h)*z.r
     const r=(5+v*19)*k
     if(mat==='stone'||mat==='bone'){
       const depth=(z.w?z.w:z.r-(z.inner||0))*(.36+u*.58)
       const dx=cos(h),dy=sin(h)
       const crack=[x,y,x-dx*depth*.5+dy*5,y-dy*depth*.5-dx*5,x-dx*depth,y-dy*depth]
       poly(g,ink,crack,4);poly(g,c,crack,1.35)
     }
     if(mat==='ember'&&i%2===0)tongue(g,x,y,5,27*(1-k),6,i,k)
     else fragment(g,mat,x+cos(h)*r+sin(i)*pop*6,y+sin(h)*r-(z.w?0:pop*18),2+u*5,h+k*(v*6-3),c)
   }
   g.restore()
 }
 function impact(g,beat,k){
   g.save()
   g.globalAlpha=sat((1-k)*1.45)
   const mat=material(beat.id)
   for(const z of beat.zones)scar(g,z,mat,beat.color,k,beat.id+2)
   g.restore()
 }
 function missile(g,b,x,y){
   const c=b.tint||'#fe5577'
   g.save();g.translate(R(x),R(y));g.rotate(b.a)
   const id=b.weaponId,mat=material(id)
   const f=b.age*19
   switch(id){
     case 0: // flaming prayer bead with a knotted tassel
       poly(g,'#fd5123',[-4,3,-19,-4,-13,1,-24,2,-4,-3])
       pixel(g,-6,-4,9,9,'#77332c');pixel(g,-5,-3,7,7,'#ffb83e');pixel(g,-2,-1,2,2,ink)
       break
     case 6:
       g.rotate(f*.3)
       poly(g,'#e65c94',[-7,-6,5,-3,8,3,-5,6])
       poly(g,'#ffdadb',[-6,-4,4,-2,-3,4]);poly(g,white,[4,-2,7,2,-4,5],1)
       break
     case 10:
       poly(g,'#5698e8',[-24,0,-6,-4,4,0,-6,4])
       poly(g,'#ceffff',[-17,0,-3,-3,4,0,-3,0])
       pixel(g,-9,-1,10,2,white);break
     case 14:
       pixel(g,-11,-5,15,10,'#ffe5bc')
       poly(g,'#694048',[-11,-5,-4,1,4,-5],1);pixel(g,-5,-1,3,3,'#b51026')
       break
     case 19:
       poly(g,'#e65b1b',[-22,-5,-7,-1,-15,-8,4,0,-12,5,-9,1,-24,4])
       poly(g,'#fff591',[-12,-2,4,0,-16,2,-6,0]);break
     case 20:
       for(const s of [-1,1]){
         poly(g,'#f63140',[-2,0,-20,s*6*sin(f),-13,s*2],2)
         fragment(g,'petal',0,s*3,6,s*.74,'#ff3b62')
       }
       pixel(g,-3,-2,5,4,'#ffcf73');break
     case 23:
       poly(g,'#edd0ac',[-14,-7,5,0,-14,8,-8,0])
       poly(g,white,[-14,-7,5,0,-8,0]);poly(g,'#d2462b',[-9,0,3,0],1);break
     case 25:
       for(let i=-2;i<=2;i++){
         const x=-11*cos(i*.41),y=11*sin(i*.41)
         poly(g,i%2?'#ff538a':'#ffcb67',[2,0,x,y],4)
         poly(g,white,[2,0,x,y],1)
       }
       break
     case 27:
       poly(g,'#19111e',[-24,sin(f)*3,-13,0,-7,0],3)
       pixel(g,-11,-2,10,4,'#b37d3b')
       poly(g,white,[-5,-4,6,0,-5,4]);pixel(g,1,-1,4,2,'#bc2334');break
     case 31:
       poly(g,'#83efff',[-23,0,-16,-3,-11,3,-6,0],2)
       pixel(g,-9,-3,12,6,'#ffc979');pixel(g,-6,-3,2,6,'#913623');break
     case 32:
       g.rotate(f*.3)
       for(let i=0;i<3;i++){g.rotate(PI/3);pixel(g,-8,-1,16,2,'#caddf4');pixel(g,4,-3,2,6,white)}
       break
     case 37:
       poly(g,'#9f6ade',[-21,0,-8,-6,4,0,-8,6])
       poly(g,white,[-11,0,-5,-4,2,0,-5,4]);pixel(g,-6,-2,4,5,ink);break
     case 38:
       poly(g,'#ff3a1f',[-17,2,-5,-5,3,-3,5,1,1,5,-5,5])
       poly(g,'#ffe78a',[-9,0,-3,-3,3,0,0,3]);break
     case 40:
       for(let i=0;i<3;i++)poly(g,i===2?white:'#76cbea',[-19+i*8,-5,-15+i*8,0,-19+i*8,5],2)
       break
     case 44:
       pixel(g,-13,-2,15,4,'#eed7ab')
       for(const s of [-1,1])for(const x of [-13,1])pixel(g,x-2,s*2-2,5,5,white)
       break
     case 45:
       pixel(g,-13,-5,3,10,'#fc5342');poly(g,'#deb981',[-10,-3,6,0,-10,3]);pixel(g,-10,-1,12,1,white)
       break
     case 48:
       pixel(g,-10,-5,12,10,'#b92922');pixel(g,-8,-4,8,8,'#ffd162')
       pixel(g,-6,-2,4,4,ink);poly(g,white,[-12,0,-20,sin(f)*2],1)
       break
     default:fragment(g,mat,-7,0,6,0,c)
   }
   g.restore()
 }
 function debris(g,p,k,c){
   const mat=material(p.artId),u=hash(p.max*1000)
   const s=(2+u*3)*(.6+.4*k)
   if(mat==='silk'){
     const x=p.x-p.vx*.09,y=p.y-p.vy*.09
     const path=[x,y,(x+p.x)*.5+sin(k*10)*4,(y+p.y)*.5+4,p.x,p.y]
     poly(g,'#ac123f',path,3);poly(g,'#ffb3be',path,1)
   }else fragment(g,mat,p.x,p.y,s,u*6+k*(u-.5)*12,c||p.c)
 }
 function meteor(g,age){
   if(age>=0){fire(g,{x:0,y:9,h:0},age);return}
   g.save()
   g.globalAlpha=sat(2+age*10)
   g.translate(-age*165,age*640+9);g.rotate(.25)
   glow(g,0,0,21,'#ff541c')
   tongue(g,0,0,10,53,3,5,age)
   tongue(g,-6,1,5,32,-4,2,age)
   fragment(g,'stone',0,0,7,age*21,'#ff6821')
   g.restore()
 }
 function relic(g,o,age){
   const {shape,r,c}=o,k=sat(age/.29),ready=age<0
   const gold='#ffd475',bone='#fff3ca',red='#c01939'
   if(shape==='ash'){
     if(!ready)fire(g,{x:0,y:8,h:0},age)
     return true
   }
   if(!['drum','nail','undertow','wedding','seal'].includes(shape))return false
   g.globalAlpha=ready?.72:1-k*k
   if(shape==='drum'){
     const lift=ready?-age*130:10*k
     for(const side of [-1,1]){
       poly(g,ink,[side*22,-34,side*6,-10-lift],5)
       poly(g,gold,[side*22,-34,side*6,-10-lift],2)
       pixel(g,side*6-3,-13-lift,6,6,bone)
     }
     pixel(g,-17,-8,34,16,ink);pixel(g,-15,-6,30,12,red)
     for(let i=-12;i<=12;i+=6)pixel(g,i,-4,2,2,gold)
     pixel(g,-16,-9,32,3,bone)
     if(!ready)for(let i=0;i<18;i++){
       const a=T*i/18,d=15+(r-15)*(1-(1-k)**5)
       const path=[]
       for(let j=-3;j<=3;j++){
         const h=a+j*.048,l=d-(j%2?0:3)
         path.push(l*cos(h),l*sin(h))
       }
       poly(g,i%2?gold:white,path,i%2?3:1)
     }
   }else if(shape==='undertow'){
     const t=ready?-age/.32:0
     for(let i=0;i<6;i++){
       const a=i*PI/3-t*1.9+k
       const path=[]
       for(let j=0;j<15;j++){
         const h=a+j*.096,d=(25+60*t+k*34)*(1-j*.041)
         path.push(d*cos(h),d*sin(h))
       }
       poly(g,'#125279',path,7);poly(g,c,path,3);poly(g,white,path.slice(0,10),1)
     }
   }else if(shape==='nail'){
     for(let i=0;i<7;i++){
       const x=(i-3)*14,y=9+cos(i*5)*5,h=ready?3:(42-abs(i-3)*5)*(1-k*k)
       poly(g,ink,[x-7,y,x,y-4,x+7,y,x,y+4])
       poly(g,c,[x-4,y,x,y-h,x+4,y])
       poly(g,white,[x-1,y,x,y-h],1)
       pixel(g,x-4,y,8,2,red)
     }
   }else if(shape==='wedding'){
     const d=ready?9+(-age)*45:r*(1-(1-k)**4)
     for(let j=0;j<8;j++){
       g.save();g.rotate(j*PI/4+k*.8)
       poly(g,'#8d0a30',[1,0,d*.65,-9,d+6,0,d*.65,9])
       poly(g,'#fa3655',[1,0,d*.65,-7,d+4,0,d*.67,3])
       poly(g,gold,[d*.55,-5,d+4,0,d*.63,3],1)
       g.restore()
     }
     if(ready){
       poly(g,red,[-10,-16,0,-23,10,-16,13,-6,-13,-6])
       pixel(g,-13,-7,26,2,gold)
     }
   }else{
     const y=ready?age*126:-k*6
     pixel(g,-6,y-14,12,23,red);pixel(g,-5,y-13,10,21,gold)
     poly(g,red,[-3,y-9,3,y-9,-2,y-4,3,y-4,-2,y+3,0,y-11],1)
     if(!ready)poly(g,white,[-16,-17,16+k*10,17],3)
   }
   return true
 }
 window.attackArt={relic,fire,blade,thunder,impact,missile,debris,meteor}
})()
