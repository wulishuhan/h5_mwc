'use strict'

window.createStageData=function(){
 const stages=[
  {...window.caseIndex[0],aura:'rain',hp:1380,walls:[[115,115],[365,115],[115,207],[365,207]],hint:'鬼火出现青环时挥刀弹反',arts:['散射','冲锋','鬼火轮','横扫']},
  {...window.caseIndex[1],aura:'mist',hp:1580,walls:[[180,116],[300,188]],hint:'冰陨锁定脚下，引到摆渡娘身边再闪开',arts:['冰轮','散射','冲锋','冰轮','横扫']},
  {...window.caseIndex[2],aura:'paper',hp:1840,walls:[[240,104],[240,206],[80,153],[400,153]],hint:'避开赤纹火道，诱敌入阵受伤',arts:['冲锋','焰扇','横扫','鬼火轮','焰扇']},
  {...window.caseIndex[3],aura:'shade',hp:2100,walls:[[116,151],[239,108],[347,195]],hint:'竹刃交叉，移出绿色斩线',arts:['散射','冲锋','横扫','散射','冲锋']},
  {...window.caseIndex[4],aura:'paper',hp:2450,walls:[[170,100],[310,100],[170,205],[310,205]],hint:'金沙震环，贴近卖寿郎或远离金环',arts:['鬼火轮','横扫','散射','鬼火轮']},
  {...window.caseIndex[5],aura:'eyes',hp:2900,walls:[[212,151],[268,151]],hint:'双瞳锁定，移开或挥刀弹回鬼火',arts:['冲锋','鬼火轮','横扫','焰扇','散射']},
  {...window.caseIndex[6],aura:'shade',hp:2210,walls:[[165,115],[315,197],[240,155]],hint:'避开双花印，弹回镜中飞樱',arts:['散射','横扫','鬼火轮','冲锋']},
  {...window.caseIndex[7],aura:'smoke',hp:2660,walls:[[152,102],[328,102],[240,207]],hint:'金色钟波向外扩散，迎着波纹闪避',arts:['冲锋','横扫','散射','冲锋']},
  {...window.caseIndex[8],aura:'shade',hp:4400,walls:[[240,106],[240,198]],hint:'躲进血线间隙，狂化后提防追弹',arts:['鬼火轮','冲锋','横扫','焰扇','冰轮']}
 ]
 const arms=[
  {name:'守夜刀',cut:13,finish:26,speed:1,shot:14,rate:.195,reload:.82,color:'#67f6ed'},
  {name:'重锋',cut:22,finish:43,speed:1.35,shot:12,rate:.24,reload:.87,color:'#ffa450'},
  {name:'飞羽',cut:10,finish:20,speed:.95,shot:13,rate:.135,reload:.48,color:'#b1ff86'}
 ]
 const seals=['金莲','冰花','火鸟','青笋','日轮','紫蝶','镜花','铜铃','血莲']
 const incidents=[
  ['寻灯','清敌前点亮灵灯'],['斩首','先击败悬灯术士'],['借火','弹反一枚鬼火'],
  ['无伤','清敌时未损失生命'],['追猎','三秒内击败两敌'],['断魂','用第三刀击败一敌']
 ]
 const offerings={
  bless:[['踏风','移速 +18%',{move:18}],['轻身','闪避冷却 −20%',{dodge:20}]],
  curse:[['重锋','攻击 +25%  移速 −10%',{attack:25,move:-10}],['疾刃','攻速 +30%  攻击 −8%',{haste:30,attack:-8}]],
  elite:[['破军','攻击 +15%',{attack:15}],['连击','攻速 +20%',{haste:20}]],
  resolve:[['决意','攻击 +15%  闪避冷却 −10%',{attack:15,dodge:10}]],
  stash:[['强体','生命上限 +2，回复两心',{health:2}]],
  secret:[['星辉','攻击 +10%  闪避冷却 −10%',{attack:10,dodge:10}]]
 }
 const arsenal={
  storm:['快装','装填速度 +35%',{reload:35}],
  wind:['风行','移速 +12%  闪避冷却 −10%',{move:12,dodge:10}],
  fire:['燃锋','攻击 +18%',{attack:18}],
  iron:['破阵','攻击 +10%  攻速 +10%',{attack:10,haste:10}],
  moon:['月影','攻速 +15%  装填速度 +15%',{haste:15,reload:15}]
 }
 const sequences=['JC','DJ','CJ','DC','JC','DJ','CD','JC','JD']
 const finishers=['JCJ','DDJ','CJC','DCD','JCJ','JDD','CDC','JCC','DJCJ']
 const bossColors=['#ff7444','#82f2ff','#ffad36','#93f991','#ffcd50','#bf8dff','#ff85c1','#ffda80','#ff465d']
 return {stages,arms,seals,incidents,offerings,arsenal,sequences,finishers,bossColors}
}
