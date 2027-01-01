// The atlas owns the persistent plans. Battles receive fresh copies of their item IDs.
;(()=>{
'use strict'
const presets=[
 ['沉江镇尸','破势 · 贴身三连打出重浪',['sunblade','drum','tide','echo']],
 ['纸嫁焚香','远程 · 拉开距离回弹引雷',['storm','lotus','nova','split']],
 ['借火斩鬼','混合 · 第二刀后开火引爆',['sunblade','lotus','tide','nova']],
 ['赶尸夜行','穿刺 · 闪过首领打出重刺',['spear','wisp','thorn','frost']],
 ['白纸送煞','弹反 · 双刃夹击，反弹放剑雨',['fan','drum','rune','echo']],
 ['阴差过境','近战 · 巨刃与双锯清场',['great','wheel','moon','tide']]
]
const main='主武器',sub='副武器',acc='配件'
const slots=[main,sub,acc,acc]
const gold='#ffd184',aqua='#74f4df',pale='#fff3d6',dim='#a7bdcf',red='#ff9d86'
const clamp=(v,n)=>Math.max(0,Math.min(v,n-1))
window.createLoadouts=function({profile,unlockedGear,recipes,lootSlot,relicData,persist,u,box,text,panel,sound,isSaved,close,train,isTouch=()=>false,fromBag=()=>false}){
 const label=id=>relicData[id][0]
 const combos=ids=>recipes.filter(([a,b])=>ids.includes(a)&&ids.includes(b)&&
   (a!=='frost'||ids.some(id=>lootSlot(id)===sub)))
 const unlocked=unlockedGear()
 function clean(list){
   const ids=[]
   for(const id of new Set(Array.isArray(list)?list:[])){
     if(!unlocked.has(id))continue
     const slot=lootSlot(id)
     if(ids.filter(k=>lootSlot(k)===slot).length<(slot===acc?2:1))ids.push(id)
   }
   return ids
 }
 const defaults=[[],...presets.slice(0,3).map(p=>p[2])]
 const builds=profile.builds=defaults.map((ids,i)=>clean(Array.isArray(profile.builds?.[i])?profile.builds[i]:ids))
 if(!Number.isInteger(profile.activeBuild)||!builds[profile.activeBuild])profile.activeBuild=0
 const current=()=>builds[profile.activeBuild]
 function title(ids){
   const preset=presets.find(p=>p[2].length===ids.length&&p[2].every(k=>ids.includes(k)))
   return preset?.[0]||combos(ids)[0]?.[2]||(ids.length?label(ids[0]):'自由搭配')
 }
 function info(){
   const gear=ordered(),[weapon,secondary]=gear
   return {index:profile.activeBuild,weapon,secondary,gear,weaponName:weapon?label(weapon):'守夜刀',name:title(current()),skills:combos(current()).map(r=>r[2])}
 }
 const history=[]
 let pending=null,draft=null
 const perPage=4
 function editSlot(i){
   slot=i
   const other=i>=2?draft[5-i]:null
   list=pool.filter(k=>lootSlot(k)===slots[i]&&k!==other)
   cursor=Math.max(0,list.indexOf(draft[i]))
 }
 function customize(){
   tab=4;draft=ordered();editSlot(0)
 }
 function pageGear(step){
   if(pending||!step)return
   if(tab===3){
     const page=Math.floor(cursor/10),next=clamp(page+step,Math.ceil(list.length/10))
     if(page!==next)cursor=next*10
     return
   }
   if(tab!==4)return
   const pages=Math.ceil(list.length/perPage)
   if(pages>1)cursor=((Math.floor(cursor/perPage)+step+pages)%pages)*perPage
 }
 function saveDraft(){
   commit(draft.filter(Boolean));draft=null
 }
 function draftKey(k){
   if(['Escape','KeyB','KeyI'].includes(k)){open();return}
   if(/^Digit[1-4]$/.test(k))editSlot(+k.at(-1)-1)
   if(k==='Tab')editSlot((slot+1)%4)
   if(k==='ArrowRight'||k==='ArrowLeft')cursor=clamp(cursor+(k==='ArrowRight'?1:-1),list.length)
   if(k==='Space'||k==='KeyF')draft[slot]=list[cursor]
   if(k==='KeyX')draft[slot]=null
   if(k==='Enter')saveDraft()
 }
 function draftGrid(){
   const start=cursor-cursor%perPage
   const items=list.slice(start,start+perPage),width=Math.min(112,288/items.length)
   return {start,items,width,left:240-width*items.length/2}
 }
 function draftTap(x,y){
   if(y<52){
     if(x<132)open()
     else if(x>=348){draft.fill(null);editSlot(0)}
   }else if(y<97&&x>=64&&x<416)editSlot(Math.floor((x-64)/88))
   else if(y>=100&&y<159){
     if(x<96)pageGear(-1)
     else if(x>=384)pageGear(1)
     else{
       const {start,items,width,left}=draftGrid(),i=start+Math.floor((x-left)/width)
       if(items[i-start]){cursor=i;draft[slot]=list[i]}
     }
   }else if(y>=205&&y<=245){
     if(x>=64&&x<215)draft[slot]=null
     if(x>=225&&x<416)saveDraft()
   }
 }
 let pool=[],cursor=0,tab=0,choice=0,suggestions=[],anchor,slot=0,list=[],message=''
 const ping=()=>sound(510,960,.11,.04,'triangle')
 function change(d){
   pending=null
   profile.activeBuild=(profile.activeBuild+d+4)%4
   persist()
   return info()
 }
 function open(id){
   pending=null;draft=null
   pool=[...unlockedGear()]
   tab=cursor=choice=slot=0;message=''
   if(pool.includes(id)){
     const gear=ordered(),worn=gear.indexOf(id)
     // Preview a bag item without overwriting the active plan.
     const target=lootSlot(id)
     pick(worn>=0?worn:target===acc&&gear[2]&&!gear[3]?3:slots.indexOf(target))
     cursor=list.indexOf(id)
   }
 }
 function select(i){
   if(i===profile.activeBuild)return
   change(i-profile.activeBuild);ping();open()
 }
 function commit(ids,i=profile.activeBuild){
   const changedSlot=i!==profile.activeBuild
   profile.activeBuild=i
   if(ids.length!==builds[i].length||ids.some(k=>!builds[i].includes(k))){
     history[i]=builds[i]
     builds[i]=ids.slice()
     persist();ping()
   }else if(changedSlot)persist()
   tab=0;message=''
 }
 function undo(){
   const i=profile.activeBuild
   if(!history[i])return
   const before=history[i]
   commit(before);history[i]=null
 }
 // Only enumerate the owned slots. The first pair can already be played.
 function recommend(id){
   if(!pool.includes(id))return []
   const [weapons,secondaries,parts]=slots.slice(0,3).map(slot=>{
     if(slot!==acc&&slot===lootSlot(id))return [id]
     const items=pool.filter(k=>lootSlot(k)===slot)
     while(items.length<(slot===acc?2:1))items.push(null)
     return items
   })
   const best=new Map()
   for(const m of weapons)for(const s of secondaries)
     for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){
       const ids=[m,s,parts[i],parts[j]].filter(Boolean)
       if(!ids.includes(id))continue
       const skills=combos(ids)
       const key=skills.map(r=>r[2]).join('/')
       const linked=skills.filter(([a,b])=>a===id||b===id).length
       if(!linked)continue
       const score=skills.length*20+linked*5+ids.filter(k=>current().includes(k)).length
       if(!best.has(key)||best.get(key).score<score)best.set(key,{ids,skills,score})
     }
   return [...best.values()].sort((a,b)=>b.score-a.score).slice(0,3)
 }
 function ordered(ids=current()){
   return slots.map((slot,i)=>ids.filter(k=>lootSlot(k)===slot)[i===3?1:0])
 }
 const words=(s,x,y,z,c)=>text(s,x,y,z,c,'left')
 function pick(i){
   tab=3;slot=i;message=''
   const gear=ordered(),other=i>=2?gear[5-i]:null
   list=pool.filter(k=>lootSlot(k)===slots[i]&&k!==other)
   cursor=Math.max(0,list.indexOf(gear[i]))
 }
 function swapAccessory(i){
   if(i===slot)return
   const id=list[cursor]
   pick(i)
   if(list.includes(id))cursor=list.indexOf(id)
 }
 function preview(){
   const id=list[cursor],items=ordered(),old=items[slot]
   items[slot]=id===old?null:id
   return {old,id,next:items.filter(Boolean)}
 }
 function back(){
   if(tab===2){tab=3;message='';return}
   if(tab){tab=0;message=''}
   else close()
 }
 function switchTab(i){
   message='';choice=0
   if(i===2){
     if(tab===3&&!list.length){tab=1;return}
     anchor=tab===3?list[cursor]:ordered()[slot]||current()[0]||pool[0]
     suggestions=recommend(anchor)
   }
   tab=i
 }
 function apply(i,details=tab===2){
   if(!tab){pick(slot);return}
   if(tab===3){if(list.length)commit(preview().next);else back();return}
   choice=i
   const ids=tab===1?presets[i]?.[2]:suggestions[i]?.ids
   if(!ids)return
   const missing=ids.filter(id=>!pool.includes(id))
   if(!details&&missing.length){message='还需拾取  '+missing.map(label).join('、');return}
   if(!details&&ids.every(id=>current().includes(id))){message='当前方案已装备这套流派';return}
   message=''
   pending={details,missing,ids:ids.slice(),target:profile.activeBuild,name:tab===1?presets[i][0]:title(ids)}
 }
 function confirm(){
   const {ids,target,missing}=pending
   pending=null
   if(missing.length)return
   commit(ids,target);slot=0
 }
 function retarget(d){
   pending.target=(pending.target+d+builds.length)%builds.length
 }
 function key(k){
   if(tab===4){draftKey(k);return}
   if(!pending&&!tab&&k==='KeyC'){customize();return}
   if(pending){
     if(k==='Escape'||k==='KeyB'||k==='KeyI')pending=null
     else if(k==='Enter')confirm()
     else if(!pending.details)return
     else if(k==='ArrowLeft'||k==='ArrowRight')retarget(k==='ArrowLeft'?-1:1)
     else if(/^Digit[1-4]$/.test(k))pending.target=+k.at(-1)-1
     return
   }
   if(tab===1&&k==='KeyP'){apply(choice,true);return}
   if(k==='KeyT'){train();return}
   if(k==='Escape'){back();return}
   if(k==='KeyB'||k==='KeyI'){close();return}
   if(k==='Tab'){switchTab(tab===3?2:tab===0?1:0);return}
   if(k==='KeyZ'){undo();return}
   if(k==='KeyX'&&tab===3&&slot>=2){swapAccessory(5-slot);return}
   if(/^Digit[1-4]$/.test(k)){select(+k.at(-1)-1);return}
   if(['Enter','Space','KeyF'].includes(k)){apply(choice);return}
   const step=tab===3?5:1
   const d=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-step,ArrowDown:step,KeyA:-1,KeyD:1,KeyW:-step,KeyS:step})[k]
   if(!d)return
   message=''
   if(tab===3)cursor=clamp(cursor+d,list.length)
   else if(tab)choice=clamp(choice+d,tab===1?presets.length:suggestions.length)
   else slot=(slot+d+4)%4
 }
 function pickerCells(){
   const start=cursor-cursor%10,items=list.slice(start,start+10)
   const large=items.length<=4,w=large?86:70,h=large?82:49
   return items.map((k,i)=>({
     k,index:start+i,large,w,h,
     x:240+(i%5-(Math.min(items.length,5)-1)/2)*w,
     y:large?109:86+Math.floor(i/5)*h
   }))
 }
 function tap(x,y){
   if(tab===4){if(x>=52&&x<=428&&y>=16&&y<=254)draftTap(x,y);return}
   if(pending){
     if(!pending.details){
       if(y>=150&&y<=178){
         if(x>=110&&x<230)pending=null
         else if(x>=250&&x<=370)confirm()
       }
       return
     }
     if(y>=52&&y<81){
       if(x>=72&&x<120)retarget(-1)
       if(x>=360&&x<408)retarget(1)
     }else if(y>=218&&y<=242){
       if(x>=80&&x<=400&&pending.missing.length)pending=null
       else if(x>=80&&x<=230)pending=null
       else if(x>=250&&x<=400)confirm()
     }
     return
   }
   if(x<42||x>438||y<16||y>254)return
   if(y<60){
     if(x<128){if(tab)back();else train();return}
     if(!tab){
       if(x>357)undo()
       else if(x>=135&&x<190)select((profile.activeBuild+3)%4)
       else if(x>=290&&x<345)select((profile.activeBuild+1)%4)
     }else if(tab===3&&slot>=2&&x>=139&&x<335)swapAccessory(x<237?2:3)
     else if(tab===3&&list.length>10&&x>339)pageGear(x<385?-1:1)
     return
   }
   if(!tab){
     if(y<143&&x>=64&&x<416)pick(Math.floor((x-64)/88))
     else if(y>=206&&y<=244){
       if(x>=304&&x<416)close()
       else if(x>=184&&x<296)customize()
       else if(x>=64&&x<176)switchTab(1)
     }
   }else if(tab===3){
     if(y<158&&x>=65&&x<415){
       const hit=pickerCells().find(c=>Math.abs(x-c.x)<c.w/2&&Math.abs(y-c.y)<c.h/2)
       if(hit)cursor=hit.index
     }else if(y>=206&&y<=245){
       if(x>=244&&x<416)apply()
       else if(x>=64&&x<236)switchTab(2)
     }
   }else if(tab===1&&y<216&&x>=60&&x<420){
     choice=Math.floor((y-60)/26)
     message=''
     const top=63+choice*26
     if(y<top||y>=top+20)return
     if(x>=370)apply(choice,true)
     else if(x>=315&&x<365&&canEquip(presets[choice][2]))apply(choice)
   }else if(tab===2&&y<216)apply(Math.floor((y-60)/52))
 }
 function icon(id,x,y,t,scale=1){
   u.save();u.translate(x,y);u.scale(scale,scale)
   window.drawDrop(u,0,13,id,t,1,false)
   u.restore()
 }
 function actions(a,b){
   box(66,208,168,33,'#1d354b')
   text(a,150,225,11,pale)
   box(246,208,168,33,'#ac3724');box(246,208,168,1,gold)
   text(b,330,225,12,pale)
 }
 const hues=['#ffca77','#78ebdf','#bcabff','#ff9378']
 function draw(t){
   const ids=pending?.ids??(tab===4?draft.filter(Boolean):tab===3&&list.length&&!current().includes(list[cursor])?preview().next:
     tab===1?presets[choice][2]:tab===2&&suggestions[choice]?suggestions[choice].ids:current())
   const gear=ordered(ids),weapon=gear[0]
   const style=presets.find(p=>p[0]===title(ids))
   window.prepFrame(u,t,{text,weapon,gear,accent:({storm:'#bcabff',sunblade:'#ffca77',flame:'#ff7953',spear:'#78ebdf',fan:'#ff9bbc'})[weapon]||hues[pending?.target??profile.activeBuild],
     title:weapon?label(weapon):'守夜刀',subtitle:style?style[1].split(' · ')[0]+'流派':combos(ids).length+' 组组合技'},()=>sheet(t))
 }
 function sheet(t){
   if(tab===4){draftSheet(t);return}
   if(tab)words('‹  返回',62,39,10,dim)
   else{
     box(62,26,65,25,'#ac3724')
     text(isTouch()?'试炼场':'试炼场  T',95,39,10,pale)
   }
   box(62,55,356,1,'#304153')
   if(!tab)overview(t)
   else if(tab===3)picker(t)
   else catalog(t)
   if(pending)confirmation(t)
 }
 function confirmation(t){
   const {ids,target,name}=pending,prior=builds[target],old=ordered(prior)
   if(!pending.details){
     box(53,14,374,241,'#040a16ce')
     panel(96,83,288,108,'#bf9658')
     text('装备「'+name+'」？',240,106,14,gold)
     text('方案 '+(target+1)+(prior.length?' · 将替换「'+title(prior)+'」':' · 当前为空'),240,130,10,pale)
     box(110,150,120,28,'#20364c');text('取消',170,164,11,pale)
     box(250,150,120,28,'#ac3724');text('确认装备',310,164,11,pale)
     return
   }
   const before=combos(prior),after=combos(ids)
   const lost=before.filter(r=>!after.includes(r))
   const same=ids.length===prior.length&&ids.every(id=>prior.includes(id))
   box(53,14,374,241,'#040a16e6')
   panel(66,21,348,228,'#bf9658')
   text('预览 · '+name,240,40,14,gold)
   box(80,53,320,26,'#1b3248')
   text('‹',96,65,17,gold);text('›',384,65,17,gold)
   text('方案 '+(target+1)+'  ·  '+(prior.length?title(prior):'空位'),240,66,10,pale)
   const next=ordered(ids)
   // Match shared accessories to their existing positions before displaying changes.
   if((old[2]&&old[2]===next[3])||(old[3]&&old[3]===next[2]))[next[2],next[3]]=[next[3],next[2]]
   next.forEach((id,i)=>{
     const x=120+80*i,kept=old[i]===id
     if(!id){text(slots[i],x,100,9,dim);text('空位',x,120,9,dim);return}
     icon(id,x,100,t,1.1)
     text(label(id),x,120,10,kept?pale:aqua)
     const locked=pending.missing.includes(id)
     text(locked?'未获得':kept?'保留':old[i]?'替换'+label(old[i]):'新增',x,134,8,locked?red:dim)
   })
   box(81,146,318,1,'#314659')
   words('装备后',84,160,9,dim)
   words(after.map(r=>r[2]).join('  ·  ')||'暂无组合技',138,160,9.5,aqua)
   if(lost.length){
     words('失去',84,177,9,dim)
     words(lost.map(r=>r[2]).join('  ·  '),138,177,9.5,red)
   }
   if(pending.missing.length){
     text('还需拾取  '+pending.missing.map(label).join('、'),240,197,9,red)
     box(80,218,320,25,'#20364c');text('返回',240,230,11,pale)
     return
   }
   text(same?'这套搭配已保存在该方案':prior.length?'将替换方案 '+(target+1)+'，其他方案不变':'将保存到空方案 '+(target+1),240,lost.length?197:188,9,pale)
   box(80,218,150,25,'#20364c');text('取消',155,230,11,pale)
   box(250,218,150,25,'#ac3724');box(250,218,150,1,gold)
   text(same?'切换到此方案':'确认装备',325,230,11,pale)
 }
 function overview(t){
   const {name,index}=info(),active=combos(current())
   for(const x of [162,318]){
     box(x-16,26,32,25,'#223d50')
     text(x===162?'‹':'›',x,38,19,gold)
   }
   text((index+1)+'  ·  '+name,240,38,Math.min(14,116/(2.2+name.length)),gold)
   if(!isSaved())text('未保存',389,39,9,red)
   else if(history[index]){
     box(359,26,59,25,'#205354')
     text(isTouch()?'撤销':'撤销  Z',389,39,10,aqua)
   }
   ordered().forEach((id,i)=>{
     const x=108+i*88
     box(x-41,66,82,74,i===slot?'#223d50':'#14283b')
     const linked=active.some(([a,b])=>a===id||b===id)
     const hue=linked?aqua:dim
     if(i===slot)box(x-41,139,82,1,gold)
     if(id){
       const glow=u.createRadialGradient(x,103,1,x,103,32)
       glow.addColorStop(0,hues[i]+'63');glow.addColorStop(1,hues[i]+'00')
       u.fillStyle=glow;u.fillRect(x-35,78,70,48)
       for(const side of [-1,1]){
         const at=side===1?x+39:x-40
         box(at,67,1,7,i===slot?gold:hue);box(side===1?at-6:at,67,7,1,i===slot?gold:hue)
       }
       if(linked)text('◆',x+29,78,7,aqua)
     }
     text(i>=2?acc+' '+(i-1):slots[i],x,77,8.5,i===slot?gold:dim)
     if(id)icon(id,x,101,t,1.45)
     else text('＋',x,101,20,gold)
     if(id)text(label(id),x,128,10,pale)
     else if(!i)text('守夜刀 · 默认',x,128,9,dim)
   })
   if(active.length){
     const chain=active.find(([a,b])=>a===ordered()[slot]||b===ordered()[slot])
     if(chain){
       const ids=ordered(),a=108+ids.indexOf(chain[0])*88,b=108+ids.indexOf(chain[1])*88
       box(Math.min(a,b),146,Math.abs(b-a),1,'#488a90')
       for(const x of [a,b]){box(x,140,1,7,'#488a90');text('◆',x,146,6,aqua)}
       box(Math.min(a,b)+Math.abs(b-a)*(t*.55%1),145,4,2,pale)
     }
   }
   if(!active.length){
     text(!pool.length?'击败敌人并拾取道具后即可配卡':current().length?'选择已装备道具，查看可用搭配':'点 ＋ 选道具，或使用推荐流派',240,175,10,pale)
   }else active.forEach(([, ,name,effect],i)=>{
     const h=Math.min(17,54/active.length),y=177+(i-(active.length-1)/2)*h
     words('◆  '+name,81,y,10.5,aqua);words(effect,182,y,10,pale)
   })
   const buttons=['推荐流派','自主配卡',fromBag()?'返回背包':'选关']
   for(const [i,name] of buttons.entries()){
     const x=66+i*120
     box(x,208,108,33,['#1d354b','#205354','#ac3724'][i])
     text(isTouch()?name:name+'  '+['Tab','C','Esc'][i],x+54,225,11,pale)
   }
 }
 function draftSheet(t){
   const skills=combos(draft.filter(Boolean)),pages=Math.ceil(list.length/perPage)
   text('‹ 取消',92,34,10,pale)
   text('灵异道具 · 自主配卡 '+(profile.activeBuild+1),240,34,13,gold)
   text('清空',385,34,10,red)
   draft.forEach((id,i)=>{
     const x=108+i*88
     box(x-42,54,84,40,i===slot?'#59402a':'#192f44')
     if(i===slot)box(x-42,92,84,2,gold)
     text(slots[i]+(i>=2?' '+(i-1):''),x,65,9,i===slot?gold:dim)
     text(id?label(id):i?'＋':'守夜刀',x,82,11,id?pale:dim)
   })
   if(pages>1){
     text('‹',78,128,20,gold);text('›',402,128,20,gold)
     text((Math.floor(cursor/perPage)+1)+'/'+pages,402,149,8,dim)
   }
   const {start,items,width,left}=draftGrid()
   items.forEach((id,j)=>{
     const x=left+(j+.5)*width,chosen=id===draft[slot]
     box(x-width/2+2,101,width-4,56,chosen?'#205354':'#152b40')
     if(start+j===cursor)box(x-width/2+2,101,width-4,1,gold)
     icon(id,x,120,t,1.2)
     text(label(id),x,146,10,chosen?aqua:pale)
     if(chosen)text('◆',x+width/2-11,110,8,aqua)
   })
   text(relicData[list[cursor]]?.[1]||'探索击败敌人，拾取后即可配卡',240,170,9.5,pale)
   text(skills.map(r=>r[2]).join('  ·  ')||'尚未激活组合技',240,191,10,skills.length?aqua:dim)
   box(66,208,148,33,'#1d354b');text('卸下'+slots[slot],140,225,11,draft[slot]?pale:dim)
   box(226,208,188,33,'#ac3724');text('保存方案',320,225,11,pale)
 }
 function picker(t){
   const {id,old,next}=preview(),page=Math.floor(cursor/10)
   if(slot>=2){
     const gear=ordered()
     for(const i of [2,3]){
       const x=i===2?188:286,active=slot===i
       box(x-47,24,94,29,active?'#59402a':'#192f44')
       if(active)box(x-47,51,94,2,gold)
       text('配件 '+(i-1),x,32,8,active?gold:dim)
       text(gear[i]?label(gear[i]):'空位',x,44,9.5,pale)
     }
   }else text('选择'+slots[slot],240,38,13,gold)
   if(list.length>10){
     const pages=Math.ceil(list.length/10)
     text('‹',355,38,17,page?gold:'#536478')
     text((page+1)+' / '+pages,384,38,9,pale)
     text('›',412,38,17,page+1<pages?gold:'#536478')
   }
   for(const {x,y,k,w,h,large} of pickerCells()){
     const top=y-h/2+1
     box(x-w/2+2,top,w-4,h-3,k===id?'#654329':'#152b40')
     if(id===k)box(x-w/2+2,top,w-4,1,gold)
     icon(k,x,y-(large?9:8),t,large?1.65:1)
     text(label(k),x,y+(large?22:12),large?10:9,k===old?aqua:pale)
     if(k===old)text('◆',x-w/2+10,top+9,7,aqua)
   }
   if(!id){
     text('尚未收集可用的'+slots[slot],240,112,12,gold)
     text('探索中击败敌人，靠近掉落物拾取',240,144,10,pale)
     actions('查看搭配','返回')
     return
   }
   const before=combos(current()),after=combos(next)
   const gains=after.filter(r=>!before.includes(r)),losses=before.filter(r=>!after.includes(r))
   const changes=[...gains.map(r=>'＋'+r[2]),...losses.map(r=>'−'+r[2])]
   text(relicData[id][1],240,171,10,pale)
   const hint=(id===old?'已装备 · 卸下后 ':'')+(changes.join('   ')||'组合技不变')
   text(hint,240,190,Math.min(9,342/hint.length),gains.length?aqua:losses.length?red:dim)
   actions('围绕它配卡',id===old?'卸下 '+label(id):old?'替换 '+label(old):'装备 '+label(id))
 }
 function canEquip(ids){
   return ids.every(id=>pool.includes(id))&&!ids.every(id=>current().includes(id))
 }
 function catalog(t){
   const pro=tab===2
   text(pro&&anchor?'围绕「'+label(anchor)+'」配卡':'推荐流派',240,38,13,gold)
   const rows=pro?suggestions.map(s=>[s.skills.map(r=>r[2]).join(' · '),'',s.ids]):presets
   if(!rows.length)text(anchor?'还缺搭配道具，可在图鉴查看组合':'先在探索中拾取装备',240,134,10,pale)
   rows.forEach(([name,tip,ids],i)=>{
     const y=pro?86+52*i:73+26*i,missing=ids.filter(id=>!pool.includes(id))
     if(i===choice)box(60,y-(pro?25:12),360,pro?50:24,'#1b3348')
     if(!pro&&i===choice)box(60,y-12,2,24,gold)
     if(pro){
       ids.forEach((k,j)=>{icon(k,91+j*59,y-8,t);text(label(k),91+j*59,y+10,8,pale)})
       words(name,70,y+20,7.5,aqua)
     }else{
       words(name,70,y,10,gold)
       words(tip,147,y,9,pale)
     }
     const active=ids.every(k=>current().includes(k))
     if(pro)text(active?'已装备':'预览  ›',382,y,9,active?dim:aqua)
     else{
       if(canEquip(ids))box(315,y-10,50,20,'#ac3724')
       text(active?'已装备':missing.length?'缺 '+missing.length+' 件':'装备',340,y,9,active?dim:missing.length?red:pale)
       box(370,y-10,50,20,'#214056')
       text('预览',395,y,9,aqua)
     }
   })
   text(message||(pro?'先预览搭配，再选择保存到哪套方案':'点流派选中，点「装备」确认换装'),240,234,8.5,message?gold:dim)
 }
 return {presets,ordered,open,info,change,current,draw,tap,key,combos,recommend,pageGear,turnPage:pageGear,canSwipe:(x,y)=>!pending&&(tab===4&&list.length>perPage&&x>=96&&x<384&&y>=100&&y<159||tab===3&&list.length>10&&x>=65&&x<415&&y>=60&&y<158)}
}
})()
