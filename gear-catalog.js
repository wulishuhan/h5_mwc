'use strict'

window.createGearCatalog=function(bossArms){
 const relics=[
  ['镜心','每刀首次弹反','额外反射一枚镜弹'],
  ['花雨','每射出三发子弹','第三发分裂为三箭'],
  ['震岳','第三刀命中','落点爆开一道震波'],
  ['归钟','每次破势时','得盾，最多三层，绝境刷新闪避']
 ]
 const relicData={
  sunblade:['七星镇尸剑','第三刀贯穿前方，近身重击强破势',{sunblade:1}],
  storm:['五雷丧门炮','第三发贯穿雷光，远距命中增伤回两弹',{storm:1}],
  lotus:['纸嫁衣匣','第三发给近敌披嫁衣，宿主死时提前盛放并增伤'],
  wisp:['剪影双刀','闪避后双刀交斩，击杀后追斩近敌'],
  drum:['人皮鼓','第三刀打断近身小怪蓄势，强力破势'],
  nova:['焚香灰','第三发焚烧视野内血最多的敌人，余灰再燃'],
  thorn:['封棺钉','闪避起点埋钉，遇敌或半秒后刺出，钉住小怪'],
  rune:['斩鬼符','弹反后飞符追斩近敌三次，落单者独受三斩'],
  tide:['沉江玉','第三刀卷回周身小怪，潮退时结算伤害'],
  rifle:['穿魂铳','射出一线贯穿整排敌人的重弹',{rifle:1}],
  crossbow:['纸鸦连弩','一扣扳机，三拍五箭扇形展开',{crossbow:1}],
  split:['照骨镜','射击命中后折射至另一名敌人'],
  vortex:['阴风眼','弹反时吸聚附近敌人并震击'],
  fuse:['引尸香','击杀后尸爆，连环引爆至多三次'],
  moon:['缺月骨坠','第三刀追加一道回旋飞锯'],
  great:['阴差斩马刀','第三刀大范围环斩，收招稍慢',{'斩月':1}],
  flame:['焚尸刀','第三刀沿刀锋连续喷发三道地火',{flame:1}],
  star:['三更弩','第三发射出三箭，狂斩时每发散射',{'三连矢':1}],
  spear:['赶尸雷枪','闪避穿敌减冷却，对首领重刺',{spear:1}],
  fan:['白事纸扇','第三刀双刃交汇增伤，弹反重击并散射',{fan:1}],
  mirror:['镜中刀','第二刀在近敌脚下留下交叉斩'],
  comet:['落棺锤','闪避落地震击，完美闪避扩大范围'],
  blood:['僵尸牙','副武器九次命中回一心，绝境刷新闪避'],
  echo:['回魂鼓','副武器命中后原地追击，可碎冰'],
  wheel:['索命飞锯','第三刀掷锯，往返各命中一次'],
  bow:['锁魂雷弩','射中三次或弹反命中，雷击至多四敌'],
  frost:['含尸玉','副武器挂霜，2.2 秒内再中碎冰'],
  ember:['鬼火珠','副武器引爆，碎冰时威力翻倍'],
  magnet:['招魂铃','副武器聚怪，冷却两秒']
 }
 // Each recipe has one trigger and one modifier. A stored item cannot activate it.
 const recipes=[
  ['wheel','moon','双月回旋','两锯分飞，回程伤害提高'],
  ['bow','split','雷网','连锁上限从四人增至七人'],
  ['comet','vortex','引力坠','落地先聚怪，再砸下重锤'],
  ['mirror','fuse','爆裂镜','交叉斩后追加一次爆炸'],
  ['frost','ember','冰火裂变','碎冰引发双倍爆炸'],
  ['lotus','nova','红莲天劫','三发后再落两轮陨火','volley','rain'],
  ['lotus','magnet','花海葬','三发后先聚怪再炸开花海','volley','garden'],
  ['lotus','ember','业火连华','三发后沿射线连爆三朵红莲','volley','blossom'],
  ['wisp','thorn','千棘影步','闪避落地，两翼和身后接连刺爆','dash','trail'],
  ['wisp','moon','蝶舞残月','落地时向四方掠出月刃','dash','cross'],
  ['wisp','frost','霜蝶','落地时冻结近敌并引发冰爆','dash','ice'],
  ['drum','tide','海啸','第三刀向前掀起三重浪','cut','surf'],
  ['drum','rune','万剑归宗','弹反后八剑向外齐发','parry','swords'],
  ['drum','echo','山崩','第三刀延迟震出更大音浪','cut','quake'],
  ['wheel','tide','潮汐轮','第三刀左右分出两道水刃','cut','fork'],
  ['bow','nova','雷火齐鸣','三发后落雷追击三名敌人','volley','hunt'],
  ['mirror','rune','镜花阵','第二刀在目标处绽开剑阵','second','rose'],
  ['comet','thorn','裂地','落地沿闪避方向连续地裂','dash','crack'],
  ['sunblade','nova','借火还阳','第二刀落火，1.4 秒内下一发命中引爆','second','kindle'],
  ['sunblade','tide','日出沧海','第三刀斩出三道金色剑气','cut','sun'],
  ['storm','split','雷霆十字','第三发在近敌处爆开十字雷','volley','thunder'],
  ['spear','thorn','奔雷','闪避留下雷枪，再分叉追击附近敌人','dash','spear'],
  ['fan','rune','剑羽风暴','弹反时释放一圈追击剑雨','parry','hunt'],
  ['flame','nova','流星火雨','第三刀在近敌处落下陨火群','cut','rain'],
  ['great','moon','月蚀','第三刀追加一圈月华冲击','cut','eclipse'],
  ['star','lotus','繁星花雨','第三发在三名敌人脚下开花','volley','flowers'],
  ['rifle','split','折光炮','第三发再射出两道斜向激光','volley','fork'],
  ['crossbow','nova','火羽','第三发向前连降三枚陨火','volley','blossom']
 ]
 const regularIds=Object.keys(relicData)
 bossArms.forEach((weapon,i)=>{
  const {name,desc,cue}=weapon
  if(weapon.trigger==='shot')weapon.form=/[弓弩]$/.test(name)?'crossbow':/炮$/.test(name)?'storm':/铳$/.test(name)?'rifle':null
  relicData['boss'+i]=[name,cue+' · '+desc,{bossArt:i+1}]
 })
 relics.forEach(([name,trigger,effect],i)=>{relicData['seal'+i]=[name,trigger+'，'+effect]})
 // Bind each recovered weapon to a charm. Follow-ups inherit its cast gate and cooldown.
 const hauntEffects={
  ash:['fuse','落点连炸三次'],frost:['frost','脚下结冰，冻住近敌'],
  wake:['tide','身后翻起三重阴浪'],cut:['rune','十字封住敌人去路'],
  bell:['echo','余音再震两次'],grave:['thorn','敌人周围升起骨刺'],
  pull:['magnet','聚怪后引爆鬼火'],mirror:['split','从两侧夹击敌人'],
  shade:['moon','月轮回收至身边'],star:['nova','三束冥火追击敌群']
 }
 const hauntKinds='ash frost grave cut pull mirror shade bell star grave frost ash cut pull wake mirror bell shade star wake mirror shade cut ash grave bell cut mirror star pull wake star frost grave shade cut pull mirror ash wake frost grave bell mirror wake ash cut pull bell shade'.split(' ')
 const hauntPairs=window.caseIndex.map(({id,combo})=>hauntKinds[id]+' '+combo)
 hauntPairs.forEach((pair,i)=>{
  const [kind,name]=pair.split(' '),[charm,effect]=hauntEffects[kind]
  const cue=bossArms[i].cue||'第三刀'
  recipes.push(['boss'+i,charm,name,cue+' · '+effect,'haunt',kind])
 })
 function lootSlot(id){
  return relicData[id][2]?'主武器':['wheel','mirror','comet','bow','wisp','lotus','drum'].includes(id)?'副武器':'配件'
 }
 return {relics,relicData,recipes,regularIds,hauntPairs,lootSlot}
}
