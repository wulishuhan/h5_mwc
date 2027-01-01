// Collection catalogue. Gear is earned in combat.
;(()=>{
window.createForge=function({profile,regularIds,relicData,lootSlot,unlockedGear,recipes,chapters,journey,u,text,box,panel,isTouch=()=>false}){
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
 // Inventory changes only outside the catalogue. Keep category positions by
 // item id so the filtered grid never points at the wrong boss.
 let group=0,ownedOnly=false,available,owned,gear,pairIndex,pairs
 const selected=[]
 const list=()=>ownedOnly?owned[group]:groups[group]
 const item=()=>selected[group]
 const index=()=>list().indexOf(item())
 const page=()=>Math.floor(index()/size)
 const pages=()=>Math.ceil(list().length/size)
 const partner=([a,b],id)=>a===id?b:a
 function select(g,id=selected[g]){
   group=g
   const current=list()
   selected[g]=current.includes(id)?id:current[0]
   pairIndex=0
   const priority=k=>gear.includes(k)?2:available.has(k)?1:0
   pairs=recipes.filter(([a,b])=>a===item()||b===item())
     .sort((a,b)=>priority(partner(b,item()))-priority(partner(a,item())))
 }
 function refresh(){
   available=unlockedGear()
   gear=profile.builds[profile.activeBuild]
   owned=groups.map(ids=>ids.filter(k=>available.has(k)))
   select(group)
 }
 function open(){
   ownedOnly=false
   selected.length=0
   refresh()
   const first=gear.find(id=>available.has(id))||all.find(id=>available.has(id))||all[0]
   select(groups.findIndex(ids=>ids.includes(first)),first)
 }
 function filter(){
   ownedOnly=!ownedOnly
   if(ownedOnly&&!owned[group].length&&available.size){
     select(owned.findIndex(ids=>ids.length))
   }else select(group)
 }
 function locate(){
   if(group===3&&item())journey.locate(bossIds.indexOf(item()))
 }
 function equip(){
   if(available.has(item()))journey.equipFromBag(item())
 }
 function turn(d){
   const n=pages()
   if(n>1)select(group,list()[(page()+d+n)%n*size])
 }
 function cyclePair(d){
   if(pairs.length>1)pairIndex=(pairIndex+d+pairs.length)%pairs.length
 }
 function canSwipe(x,y){
   return pages()>1&&x>=30&&x<262&&y>=82&&y<211
 }
 function key(k,back,medals){
   if(k==='Escape'||k==='KeyY'){back();return}
   if(k==='KeyB'){equip();return}
   if(k==='KeyF'){filter();return}
   if(k==='KeyQ'||k==='KeyE'){cyclePair(k==='KeyQ'?-1:1);return}
   if(k==='Enter'){locate();return}
   if(k==='PageDown'||k==='PageUp'){turn(k==='PageDown'?1:-1);return}
   if(k==='KeyA'){medals();return}
   if(k==='Tab'){select((group+1)%groups.length);return}
   const d=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4})[k]
   if(d&&list()[index()+d])select(group,list()[index()+d])
 }
 function tap(x,y,back,medals){
   if(y<48){
     if(y>=17&&x>=390&&x<=455)back()
     else if(y>=17&&x>=320&&x<386)medals()
     else if(y>=17&&x>=198&&x<316)filter()
     return
   }
   if(y<80&&x>=30&&x<450){
     const g=Math.floor((x-30)/105)
     if(g!==group)select(g)
     return
   }
   if(x>=30&&x<262&&y>=82&&y<211){
     const i=page()*size+Math.floor((y-82)/43)*4+Math.floor((x-30)/58)
     if(list()[i])select(group,list()[i])
   }else if(x>=276&&x<=450&&y>=205&&y<=241){
     if(!item())filter()
     else if(group===3&&(!available.has(item())||x<=362))locate()
     else if(group!==3||x>=366)equip()
   }else if(x>=276&&x<=450&&y>=131&&y<=158&&pairs.length>1){
     if(x<309)cyclePair(-1)
     else if(x>419)cyclePair(1)
   }else if(y>=212&&y<=242&&x>=30&&x<262&&pages()>1){
     if(x<=110)turn(-1)
     else if(x>=178)turn(1)
   }
 }
 function action(x,y,w,h,label,active=false){
   box(x,y,w,h,active?'#a93928':'#20374a')
   if(active)box(x,y,w,1,gold)
   text(label,x+w/2,y+h/2,10,active?white:'#e1ebef')
 }
 function description(desc){
   if(desc.length<=18)return [desc]
   // Longer boss descriptions start with a trigger, followed by the attack.
   const parts=desc.split(' · ')
   if(parts.length===2&&parts.every(s=>s.length<=18))return parts
   const mid=Math.ceil(desc.length/2)
   let split=mid,best=Infinity
   for(let i=Math.max(4,desc.length-18);i<=Math.min(18,desc.length-4);i++){
     if(desc[i-1]==='，'&&Math.abs(i-mid)<best){
       split=i;best=Math.abs(i-mid)
     }
   }
   return [desc.slice(0,split),desc.slice(split)]
 }
 function detail(id){
   const [name,desc]=relicData[id],known=available.has(id),boss=bossIds.indexOf(id)
   const paired=pairs[pairIndex]
   text(name,280,95,12,gold,'left')
   text(gear.includes(id)?'已装备':known?'已入藏':'未入藏',447,95,8.5,known?aqua:dim,'right')
   description(desc).forEach((line,j)=>text(line,280,112+j*11,9,white,'left'))
   if(paired){
     const other=partner(paired,id)
     box(279,132,170,47,'#102437')
     if(pairs.length>1){
       action(279,132,28,24,'‹')
       action(421,132,28,24,'›')
     }
     text(paired[2]+(pairs.length>1?'   '+(pairIndex+1)+'/'+pairs.length:''),364,144,10,aqua)
     text('搭配 '+relicData[other][0]+(available.has(other)?'':'   ·   未入藏'),364,157,8.5,available.has(other)?white:dim)
     text(paired[3],364,170,Math.min(8.5,162/paired[3].length),white)
   }
   if(boss>=0){
     text(chapters[boss].name+' · 击败'+chapters[boss].boss,364,193,9,white)
     action(279,207,known?83:170,32,'前往城池',!known)
     if(known)action(366,207,83,32,'去配卡',true)
   }else{
     text(stories[id],364,paired?193:154,8.5,dim)
     if(known)action(279,207,170,32,'去配卡',true)
     else text('探索时击败敌人，拾取掉落',364,223,9,gold)
   }
 }
 function draw(t){
   box(0,0,480,270,'#030b16cf');panel(16,7,448,256,'#b78c58')
   const id=item(),first=page()*size
   text('灵异道具',30,32,13,gold,'left')
   text('灯砂 '+profile.dust,184,32,9,dim,'right')
   box(200,19,114,25,ownedOnly?'#185251':'#183044')
   box(208,27,10,10,ownedOnly?aqua:'#607788')
   box(209,28,8,8,'#0d1e2d')
   if(ownedOnly)text('✓',213,32,10,aqua)
   text('仅看已藏   '+available.size+'/'+all.length,264,32,9,ownedOnly?aqua:white)
   action(323,19,60,25,'成就')
   action(393,19,56,25,'‹ 返回')
   labels.forEach((label,i)=>{
     const x=30+i*105
     box(x,50,101,26,i===group?'#893323':'#1b3146')
     if(i===group)box(x,75,101,1,gold)
     text(label,x+12,63,10,i===group?gold:white,'left')
     text(owned[i].length+'/'+groups[i].length,x+89,63,8.5,i===group?white:dim,'right')
   })
   box(268,83,1,154,'#394958')
   if(!id){
     text('暂无已藏'+labels[group],144,145,11,dim)
     text(group===3?'击败首领，收容专武':'探索时击败敌人，拾取掉落',364,142,9,white)
     action(279,207,170,32,'查看全部',true)
     return
   }
   list().slice(first,first+size).forEach((k,j)=>{
     const x=30+j%4*58,y=82+Math.floor(j/4)*43,has=available.has(k)
     if(k===id)box(x-1,y-1,57,42,gold)
     box(x,y,55,40,k===id?'#503929':has?'#193448':'#101f30')
     u.save();u.globalAlpha=has?1:.45
     window.drawDrop(u,x+27,y+24,k,t,1,false);u.restore()
     text(relicData[k][0],x+27,y+33,8.3,has?white:dim)
     if(gear.includes(k))text('装',x+47,y+8,8,aqua)
     else if(!has){
       box(x+44,y+5,5,4,'#8fa1b4')
       box(x+45,y+6,3,3,'#101f30')
       box(x+43,y+8,7,5,'#8fa1b4')
     }
   })
   if(pages()>1){
     action(30,215,80,25,'‹ 上页')
     text((page()+1)+' / '+pages(),144,228,9,gold)
     action(179,215,80,25,'下页 ›')
   }
   detail(id)
   const hint=group===3&&!available.has(id)?'首领胜场保底   '+(profile.trophies[bossIds.indexOf(id)]||0)+' / 3':''
   const help=isTouch()?pages()>1?'左右滑动翻页':'':[
     'Tab 分类','F 筛选',pairs.length>1?'Q / E 组合':'',available.has(id)?'B 配卡':'',group===3?'Enter 定位':''
   ].filter(Boolean).join('     ')
   text([hint,help].filter(Boolean).join('       '),240,249,8,dim)
 }
 return {open,key,tap,draw,turn,canSwipe,refresh}
}
})()
