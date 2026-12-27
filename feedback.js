// Short-lived, pixel-snapped impact glyphs. The caller owns time and camera shake.
;(()=>{
 const {PI,round,cos,sin,min,max}=Math,tau=PI*2,white='#fffde4'
 const life={cut:.16,finisher:.25,shot:.13,reflect:.21,parry:.23,hurt:.2,break:.34,slay:.23,multi:.28}
 const hits=[]
 function add(x,y,angle,type,color){
   if(!life[type])return
   // Stacked volleys can hit the same target on a single physics step.
   for(const h of hits){
     if(h.age<.026&&type===h.type&&(x-h.x)**2+(y-h.y)**2<36)return
   }
   if(hits.length>=10)hits.shift()
   hits.push({x:round(x),y:round(y),a:angle||0,type,c:color||'#ffca67',age:0,fresh:true})
 }
 function paint(g,h){
   const {x,y,a,type,c}=h,k=h.age/life[type],ease=1-(1-k)**3
   const fade=min(1,(1-k)*1.55)
   function dot(X,Y,w){
     g.fillRect(round(X)-Math.floor(w/2),round(Y)-Math.floor(w/2),w,w)
   }
   function stroke(d,from,to,width,color){
     const u=cos(d),v=sin(d),length=to-from
     g.fillStyle=color
     for(let j=0;j<length;j++){
       const r=from+j
       dot(x+u*r,y+v*r,max(1,round(width*(1-j/length))))
     }
   }
   function glint(d,size){
     const r=size*(.75+ease*.25),gap=k*k*r
     stroke(d,gap,r,5*(1-k),c)
     stroke(d,gap,r*.88,3*(1-k),white)
   }
   function arc(d,span,r,w,color){
     g.fillStyle=color
     for(let i=0;i<=span*r*1.2;i++){
       const v=d+i/(r*1.2)
       dot(x+r*cos(v),y+r*sin(v),w)
     }
   }
   g.globalAlpha=fade
   if(type==='cut'||type==='finisher'){
     const big=type==='finisher',d=a-PI*.3
     for(const side of [0,PI]){
       glint(d+side,big?34:23)
       if(big)glint(d+side+PI/2,22)
       arc(d+side+k,.98*(1-k),6+ease*(big?24:12),k<.25?2:1,c)
     }
   }else if(type==='slay'||type==='multi'){
     const chain=type==='multi',count=chain?9:6
     // Leave the core clear as the dark fragments break away from the cut.
     for(let i=0;i<count;i++){
       const d=a+i*tau/count+.22,r=4+ease*(10+(i*7)%9+(chain?4:0))
       const X=x+cos(d)*r,Y=y+sin(d)*r-9*k+13*k*k
       const size=max(1,round((i%2?4:3)*(1-k)))
       g.fillStyle='#101325';dot(X,Y,size+1)
       g.fillStyle=c;dot(X-cos(d),Y-sin(d),size)
       if(i%3===0){g.fillStyle=white;dot(X-1,Y-1,1)}
     }
     g.globalAlpha=fade*max(0,1-k*1.65)
     for(const side of [0,PI]){
       glint(a+side-.72,chain?29:21)
       if(chain)glint(a+side+.72,20)
     }
     g.globalAlpha=fade
   }else if(type==='parry'){
     const r=7+ease*19
     for(let i=0;i<4;i++){
       const d=PI*i/2
       arc(d+.1+k*.6,1.35*(1-k),r,2,c)
       arc(d+.08+k*.6,1.2*(1-k),r-2,1,white)
       glint(d,i%2?21:14)
     }
   }else if(type==='break'){
     // Eight pieces of a broken seal fly outward, leaving its centre clear.
     for(let i=0;i<8;i++){
       const d=i*PI/4,r=10+ease*(i%2?20:26)
       arc(d-.29+k*.6,.58*(1-k),r,2,c)
       arc(d-.3+k*.6,.5*(1-k),r-2,1,white)
       stroke(d,r-7,r+6*(1-k),3,white)
     }
   }else if(type==='hurt'){
     for(let i=0;i<7;i++){
       const d=i*tau/7+.32,r=8+ease*(i%2?12:17)
       stroke(d,4+ease*13,r,4,c)
       stroke(d,5+ease*13,r-3,1,white)
     }
   }else{
     const big=type==='reflect'
     for(const side of [0,PI]){
       glint(a+side,big?21:11)
       glint(a+side+PI/2,big?15:7)
     }
     if(big)arc(a-1.1,2.2,7+ease*14,2,c)
   }
   if(k<.28){
     g.fillStyle=white
     dot(x,y,max(1,round((type==='shot'?4:7)*(1-k/.28))))
   }
 }
 window.hitFX={
   add,
   reset(){hits.length=0},
   draw(g,dt){
     if(!hits.length)return
     g.save()
     for(let i=hits.length-1;i>=0;i--){
       const h=hits[i]
       if(!h.fresh)h.age+=dt
       h.fresh=false
       if(h.age>=life[h.type])hits.splice(i,1)
       else paint(g,h)
     }
     g.restore()
   }
 }
})()
