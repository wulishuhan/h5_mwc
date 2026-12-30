// Boss cut-ins use the exact combat sprites enlarged without interpolation.
;(()=>{
 const cards=[
   ['雨夜来客','鬼火亮起青环时，挥刀弹反','#ffb85e'],
   ['寒江旧渡','引冰陨到她身旁，再闪开','#9eeaff'],
   ['纸人点睛','离开赤纹火道，诱敌入阵','#ff944b'],
   ['身后脚步','竹刃交叉，避开绿色斩线','#c2f987'],
   ['十三街主','贴近卖寿郎，或远离金沙震环','#ffe17a'],
   ['摄魂双瞳','双瞳锁定时，移开或弹反','#ee9eff'],
   ['镜内囚徒','避开双花印，弹回飞樱','#ffafce'],
   ['负钟行者','钟波向外扩散，迎着波纹闪避','#ffdc93'],
   ['吞天之影','躲进血线间隙，狂化后提防追弹','#ff665d']
 ]
 const {round,min,max,PI}=Math
 const clamp=n=>min(1,max(0,n)),paper='#fff4d6'
 let head
 window.introSound=function(stage,sound){
   const heavy=stage===8||stage===7||stage===2
   sound(0,0,heavy?.26:.17,heavy?.12:.084,'noise')
   sound([185,280,127,321,156,216,371,112,97][stage],heavy?26:46,heavy?.49:.27,.117,'triangle')
   if(stage===7)sound(492,437,.65,.029)
   if(stage===8)sound(72,21,.86,.11)
 }
 window.paintIntro=function(u,t,stage,touch,chapter,file,formArt){
   if(!cards[stage])return
   if(!head){head=document.createElement('canvas');head.width=head.height=64}
   const h=head.getContext('2d'),duration=file?3.2:1.85
   const {name:place,boss:name}=chapter
   const [subtitle,tip,base]=cards[stage]
   const c=formArt?.color||base
   const enter=(1-clamp(t/.32))**3,exit=clamp((t-duration+.24)/.24)**2
   const fade=clamp(t/.14)*(1-exit)
   function rect(x,y,w,b,col){u.fillStyle=col;u.fillRect(x,y,w,b)}
   function label(s,x,y,n,col,script=false){
     u.fillStyle=col
     u.font='bold '+n+'px '+(script?'KaiTi, STKaiti, serif':'"Microsoft YaHei",sans-serif')
     u.fillText(s,x,y)
   }
   function moon(r,start,end,width,col){
     u.beginPath();u.arc(128,133,r,start,end);u.lineWidth=width;u.strokeStyle=col;u.stroke()
   }
   u.save();u.globalAlpha=fade
   u.textAlign='center';u.textBaseline='middle'
   rect(0,0,480,270,'#050911a8')
   const bg=u.createLinearGradient(0,0,460,0)
   bg.addColorStop(0,'#101726f5');bg.addColorStop(.56,'#0c101dfc');bg.addColorStop(1,'#100e18ed')
   rect(0,39,480,191,bg)
   for(const y of [39,229]){
     rect(0,y,480,1,'#85634b')
     rect(0,y,480*clamp(t/duration),1,'#e3b377')
   }
   u.save()
   u.beginPath();u.rect(0,40,480,189);u.clip()
   const haze=u.createRadialGradient(128,133,0,128,133,114)
   haze.addColorStop(0,c+'72');haze.addColorStop(1,c+'00')
   rect(0,40,247,189,haze)
   moon(64,0,PI*2,24,c+'20')
   moon(76,.5+t*.1,PI*2+t*.1,1.6,c)
   moon(80,3-t*.24,5.1-t*.24,1,'#ffdfac')
   for(let j=0;j<36;j++){
     const x=(j*137+t*9)%234,y=229-(t*(8+j%7)+j*37)%190
     rect(x,y,1+j%2,1+j%3,j%3?c+'88':'#ffe8bb')
   }
   h.clearRect(0,0,64,64)
   window.drawFighter(h,{kind:'boss',design:chapter.design,formArt,x:32,y:55,angle:PI/2,stage,rage:false},t)
   u.imageSmoothingEnabled=false
   const scale=3.5
   u.drawImage(head,round(128-32*scale-enter*98-exit*52),round(136-33*scale),64*scale,64*scale)
   u.restore()
   u.save();u.translate(round(75*enter+64*exit),0)
   const heading=place+'   /   '+(file?.title||subtitle)
   label(heading,338,78,min(10,216/heading.length),'#e6c596')
   const size=min(48,146/name.length)
   label(name,329,126,size,paper,true)
   rect(407,111,15,29,'#aa382a');rect(408,112,13,27,'#ef9d70');rect(409,113,11,25,'#a42c23')
   label('现',414.5,120,9,paper,true);label('身',414.5,131,9,paper,true)
   for(const x of [260,347])rect(x,161,69,1,'#957753')
   for(let i=-3;i<=3;i++)rect(338+i,158+Math.abs(i),1,7-2*Math.abs(i),c)
   const line=file?'「'+file.quote+'」':chapter.pattern?chapter.hint:tip
   label(line,338,187,min(12,222/line.length),file?'#f8dec1':c,!!file)
   if(file){
     const hint=chapter.pattern?chapter.hint:tip
     label(hint,338,212,min(9.5,213/hint.length),c)
   }
   u.restore()
   label(touch?'轻触跳过':'点击 / 回车跳过',433,250,8,'#e2d4be')
   u.restore()
 }
})()
