// Permanent equipment ranks. Exploration and the mob trial share their damage rules.
;(()=>{
window.createForge=function({profile,persist,regularIds,relicData,lootSlot,unlockedGear,recipes,chapters,journey,u,text,box,panel,sound}){
 const bossIds=window.bossArms.map((_,i)=>'boss'+i),all=regularIds.concat(bossIds)
 const ranks=profile.ranks={},owned=unlockedGear()
 for(const id of all){
   const n=profile.savedRanks?.[id]
   if(owned.has(id)&&Number.isInteger(n)&&n>0&&n<=3)ranks[id]=n
 }
 delete profile.savedRanks
 const labels=['主武器','副武器','配件','收容物']
 const groups=labels.map(name=>regularIds.filter(id=>lootSlot(id)===name))
 groups[3]=bossIds
 const gold='#ffd184',aqua='#84efe4',white='#fff5da',dim='#a9bdcd'
 const prices=[6,12,20],size=12
 const bonus=ids=>ids.reduce((n,id)=>n+(ranks[id]||0)*3,0)
 let group=0,index=0,confirm=false,msg=''
 const list=()=>groups[group]
 const item=()=>list()[index]
 const unlocked=()=>unlockedGear().has(item())
 const cost=()=>unlocked()?prices[ranks[item()]||0]:group===3?undefined:10
 function select(g,i){
   group=g;index=Math.max(0,Math.min(list().length-1,i))
   confirm=false;msg=''
 }
 function open(){
   const first=profile.builds[profile.activeBuild][0]
   const g=groups.findIndex(l=>l.includes(first))
   if(g<0)select(0,0)
   else select(g,groups[g].indexOf(first))
 }
 function buy(){
   const id=item(),price=cost(),known=unlocked()
   if(!known&&group===3){journey.locate(index);return}
   if(price==null)return
   if(price>profile.dust){msg='还差 '+(price-profile.dust)+' 灯砂';return}
   if(!confirm){confirm=true;msg='';return}
   confirm=false
   const prior=ranks[id]||0
   profile.dust-=price
   if(known)ranks[id]=prior+1
   else profile.collection.push(id)
   if(!persist()){
     profile.dust+=price
     if(known){if(prior)ranks[id]=prior;else delete ranks[id]}
     else profile.collection.pop()
     msg='存档失败，未扣灯砂';return
   }
   sound(510,1290,.22,.05,'triangle')
   msg=known?'已强化 · 清怪伤害 +'+bonus([id])+'%':'已解锁 · 可在配卡中装备'
 }
 function turn(d){
   const n=Math.ceil(list().length/size)
   select(group,(Math.floor(index/size)+d+n)%n*size)
 }
 function key(k,back,medals){
   if(k==='Escape'){if(confirm)confirm=false;else back();return}
   if(k==='Enter'){buy();return}
   if(confirm)return
   if(k==='PageDown'||k==='PageUp'){turn(k==='PageDown'?1:-1);return}
   if(k==='KeyA'){medals();return}
   if(k==='Tab'){select((group+1)%4,0);return}
   const d=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4})[k]
   if(d)select(group,index+d)
 }
 function tap(x,y,back,medals){
   if(confirm){
     if(y>=147&&y<=180){
       if(x>=123&&x<=229)confirm=false
       else if(x>=251&&x<=357)buy()
     }
     return
   }
   if(y<48){if(x>=390)back();else if(x>=320)medals();return}
   if(y<80&&x>=30&&x<450){select(Math.floor((x-30)/105),0);return}
   if(x>=30&&x<262&&y>=82&&y<211){
     const i=Math.floor(index/size)*size+Math.floor((y-82)/43)*4+Math.floor((x-30)/58)
     if(i<list().length)select(group,i)
   }else if(x>=276&&x<=450&&y>=205&&y<=241)buy()
   else if(y>=212&&y<=246&&x>=30&&x<262&&list().length>size)
     turn(x<144?-1:1)
 }
 function draw(t){
   box(0,0,480,270,'#030b16cf');panel(16,7,448,256,'#b78c58')
   const id=item(),rank=ranks[id]||0,available=unlockedGear(),known=available.has(id)
   const price=cost(),page=Math.floor(index/size),name=relicData[id][0]
   text('灵异道具',70,33,13,gold)
   text('灯砂 '+profile.dust,166,33,11,aqua)
   text('收藏 '+all.filter(k=>available.has(k)).length+' / '+all.length,257,33,9,dim)
   text('成就',353,33,10,white);text('返回',421,33,10,gold)
   labels.forEach((label,i)=>{
     box(30+i*105,50,101,26,i===group?'#963622':'#1b3146')
     text(label,80+i*105,63,10,i===group?gold:white)
   })
   list().slice(page*size,page*size+size).forEach((k,j)=>{
     const x=30+j%4*58,y=82+Math.floor(j/4)*43,has=available.has(k)
     box(x,y,55,40,k===id?'#64452f':'#14263a')
     if(k===id)box(x,y,55,1,gold)
     u.save();u.globalAlpha=has?1:.52
     window.drawDrop(u,x+27,y+25,k,t,1,false);u.restore()
     text(relicData[k][0],x+27,y+33,8.3,has?white:dim)
     if(ranks[k])text('+'+ranks[k],x+46,y+8,7.5,gold)
     if(!has)text('◇',x+46,y+8,8,dim)
   })
   if(list().length>size){
     box(30,215,229,25,'#1b3146')
     text('‹ 上页',70,228,10,white);text((page+1)+' / '+Math.ceil(list().length/size),144,228,9,gold);text('下页 ›',218,228,10,white)
   }else text('◇ 未收集    ·    清房和通关可得灯砂',144,227,8.5,dim)
   box(268,83,1,154,'#394958')
   text(name+(rank?'  +'+rank:''),364,96,13,gold)
   const desc=relicData[id][1]
   for(let j=0;j<desc.length;j+=18)text(desc.slice(j,j+18),364,116+j/18*12,9,white)
   const pair=recipes.find(([a,b])=>a===id||b===id)
   if(group===3){
     text('探索 '+chapters[index].name+' · 击败'+chapters[index].boss,364,148,8.5,aqua)
     text(known?'收容物已入藏':'通关必得收容物',364,165,9,white)
   }else if(pair){
     text('搭配 '+relicData[pair[0]===id?pair[1]:pair[0]][0],364,148,9,dim)
     text(pair[2],364,165,10,aqua)
   }else text(known?'已入藏':'探索拾取或灯砂解锁',364,156,9,aqua)
   text(msg||(known?'装备时清怪伤害 +'+rank*3+'%'+(rank<3?' → +'+(rank+1)*3+'%':''):'解锁后可永久配卡'),364,190,9,msg?gold:dim)
   box(279,207,170,32,!known&&group===3||price!=null&&price<=profile.dust?'#ad3825':'#253c50')
   text(price==null?(known?'已满级':'前往城池'):(known?'强化':'解锁')+'  ·  '+price+' 灯砂',364,223,11,white)
   const {n,next,duration}=journey.mastery()
   box(30,246,229,3,'#254157');box(30,246,229*Math.min(1,n/(next||20)),3,gold)
   text((next?'通关 '+n+'/'+next+' 城':'已满级')+'  ·  狂斩 '+duration.toFixed(1)+' 秒'+(next?' → '+(duration+.2).toFixed(1)+' 秒':''),364,250,8,aqua)
   if(!confirm)return
   box(0,0,480,270,'#020914c9');panel(108,84,264,108,'#cb9856')
   text((known?'强化':'解锁')+'「'+name+'」？',240,105,13,gold)
   text('灯砂  '+profile.dust+'  →  '+(profile.dust-price),240,128,10,white)
   box(123,148,106,31,'#20364c');text('取消',176,164,11,white)
   box(251,148,106,31,'#ad3825');text('确认',304,164,11,white)
 }
 return {open,key,tap,draw,bonus}
}
})()
