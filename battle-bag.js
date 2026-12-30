window.createBattleBag=function({recipes,planner,relicData,swapTarget,profile,makeDrop,putOn,sound,closeBag,clamp,amber,cyan,white,quality,panel,text,box,pairable,u,getLoot}){
const {max}=Math
let bagIndex=-1,bagDirect=false,bagItems=[],recipeIndex=0
const bagPageSize=14
function gearHint(item,worn){
 const rank=id=>worn.some(o=>o.kind===id)?2:bagItems.some(o=>o.kind===id)?1:0
 const options=recipes.filter(([a,b])=>item.kind===a||item.kind===b)
   .map(([a,b,name,effect])=>({other:a===item.kind?b:a,name,effect}))
   .sort((a,b)=>rank(b.other)-rank(a.other))
 if(!options.length)return ''
 const i=recipeIndex%options.length,{other,name,effect}=options[i]
 const ids=worn.map(o=>o.kind)
 const active=planner.combos(ids).some(r=>r[2]===name)
 const missing=!active&&rank(other)===2
 const replaced=missing&&swapTarget(item,worn)
 const after=missing&&planner.combos([...worn.filter(o=>o!==replaced).map(o=>o.kind),item.kind])
 const needsSub=missing&&!planner.combos([...ids,item.kind]).some(r=>r[2]===name)
 const prefix=active?'已激活':needsSub?'缺副武器':missing?after.some(r=>r[2]===name)?'装备激活':'先卸另一配件':'搭配'
 const label=prefix+' '+relicData[other][0]+' · '+name+'  '+effect
 return {label,active,page:options.length>1?(i+1)+' / '+options.length+'  ›':''}
}
function swapHint(item,worn){
 const links=items=>planner.combos(items.map(v=>v.kind)).map(r=>r[2])
 const before=links(worn),equipped=worn.includes(item)
 const old=equipped?item:swapTarget(item,worn)
 const next=worn.filter(v=>v!==old)
 if(!equipped)next.push(item)
 const after=links(next)
 const gain=after.filter(name=>!before.includes(name))
 const loss=before.filter(name=>!after.includes(name))
 if(!gain.length&&!loss.length)return ''
 return [gain.length?'激活 '+gain.join('、'):'',loss.length?'失去 '+loss.join('、'):''].filter(Boolean).join('   /   ')
}
function openBag(run,direct){
 recipeIndex=0
 bagDirect=direct
 const {bag,worn}=run.loot
 // Permanent weapons stay out of the expedition deck and campaign bag save.
 bagItems=bag.slice()
 profile.trophies.forEach((rank,i)=>{
   const id='boss'+i
   if(rank===3&&!bag.some(o=>o.kind===id))
     bagItems.push(worn.find(o=>o.kind===id)||makeDrop(id,0,0))
 })
 bagIndex=max(0,bag.length-1)
}

function switchItem(){
 const l=getLoot(),o=bagItems[bagIndex]
 if(!o)return
 putOn(o,l.worn.includes(o)?o:swapTarget(o))
 recipeIndex=0
 sound(550,1120,.12,.04,'triangle')
}
function bagKey(key){
 if(key==='Tab'){recipeIndex++;return}
 recipeIndex=0
 if(['Escape','KeyB','KeyI'].includes(key)){closeBag();return}
 if(key==='Enter'||key==='Space'||key==='KeyF'){switchItem();return}
 const delta=({PageDown:bagPageSize,PageUp:-bagPageSize,ArrowRight:1,ArrowLeft:-1,ArrowUp:-7,ArrowDown:7,KeyD:1,KeyA:-1,KeyW:-7,KeyS:7})[key]
 if(delta)bagIndex=clamp(bagIndex+delta,0,max(0,bagItems.length-1))
}
const slots=['主武器','副武器','配件','配件']
function equipped(worn,i){return worn.filter(v=>v.slot===slots[i])[i===3?1:0]}
function bagTap(x,y){
 if(y>=52&&y<83&&x>=60&&x<428){
   const i=Math.floor((x-60)/92),worn=getLoot().worn
   const item=equipped(worn,i)||bagItems.find(o=>o.slot===slots[i]&&!worn.includes(o))
   if(item){bagIndex=bagItems.indexOf(item);recipeIndex=0}
   return
 }
 if(y>=193&&y<=241&&x>=58&&x<=320){recipeIndex++;return}
 recipeIndex=0
 if(y<54&&x>=150&&x<=300&&bagItems.length>bagPageSize){
   const page=Math.floor(bagIndex/bagPageSize)+(x<225?-1:1)
   bagIndex=clamp(page,0,Math.ceil(bagItems.length/bagPageSize)-1)*bagPageSize
   return
 }
 if(y<54&&x>359){closeBag();return}
 if(y>=201&&y<242&&x>=326&&x<=422){switchItem();return}
 if(x<58||x>=422||y<90||y>=192)return
 const i=bagIndex-bagIndex%bagPageSize+Math.floor((x-58)/52)+7*Math.floor((y-90)/51)
 if(i<bagItems.length)bagIndex=i
}
function bagCard(run,anim,touch,between=false){
 const worn=run.loot.worn,bag=bagItems,item=bag[bagIndex]
 const page=Math.floor(bagIndex/bagPageSize),pages=Math.ceil(bag.length/bagPageSize)
 const hue=o=>({传说:amber,稀有:'#d5a1ff',精良:cyan})[quality(o.kind)]
 panel(44,17,392,236,'#b88d55')
 text('灵异道具',61,36,13,amber,'left')
 if(pages>1){
   text('‹ 上页',177,36,9,page?cyan:'#778599')
   text((page+1)+' / '+pages,225,36,8,white)
   text('下页 ›',273,36,9,page+1<pages?cyan:'#778599')
 }else text('主武器 + 副武器 + 两件配件',226,36,8,white)
 text(between?'返回结算':bagDirect?'返回战斗':'返回暂停',392,36,9,cyan)

 slots.forEach((slot,i)=>{
   const o=equipped(worn,i),x=60+i*92
   box(x,52,86,31,o&&o===item?'#69432c':'#14283b')
   text(slot,x+43,60,7,'#93aabd')
   text(o?.name||(i===0?'守夜刀':'空'),x+43,74,9,o?hue(o):'#8999ac')
 })
 for(let i=0;i<bagPageSize;i++){
   const index=page*bagPageSize+i
   const x=60+i%7*52,y=91+Math.floor(i/7)*51,o=bag[index],active=index===bagIndex&&o
   const partner=o&&pairable(item,o)
   box(x,y,46,46,active?'#69432c':partner?'#12424d':o?'#1c2c43':'#101f30')
   if(!o)continue
   const color=hue(o)
   if(active){
     for(const j of [0,45]){box(x,y+j,46,1,amber);box(x+j,y,1,46,amber)}
   }
   window.drawDrop(u,x+23,y+30,o.kind,anim,1,o.rare)
   text(o.name,x+23,y+39,7,color)
   if(partner)text('+',x+39,y+7,9,amber)
   if(worn.includes(o))text('◆',x+6,y+7,6,cyan)
 }
 if(!item){
   text(run.duel?'攻击首领，击落灵异道具':run.explore?'击败敌人拾取灵异道具，宝箱只加属性':'击败首领获得灵异道具',240,217,10,white)
 }else{
   const current=worn.includes(item),old=swapTarget(item,worn)
   text(quality(item.kind)+' · '+item.name+'   '+item.slot,61,207,9,hue(item),'left')
   const hint=gearHint(item,worn)
   text(item.desc,61,hint?219:224,8,white,'left')
   if(hint){
     text(hint.label,61,231,7.5,hint.active?cyan:amber,'left')
     if(hint.page)text(hint.page,293,207,8,amber)
   }
   box(326,201,96,33,current?'#25445a':'#a23929')
   text(current?'卸下':old?'替换'+old.name:'装备',374,218,9,white)
 }
 const active=planner.combos(worn.map(o=>o.kind)).map(r=>r[2])
 const changes=item&&swapHint(item,worn)
 if(changes)text((worn.includes(item)?'卸下后':'换上后')+'   '+changes,240,244,7.5,amber)
 else text(active.length?'已激活  '+active.join('  ·  '):touch?'点说明切换组合    + 可搭配    ◆ 已装备':'方向键选择    回车装卸    Tab 看组合    + 可搭配    B 返回',240,244,7,'#a9bfce')
}
return {open:openBag,gearHint,swapHint,key:bagKey,tap:bagTap,draw:bagCard,get active(){return bagIndex>=0},get direct(){return bagDirect},reset(){bagIndex=-1;bagItems=[];recipeIndex=0}}
}
