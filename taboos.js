// Case order matches the archive. Each encounter has its own timing and condition.
;(()=>{
const tips={
 seat:'找到空座，站定一秒',planks:'记住亮板顺序，再依次踩过',
 gaze:'泉眼睁开时，斩射即死',door:'第三声响时背对红门',
 stop:'最后半秒，松开移动',walk:'最后半秒，走动勿撞墙',hush:'最后半秒，松开斩和射',
 flee:'离开红圈',back:'出红圈，再回到圈里',lane:'离开红色通道',
 shelter:'站入青印',vigil:'青印内站定一秒',return:'踩青印，再回起点',
 relay:'依次踩亮三枚青印',shuttle:'远端、起点、远端各踩一次',
 follow:'最后一秒，跟紧游灯',brake:'先走到青印，再停半秒',
 ring:'留在两圈之间',shadow:'躲开一秒前的脚印',trail:'跑满一百步',
 knock:'点斩三次',reply:'先点射，再点斩',seal:'青印内点斩封印',
 quiet:'站定并松开斩射一秒',beat:'移动、停步，各半秒',frost:'走出红圈再静止一秒',
 release:'点斩一次，随后静默一秒',pulse:'走出红圈两次，中途回圈'
}
// Boss threshold, boss edict, room or interaction, room edict.
const rows=[
 '50 门外三响 hush guard 雨巷止声 quiet',
 '65 渡船离岸 follow trap 断缆登岸 shelter',
 '35 纸灰沾身 flee armory 破纸点睛 seal',
 '80 脚步相随 quiet trap 倒足回身 return',
 '20 鬼街封路 lane guard 糖人索寿 trail',
 '65 梦中禁声 hush lamp 梦灯守夜 vigil',
 '35 镜中换命 return guard 碎镜重圆 relay',
 '20 钟响止步 stop elite 更鼓三叩 knock',
 '80 避开天光 lane guard 藏身暗影 shelter',
 '50 山息未止 pulse trap 山脊起伏 beat',
 '65 红衣问路 hush guard 雪地藏踪 shadow',
 '35 井口索命 ring lamp 还愿投钱 release',
 '80 不许停步 walk trap 断崖奔命 trail',
 '20 迷城归位 back guard 踏石过沙 relay',
 '50 阴信勿答 quiet armory 封缄退信 reply',
 '35 村口留客 shadow trap 倒映换岸 return',
 '65 昨日重来 shuttle elite 铜像叩钟 knock',
 '20 日蚀追身 follow lamp 朝阳守火 vigil',
 '80 恶鬼回望 brake trap 哑雷禁声 hush',
 '35 天缝落下 lane lamp 闭门落印 seal',
 '65 花轿借路 lane guard 迎亲让道 brake',
 '20 寿宴禁声 hush elite 离席避寿 flee',
 '35 房号归零 return guard 七号房叩门 knock',
 '80 爹娘唤名 quiet lamp 纸眼闭合 release',
 '50 点兵立定 brake elite 斩旗镇墓 seal',
 '35 台下禁喝彩 hush guard 看台入座 seat',
 '20 多走一步 stop guard 数步过桥 planks',
 '65 画中归魂 back elite 追还五官 follow',
 '80 香灰落地 flee lamp 三炷香 knock',
 '50 秤杆须平 ring trap 归秤复位 return',
 '35 鼓停人停 beat guard 铜鼓三响 knock',
 '65 旧址回信 return trap 逆行投递 shuttle',
 '20 灰雨灼身 frost guard 雪泥留痕 shadow',
 '80 摇篮不停 follow guard 哄睡禁声 quiet',
 '50 灯船借道 lane lamp 河灯引渡 follow',
 '35 寿衣合拢 pulse trap 红线穿针 relay',
 '20 点名勿应 hush armory 朱笔销名 seal',
 '65 搬家不停 trail trap 绳桥折返 back',
 '35 烛灭归位 vigil lamp 分火还烛 return',
 '80 阴兵借道 lane trap 蹄声落定 beat',
 '50 哭声勿答 quiet trap 回声断绝 release',
 '20 掌印锁魂 flee trap 牵手脱身 frost',
 '65 心跳不息 walk trap 城墙复脉 pulse',
 '35 香烟倒灌 ring lamp 反香还愿 reply',
 '80 白骨归舟 return trap 长骨桥借步 relay',
 '50 空棺让路 lane guard 移棺随行 follow',
 '35 影子尾随 shadow guard 唤影归身 back',
 '65 百目窥身 gaze elite 闭眼静息 quiet',
 '20 第三声勿回头 door lamp 第一声叩门 release',
 '35 归还此页 seal elite 审判落笔 reply'
]
function rule(name,kind){return {name,kind,tip:tips[kind]}}
// These room tasks have a definite final action. Survival checks still
// require the player to be safe at the end of the countdown.
const onCompletion=new Set(['quiet','vigil','brake','seal','return','relay','shuttle','trail','pulse','beat','knock','reply','release','frost'])
window.caseTaboos=rows.map(row=>{
 const [hp,name,kind,room,title,key]=row.split(' ')
 const event=room==='lamp'?'点灯':room==='armory'?'开箱':'清场'
 return {...rule(name,kind),hp:Number(hp),room:{...rule(title,key),room,event,onCompletion:onCompletion.has(key)}}
})
// Choose a walkable line toward the landmark. Check the whole route at hero radius,
// including diagonal corners. A short corridor scales down both travel and target size.
function route(p,clear,goal){
 let best=-Infinity,path
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const norm=Math.hypot(dx,dy),ux=dx/norm,uy=dy/norm
   let length=0
   for(let i=1;i<=90;i++){
     const x=p.x+i*ux,y=p.y+i*uy
     if(!clear(x,y)||!clear(x-ux,y)||!clear(x,y-uy))break
     length=i
   }
   const score=length+Math.min(1,length/60)*20*((goal.x-p.x)*ux+(goal.y-p.y)*uy)/(Math.hypot(goal.x-p.x,goal.y-p.y)||1)
   if(score>best){best=score;path={ux,uy,length}}
 }
 return path
}
// The ferry follows the wharf. Enter from the side piers before turning downstream.
function ferry(p,v,clear){
 if(v?.type!=='wharf')return
 // Curved banks share the central channel. Approach it before crossing.
 const y=v.plan?Math.max(120,Math.min(182,p.y)):Math.max(v.top+20,Math.min(v.bottom-20,p.y))
 const toward=p.x>240?-1:1
 for(const dir of [toward,-toward])for(const width of [112,84,60]){
   const path=[],dy=y-p.y,bend=y>151?-14:14
   const ramp=Math.ceil(Math.abs(dy))
   for(let i=0;i<ramp;i++)path.push({x:p.x,y:p.y+dy*i/ramp})
   for(let i=0;i<=width;i++)path.push({x:p.x+dir*i,y:y+bend*Math.sin(Math.PI*i/width)})
   if(!path.every(o=>clear(o.x,o.y)))continue
   return path
 }
}
window.startTaboo=(id,p,room=false,clear=()=>true,goal={x:240,y:151},venue)=>{
 const file=window.caseTaboos[id],spec=room?file.room:file,{kind}=spec
 const scene=window.sceneTaboo(spec,p,venue)
 if(scene)return scene
 const {x,y}=p,{ux,uy,length}=route(p,clear,goal)
 const stream=kind==='follow'&&ferry(p,venue,clear)
 const r=Math.min(42,length*.57),radius=stream?13:Math.min(13,length*.13)
 const point=f=>({x:x+ux*length*f,y:y+uy*length*f})
 const lantern=elapsed=>stream?stream[Math.round((stream.length-1)*(.5-.44*Math.cos(elapsed*204/stream.length)))]:point(.5-.32*Math.cos(elapsed*2.1))
 const steps={return:[.86,0],relay:[.29,.57,.86],shuttle:[.86,0,.86],shelter:[.8],brake:[.8],seal:[.8],vigil:[.8]}[kind]
 const duration=['shuttle','seal','relay','vigil','return','pulse','reply','knock','release','beat','follow'].includes(kind)?5:kind==='back'||kind==='frost'||kind==='brake'?4:3
 let held=0,prevCut=true,prevShot=true,last={x,y},distance=0,history=[{x,y,time:0}]
 const action=['knock','reply','seal','release','hush','quiet'].includes(kind)
 return {...spec,x,y,r,radius,ux,uy,duration,left:duration,safe:false,out:false,action,
   target:steps?point(steps[0]):kind==='follow'?lantern(0):null,stream,index:0,
   tick(dt,hero,input){
     this.left=Math.max(0,this.left-dt)
     const elapsed=duration-this.left,d=Math.hypot(hero.x-x,hero.y-y),outside=d>r
     const cut=!!input.cut&&!prevCut,shot=!!input.shoot&&!prevShot
     prevCut=!!input.cut;prevShot=!!input.shoot
     const still=!input.x&&!input.y,silent=!input.cut&&!input.shoot
     const within=(pt,size)=>Math.hypot(hero.x-pt.x,hero.y-pt.y)<=size
     const sustain=(ok,seconds)=>{
       held=ok?held+dt:0
       this.progress=Math.min(1,held/seconds)
       return held>=seconds-1e-7
     }
     this.out||=outside
     if(steps){
       const on=within(this.target,radius)
       if(kind==='vigil'||kind==='brake')this.safe=sustain(on&&still,kind==='vigil'?1:.5)
       else if(kind==='seal')this.safe||=on&&cut
       else if(kind==='shelter')this.safe=on
       else if(!this.safe&&on){
         this.index++
         this.safe=this.index===steps.length
         if(!this.safe)this.target=point(steps[this.index])
       }
       if(steps.length>1)this.tip=spec.tip+' '+this.index+'/'+steps.length
     }else switch(kind){
       case 'follow':
         this.target=lantern(elapsed)
         this.safe=sustain(within(this.target,radius+6),1);break
       case 'shadow':
         history.push({x:hero.x,y:hero.y,time:elapsed})
         while(history.length>1&&history[1].time<=elapsed-1)history.shift()
         this.ghost=history[0];this.safe=!within(this.ghost,r*.7);break
       case 'trail':
         distance+=Math.hypot(hero.x-last.x,hero.y-last.y);last={x:hero.x,y:hero.y}
         this.tip=spec.tip+' '+Math.min(100,Math.floor(distance));this.safe=distance>=100;break
       case 'pulse':
         if(this.index===1?d<r*.72:outside)this.index=Math.min(3,this.index+1)
         this.tip=['走出红圈','回到圈心','再次出圈','已脱身'][this.index];this.safe=this.index===3;break
       case 'beat':
         if(!this.index&&sustain(hero.moving,.5)){this.index=1;held=this.progress=0;this.tip='现在停步半秒'}
         this.safe=this.index&&sustain(still,.5);break
       case 'knock':
         if(cut)this.index=Math.min(3,this.index+1)
         this.tip=spec.tip+' '+this.index+'/3';this.safe=this.index===3;break
       case 'reply':
         if(shot)this.index=1
         if(this.index)this.tip='现在点斩'
         this.safe||=this.index&&cut&&!shot;break
       case 'release':
         if(cut){this.index=1;this.tip='松开斩和射一秒'}
         this.safe=this.index&&sustain(silent,1);break
       case 'quiet':this.safe=sustain(still&&silent,1);break
       case 'frost':this.safe=sustain(outside&&still,1);break
       case 'ring':this.safe=d>r*.6&&d<=r*1.35;break
       case 'back':this.safe=this.out&&!outside;break
       case 'flee':this.safe=outside;break
       case 'lane':this.safe=Math.abs((hero.x-x)*ux+(hero.y-y)*uy)>r*.8;break
       case 'stop':this.safe=sustain(still,.5);break
       case 'walk':this.safe=sustain(hero.moving,.5);break
       case 'hush':this.safe=sustain(silent,.5);break
     }
     if(this.safe&&spec.onCompletion)return 'pass'
     return this.left>1e-7?'live':this.safe?'pass':'dead'
   }
 }
}
})()
