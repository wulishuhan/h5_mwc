// Each string is a formation. Reinforce while two enemies remain.
;(()=>{
const {sin,cos,round,abs,hypot}=Math
const formations={
 start:['iiihiiii','biiihis','hiibiii'],
 guard:['higiiiis','liibihi','iiihcii'],
 lamp:['miiisii','hiibii','ciihiii'],
 trap:['biihiii','iiliibi','giiih'],
 elite:['Ciihis','iiibhi'],
 bless:['miiiis'],             // A curse caster behind a screen of rushers.
 stash:['biihibi'],            // Chain the two fire pots before the pack closes.
 curse:['hiihiii','mibhi'],    // Hounds herd the player into the caster's marks.
 secret:['gcihii','clgiih'],   // Shielded escorts and two volleys of fan fire.
 armory:['gliihgli']           // Paired shields and spears guard the weapons.
}
const extras=['','l','b','h','g','m','hh','gl','hm']
// A local specialty changes who leads each pack, not the size of the pack.
const vanguard=['i','l','b','h','g','m','h','g','m']
// Vary the approach, not the room budget. Leave specialist side rooms and the
// opening tutorial wave intact. Each subsequent wave rotates the pressure.
const hallOffset={start:0,guard:1,trap:2,lamp:3}
window.assaultPattern=(room,rule,wave)=>{
 if(!rule||hallOffset[room]==null||room==='start'&&!rule.id&&wave===1)return 0
 if(!rule.assault&&rule.id<9)return 0
 return (rule.id+hallOffset[room]+wave-1+(rule.assault||0))%3
}
function escorts(team,pattern){
 // Reserve the last imp for the case foe. Never replace quest targets.
 const extra=pattern===1?'b':pattern===2?'h':''
 if(!extra||team.includes(extra)&&team.split(extra).length>=3||team.indexOf('i')===team.lastIndexOf('i'))return team
 return team.replace('i',extra)
}
window.hordePlan=(room,stage,realm,lethal=false,rule)=>{
 const waves=formations[room]
 if(!waves)return []
 const plan=waves.map((team,i)=>{
   if(i===0&&room!=='elite')team=team.replace('i',vanguard[stage])
   if(i===2&&room!=='trap')team=team.replace('i',['i','h','b','l','g','h','m','l','b'][stage])
   return team+(i===1?extras[stage]:'')+(stage>=4&&i===0?'ii':'')
 })
 if(realm){
   const swarm=['hiiibihiii','lliihigihi','biiibhiibi','hihihiliih','giiigliihi','miiihimibi','ihihiihili','gliigliihi','mhibiihgli'][stage]
   plan.unshift(swarm)
   if(room==='elite'){
     plan[0]='C'+plan[0]
     plan[1]=plan[1].slice(1)
   }
   if(['start','guard','trap','lamp'].includes(room))plan.push('biihiiiihi')
 }
 // One shadow duelist replaces an imp in selected reinforcements.
 if(stage||realm){
   const wave=({start:1,guard:2,trap:1,curse:1,secret:0})[room]
   if(wave!=null)plan[wave]=plan[wave].replace('i','w')
 }
 // Keep the captain and original spawn limits. Split the realm rush between
 // alternating escorts so the same faction plays differently in each hall.
 if(rule?.id){
   const offset=Object.keys(formations).indexOf(room)
   for(let i=0;i<plan.length;i++){
     const role=rule.squad[(i+offset)%rule.squad.length]
     const second=rule.squad[(i+offset+1)%rule.squad.length]
     for(const k of realm||room==='secret'||room==='curse'?[role,second]:[role]){
       // Keep ranged crossfire readable, and leave the opening drop to basic troops.
       if(room==='start'&&k==='c'||'cmw'.includes(k)&&plan[i].includes(k))continue
       plan[i]=plan[i].replace('i',k)
     }
   }
   if(room==='guard'&&rule.shape==='wide'&&!realm){
     const rush=plan.splice(-2).join('')
     plan.push(rush.slice(0,12))
     if(rush.length>12)plan.push(rush.slice(12))
   }
   if(room==='stash'&&rule.path?.length===5)plan.push('gii'+rule.squad+'ii')
 }
 // Keep the same spawn budget and telegraphs, but close with a specialist.
 if(lethal){
   const finisher={start:'h',guard:'w',lamp:'m',trap:'g',elite:'w',bless:'h',stash:'l',curse:'w',secret:'m',armory:'b'}[room]
   const last=plan.length-1
   plan[last]=plan[last].replace('i',finisher)
 }
 // Split the tide around the local specialists. Keep the last wave intact.
 if(room==='guard'&&rule){
   plan.splice(1,0,'iiiiihiiiiii')
   plan.splice(plan.length-1,0,'iiibiiiiihii')
 }
 return plan.map((team,i)=>escorts(team,window.assaultPattern(room,rule,i+1)))
}
// Start near the player from several angles, leaving clear gaps between units.
window.hordeSpots=(player,wave,wall,alive,floor,pattern=0)=>{
 const slots=[]
 const rows=floor?Math.floor(floor.h/35):5,cols=floor?Math.floor(floor.w/37):11
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   const x=(floor?floor.l+20:55)+col*37+(row%2)*9,y=(floor?floor.t+18:82)+row*35
   if(floor?.outside(x,y,14))continue
   const d=hypot(x-player.x,y-player.y)
   if(d<90||wall(x,y,10)||alive.some(m=>hypot(m.x-x,m.y-y)<30))continue
   slots.push({x,y,d,side:Math.atan2(y-player.y,x-player.x)})
 }
 const picked=[]
 for(let i=0;i<12&&slots.length;i++){
   // Fire pots arrive in a compact fan. Hounds rush from opposing flanks.
   const h=wave*1.7+(pattern===1?((i%5)-2)*.34:pattern===2?i*Math.PI+Math.floor(i/2)*.27:i*2.4)
   const score=o=>abs(o.d-(pattern?116:137))-cos(o.side-h)*76
   slots.sort((a,b)=>score(a)-score(b))
   picked.push(slots.shift())
 }
 return picked
}
const ink='#100f22',bone='#fff4cd',hot='#ff613b',purple='#b779fa'
const mist='#66ddff',rose='#ff729d',slashRadius=29,slashTime=.76,echoTime=1.09
window.shadowStep=(a,dt,{player:p,walk,wall,hurt,sound,spark})=>{
 if(a.stun){a.wind=0;return}
 if(!a.wind){
   const dx=p.x-a.x,dy=p.y-a.y,d=hypot(dx,dy)
   a.angle=Math.atan2(dy,dx)
   if(d>90||a.cd){
     if(d>38){
       const x=a.x,y=a.y
       walk(a,dx,dy,101,dt)
       if(hypot(a.x-x,a.y-y)<dt*12)walk(a,-dy*(a.side||1),dx*(a.side||1),80,dt)
     }
     return
   }
   // Freeze both footprints on cast. Only the first targets the player's feet.
   const marks=[{x:p.x,y:p.y}]
   for(const turn of [1.57,-1.57,0,3.14,.79,-.79,2.36,-2.36]){
     const h=a.angle+turn*(a.side||1),x=p.x+42*cos(h),y=p.y+42*sin(h)
     if(!wall(x,y,7)){marks.push({x,y});break}
   }
   a.shadows=marks;a.wind=.001
   sound(340,770,.27,.046,'triangle')
   return
 }
 a.wind+=dt/echoTime
 for(const [i,m] of a.shadows.entries()){
   if(m.hit||a.wind*echoTime<(i?echoTime:slashTime))continue
   m.hit=true
   if(hypot(m.x-p.x,m.y-p.y)<=slashRadius)hurt(1,0,'双影斩 · 躲开红影后再避开蓝影')
   spark(m.x,m.y-7,i?mist:rose,14,103,i?.78:-.78)
   sound(i?1200:910,165,.14,.064,'triangle')
 }
 if(a.wind>=1){a.wind=0;a.stun=.5;a.cd=1.38;a.side=-(a.side||1)}
}
function shadowSprite(g,x,y,dir,t,run,wind,hit,ghost){
 function box(u,v,w,h,c){g.fillStyle=hit&&c!==ink?bone:c;g.fillRect(round(u),round(v),w,h)}
 g.save();g.translate(round(x),round(y));g.scale(dir,1)
 const trim=ghost?mist:rose
 for(const d of [-1,1]){
   box(d*(4+run)-2,-6,5,7,ink)
   box(d*(4+run),-2,3,1,trim)
 }
 g.translate(0,round(2*wind-abs(run)*.5))
 for(let i=0;i<14;i++){
   const y=-15+sin(t*9+i*.3)*2
   box(-4-i,y,1,3,ink);box(-4-i,y,1,1,trim)
 }
 box(-6,-15,13,11,ink);box(-4,-13,8,7,'#46356e')
 box(-8,-21,16,10,ink);box(-5,-24,10,4,ink)
 box(-5,-22,10,4,'#55448b');box(-3,-23,6,2,'#a1a6df')
 box(-1,-18,8,2,wind>.6?bone:trim);box(1,-18,1,2,ink)
 box(-6,-13,12,2,trim);box(-4,-8,9,1,'#ce98ff')
 for(const d of [-1,1])for(let i=0;i<10;i++){
   const X=d*(6+i*.7),Y=-6-i*(wind?.98:.65)
   box(X-1,Y-1,3,3,ink);box(X,Y,1,2,i<3?trim:bone)
 }
 g.restore()
}
window.shadowDraw=(g,a,t)=>shadowSprite(g,a.x,a.y,cos(a.angle)<0?-1:1,t,a.moving?round(sin(a.walk*.29)*2):0,a.wind,a.hit>.79,false)
window.shadowWarn=(g,a,t)=>{
 if(!a.wind||!a.shadows)return
 g.save()
 for(const [i,m] of a.shadows.entries()){
   const k=a.wind*echoTime/(i?echoTime:slashTime),color=i?mist:rose
   if(m.hit){
     if(k<1.18){
       g.globalAlpha=1-(k-1)/.18;g.fillStyle=bone
       for(let j=-20;j<=20;j++)g.fillRect(round(m.x+j),round(m.y-j-6),2,3)
     }
     continue
   }
   g.globalAlpha=1
   g.fillStyle=color+'28'
   for(let j=-slashRadius;j<=slashRadius;j++){
     const w=round(Math.sqrt(slashRadius**2-j*j))
     g.fillRect(round(m.x)-w,round(m.y)+j,2*w+1,1)
   }
   for(let j=0;j<112;j++){
     const h=j*Math.PI/56
     g.fillStyle=j<112*k?(k>.83?bone:color):ink
     g.fillRect(round(m.x+slashRadius*cos(h)),round(m.y+slashRadius*sin(h)),2,2)
   }
   if(i){
     g.globalAlpha=.55
     shadowSprite(g,m.x,m.y,-1,t,0,k,false,true)
   }
 }
 g.restore()
}
window.drawRaider=(g,a,t)=>{
 const run=a.moving?round(sin(a.walk*.27)*3):0
 const flinch=a.reaction&&!a.reaction.blocked?round(sin(Math.PI*a.hit)*(a.reaction.heavy?5:3)):0
 function box(x,y,w,h,c){g.fillStyle=a.hit>.79&&c!==ink?'#fffce4':c;g.fillRect(round(x),round(y),w,h)}
 function gem(x,y,r,c){for(let j=-r;j<=r;j++)box(x-r+abs(j),y+j,1+2*(r-abs(j)),1,c)}
 g.save()
 g.translate(round(a.x),round(a.y));g.scale(cos(a.angle)<0?-1:1,1)
 if(a.role==='s'){
   // A reed hood, a red sash and a bow whose string follows the drawing hand.
   const pull=round(8*a.wind)
   for(const side of [-1,1]){
     box(side*(3+run)-2,-7,5,8,ink)
     box(side*(3+run)-1,-6,2,5,'#426574')
   }
   g.translate(-flinch,-flinch)
   box(-7,-16,14,12,ink);box(-5,-15,10,10,'#315768')
   box(-7,-21,15,8,ink);box(2,-18,5,2,hot)
   for(let i=0;i<6;i++)box(-2*i,-27+i,2+i*4,1,i%2?'#b2824c':'#674a36')
   box(-11,-22,24,2,ink);box(-10,-22,22,1,bone)
   box(-7,-14,14,2,hot)
   for(let i=0;i<10;i++)box(-7-i,-14+sin(t*7+i*.5)*2,1,2,'#b43739')
   box(4,-12,9,3,ink);box(10,-12,3,2,bone)
   for(let i=-10;i<=10;i++){
     const u=abs(i)/10
     box(13-6*u*u,-11+i,2,1,'#e5aa65')
     box(7-pull*(1-u),-11+i,1,1,'#abc6c7')
   }
   if(a.wind){
     box(7-pull,-11,17,1,bone);gem(23-pull,-11,2,pull>5?bone:hot)
     box(5-pull,-12,3,3,'#fabb79')
   }
 }else if(a.role==='h'){
   // Red-maned hunting beast, crouch then stretch into the leap.
   const leap=a.lunge>0
   for(const d of [-1,1]){
     const x=d*(leap?11:6)+run
     box(x-2,-7,5,8,ink);box(x,-2,4,2,bone)
   }
   g.translate(0,leap?-4:round(a.wind*3)-abs(run)*.5)
   box(-11,-13,22,10,ink);box(-9,-12,17,6,'#9f2b32')
   for(let i=0;i<8;i++){
     box(-18+i,-14+i+sin(t*11+i*.5)*2,3,4,ink)
     box(-17+i,-14+i+sin(t*11+i*.5)*2,2,2,hot)
     box(-7+i*2,-14-(i%3),3,6,i%2?hot:'#eb3827')
   }
   g.translate(-flinch,-flinch)
   box(4,-17,11,12,ink);box(10,-11,9,6,ink)
   box(5,-20,3,5,ink);box(6,-18,1,3,hot)
   box(7,-15,7,3,'#eb3827');box(10,-13,5,2,'#ffe573')
   box(12,-9,5,2,bone);box(13,-7,2,3,bone);box(17,-7,1,2,bone)
 }else if(a.role==='b'){
   const pulse=a.wind&&sin(a.wind*48)>0
   for(const d of [-1,1])box(d*5+run-2,-5,5,6,ink)
   g.translate(0,-abs(run)*.5)
   box(-9,-21,19,18,ink);box(-11,-18,23,12,ink)
   box(-8,-19,17,14,pulse?'#fff281':'#bb3925')
   for(const y of [-18,-8]){
     box(-10,y,21,3,'#552330');box(-9,y,19,1,'#f7993b')
   }
   gem(0,-12,5,ink);gem(0,-12,3,'#ffe25e');box(0,-14,1,4,hot)
   box(-3,-24,7,4,ink);box(0,-27,2,6,'#ffcc63')
   gem(1,-27,3+round(sin(t*20)),hot);gem(1,-27,2,bone)
 }else if(a.role==='m'){
   g.translate(0,round(sin(t*4)*2))
   for(let i=0;i<17;i++){
     const w=10-(i>>2)
     box(-w,-5-i,2*w,1,ink);box(1-w,-5-i,2*w-2,1,i%5?'#542876':purple)
   }
   gem(0,-23,10,ink);gem(0,-23,8,purple);gem(1,-22,6,'#322344')
   box(1,-23,6,2,bone);box(3,-24,2,4,'#ff65b9')
   for(const d of [-1,1]){
     const y=-18-10*a.wind+sin(t*6)*2+d*flinch
     const X=d*(13+flinch)
     gem(X,y,5,ink);gem(X,y,3,purple);gem(X,y,1,bone)
   }
 }else{
   for(const d of [-1,1]){
     box(d*3+run-2,-5,4,6,ink)
     box(d*3+run-1,-3,3,2,'#518994')
   }
   g.translate(0,-abs(run)*.5)
   box(-6,-13,12,10,ink);box(-4,-11,8,7,'#28677a')
   box(-4,-6,9,1,'#e7a14e');box(1,-7,2,3,bone)
   box(-7,-19,14,10,ink);box(-5,-19,10,2,'#4b8391')
   box(-4,-20,8,1,'#78b4bd');box(-4,-12,9,1,'#34576b')
   for(const d of [-1,1]){
     box(d*6-1,-22,3,6,ink);box(d*6,-21,1,4,'#7eead2')
     box(d*3-1,-16,3,2,a.wind?hot:'#92ffe5')
     box(d*6-1,-9,3,4,'#438791')
   }
   box(-4,-10,10,2,'#f4583e');box(-10,-9+run,7,2,'#c32e2d')
   const blade=-9-round(a.wind*12)+flinch
   box(7,blade,5,3,ink);box(9,blade-1,5,1,'#f8ab49')
   box(10,blade-7,2,6,bone);box(12,blade-8,1,6,'#76d9e7')
   if(a.wind>.35){
     box(-1,-31,3,6,hot);box(-1,-24,3,2,bone)
   }
 }
 g.restore()
}
})()
