// These four cases use physical landmarks instead of a generic radial prompt.
;(()=>{
const {abs,cos,sin,hypot,round,min,max,PI}=Math
const ink='#100e1c',red='#ff694e',gold='#ffd188',jade='#6effec'
function ritual(spec,seconds,check){
 return {...spec,duration:seconds,left:seconds,age:0,index:0,safe:false,
   tick(dt,p,input){
     this.left=max(0,this.left-dt)
     this.age=seconds-this.left
     const result=check.call(this,dt,p,input)
     if(result)return result
     return this.left>1e-7?'live':this.safe?'pass':'dead'
   }}
}
function seats(spec,p,v){
 // The side galleries are out of bounds. Use the playable apron at the last stair.
 const y=v.bottom-14
 const center=240+36*round((p.x-240)/36)
 const mid=max(v.l+100,min(v.r-100,center))
 const chairs=Array.from({length:5},(_,i)=>({x:mid+(i-2)*36,y}))
 const empty=Math.floor(Math.random()*5)
 const seat=chairs[empty]
 const duration=4+Math.ceil((abs(p.x-seat.x)+abs(p.y-y))/122)
 let held=0
 const q=ritual(spec,duration,function(dt,hero,input){
   const on=hypot(hero.x-seat.x,hero.y-y)<=15
   held=on&&!input.x&&!input.y?held+dt:0
   this.progress=min(1,held)
   this.tip=on?'松开移动，坐满一秒':hero.y<y-100?'往下找空座，坐满一秒':hero.y>y+100?'往上找空座，坐满一秒':spec.tip
   if(held>=1-1e-7){this.safe=true;return 'pass'}
 })
 return Object.assign(q,{chairs,seat,progress:0})
}
function boards(spec,p,v){
 // Align the three landing zones to the guard-room planks in venues.js.
 const pitch=17,center=v.l+8+pitch*max(5,min(Math.floor((v.r-v.l-8)/pitch)-5,round((p.x-v.l-8)/pitch)))
 const boards=[-1,0,1].map(d=>({x:center+d*51,y:151}))
 const order=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]][Math.floor(Math.random()*6)]
 const preview=2.7
 const duration=preview+4+Math.ceil(abs(p.y-151)/122)
 const q=ritual(spec,duration,function(dt,hero){
   if(this.age<preview){
     this.lit=order[min(2,Math.floor(this.age/.9))]
     this.tip='记住亮板顺序，稍后再踩'
     return
   }
   this.lit=-1
   const next=boards[order[this.index]]
   if(abs(hero.x-next.x)<=20&&abs(hero.y-next.y)<=26)this.index++
   this.tip='按记忆走过亮板 '+this.index+'/3'
   if(this.index===3){this.safe=true;return 'pass'}
 })
 return Object.assign(q,{boards,order,lit:order[0],preview})
}
function gaze(spec){
 const q=ritual(spec,5,function(dt,hero,input){
   this.open=this.age>=1.4&&this.age<2.5||this.age>=3.5
   this.tip=this.open?'睁眼了！禁止斩射':'即将睁眼，松开斩和射'
   if(this.open&&(input.cut||input.shoot))return 'dead'
   this.safe=this.left<=1e-7
 })
 return Object.assign(q,{open:false,action:true})
}
function knocks(spec,p){
 const door={x:240,y:p.y<151?225:83}
 const q=ritual(spec,4.5,function(dt,hero){
   this.index=min(3,Math.floor((this.age+1e-7)/1.5))
   const dx=door.x-hero.x,dy=door.y-hero.y
   this.safe=dx*cos(hero.angle)+dy*sin(hero.angle)<-1e-6
   this.tip=['看清红门，转身背对','第一声 · 背对红门','第二声 · 保持背对','第三声'][this.index]
 })
 return Object.assign(q,{door})
}
window.sceneTaboo=(spec,p,v)=>{
 switch(spec.kind){
   case 'seat':return seats(spec,p,v)
   case 'planks':return boards(spec,p,v)
   case 'gaze':return gaze(spec)
   case 'door':return knocks(spec,p)
 }
}
window.paintSceneTaboo=(g,q,p)=>{
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
 function eye(x,y,w,open){
   box(x-w,y,2*w,2,red)
   if(!open)return
   for(let i=-w;i<=w;i++){
     const h=round((w*w-i*i)/w*.42)
     box(x+i,y-h,1,h*2+1,gold)
   }
   box(x-3,y-4,7,9,red);box(x-1,y-4,3,9,ink);box(x-2,y-3,2,2,'#fff')
 }
 if(q.chairs){
   for(const o of q.chairs){
     const {x,y}=o,empty=o===q.seat
     box(x-13,y-18,26,26,ink);box(x-11,y-16,22,21,'#803338')
     box(x-13,y-18,26,2,empty?jade:gold);box(x-13,y,26,3,empty?jade:gold)
     for(const side of [-1,1])box(x+side*11-1,y+3,3,7,'#763b37')
     if(empty){
       box(x-14,y+12,28,3,ink);box(x-14,y+12,28*q.progress,3,jade)
     }else{
       box(x-9,y-23,18,23,'#231927');box(x-7,y-21,14,12,'#d0bf9e')
       for(const side of [-1,1])box(x+side*4-2,y-18,4,4,ink)
       box(x-2,y-11,4,3,red)
     }
   }
 }
 if(q.boards){
   q.boards.forEach(({x,y},i)=>{
     const done=q.order.indexOf(i)<q.index,lit=i===q.lit
     const c=lit?jade:done?'#4b3641':gold
     for(let k=-1;k<=1;k++){
       const a=x+17*k
       box(a-8,y-26,16,53,done?'#090f18':lit?'#2b817a':'#583b35')
       box(a-8,y-26,16,2,c);box(a-8,y+25,16,2,c)
       if(done)for(let j=0;j<8;j++)box(a+sin(j*3)*4,y-24+6*j,2,6,'#35506a')
     }
     if(lit){box(x-8,y-1,16,3,jade);box(x-1,y-8,3,16,jade)}
   })
 }
 if(q.kind==='gaze'){
   for(let i=0;i<8;i++)eye(240+144*cos(i*PI/4),151+66*sin(i*PI/4),13,q.open)
   eye(p.x,p.y-39,11,q.open)
 }
 if(q.door){
   const {x,y}=q.door,c=q.safe?jade:red
   box(x-19,y-23,39,47,ink);box(x-16,y-20,33,42,'#95262c')
   box(x-22,y-25,45,4,gold);box(x,y-20,1,42,ink)
   for(const side of [-1,1])box(x+5*side-1,y-2,3,5,gold)
   for(let i=0;i<3;i++)box(x-11+9*i,y-16,5,4,i<q.index?gold:ink)
   for(let i=12;i<=25;i++)box(p.x+i*cos(p.angle),p.y+i*sin(p.angle),3,3,c)
   for(let d of [-1,1])for(let i=0;i<=7;i++)box(p.x+25*cos(p.angle)-i*cos(p.angle+d*.7),p.y+25*sin(p.angle)-i*sin(p.angle+d*.7),3,3,c)
 }
}
})()
