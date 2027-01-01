// Keep the original numbers stable for legacy saves. Effects last one expedition.
;(()=>{
 const spirits=[
   ['缩地符','移速 +24%',{move:24},'疾'],
   ['巨刃咒','近战范围 +45%',{reach:45},'刃'],
   ['回风印','闪避落地卷回周围小怪',{dodge:15},'风','vortex'],
   ['鬼手','双月刃环身切割，攻速 +20%',{haste:20},'月','orbit'],
   ['引魂火','击杀放出追魂火，攻击 +15%',{attack:15},'焰','soul'],
   ['弹雨符','射击分出两枚青焰弹',{reload:50},'弹','fork'],
   ['借影','挥刀后影子再斩一次',{move:10,haste:10},'影','echo'],
   ['斩邪','第三刀震出环形刀波',{reach:15,attack:8},'斩','wave'],
   ['灵息','每第三发射击引雷贯穿敌群',{haste:10,reload:25},'雷','arc'],
   ['踏雾','闪避留下灼烧鬼火径',{dodge:10,move:8},'雾','trail'],
   ['返魂镜','弹反时向前散射五枚镜片',{},'镜','mirror'],
   ['葬花','每五杀在敌群中绽开血莲',{},'莲','bloom'],
   ['斩灯','每次挥刀放出穿透剑气',{},'剑','edge']
 ].map(([name,desc,stats,glyph,effect],kind)=>({kind,name,desc,stats,glyph,effect,spirit:true}))
 const upgrades=[
   ['踏虚','移速再加 12%','移动留下残影，移速共 +50%'],
   ['开天','刀身与范围增至 1.75 倍','刀身与范围翻倍，第三刀再震一圈'],
   ['风葬','聚怪半径扩大','旋涡结束时撕裂敌群'],
   ['月轮天狱','四枚月刃环身','内外双环，八刃逆转'],
   ['百鬼夜行','每次击杀放出两团魂火','三团追魂火同时索敌'],
   ['万箭穿心','追加四枚青焰弹','六枚青焰弹呈扇阵齐射'],
   ['三更叠影','影斩威力提高','两道影子先后追斩'],
   ['裂地天环','刀波范围扩大','第三刀激起双重刀波'],
   ['九霄雷狱','雷击可连接六个敌人','每两发引雷，最多连接八敌'],
   ['冥河','火径持续更久','火径扩宽并持续灼烧'],
   ['千面镜','弹反散射七枚镜片','弹反向四周发射十二枚镜片'],
   ['血海莲台','每四杀开出血莲','每三杀绽放一簇血莲'],
   ['三分断魂','剑气更宽、威力提高','每刀发出三道穿透剑气']
 ]
 const key=o=>o.effect||o.glyph
 function upgrade(o,levels){
   const rank=minRank(levels.get(key(o))||0)
   if(rank===1)return {...o,rank}
   const [title,second,last]=upgrades[o.kind]
   const stats={}
   for(const [k,n] of Object.entries(o.stats)){
     stats[k]=o.kind===1?[0,0,30,25][rank]:o.kind===0?(rank===2?12:14):Math.round(n*.25)
   }
   return {...o,rank,stats,name:rank===3?title:o.name+' 二重',desc:rank===3?last:second}
 }
 function minRank(previous){return Math.min(3,previous+1)}
 function label(o,rank){return rank===3?upgrades[o.kind][0]:o.name+(rank===2?'Ⅱ':'')}
 const links={
   1:[6,'巨刃影斩','借影继承巨刃范围'],
   3:[4,'焰月','月刃附火，每次命中基础伤害提高到 12'],
   5:[8,'引雷弹','分裂弹命中时向附近敌人跳雷'],
   9:[2,'冥火旋涡','闪避聚怪后灼烧圈内敌人'],
   11:[4,'莲心火','血莲击杀释放魂火，魂火不会继续引爆']
 }
 function opening(rule){
   if(!rule||rule.id<9&&!rule.assault)return 0
   return (rule.id+(rule.assault||0))%3
 }
 function route(shuffle,rule){
   const style=opening(rule)
   let a,b,c,d
   if(style){
     const id=shuffle(Object.keys(links)).pop()
     const pair=shuffle([spirits[id],spirits[links[id][0]]])
     const rest=shuffle(spirits.filter(o=>!pair.includes(o)))
     a=pair[0];b=pair[1];c=rest.pop();d=rest.pop()
     if(style===2)[b,c]=[c,b]
   }else{
     const bag=deck(shuffle)
     a=bag.pop();b=bag.pop();c=bag.pop();d=bag.pop()
   }
   // The first six rooms include three copies of one of the opening pair.
   const [lead,other]=shuffle([a,b])
   return [a,b,lead,c,other,lead,d,c,other,c].reverse()
 }
 function deck(shuffle){
   // Start with a visible attack and a movement/range change in either order.
   const attacks=shuffle([spirits[3],spirits[6],spirits[12]])
   const body=shuffle(spirits.slice(0,2))
   const first=shuffle([attacks.pop(),body.pop()])
   return [...shuffle(spirits.filter(o=>!first.includes(o))),...first]
 }
 function stats(ids=[]){
   const values={attack:0,move:0,haste:0,reload:0,dodge:0,health:0,reach:0}
   for(const id of ids)add(values,spirits[id].stats)
   return values
 }
 function add(values,bonus){
   for(const [key,n] of Object.entries(bonus))values[key]+=n
 }
 function draw(g,o,time){
   const y=Math.round(o.y-16+2*Math.sin(time*4))
   g.save()
   g.translate(Math.round(o.x),y)
   g.fillStyle='#53ffde29';g.fillRect(-10,-12,20,25)
   g.fillStyle='#55ffe2';g.fillRect(-7,-10,14,20)
   g.fillStyle='#063039';g.fillRect(-6,-9,12,18)
   g.textAlign='center';g.textBaseline='middle';g.font='bold 11px sans-serif'
   g.fillStyle='#b6fff2';g.fillText(o.glyph,0,1)
   for(let i=0;i<5;i++){
     const h=(time*17+i*7)%31
     g.fillRect(Math.round(Math.sin(i*4+h*.15)*10),Math.round(13-h),2,2)
   }
   g.restore()
 }
 window.spiritBuffs={spirits,stats,add,draw,deck,route,opening,links,upgrade,key,label}
})()
