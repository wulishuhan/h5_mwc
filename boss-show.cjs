const fs=require('fs')
function demonstrateLaw(q,p,a){
 const v=q.verb(),goal=q.target(),cmd={x:0,y:0}
 const dt=q.seconds
 if(dt<.34)return cmd
 const x=q.end?.x-p.x,y=q.end?.y-p.y
 if(goal){
   if(Math.hypot(goal.x-p.x,goal.y-p.y)>2){cmd.x=goal.x-p.x;cmd.y=goal.y-p.y}
 }else if(v==='离'||v==='奔'||v==='行'){
   const returning=Math.hypot(x,y)<8||q.reverse
   if(returning)q.reverse=true
   const target=returning?q.home:q.end
   cmd.x=target.x-p.x;cmd.y=target.y-p.y
   if(Math.hypot(cmd.x,cmd.y)<3)q.reverse=false
 }else if(v==='背'){cmd.x=p.x-a.x;cmd.y=p.y-a.y}
 else if(v==='迎斩'){cmd.x=a.x-p.x;cmd.y=a.y-p.y;cmd.cut=true}
 else if(v==='闪'){cmd.x=x||1;cmd.y=y||0;cmd.evade=true}
 else if(q.cue||v==='射'||v==='斩'){
   if(v.endsWith('射'))cmd.shoot=true
   else if(v.endsWith('闪')){cmd.x=x||1;cmd.y=y||0;cmd.evade=true}
   else cmd.cut=true
 }
 return cmd
}
module.exports=function buildBossShow(src){
const marker='requestAnimationFrame(frame)',idx=src.lastIndexOf(marker)
if(idx<0)throw Error('Animation loop missing')
function make(name,code){
 fs.writeFileSync('dist/'+name+'.html',src.slice(0,idx)+code+src.slice(idx+marker.length))
}
make('BossShow',`
${demonstrateLaw.toString()}
const pick=document.createElement('select')
pick.style='position:absolute;top:2%;left:2%;background:#181727;color:#ffe9b5;border:1px solid #907448;font:14px serif;padding:4px;z-index:9'
document.querySelector('main').append(pick)
chapters.forEach((a,i)=>pick.add(new Option((i+1)+' · '+a.boss,i)))
let elapsed=0,id=0
let farewellAt,shiftAt
function resetShow(i){
 farewellAt=42;shiftAt=Infinity
 id=i;pick.value=i;elapsed=0
 practiceFight(id);finishIntro()
 Object.assign(enemy,{cd:99,angle:PI})
 player.immune=30
 enemy.fury=window.caseManeuver(enemy,player,beyondArena,wall)
}
resetShow(7)
pick.onpointerdown=unlock
pick.onchange=()=>{unlock();resetShow(+pick.value)}
window.onkeydown=e=>{unlock();if(e.code==='KeyM'&&!e.repeat)setMute();if(e.target!==pick&&e.code==='Space')resetShow((id+1)%50)}
hud.onpointerdown=e=>{e.preventDefault();unlock();resetShow((id+1)%50)}
hud.onpointerup=hud.onpointermove=hud.onpointercancel=null
function show(now){
 const dt=min(.05,(now-last)/1000);last=now;anim+=dt;elapsed+=dt
 if(elapsed>farewellAt+2.05)resetShow(id)
 if(elapsed<farewellAt){
   if(elapsed>shiftAt&&!enemy.rage){enemy.hp=round(enemy.max/2);enrage(enemy)}
   if(enemy.shift>0){
     boss(dt*.61)
     if(!enemy.shift){
       // Demonstrate the complete signature, even in rooms with a scripted opener.
       enemy.strike=null
       enemy.domain=window.createGhostDomain(enemy.formArt)
       enemy.fury=enemy.domain.unleash(enemy,player,beyondArena,wall)
       audio.unfold(enemy.formArt)
       enemy.domainAt=Infinity
       enemy.cd=99
     }
   }
   else if(enemy.fury){
     for(let left=dt;left>1e-7;left-=1/120){
       const q=enemy.fury?.trial,delta=min(left,1/120)
       if(q)domainStep(delta,demonstrateLaw(q,player,enemy))
       else physics(delta)
     }
     if(!enemy.fury){
       if(enemy.rage)farewellAt=elapsed+.32
       else shiftAt=elapsed+.4
     }
   }
   for(const b of bits){b.life-=dt;b.x+=dt*b.vx;b.y+=dt*b.vy;b.vy+=175*dt}
   bits=bits.filter(b=>b.life>0)
   numbers=numbers.filter(n=>(n.age+=dt)<.63)
   fxTime=dt;shake=max(0,shake-dt*28);flash=max(0,flash-dt)
   render(dt)
   box(0,245,480,25,'#100b1c')
   const label=enemy.fury?.trial?'破解演示':enemy.rage?enemy.domain.name:'一阶段 · '+chapters[id].boss
   text(label+'   /   点击切换首领',240,257,9,white)
 }else{
   const a={...enemy,x:0,y:20,artTime:anim-elapsed,wind:0,dash:0,swing:0,strike:null,moving:false}
   drawFarewell({fallen:a,age:elapsed-farewellAt,preview:true},0)
 }
 requestAnimationFrame(show)
}
requestAnimationFrame(show)`)
}

module.exports.demonstrateLaw=demonstrateLaw
