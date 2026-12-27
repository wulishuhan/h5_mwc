// Static chapter map, baked once on first use.
;(()=>{
 const W=1440,H=810,{round:R,floor:F,cos:C,sin:S,abs:A,hypot:D,PI}=Math
 const markers=window.mapGates=[[77,72],[217,66],[385,71],[59,137],[221,130],[407,136],[104,200],[268,197],[413,201]]
 const gates=markers.map(([x,y])=>[x*3,y*3])
 const nodes=[...gates,[530,495],[754,360],[876,525],[645,516],[356,292],[922,237],[539,644],[1054,629],[362,548],[983,397],[842,432],[646,326]]
 const links=[[0,1],[0,13],[13,3],[13,4],[1,20],[20,4],[20,10],[10,19],[10,14],[2,14],[14,1],[2,5],[14,18],[18,19],[18,5],[19,11],[19,4],[4,12],[4,9],[12,9],[12,11],[3,17],[17,9],[17,6],[6,15],[15,12],[15,7],[7,11],[7,16],[16,11],[16,8],[8,5],[3,0]]
 let seed=2165,g
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const choice=a=>a[F(rand()*a.length)]
 const mask=new Uint8Array(W*H),road=new Uint8Array(W*H),objects=[]
 const channel=y=>422+27*S(y/91)+12*C(y/34)
 const rift=y=>1025+44*S(y/142)+8*S(y/15)
 const town=(x,y)=>((x-694)/212)**2+((y-452)/119)**2<1
 const zone=(x,y)=>x<channel(y)?y<300?0:y<589?3:6:x<rift(y)?y<250?1:y<605?4:7:y<302?2:y<562?5:8
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=x+y*W
   if(A(x-channel(y))<27+6*S(y/17))mask[i]=1
   if(A(x-rift(y))<18+4*C(y/12))mask[i]=2
 }
 function disk(x,y,r,val){
   for(let j=-r;j<=r;j++){
     const v=F(Math.sqrt(r*r-j*j)),i=x+(y+j)*W
     road.fill(val,i-v,i+v+1)
   }
 }
 links.forEach(([a,b],k)=>{
   const [x,y]=nodes[a],[X,Y]=nodes[b],n=R(D(X-x,Y-y))
   for(let i=0;i<=n;i+=2){
     const f=i/n,h=S(f*PI)*(k%2?1:-1)*(n>190?14:4)
     disk(R(x+(X-x)*f-(Y-y)*h/n),R(y+(Y-y)*f+(X-x)*h/n),11,1)
   }
 })
 // Thin contours keep roads readable behind the gates.
 const paths=new Uint8Array(W/3*H/3)
 for(let y=1;y<H;y+=3)for(let x=1;x<W;x+=3){
   const i=y*W+x
   if(road[i])paths[F(y/3)*(W/3)+F(x/3)]=road[i-7]&&road[i+7]&&road[i-7*W]&&road[i+7*W]?2:1
 }
 nodes.forEach(([x,y])=>disk(x,y,24,1))
 function add(x,y,w,h,kind,index){
   for(let j=y-h;j<=y;j++)mask.fill(3,j*W+x-w,j*W+x+w+1)
   objects.push({x,y,kind,index})
 }
 gates.forEach(([x,y],i)=>add(x,y-22,36,22,'gate',i))
 function clear(x,y,w,h){
   for(let j=y-h;j<=y+6;j+=2)for(let i=x-w;i<=x+w;i+=2)
     if(road[j*W+i]||mask[j*W+i])return false
   return true
 }
 for(const [x,y] of [[507,409],[577,382],[713,413],[777,495],[898,400],[566,571],[698,586],[825,598],[910,509],[491,552],[641,293],[753,307],[841,343],[442,469],[945,445]]){
   if(clear(x,y,25,26))add(x,y,22,19,'house',F(rand()*3))
 }
 for(const [x,y] of [[485,435],[543,444],[586,375],[849,397],[903,468],[549,548],[719,555],[782,555]]){
   if(clear(x,y,21,19))add(x,y,21,17,'house',F(rand()*3))
 }
 for(const x of [684,737,790])if(clear(x,486,19,14))add(x,486,18,10,'stall',F(rand()*3))
 for(let i=0;i<4800;i++){
   const x=R(16+rand()*(W-32)),y=R(32+rand()*(H-46)),z=zone(x,y)
   if(town(x,y)||!clear(x,y,14,19))continue
   if(z===4&&rand()<.65)continue
   add(x,y,7,7,'wild',z)
 }
 objects.sort((a,b)=>a.y-b.y)
 const ink='#101426',gold='#efb969'
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
 function bar(x,y,r,h,c){rect(x-r,y,2*r+1,h,c)}
 function oval(x,y,w,h,c){
   for(let i=-h;i<=h;i++)bar(x,y+i,R(w*Math.sqrt(1-i*i/(h+.25)**2)),1,c)
 }
 function glow(x,y,r,c){
   const a=g.createRadialGradient(x,y,0,x,y,r)
   a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
 }
 const leaves=[['#631f39','#a8323a','#d65336','#ff8e47'],['#1c4059','#43637b','#92bbca','#e0ffff'],['#332034','#66323c','#b44a2c','#f99039'],['#143438','#1e6250','#479656','#9aba58'],['#263931','#52613b','#899441','#c7ba63'],['#271544','#582e78','#984ea0','#e380ec'],['#552c57','#a54975','#ef86a0','#ffd3ce'],['#1a282e','#374349','#69797a','#b3c3be'],['#16151e','#3f3640','#753440','#e33145']]
 function wild(x,y,z){
   const p=leaves[z]
   oval(x,y,12,4,'#0d132654')
   if(z===2||z===7||z===8){
     for(const d of [-1,1,0]){
       const h=R(9+rand()*15),X=x+d*6
       for(let i=0;i<h;i++){
         const w=R(7-i*6/h)
         bar(X,y-i,w,1,ink);bar(X,y-i,w-1,1,p[1]);rect(X-w+1,y-i,w,1,p[2])
         if(i>h*.68)bar(X,y-i,w-1,1,p[3])
       }
     }
     return
   }
   if(z===3){
     for(let i=0;i<4;i++){
       const X=x+R(rand()*14-7),h=R(rand()*17+26)
       rect(X-2,y-h,5,h,ink);rect(X-1,y-h,3,h,p[1]);rect(X-1,y-h,1,h,p[2])
       for(let j=6;j<h;j+=11){
         bar(X,y-j,2,1,p[3])
         for(let k=0;k<9;k++)bar(X+(i%2?1:-1)*k,y-j-k*.6,1,2,p[2])
       }
     }
     return
   }
   bar(x,y-24,3,25,ink);rect(x-2,y-21,2,20,'#704038')
   if(z===1){
     for(let j=0;j<3;j++)for(let i=0;i<15;i++){
       const w=R(i*(.85-j*.13)),Y=y-20-j*10+i
       bar(x,Y,w,1,p[0]);bar(x,Y-2,w,1,p[1])
       if(i<11)bar(x,Y-2,w,1,i<8?p[3]:p[2])
     }
     return
   }
   for(const [dx,dy] of [[0,0],[-7,3],[7,2],[0,10]]){
     const X=x+dx,Y=y-15-dy
     oval(X,Y,9,7,p[0]);oval(X,Y-2,8,6,p[1]);oval(X-1,Y-5,7,3,p[2])
     for(let i=0;i<11;i++)rect(X+rand()*14-7,Y+rand()*6-8,2+rand()*2,1,choice(p))
   }
 }
 function roof(x,y,w,h,c){
   for(let d=-w;d<=w;d++){
     const Y=y-R(6*(d/w)**6),k=(d+2*w)%5
     rect(x+d,Y-h,1,h+3,ink)
     rect(x+d,Y-h,1,h,c)
     if(k===0)rect(x+d,Y-h,1,h,'#0b0f2580')
     if(k===1)rect(x+d,Y-h,1,h,'#ffffff30')
     rect(x+d,Y,1,1,gold);rect(x+d,Y-h,1,1,'#d7e9ed88')
   }
   for(const d of [-1,1])bar(x+d*w,y-h-9,1,5,gold)
 }
 function lamp(x,y){
   bar(x,y-2,3,12,ink);bar(x,y,4,7,'#cc3931')
   bar(x,y,2,7,'#ff8d32');bar(x,y+1,1,4,'#fff0a2')
   bar(x,y+9,0,6,'#f54b21')
   glow(x,y+4,19,'#ff823578')
 }
 const trim=['#a8302c','#77cdf1','#e4561b','#37c486','#f8bf4b','#cb68ff','#ffa9c8','#ce9954','#fe2c47']
 function portal(x,y,z){
   const c=trim[z],r=['#344a62','#7296ab','#703542','#2f6353','#a56d45','#533e85','#894265','#45525d','#433446'][z]
   oval(x,y+2,47,10,'#060b2180')
   for(let i=0;i<4;i++){
     bar(x,y+i*3,37+i*2,3,ink);bar(x,y+i*3,36+i*2,1,'#92939d')
   }
   if(z===1||z===6){
     for(let i=0;i<22;i++)bar(x,y-i,38-i*.45,1,'#25435a')
     for(let i=0;i<10;i++)bar(x,y-i*2,37-i,1,c+'99')
   }
   bar(x,y-43,37,43,ink);bar(x,y-41,34,39,r)
   for(const d of [-1,1]){
     for(let k=0;k<4;k++)bar(x+(22+k*3)*d,y-30,0,23,c)
     for(const i of [15,34]){
       const X=x+i*d
       bar(X,y-46,3,46,ink);bar(X,y-44,2,39,r)
       for(const j of [3,9,31])bar(X,y-j,4,2,gold)
     }
   }
   bar(x,y-31,12,31,ink);oval(x,y-27,11,8,ink)
   glow(x,y-11,19,c+'94')
   for(let j=0;j<4;j++)bar(x,y+j*3,13+j*2,1,c)
   if(z===4||z===2){
     for(let j=-2;j<=2;j++){
       const X=x+j*17
       bar(X,y-51,6,12,ink);bar(X,y-50,5,9,r);bar(X,y-51,7,2,c)
     }
     bar(x,y-40,40,4,ink);bar(x,y-39,39,1,gold)
     for(const d of [-1,1])for(let k=0;k<16;k++)bar(x+d*34,y-51-k,(16-k)/2,1,c)
   }else{
     roof(x,y-37,44,11,r)
     roof(x,y-49,31,8,r)
     if(z===5||z===0)roof(x,y-58,21,7,r)
   }
   for(const d of [-1,1]){
     if(z===0||z===3||z===4||z===6)lamp(x+d*24,y-32)
     else for(let j=-6;j<=6;j++)bar(x+d*24,y-21+j,R(5-A(j)*.7),1,c)
   }
   if(z===7){
     for(let j=0;j<19;j++)bar(x,y-32+j,7+R(3*(j/19)**4),1,j%5?'#ab864f':gold)
     bar(x,y-14,11,2,ink);bar(x,y-13,1,3,gold)
   }
   if(z===8){
     oval(x,y-49,15,15,c);oval(x-1,y-51,13,13,ink)
     glow(x,y-49,24,'#ef182541')
   }
   if(z===1||z===6||z===3)for(const d of [-1,1])wild(x+d*39,y,z)
 }
 let atlas
 function bakeAtlas(){
   atlas=document.createElement('canvas')
   const w=atlas.width=W/3,h=atlas.height=H/3,c=atlas.getContext('2d')
   function fill(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
   const shades=['#183844','#1c3548','#1c2b3e','#123a41','#1c3541','#1b2b42','#193245','#183144','#142338']
   const pixels=c.createImageData(w,h),data=pixels.data
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const X=x*3+1,Y=y*3+1,i=Y*W+X,m=mask[i],j=4*(y*w+x)
     const z=zone(X,Y+17*S(X/46)+7*C(X/21))
     const k=R(2*S(x/14+y/8)+1.5*C(y/6)+1.5*S(x/6))
     let col=town(X,Y)?'#29404b':shades[z]
     if(m===1)col=mask[i-5]&&mask[i+5]?'#105372':'#327889'
     if(m===2)col=mask[i-4]&&mask[i+4]?'#0a192b':'#3b495e'
     if(paths[y*w+x]){
       const core=paths[y*w+x]===2
       col=m===1||m===2?core?'#94856b':'#594d41':core?'#6b7770':'#364a50'
     }
     const v=parseInt(col.slice(1),16)
     data[j]=(v>>16)+k;data[j+1]=(v>>8&255)+k;data[j+2]=(v&255)+k;data[j+3]=255
   }
   c.putImageData(pixels,0,0)
   for(const o of objects){
     const x=F(o.x/3),y=F(o.y/3),s=o.index
     if(o.kind==='gate')continue
     if(o.kind!=='wild'){
       const a=o.kind==='stall'?5:8
       fill(x-a,y-7,2*a,8,'#112433')
       fill(x-a+1,y-4,2*a-2,4,'#645c50')
       fill(x-a-1,y-9,2*a+2,4,'#385163')
       fill(x-a+2,y-10,2*a-4,1,'#7e806a')
       fill(x-1,y-4,2,4,'#152635')
     }else if([1,2,7,8].includes(s)){
       if((x+y)%4!==0)continue
       const n=6+(x*3+y)%6
       for(let j=0;j<n;j++){
         const a=R(j*.78)
         fill(x-a,y+j-n,2*a+1,1,'#112437')
         fill(x-a,y+j-n,a,1,j<3?'#57717a':'#2d4958')
       }
     }else if((x+y)%3===0){
       const top=s===5||s===6?'#31465b':'#245451'
       fill(x-3,y-4,7,4,'#102938');fill(x-2,y-6,5,3,top)
       fill(x-1,y-7,3,1,top)
     }
   }
   g=c
   for(const [i,[x,y]] of markers.entries()){
     c.save();c.translate(x,y);c.scale(.5,.5);portal(0,0,i);c.restore()
   }
 }
 window.drawAtlasTerrain=function(ctx){
   if(!atlas)bakeAtlas()
   ctx.drawImage(atlas,0,0)
 }
})()
