// Collection catalogue. Gear is earned in combat.
;(()=>{
window.createForge=function({profile,persist,regularIds,relicData,lootSlot,unlockedGear,recipes,chapters,journey,u,text,box,panel,sound}){
 const bossIds=window.bossArms.map((_,i)=>'boss'+i),all=regularIds.concat(bossIds)
 const labels=['主武器','副武器','配件','收容物']
 const groups=labels.map(name=>regularIds.filter(id=>lootSlot(id)===name))
 groups[3]=bossIds
 const gold='#ffd184',aqua='#84efe4',white='#fff5da',dim='#a9bdcd'
 const size=12
 const stories={
   sunblade:'七枚铜钱，夜里总多一枚。',storm:'雷响过后，门外有人报丧。',lotus:'匣里那件嫁衣，正合你身。',wisp:'剪掉的影子还在跟着你。',drum:'鼓皮下，有一颗心在跳。',nova:'炉里没点香，灰却烫手。',
   thorn:'棺里的人把钉子敲了出来。',rune:'朱砂未干，符上多了你的名。',tide:'每逢涨潮，玉里就有人敲窗。',rifle:'铳眼里偶尔有人往外看。',crossbow:'纸鸦飞回时，嘴里衔着头发。',split:'照过此镜的人，少了一根肋骨。',
   vortex:'风停时，能听见井底喊娘。',fuse:'香头朝哪边，尸首就朝哪边。',moon:'月圆之夜，骨坠渗血。',great:'刀还没出鞘，街尾已掉了头。',flame:'刀背刻着火葬场的炉号。',star:'弩弦每夜三更自己响一次。',
   spear:'枪尾的铃一响，死者齐齐起身。',fan:'扇面写满了明日的讣告。',mirror:'你已收刀，镜里的人还没停。',comet:'每次落锤，坟地就多一座碑。',blood:'拔下来时，牙根还在长。',echo:'敲一下，地下回两声。',
   wheel:'锯齿间缠着一缕湿发。',bow:'弦是从吊死鬼手里解下的。',frost:'从死者口中取出，至今未化。',ember:'珠中那团火，怕的是天亮。',magnet:'铃舌已失，过坟仍响。'
 }
 let group=0,index=0
 const list=()=>groups[group]
 const item=()=>list()[index]
 function select(g,i){
   group=g;index=Math.max(0,Math.min(list().length-1,i))

 }
 function open(){
   const first=profile.builds[profile.activeBuild][0]
   const g=groups.findIndex(l=>l.includes(first))
   if(g<0)select(0,0)
   else select(g,groups[g].indexOf(first))
 }
 function locate(){
   if(group===3)journey.locate(index)
 }
 function turn(d){
   const n=Math.ceil(list().length/size)
   select(group,(Math.floor(index/size)+d+n)%n*size)
 }
 function key(k,back,medals){
   if(k==='Escape'){back();return}
   if(k==='Enter'){locate();return}
   if(k==='PageDown'||k==='PageUp'){turn(k==='PageDown'?1:-1);return}
   if(k==='KeyA'){medals();return}
   if(k==='Tab'){select((group+1)%4,0);return}
   const d=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4})[k]
   if(d)select(group,index+d)
 }
 function tap(x,y,back,medals){
   if(y<48){if(x>=390)back();else if(x>=320)medals();return}
   if(y<80&&x>=30&&x<450){select(Math.floor((x-30)/105),0);return}
   if(x>=30&&x<262&&y>=82&&y<211){
     const i=Math.floor(index/size)*size+Math.floor((y-82)/43)*4+Math.floor((x-30)/58)
     if(i<list().length)select(group,i)
   }else if(x>=276&&x<=450&&y>=205&&y<=241)locate()
   else if(y>=212&&y<=246&&x>=30&&x<262&&list().length>size)
     turn(x<144?-1:1)
 }
 function draw(t){
   box(0,0,480,270,'#030b16cf');panel(16,7,448,256,'#b78c58')
   const id=item(),available=unlockedGear(),known=available.has(id)
   const page=Math.floor(index/size),name=relicData[id][0]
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

     if(!has)text('◇',x+46,y+8,8,dim)
   })
   if(list().length>size){
     box(30,215,229,25,'#1b3146')
     text('‹ 上页',70,228,10,white);text((page+1)+' / '+Math.ceil(list().length/size),144,228,9,gold);text('下页 ›',218,228,10,white)
   }else text('◇ 未收集    ·    清房和通关可得灯砂',144,227,8.5,dim)
   box(268,83,1,154,'#394958')
   text(name,364,96,13,gold)
   const desc=relicData[id][1]
   for(let j=0;j<desc.length;j+=18)text(desc.slice(j,j+18),364,116+j/18*12,9,white)
   const pair=recipes.find(([a,b])=>a===id||b===id)
   if(group===3){
     text('探索 '+chapters[index].name+' · 击败'+chapters[index].boss,364,148,8.5,aqua)
     text(pair?'配'+relicData[pair[1]][0]+' · '+pair[2]:'随机掉落 · 三胜保底',364,165,9,white)
   }else if(pair){
     text('搭配 '+relicData[pair[0]===id?pair[1]:pair[0]][0],364,148,9,dim)
     text(pair[2],364,165,10,aqua)
   }else text(known?'已入藏':'探索中击败敌人拾取',364,156,9,aqua)
   if(group===3&&pair)text(pair[3],364,188,8.5,gold)
   else text(known?'已入藏 · 可在配卡中选用':'尚未入藏',364,190,9,known?aqua:dim)
   if(group===3){
     box(279,207,170,32,'#ad3825')
     text('前往城池',364,223,11,white)
   }else text(stories[id]||'击败敌人 · 靠近拾取',364,222,8.5,white)
   text('五连杀触发狂斩 · 连杀越多持续越久',240,249,8,aqua)
 }
 return {open,key,tap,draw}
}
})()
