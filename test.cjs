const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {createSimulation}=require('./simulation.cjs')
let seed=43
const {env,hud,noop,src}=createSimulation(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
// Existing balance fixtures exercise the six-heart rules.
function boot(standard=true,skipCases=true){vm.runInNewContext(src.replace(/\}\)\(\)\s*$/, 'window.test={assaults,spawnPack,patrol,domainStep,pop,lootBounds,get floats(){return numbers},menuData,launch,resumeLegacy(){const old=window.readLanternCheckpoint(checkpointKey,{incidents,regularIds,relicData,lootSlot,trophies:profile.trophies});if(!old)return;run={...old,practice:false,campaign:true,retries:old.retries+1};navigate("home");enter(old.stage)},bossPrize,scoreKey,triggerBossArm,chapters,input,training,planner,reset,castGear,recipes,bagTap,parry,enterRoom,spawnLoot,followTrail,camera,cameraY,treasures,claimTreasure,lockStrike,practiceFight,start(){start();finishIntro()},physics(dt){physics(dt);finishIntro()},journey,keys,toggle,shot,inGuard,damage,advance,choosing,hurt,wall,get data(){return {kit,player,enemy,mode,bullets,t,stage,run,hazard,mobs,arrival,shrine,arm,incident,profile,story,target:nearest(player)}}}})()'),env);const travel=env.window.test.data.profile.travel
 if(standard)travel.standard=true
 // Combat fixtures begin after the optional first-visit reading.
 if(skipCases)travel.readCases=env.window.nightCases.map((_,i)=>i)
}
boot()
// Baseline balance fixtures start with the free slot and no gear.
env.window.test.data.profile.activeBuild=0
const scores=new Map()
env.window.localStorage={getItem:k=>scores.get(k),setItem:(k,v)=>scores.set(k,v)}
let sim=env.window.test
{
 const {nightCases,caseRooms,caseTaboos,bossArms}=env.window
 for(const [key,list] of Object.entries({nightCases,caseRooms,caseTaboos,bossArms}))
   assert.equal(list.length,sim.chapters.length,key+' must cover the entire atlas')
 // Keep case identities stable even if a parallel table is accidentally reordered.
 const atlas=[
   'case-01|听雨寺|敲门僧|雨夜敲门|叩门骨杖|门外三响|雨巷止声|山门外',
   'case-02|霜月渡|摆渡娘|不存在的渡船|引魂船桨|渡船离岸|断缆登岸|旧码头',
   'case-03|纸灰街|纸扎匠|烧不完的纸人|点睛朱笔|纸灰沾身|破纸点睛|纸铺街',
   'case-04|竹影涧|跟脚鬼|身后的脚步声|剪命竹剪|脚步相随|倒足回身|入涧口',
   'case-05|十三街|卖寿郎|第十三条街|买命铜钱|鬼街封路|糖人索寿|十二街口',
   'case-06|长眠客栈|夜魇|全城入梦|不醒枕|梦中禁声|梦灯守夜|客栈前',
   'case-07|镜花洲|镜中替身|镜里有人求救|血镜团扇|镜中换命|碎镜重圆|妆镜铺',
   'case-08|断钟楼|钟魁|第十三声钟响|丧钟槌|钟响止步|更鼓三叩|城楼下',
   'case-09|无灯渊|蚀日|墙上的归人|吞日鬼刀|避开天光|藏身暗影|禁光哨',
   'case-10|卧尸山|枕山尸|山在呼吸|开坟斧|山息未止|山脊起伏|山脚村',
   'case-11|雪嫁村|狐新娘|雪地里的红衣人|狐嫁冰弩|红衣问路|雪地藏踪|雪村口',
   'case-12|还愿井|井下债主|许愿井|还愿井钱|井口索命|还愿投钱|求愿坡',
   'case-13|索命岭|赶命鬼|不能停下的人|刈魂镰|不许停步|断崖奔命|山口绳',
   'case-14|沉城沙海|吞城兽|地图上消失的城|饿鬼轮|迷城归位|踏石过沙|沙海口',
   'case-15|冥河口|阴邮差|死人送信|引魂枪|阴信勿答|封缄退信|沿河驿',
   'case-16|千镜湖|水替|第一百间屋|替身双刃|村口留客|倒映换岸|九九村',
   'case-17|回时镇|百臂铜尊|昨日不散|昨日铜钟|昨日重来|铜像叩钟|中元街',
   'case-18|失日城|啖日鬼|太阳消失了|残阳鬼牙|日蚀追身|朝阳守火|城南门',
   'case-19|雷鸣谷|食鬼狼|逃跑的鬼|食鬼狼牙|恶鬼回望|哑雷禁声|逃魂口',
   'case-20|天崩殿|叩天烛龙|天裂|叩天龙角|天缝落下|闭门落印|天崩门',
   'case-21|迎亲村|红盖头|空轿出嫁|合卺扇|花轿借路|迎亲让道|迎亲村口',
   'case-22|长寿镇|借寿翁|百岁宴|寿骨轮|寿宴禁声|离席避寿|长寿牌坊',
   'case-23|无名栈|掌灯客|第七间房|客灯枪|房号归零|七号房叩门|无名栈门',
   'case-24|纸扎村|折面郎|纸做的爹娘|纸灰炮|爹娘唤名|纸眼闭合|纸扎村口',
   'case-25|回魂岭|归土将|空坟点兵|荒冢斧|点兵立定|斩旗镇墓|回魂坡',
   'case-26|百戏楼|吊嗓伶|散不了场的戏|索命戏扇|台下禁喝彩|看台入座|戏楼门',
   'case-27|落尸桥|数步人|多走一步|断索剪|多走一步|数步过桥|桥头堡',
   'case-28|无脸城|画皮师|画像招领|描魂弓|画中归魂|追还五官|告示门',
   'case-29|长生庙|应愿公|香火有价|愿火刃|香灰落地|三炷香|山下村',
   'case-30|夜鬼市|秤命婆|半斤人心|称心秤|秤杆须平|归秤复位|鬼市口',
   'case-31|锁龙渠|井底蛟|井里有人敲鼓|沉井枪|鼓停人停|铜鼓三响|锁龙渠口',
   'case-32|荒邮驿|逆行差|寄给昨天|驿雷铳|旧址回信|逆行投递|驿站外',
   'case-33|灰雪庄|白丧客|六月飞灰|灰雪弩|灰雨灼身|雪泥留痕|灰雪庄',
   'case-34|枯木寨|槐中母|树上摇篮|槐花扇|摇篮不停|哄睡禁声|老槐口',
   'case-35|沉灯港|捞月鬼|水下灯会|沉月轮|灯船借道|河灯引渡|港口',
   'case-36|绣衣坊|千针娘|会长大的寿衣|穿针刃|寿衣合拢|红线穿针|绣坊门',
   'case-37|无字馆|抄书吏|失名册|墨痕戟|点名勿应|朱笔销名|书馆外',
   'case-38|枕河村|梦行郎|半夜搬家|移梦弓|搬家不停|绳桥折返|河畔村',
   'case-39|红烛巷|吹灯妇|烛短一寸|烛泪炮|烛灭归位|分火还烛|巷口',
   'case-40|雾归关|无头骑|关外借道|借道斧|阴兵借道|蹄声落定|关外哨',
   'case-41|吞声谷|噤声童|偷走的哭声|哑泉弩|哭声勿答|回声断绝|谷口',
   'case-42|断指峰|六指仙|掌中第六指|六印杵|掌印锁魂|牵手脱身|登峰口',
   'case-43|空鼓城|鼓腹王|城墙心跳|擂城锤|心跳不息|城墙复脉|空城门',
   'case-44|倒悬寺|逆佛|香烟向下|逆光戟|香烟倒灌|反香还愿|倒悬门',
   'case-45|白骨渡|摆骨人|一船旧骨|渡骨枪|白骨归舟|长骨桥借步|白骨埠',
   'case-46|千棺寨|守棺将|空棺夜行|棺钉铳|空棺让路|移棺随行|千棺口',
   'case-47|风铃坳|剪影婆|影子赶集|影缝镰|影子尾随|唤影归身|风铃坳',
   'case-48|百目泉|窥天客|泉眼睁开|窥天刃|百目窥身|闭眼静息|泉边路',
   'case-49|封门谷|叩关煞|门外第三声|叩关铳|第三声勿回头|第一声叩门|封门口',
   'case-50|镇夜旧衙|执卷人|最后的空白页|封卷刃|归还此页|审判落笔|旧衙门'
 ]
 assert.equal(atlas.length,sim.chapters.length)
 for(const [i,chapter] of sim.chapters.entries()){
   const identity=env.window.caseIndex[i]
   assert.equal(identity.id,i)
   assert.equal(env.window.createGearCatalog(bossArms).hauntPairs[i].split(' ')[1],identity.combo)
   assert.deepEqual([chapter.name,chapter.boss,nightCases[i].title,bossArms[i].name],
     [identity.name,identity.boss,identity.title,identity.weapon])
   const label='Case '+(i+1)+' '+chapter.name,q=caseTaboos[i]
   const id='case-'+String(i+1).padStart(2,'0')
   assert.equal([id,chapter.name,chapter.boss,nightCases[i].title,bossArms[i].name,q.name,q.room.name,caseRooms[i].names.start].join('|'),atlas[i],label)
   assert.ok(chapter.boss&&nightCases[i].title&&bossArms[i].name,label)
   assert.ok(q.tip&&q.hp>0&&q.hp<100&&q.room.tip,label)
   assert.ok(caseRooms[i].names[q.room.room],label+' missing taboo room')
 }
 assert.equal(sim.planner.combos(['frost','ember']).length,0)
 assert.ok(sim.planner.combos(['frost','ember','wheel']).length)
 console.log('Page modules, case coverage and equipment prerequisites passed')
}
function mainRoute(choice){sim.advance(choice);if(sim.data.mode==='fork')tap('Digit1')}
function tap(code){env.window.onkeydown({code,preventDefault:noop});env.window.onkeyup({code});if(sim.data.mode==='intro'&&code!=='KeyT')env.window.onkeydown({code:'Enter',preventDefault:noop})}
function fight(){
 const {player:p,target:b,arrival}=sim.data
 sim.keys.clear()
 if(arrival)return
 const dx=b.x-p.x,dy=b.y-p.y
 if(b.kind==='boss'){
   if(Math.hypot(dx,dy)<85&&Math.floor(sim.data.t*8)%2===0)tap('KeyE')
   const m=b.strike
   // The bell expands from the caster. Close into its centre instead
   // of spending the dodge on the initial telegraph like a landing.
   if(m?.form==='bell'&&!m.hit){
     sim.keys.add(dx>0?'KeyD':'KeyA')
     sim.keys.add(dy>0?'KeyS':'KeyW')
     sim.keys.add('KeyJ')
     return
   }
   if(m&&!m.hit&&m.age>m.wind-.135&&!p.evade){
     sim.keys.add('Space')
     sim.keys.add(m.kind==='D'?(p.y>151?'KeyW':'KeyS'):(p.x>240?'KeyA':'KeyD'))
     return
   }
 }
 let x=Math.abs(dx)>24?Math.sign(dx):0,y=Math.abs(dy)>16?Math.sign(dy):0
 // Walk around a lantern when the target lies directly behind it.
 if(x&&!y&&sim.wall(p.x+x*4,p.y,7))y=sim.wall(p.x+x*4,p.y-15,7)?1:-1
 if(y&&!x&&sim.wall(p.x,p.y+y*4,7))x=sim.wall(p.x-19,p.y+y*4,7)?1:-1
 if(x)sim.keys.add(x>0?'KeyD':'KeyA')
 if(y)sim.keys.add(y>0?'KeyS':'KeyW')
 sim.keys.add(Math.hypot(dx,dy)>60?'KeyK':'KeyJ')
 if(b.wind>.86&&(b.art==='横扫'||b.art==='冲锋'))sim.keys.add('Space')
}
sim.reset()
sim.toggle();sim.toggle()
assert.equal(sim.data.mode,'ready')
env.window.onkeydown({code:'KeyJ',preventDefault:noop})
sim.toggle();sim.toggle()
sim.physics(1/120)
assert.equal(sim.data.player.swing,0)
const hero=sim.data.player
for(const [dx,a,spin,expected] of [[30,Math.PI,false,true],[43,Math.PI,false,false],[30,0,false,false],[-30,0,false,false],[-30,0,true,true]]){
 assert.equal(sim.inGuard({x:hero.x+dx,y:hero.y,a},0,spin),expected)
}
for(const fps of [30,60,120]){
 function run(seconds){for(let i=0;i<fps*seconds&&sim.data.mode==='play';i++)for(let j=0;j<120/fps&&sim.data.mode==='play';j++)sim.physics(1/120)}
 sim.reset();sim.start()
 run(70)
 assert.equal(sim.data.mode,'lost')
 env.window.onkeydown({code:'Enter',preventDefault:noop})
 assert.equal(sim.data.mode,'ready')
 sim.reset(1);sim.start()
 const p=sim.data.player
 sim.shot({x:p.x+37,y:p.y},Math.PI,100,false)
 env.window.onkeydown({code:'KeyJ',preventDefault:noop});env.window.onkeyup({code:'KeyJ'})
 run(.075)
 assert.ok(sim.data.bullets.some(b=>b.reflect))
 assert.equal(p.parries,1)
 sim.data.enemy.poise=4
 run(.55)
 assert.equal(p.breaks,1)
 assert.ok(sim.data.enemy.stun>0)
 sim.toggle();assert.equal(sim.data.mode,'pause');sim.toggle()
 for(const option of [0,1]){
 sim.reset()
 for(let stage=0;stage<6;stage++){
 if(stage)mainRoute(option)
 assert.equal(sim.data.stage,stage)
 sim.start()
 assert.equal(sim.data.player.parries+sim.data.player.breaks,0)
 for(let i=0;i<fps*60&&sim.data.mode==='play';i++){
   fight()
   run(1/fps)
 }
 if(sim.data.mode==='story')tap('Enter')
 console.log(fps,stage,option,sim.data.mode,sim.data.t.toFixed(1),sim.data.player.hp)
 if(sim.data.mode!=='won')console.log(sim.data.player,sim.data.target,sim.data.mobs.length)
 assert.equal(sim.data.mode,'won')
 assert.equal(sim.choosing(),stage<5)
 }
 }
}
assert.ok(scores.get('nightlamp.v4.path0.clear')>0)
function step(n){for(let i=0;i<n&&sim.data.mode==='play';i++){
 sim.physics(1/120)
 if(sim.data.run.trail)sim.followTrail(1/120)
}}
for(const index of [1,2]){
 sim.reset();tap('Digit'+(index+1));tap('Enter')
 const {player:p,enemy:b}=sim.data
 b.cd=99;b.stun=99
 step(205)
 const h=sim.data.hazard
 assert.equal(h.x,p.x)
 assert.equal(h.y,p.y)
 assert.equal(p.hp,6)
 // Lure the boss onto the locked target and step out.
 b.x=h.x;b.y=h.y;p.x+=56
 step(150)
 assert.equal(b.hp,b.max-(index===1?53:63))
 assert.equal(p.hp,6)
 step(400)
 assert.equal(p.hp,5)
 sim.damage(2000,0,'cut')
 assert.equal(sim.choosing(),false)
 assert.ok(scores.get('nightlamp.v4.practice'+index)>0)
 tap('Enter');assert.equal(sim.data.stage,index)
}
function clearWave(){
 sim.start()
 for(const a of sim.data.mobs)sim.damage(1000,0,'cut',a)
 assert.ok(sim.data.arrival)
 step(180)
 assert.equal(sim.data.arrival,0)
}
sim.reset();clearWave();sim.damage(10000,0,'cut')
const rewardCooldown=.84*(1-env.window.spiritBuffs.stats([sim.data.run.offers[1].kind]).dodge/100)
tap('Digit2')
assert.equal(sim.data.player.cooldown,rewardCooldown)
sim.start();step(12000)
assert.equal(sim.data.mode,'lost')
tap('Enter')
assert.equal(sim.data.run.retries,1)
assert.equal(sim.data.stage,1)
assert.equal(sim.data.player.hp,6)
assert.equal(sim.data.player.cooldown,rewardCooldown)
clearWave();sim.damage(10000,0,'cut');tap('Digit2');tap('Digit1')
clearWave()
sim.data.player.hp=4
sim.data.enemy.poise=5.8
sim.damage(14,0,'shot')
assert.equal(sim.data.player.hp,4)
step(30);sim.damage(10000,0,'cut')
for(let i=3;i<6;i++){mainRoute(0);clearWave();sim.damage(3000,0,'cut')}
tap('Enter')
assert.ok(scores.get('nightlamp.v4.path0.continue')>0)
tap('KeyR')
assert.equal(sim.data.run.loot.worn.length,0)
assert.equal(sim.data.stage,0)
console.log('Hazards, practice, gifts, retries and scores passed')
tap('KeyH');tap('Digit2')
assert.equal(sim.data.player.hp,3)
assert.equal(sim.data.player.max,3)
sim.start()
const challenger=sim.data.player
challenger.evade=.7
sim.shot({x:challenger.x+37,y:challenger.y},Math.PI,100,false)
tap('KeyJ');step(10)
assert.equal(challenger.parries,1)
assert.equal(challenger.evade,0)
sim.damage(10000,0,'cut')
assert.ok(scores.get('nightlamp.v4.hard.practice1')>0)
tap('Enter')
assert.equal(sim.data.player.hp,3)
console.log('Challenge and separate records passed')

sim.reset()
tap('KeyQ');assert.equal(sim.data.arm.name,'守夜刀')
for(let i=0;i<6;i++){
 if(i)mainRoute(0)
 assert.equal(sim.data.mobs.length,[8,9,10,12,12,13][i])
 for(const a of sim.data.mobs)assert.ok(!sim.wall(a.x,a.y,7))
 sim.start()
 const {player:p,shrine:s}=sim.data
 p.x=s.x;p.y=s.y
 step(62)
 assert.ok(s.lit&&p.shield)
 sim.hurt()
 assert.equal(p.shield,false)
 assert.equal(p.hp,p.max)
 clearWave()
 sim.damage(3000,0,'cut')
 const mask=(1<<(i+1))-1
 assert.equal(Number(scores.get('nightlamp.seals'))&mask,mask)
}
assert.ok(scores.get('nightlamp.clears')>0)
console.log('Loadouts, shrine shields, collection and unlock passed')

// Verify encounters through player actions, including one-use reforging.
for(let id=0;id<6;id++){
 sim.reset()
 const {run,incident,player:p,mobs,shrine:s}=sim.data
 assert.equal(new Set(run.events).size,6)
 incident.id=id
 sim.start()
 if(id===0){p.x=s.x;p.y=s.y;step(61)}
 if(id===1)sim.damage(500,0,'shot',mobs[1])
 if(id===2){sim.shot({x:p.x+37,y:p.y},Math.PI,100,false);tap('KeyJ');step(10)}
 if(id===5)sim.damage(500,0,'finisher',mobs[0])
 clearWave()
 assert.ok(incident.resolved)
 assert.equal(p.wards,1)
 sim.damage(2000,0,'shot')
 const original=run.offers
 tap('KeyQ')
 assert.equal(run.offers,original)
 assert.notEqual(original[0].kind,original[1].kind)
 tap('Digit1')
 assert.equal(run.buffs[0],original[0].kind)
 assert.equal(run.loot.worn.length,0)
}
for(const stage of [3,4,5]){
 const skill=env.window.createArts(stage)
 let hits=0,shots=0
 const api={player:{x:240,y:158,hp:6},enemy:{x:300,y:158,hp:600},hurt:()=>hits++,shot:()=>shots++,wall:()=>false,sound:noop,spark:noop}
 function pass(n){while(n--)skill.update(1/120,api)}
 pass(390)
 assert.equal(hits,stage===5?0:1)
 assert.equal(shots,stage===5?6:0)
 skill.reset();hits=shots=0;pass(200);api.enemy.stun=1;pass(180)
 assert.equal(hits+shots,0)
}
console.log('All six incidents, reforging, boss casts and interruptions passed')
for(const [stage,rage,want] of [[6,false,3],[7,false,0],[8,false,0],[8,true,8]]){
 const skill=env.window.createArts(stage)
 let hits=0,shots=0
 const api={player:{x:180,y:150,hp:6},enemy:{x:300,y:150,hp:800,rage},hurt:()=>hits++,shot:()=>shots++,wall:()=>false,sound:noop,spark:noop}
 for(let i=0;i<400;i++)skill.update(1/120,api)
 assert.equal(hits,1)
 assert.equal(shots,want)
}
function winCampaign(choice){
 sim.reset()
 // The retired menu rebuilt the arena before launching or resuming. Preserve the replay seed.
 sim.reset();sim.launch();assert.equal(sim.data.story.scene,'opening');tap('Enter')
 for(let i=0;i<6;i++){
   assert.equal(sim.data.stage,i)
   clearWave();sim.damage(3000,0,'cut')
   if(i===5)break
   sim.advance(0)
   if(i!==1&&i!==3)continue
   assert.equal(sim.data.mode,'fork')
   tap('Digit2')
   assert.equal(sim.data.story.scene,i===1?'mirror':'bell')
   tap('Enter');sim.start()
   assert.equal(sim.data.mobs.length,0)
   assert.equal(sim.data.stage,i===1?6:7)
   sim.damage(3000,0,'cut')
   assert.equal(sim.data.mode,'relic')
   tap(choice)
 }
 assert.equal(sim.data.stage,8)
 assert.equal(sim.data.story.scene,'abyss')
 const archive=JSON.parse(scores.get('nightlamp.campaign.v1'))
 assert.equal(archive.stage,8)
 if(choice==='Digit2'){
   const original=sim.data.run
   boot();sim=env.window.test
   sim.reset();sim.resumeLegacy()
   assert.equal(sim.data.mode,'ready')
   assert.equal(sim.data.stage,8)
   assert.equal(sim.data.run.retries,original.retries+1)
   for(const key of ['mods','relics','events','time','peak','parries','breaks','earned','path','hard']){
     assert.deepEqual(sim.data.run[key],original[key])
   }
 }
 assert.equal(sim.data.run.relics.length,2)
 tap('Enter');sim.start()
 step(18000)
 assert.equal(sim.data.mode,'lost')
 tap('Enter');sim.start()
 assert.equal(sim.data.stage,8)
 assert.equal(sim.data.run.relics.length,2)
 const {player:p,enemy:b}=sim.data
 if(choice==='Digit1'){
   sim.shot({x:p.x+37,y:p.y},Math.PI,100,false)
   tap('KeyJ');step(9)
   assert.equal(sim.data.bullets.filter(o=>o.reflect).length,2)
   sim.damage(20,0,'finisher')
   assert.ok(sim.data.kit.bursts.some(v=>v.r===84))
 }else{
   p.shots=2;tap('KeyK');step(1)
   // The rifle and repeating crossbow resolve their primary shot outside bullets.
   const {rifle,crossbow}=sim.data.run.mods
   assert.ok(sim.data.bullets.length>=(rifle||crossbow?2:3))
   b.poise=b.limit-.01;const shields=p.wards
   sim.damage(10,0,'shot')
   assert.equal(p.wards,shields+1)
 }
 sim.damage(10000,0,'cut')
 assert.equal(sim.data.story.scene,'true')
 assert.equal(scores.get('nightlamp.campaign.v1'),'')
 tap('Enter');assert.equal(sim.data.mode,'won')
}
winCampaign('Digit1');winCampaign('Digit2')
const before=sim.data.profile.dust
tap('KeyR');tap('KeyL')
const stored=JSON.parse(scores.get('nightlamp.lodge.v1'))
assert.equal(stored.archive,15)
assert.equal(stored.found,7)
assert.equal(stored.dust,before)
assert.notEqual(sim.data.mode,'lodge')
console.log('Branch keys, relics, secret fight, retry and true ending passed')
// Play both optional routes from the entry point with simulated controls.
for(const option of [0,1]){
 sim.reset()
 for(const map of [0,1,6,2,3,7,4,5,8]){
   assert.equal(sim.data.stage,map)
   // Spirit choices change the fight. Exercise a normal retry after a defeat.
   for(let attempt=0;attempt<3;attempt++){
     if(attempt){
       tap('Enter')
       sim.start()
     }
     sim.start()
     for(let i=0;i<5400&&sim.data.mode==='play';i++){
       fight()
       step(2)
     }
     if(sim.data.mode!=='lost')break
   }
   console.log('Path',option,map,sim.data.mode,sim.data.t.toFixed(1),sim.data.player.hp)
   if(map<5)sim.advance(option)
   if(sim.data.mode==='fork')tap('Digit2')
   if(sim.data.mode==='relic')tap(option?'Digit1':'Digit2')
   if(map===8)assert.equal(sim.data.story?.scene,'true')
   if(sim.data.mode==='story')tap('Enter')
 }
}
// Select battles directly from the chapter map.
sim.reset()
tap('KeyF')
const worldData=sim.data.profile.travel
function walkTo(x=240,y=151){
 obeyTaboo()
 const {player:p}=sim.data
 for(let i=0;i<600;i++){
   const dx=x-p.x,dy=y-p.y
   if(Math.abs(dx)<2&&Math.abs(dy)<2)return
   // Follow the unblocked central paths, starting from a doorway.
   const horizontal=Math.abs(dy)<2||Math.abs(dx)>2&&Math.abs(p.x-240)>60
   const key=horizontal?(dx>0?'KeyD':'KeyA'):(dy>0?'KeyS':'KeyW')
   sim.keys.add(key);step(1);sim.keys.clear()
 }
 assert.fail('Blocked at '+p.x+','+p.y+' in room '+sim.data.run.trail.room)
}
function cross(d){
 const a=sim.data.run.trail,from=a.room,to=a.rooms[from].doors[d]
 assert.ok(a.allowed(a.rooms[from],d))
 walkTo()
 sim.keys.add({L:'KeyA',R:'KeyD',U:'KeyW',D:'KeyS'}[d])
 for(let i=0;i<540&&from===a.room;i++){
   const p=sim.data.player,x=p.x-sim.camera(),y=p.y-sim.cameraY()
   step(1)
   if(a.room!==from){
     assert.ok(a.crossing)
     assert.ok(Math.hypot(x-p.x+sim.camera(),y-p.y+sim.cameraY())<6,'Crossed without a screen jump')
   }
 }
 sim.keys.clear()
 assert.equal(a.room,to,'Crossing '+d+' from '+from)
}
// Exercise the mandatory phase before finishing atlas reward fixtures.
function obeyTaboo(){
 const {enemy:b,player:p}=sim.data,q=b.taboo
 if(!q)return
 const {kind,ux,uy,x,y,r}=q
 for(let i=0;i<1500&&b.taboo;i++){
   if(q.age!=null){
     sim.keys.clear()
     const point=q.seat||q.boards?.[q.order[q.index]]
     if(point){
       if(Math.abs(p.y-point.y)>1)sim.keys.add(p.y>point.y?'KeyW':'KeyS')
       else if(Math.abs(p.x-point.x)>1)sim.keys.add(p.x>point.x?'KeyA':'KeyD')
     }
     if(q.door)sim.keys.add(p.y>q.door.y?'KeyS':'KeyW')
     step(1);continue
   }
   if(q.stream){
     sim.keys.clear()
     if(Math.abs(p.x-q.target.x)>1)sim.keys.add(p.x<q.target.x?'KeyD':'KeyA')
     if(Math.abs(p.y-q.target.y)>1)sim.keys.add(p.y<q.target.y?'KeyS':'KeyW')
     step(1);continue
   }
   const n=(p.x-x)*ux+(p.y-y)*uy
   let goal=q.target?(q.target.x-x)*ux+(q.target.y-y)*uy:0
   if(['flee','lane','frost'].includes(kind))goal=r*1.3
   if(kind==='ring')goal=r
   if(kind==='back')goal=q.out?0:r*1.3
   if(kind==='pulse')goal=q.index===1?0:r*1.3
   if(kind==='trail')goal=i%100<50?r*1.35:0
   if(kind==='walk'||kind==='beat'||kind==='shadow')goal=(kind==='beat'?i<70:q.left<.535)?r*1.65:0
   sim.keys.clear()
   if(Math.abs(n-goal)>.65){
     if(ux)sim.keys.add((goal-n)*ux>0?'KeyD':'KeyA')
     if(uy)sim.keys.add((goal-n)*uy>0?'KeyS':'KeyW')
   }
   if(kind==='reply'&&i===12)sim.keys.add('KeyK')
   if(q.action&&kind!=='quiet'&&kind!=='hush'&&[38,85,125].includes(i))sim.keys.add('KeyJ')
   step(1)
 }
 sim.keys.clear()
 assert.equal(sim.data.mode,sim.data.run.training?.drill?'won':'play',q.name+' '+q.tip)
 assert.ok(!b.taboo)
}
function clearCaseBoss(){
 const {enemy:b,run}=sim.data
 sim.damage(99999,0,'cut')
 assert.ok(b.taboo)
 assert.equal(b.hp,Math.floor(b.max*env.window.caseTaboos[run.chapterId].hp/100))
 obeyTaboo()
 if(b.shift)step(111)
 sim.damage(99999,0,'cut')
}
function exploreClear(){
 const {player:p,enemy:b,run:r}=sim.data,a=r.trail
 assert.equal(a.room,0)
 assert.equal(a.rooms.length,11)
 assert.equal(a.rooms.filter(r=>r.seen&&r.kind==='secret').length,0)
 assert.equal(a.allowed(a.rooms[5],a.route[5]),true)
 tap('Digit2');tap('Enter')
 assert.equal(a.room,0)
 sim.damage(10000,0,'cut')
 assert.equal(b.hp,b.max)
 for(const [i,d] of [...a.route].entries()){
   assert.equal(a.room,i)
   assert.ok(sim.data.mobs.length)
   if(i===4){
     const chief=sim.data.mobs.find(m=>m.captain)
     assert.ok(chief)
     if(sim.data.stage===0){
       Object.assign(chief,{x:p.x,y:p.y-32,cd:0,stun:0})
       step(1)
       assert.ok(chief.slam&&chief.wind)
       sim.damage(1,0,'finisher',chief)
       assert.equal(chief.wind,0)
       assert.ok(chief.stun>0)
       chief.hp=chief.max/2;chief.stun=0
       step(1)
       assert.ok(chief.rage)
     }
   }
   for(let n=0;n<a.waves.length&&sim.data.mobs.length;n++){
     for(const m of sim.data.mobs){
       assert.ok(!sim.wall(m.x,m.y,7))
       sim.damage(5000,0,'cut',m)
     }
   }
   assert.equal(sim.data.mobs.length,0)
   if(i===1){
     cross(a.dirs[a.route[0]][2])
     assert.equal(a.room,0);assert.equal(sim.data.mobs.length,0)
     cross(a.route[0])
   }
   if(a.rooms[i].kind==='lamp'){
     p.hp=3
     walkTo();step(64)
     assert.ok(sim.data.shrine.lit)
     assert.equal(p.hp,5);assert.equal(p.wards,0)
   }
   if(i===4){
     assert.equal(a.keys,3)
     walkTo();walkTo(157);tap('KeyF')
     assert.equal(a.rooms[i].used,true)
     walkTo(323);tap('KeyF')
     assert.equal(r.mods['踏影'],undefined)
   }
   if(i===5){
     const before=a.loot.opened,stats={...a.stats}
     walkTo();tap('KeyF')
     assert.equal(a.loot.opened,before+1)
     const cache={storm:{reload:35},fire:{attack:18},iron:{attack:10,haste:10},wind:{move:12,dodge:10},moon:{haste:15,reload:15}}
     for(const [key,n] of Object.entries(cache[a.rule.cache]))assert.equal(a.stats[key]-stats[key],n)
   }
   cross(d)
 }
 assert.equal(a.room,6)
 assert.equal(sim.data.incident.kills,24+[103,108,108,108,120,120,125,125,125][sim.data.stage])
 assert.equal(sim.data.mode,'play')
 assert.equal(b.hp,b.max)
 clearCaseBoss()
 assert.equal(sim.data.mode,'won')
 tap('KeyR')
}
for(const code of ['KeyG','KeyZ','KeyX','KeyC','KeyE'])tap(code)
assert.equal(worldData.accepted,0)
worldData.wins=15
worldData.herbs=32 // compatible with herbs collected out of order in older saves
for(const i of [5,2]){
 tap('Digit'+i)
 assert.ok(sim.data.run.explore)
 exploreClear()
}
assert.equal(worldData.herbs,35)
const untouched=worldData.ore
tap('KeyB');tap('Digit1');tap('Escape')
assert.equal(worldData.ore,untouched)
for(const i of [3,6]){
 if(i===6)sim.journey.scroll(480)
 tap('Digit'+((i-1)%5+1))
 assert.ok(sim.data.run.explore)
 exploreClear()
}
assert.equal(worldData.done,0)
assert.ok(worldData.visits&2)
tap('Escape');tap('KeyT');tap('Enter')
assert.ok(sim.data.run.daily)
sim.damage(99999,0,'cut')
const ore=worldData.ore
tap('Enter');sim.damage(99999,0,'cut')
assert.equal(worldData.ore,ore)
assert.equal(worldData.dailyCount,1)
assert.ok(JSON.parse(scores.get('nightlamp.lodge.v1')).travel.medals)
console.log('Chapter selection, retired quest shortcuts, forging, medals and daily replay passed')
// Navigate the same entry points as the title screen without relying on layout coordinates.
sim.reset()
tap('Escape');tap('Escape');tap('Escape')
tap('Enter')
assert.equal(sim.data.mode,'journey')
sim.journey.scroll(-sim.journey.offset)
tap('Digit1')
assert.equal(sim.data.mode,'play')
assert.equal(sim.data.stage,0)
tap('Escape');tap('KeyR')
assert.equal(sim.data.mode,'journey')
tap('KeyB');tap('Escape')
assert.equal(sim.data.arm.name,'守夜刀')
tap('Escape')
assert.equal(sim.data.mode,'ready')
tap('ArrowDown');tap('Enter')
tap('Enter')
tap('ArrowDown');tap('ArrowRight');tap('ArrowUp');tap('Enter')
assert.ok(sim.data.run.practice)
assert.equal(sim.data.mobs.length,0)
tap('Escape');tap('KeyR');tap('Escape');tap('Escape')
tap('ArrowUp');tap('Enter');tap('ArrowDown');tap('Enter')
assert.equal(scores.get('nightlamp.steady'),'1')
console.log('Title, inventory, practice and settings navigation passed')
tap('Escape');tap('KeyF')
const J=sim.journey
const points=Array.from({length:9},(_,i)=>env.window.atlasPoint(i))
worldData.wins=0
sim.data.profile.found=0
J.scroll(480);tap('Digit4');J.scroll(-480)
assert.equal(sim.data.mode,'journey')
for(const [i,[x,y]] of points.entries()){
 sim.assaults.delete(i) // Replay the authored opening order for the nine map buttons.
 const worldX=x+Math.floor(i/5)*480
 if(worldX-J.offset>445){J.press(460,154,2);J.moveMap(180,2);J.release(2,false)}
 J.pointer(worldX-Math.round(J.offset),y+14)
 for(let tick=0;tick<360&&sim.data.mode==='journey';tick++)J.travelStep(1/60)
 if(sim.data.mode==='intro')tap('Enter')
 assert.equal(sim.data.stage,i)
 assert.ok(sim.data.run.explore)
 exploreClear()
 assert.ok(worldData.visits&(1<<i))
}
assert.equal(worldData.herbs,63)
assert.equal(worldData.wins,511)
console.log('Nine map buttons and unlock passed')
// Fight through the first chapter, take the side loop and test one-shot rewards.
{
 sim.assaults.delete(0)
 J.scroll(-J.offset);tap('Digit1')
 const {run:r,player:p}=sim.data,a=r.trail
 assert.equal(a.route,'LLUURD')
 function fightRoom(){
   for(let j=0;j<3600&&sim.data.mobs.length&&sim.data.mode==='play';j++){
     fight()
     if(j%45===0)tap('KeyE')
     step(1)
   }
   sim.keys.clear()
   assert.equal(sim.data.mobs.length,0)
   step(50)
 }
 function claim(){
   assert.ok(sim.data.mobs.length)
   fightRoom()
   walkTo()
   if(a.altars[a.rooms[a.room].kind])walkTo(157)
   const n=a.effects.length
   tap('KeyF');tap('KeyF')
   assert.equal(a.effects.length,n+1)
 }
 fightRoom();cross('L');fightRoom()
 cross('D');claim();assert.equal(r.mods['轻身'],undefined)
 cross('L');claim();assert.equal(p.wards,0);assert.equal(a.stats.health,2)
 cross('U');fightRoom();walkTo();step(65)
 assert.ok(a.keys&1)
 cross('U');fightRoom();cross('L')
 assert.equal(r.mods['锋锐'],undefined)
 claim();assert.equal(r.mods['轻身'],undefined)
 cross('R');cross('U');fightRoom()
 assert.ok(a.keys&2)
 cross('L');claim();cross('R')
 walkTo();walkTo(323);tap('KeyF')
 assert.ok(a.rooms[a.room].used)
 cross('R');fightRoom()
 walkTo();tap('KeyF')
 assert.equal(a.loot.opened,3)
 cross('D')
 assert.equal(a.room,6)
 assert.ok(a.rooms.every(q=>q.visited))
 step(24000)
 assert.equal(sim.data.mode,'lost')
 tap('Enter')
 assert.equal(r.trail.room,0)
 assert.ok(!r.trail.keys&&!r.trail.effects.length&&!r.mods['锋锐']&&!sim.data.player.wards)
 tap('Escape');tap('KeyR')
}
console.log('Courtyard, shrine lighting, captain combat and retry reset passed')
J.scroll(-J.offset)
for(const [j,key] of ['KeyJ','KeyK','KeyL','KeyU','KeyI'].entries()){
 if(j===0)J.pointer(100,250)
 else tap(key)
 if(sim.data.mode==='intro')tap('Enter')
 assert.ok(sim.data.run.duel)
 assert.equal(sim.data.stage,j)
 assert.equal(sim.data.mobs.length,0)
 const {enemy:b,run:r}=sim.data
 for(let n=0;n<4;n++){
   b.shift=0
   sim.damage(Math.ceil(.21*b.max),0,'cut')
   assert.equal(r.loot.worn.length,sim.planner.current().length)
 }
 sim.damage(9999,0,'shot')
 tap('KeyR')
 assert.equal(sim.data.mode,'journey')
}
openCourtyard(0)
sim.enterRoom(sim.data.run.trail.rooms.find(q=>q.kind==='armory').id)
const guard=sim.data.mobs.find(a=>a.guard)
guard.stun=0 // Isolate directional defense from the spawn stagger bonus.
const front=guard.angle+Math.PI
const guardHp=guard.hp
sim.damage(10,front,'shot',guard)
assert.equal(guard.guard,2)
assert.equal(guardHp-guard.hp,4)
sim.damage(10,guard.angle,'shot',guard)
assert.equal(guard.guard,2)
assert.equal(guardHp-guard.hp,14)
sim.damage(10,front,'finisher',guard)
assert.equal(guard.guard,0)
assert.ok(guard.stun>=.6)
tap('Escape');tap('KeyR')
openCourtyard(0)
sim.enterRoom(sim.data.run.trail.rooms.find(q=>q.kind==='armory').id)
const pack=sim.data.mobs
sim.damage(500,0,'cut',pack[0])
sim.data.player.evade=.5;sim.data.player.energy=2
sim.damage(500,0,'cut',pack[2])
assert.equal(sim.data.player.evade,0)
assert.equal(sim.data.player.energy,3)
const lancer=sim.data.mobs.find(a=>a.lancer&&!a.role)
lancer.lunge=85
sim.damage(1,0,'finisher',lancer)
assert.equal(lancer.lunge,0)
assert.ok(lancer.stun>0)
console.log('Patrol replay, multi-kill and spear interruption passed')
const furyNames=new Set()
for(let i=0;i<9;i++){
 sim.reset(i);if(i)sim.start();else clearWave()
 const {enemy:b,player:p}=sim.data
 sim.damage(b.max/2,0,'cut')
 assert.ok(b.shift>0)
 step(115)
 assert.ok(b.fury)
 furyNames.add(b.fury.name)
 assert.ok(!sim.wall(b.x,b.y,10))
 assert.equal(sim.data.hazard,null)
 step(60)
 assert.equal(b.wind,0)
 for(let k=0;k<245&&b.fury;k++)step(1)
 assert.ok(b.opening>.75)
 const hp=b.hp
 sim.damage(20,0,'trap')
 assert.equal(hp-b.hp,25)
 step(102)
 assert.equal(b.opening,0)
 assert.ok(p.hp>0)
}
assert.equal(furyNames.size,9)
sim.reset(2);sim.start()
const caster=sim.data.enemy
sim.damage(caster.max/2,0,'cut');step(121)
caster.poise=caster.limit-.01
sim.damage(1,0,'shot')
assert.ok(!caster.fury&&caster.stun>0)
step(110)
assert.equal(sim.data.player.hp,6)
for(const action of ['parry','wall','hit']){
 sim.reset(1);sim.start()
 const {player:p,enemy:b}=sim.data
 Object.assign(b,{dash:136,x:205,y:action==='wall'?116:162,angle:Math.PI})
 if(action==='parry')tap('KeyJ')
 step(22)
 if(action==='hit'){assert.equal(p.hp,4);continue}
 assert.equal(p.hp,6)
 assert.ok(b.opening>0&&!b.dash)
 assert.equal(p.parries,Number(action==='parry'))
 if(action==='wall')assert.ok(b.x>=202)
}
console.log('Nine fury attacks, stagger cancellation, punish damage and rush counters passed')

// The opening combo locks its target. Check standing, walking and dodging
// against the actual hit time rather than bypassing collision with test damage.
for(const [stage,kind] of [[4,'J'],[1,'D'],[2,'C']]){
 for(const choice of ['stand','walk','dash']){
   sim.reset(stage);sim.start()
   const {enemy:b,player:p}=sim.data
   Object.assign(b,{x:240,y:151,hp:b.max*.76})
   Object.assign(p,{x:202,y:151})
   step(1)
   assert.equal(b.strike.kind,kind)
   const ticks=Math.ceil(b.strike.wind*120)
   if(choice==='walk')sim.keys.add(kind==='D'?'KeyS':'KeyA')
   step(ticks-10)
   assert.equal(p.hp,p.max)
   if(choice==='dash')tap('Space')
   step(12)
   assert.equal(p.hp,p.max-(choice==='stand'?2:0))
 }
}
for(let stage=0;stage<9;stage++){
 sim.reset(stage);if(stage)sim.start();else clearWave()
 const {enemy:b,player:p}=sim.data
 b.hp=b.max*.24;b.rage=true;p.immune=10
 step(1)
 assert.ok(b.lastStand)
 const chain=b.strike.chain
 assert.equal(chain.length,stage===8?4:3)
 let n=0
 for(let i=0;i<600&&b.strike;i++){
   const move=b.strike
   step(1)
   if(move!==b.strike){
     assert.ok(!sim.wall(b.x,b.y,10))
     n++
   }
 }
 assert.equal(n,chain.length)
 assert.ok(b.opening>0)
}
console.log('Boss combo timing, heavy hits, evasion and nine final phases passed')

sim.reset(0,true);clearWave();sim.damage(3000,0,'cut');sim.advance(1)
const slot='nightlamp.campaign.v1',snapshot=scores.get(slot)
assert.equal(JSON.parse(snapshot).stage,1)
clearWave();sim.damage(9999,0,'cut')
assert.ok(sim.choosing())
assert.equal(scores.get(slot),snapshot)
sim.advance(0)
assert.equal(sim.data.mode,'fork')
assert.equal(scores.get(slot),snapshot)
sim.reset(2);sim.start();sim.damage(3000,0,'cut')
assert.equal(scores.get(slot),snapshot)
boot();sim=env.window.test
sim.resumeLegacy()
assert.equal(sim.data.player.max,3)
assert.equal(sim.data.run.buffs.join(),JSON.parse(snapshot).buffs.join())
assert.equal(sim.data.player.cooldown,.84*(1-sim.data.run.stats.dodge/100))
assert.equal(sim.data.arm.name,['守夜刀','重锋','飞羽'][JSON.parse(snapshot).weapon])
assert.equal(sim.data.stage,1)
for(const bad of ['{',...[
 {bag:null,worn:null},{bag:['boss0']},{bag:['seal0']},{stage:2,path:1,relics:[0],bag:[],worn:[]}
].map(fields=>JSON.stringify({...JSON.parse(snapshot),...fields})),JSON.stringify({...JSON.parse(snapshot),bag:['?']}),JSON.stringify({...JSON.parse(snapshot),worn:['unknown']})]){
 scores.set(slot,bad)
 boot();sim=env.window.test
 sim.resumeLegacy()
 assert.equal(sim.data.mode,'ready')
 assert.equal(sim.data.stage,0)
}
console.log('Campaign reload, hidden stage, practice isolation and invalid saves passed')

// Exercise the same layout and camera arguments as the live expedition renderer.
const gradient=()=>({addColorStop:noop})
const canvasContext=()=>new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop})
const renderer={window:{},document:{createElement:()=>({getContext:canvasContext})}}
vm.runInNewContext(fs.readFileSync(__dirname+'/taboos.js','utf8'),renderer)
vm.runInNewContext(fs.readFileSync(__dirname+'/venues.js','utf8'),renderer)
vm.runInNewContext(fs.readFileSync(__dirname+'/room-stories.js','utf8'),renderer)
vm.runInNewContext(fs.readFileSync(__dirname+'/architecture.js','utf8'),renderer)
vm.runInNewContext(fs.readFileSync(__dirname+'/room.js','utf8'),renderer)
const ctx=canvasContext(),tiles=[]
ctx.drawImage=(...args)=>{if(args.length===9)tiles.push(args.slice(5))}
const layouts=[[[171,201]],[[168,109]],[[106,119]],[[115,115]]]
for(let stage=0;stage<9;stage++){
 for(const camera of [-1248,-1040,-832,-624,-416,-208,0]){
   tiles.length=0
   renderer.window.paintRoad(ctx,0,stage,layouts,camera)
   for(let x=camera+32;x<camera+448;x++){
     assert.ok(tiles.some(([left,top,w,h])=>left<=x&&left+w>x&&top<=71&&top+h>232),'Missing floor at '+x)
   }
 }
}
console.log('All nine expedition backgrounds and connecting passages passed')
for(let i=0;i<9;i++){
 const a=env.window.createDungeon(i,[])
 const cells=new Set(a.rooms.map(r=>r.x+','+r.y))
 assert.equal(cells.size,11)
 assert.equal(new Set(a.rooms.map(r=>r.kind)).size,11)
 let edges=0
 for(const r of a.rooms){
   if(r.kind!=='boss'){
     const waves=env.window.hordePlan(r.kind,i)
     assert.ok(waves.length,'Missing guards in '+r.kind+' at stage '+i)
     for(const wave of waves)assert.match(wave,/^[ihbmwClgcs]{1,12}$/)
   }
   for(const [d,j] of Object.entries(r.doors)){
     const [dx,dy,opposite]=a.dirs[d],q=a.rooms[j]
     assert.equal(q.doors[opposite],r.id)
     assert.equal(q.x-r.x,dx*416)
     assert.equal(q.y-r.y,dy*175)
     if(q.kind==='secret')assert.ok(!a.visible(r,d))
     if(j<r.id)continue
     edges++
     const x=(r.x+q.x)/2,y=(r.y+q.y)/2
     tiles.length=0
     renderer.window.paintRoad(ctx,0,i,a.rooms,x,y)
     for(const cell of [r,q])assert.ok(tiles.some(([X,Y])=>X===cell.x+32&&Y===cell.y+64))
   }
 }
 assert.equal(edges,i===4?10:11)
}
console.log('Nine two-axis routes, reciprocal doors, hidden vaults and loops passed')

for(const [stage,x,y] of [[0,181,151],[1,240,108],[2,240,151]]){
 const spikes=env.window.createSpikes(stage),player={x,y}
 const mob={x,y}
 let hits=0,hurt=0
 function advance(n){
   for(let i=0;i<n;i++)spikes.update(1/120,{player,mobs:[mob],hurt:()=>hurt++,hit:(target,n)=>{
     assert.equal(target,mob);assert.equal(n,42);hits++
   }})
   spikes.draw(ctx)
 }
 advance(80);assert.equal(hurt+hits,0)
 player.x=40;advance(20)
 assert.equal(hits,1);assert.equal(hurt,0)
 player.x=x;advance(320)
 assert.equal(hits,1);assert.equal(hurt,0)
 advance(210)
 assert.equal(hits,2);assert.equal(hurt,1)
}
console.log('Spike warning, baiting, cooldown and rearming passed')

for(let stage=0;stage<9;stage++){
 for(let room=0;room<3;room++){
   const origin=(room-3)*416,terrain=env.window.createTerrain(stage,room,origin)
   const player={x:origin+220,y:151}
   const mobs=[{...player},{x:origin+250,y:151},{x:origin+100,y:151},{x:origin+264,y:151}]
   const hits=new Set()
   let hurt=0
   const hooks={player,mobs,hurt(){hurt++},hit(a,n){
     assert.equal(n,32);assert.ok(!hits.has(a));hits.add(a)
   }}
   for(let i=0;i<270;i++)terrain.update(1/120,hooks)
   assert.equal(hits.size+hurt,0)
   terrain.draw(ctx)
   if(room===2)player.x=origin+98
   for(let i=0;i<45;i++)terrain.update(1/120,hooks)
   assert.ok(hits.has(mobs[stage===4?3:stage===7?1:0]))
   assert.ok(!hits.has(mobs[2]))
   assert.equal(hurt,Number(room!==2&&stage!==4&&stage!==7))
 }
}
const skill=env.window.createBurst(),casterPos={x:100,y:150}
const shots=[{x:110,y:150,good:true},{x:190,y:150},{x:188,y:150}]
for(let i=0;i<9;i++)skill.gain('cut')
assert.ok(!skill.activate(casterPos,[],shots,noop))
skill.gain('parry')
assert.ok(!skill.activate(casterPos,[],[],noop)&&skill.ready)
const victims=[]
assert.ok(skill.activate(casterPos,[{x:130,y:150,hp:1},{x:130,y:150,hp:1,shift:1}],shots,(a,n)=>victims.push(n)))
assert.deepEqual(victims,[52])
assert.ok(!skill.ready)
assert.deepEqual(shots.map(b=>b.x),[110,190])
skill.draw(ctx);skill.hud(ctx,false);skill.hud(ctx,true)
// Both input paths should spend the charge once, leaving distant targets intact.
hud.getBoundingClientRect=()=>({left:0,top:0,width:480,height:270})
for(const touch of [false,true]){
 sim.reset(1);sim.start()
 const {player,enemy}=sim.data
 for(let i=0;i<10;i++)sim.damage(1,0,'cut')
 const hp=enemy.hp
 sim.shot({x:player.x+50,y:player.y},Math.PI,100,false)
 function trigger(){
   if(touch)hud.onpointerdown({preventDefault:noop,pointerType:'touch',clientX:375,clientY:180})
   else tap('KeyE')
   step(1)
 }
 trigger()
 assert.equal(sim.data.bullets.length,0)
 assert.equal(enemy.hp,hp)
 sim.shot({x:player.x+50,y:player.y},Math.PI,100,false)
 trigger()
 assert.equal(sim.data.bullets.length,1)
}
console.log('All courtyard hazards, shield guards and lantern burst passed')
// The title always opens the map, including after clearing every chapter.
const previousSave=scores.get('nightlamp.lodge.v1')
for(const [wins,index] of [[0,0],[1,1],[5,1],[255,8],[511,0]]){
 scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{wins}}))
 boot();sim=env.window.test
 tap('Enter')
 assert.equal(sim.data.mode,'journey')
 sim.journey.scroll(480*Math.floor(index/5)-sim.journey.offset)
 tap('Digit'+(index%5+1))
 assert.equal(sim.data.mode,'play')
 assert.equal(sim.data.stage,index)
 assert.ok(sim.data.run.trail)
}
scores.set('nightlamp.lodge.v1',previousSave)
console.log('Explicit map selection and existing exploration saves passed')

const previousWeapon=scores.get('nightlamp.weapon')
scores.set('nightlamp.weapon','0')
function openCourtyard(stage,ids=[]){
 const trophies=Array(50).fill(0)
 for(const id of ids)if(id.startsWith('boss'))trophies[+id.slice(4)]=3
 scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{wins:511},collection:ids.filter(id=>!id.startsWith('boss')),trophies,activeBuild:0,builds:[ids]}))
 boot();sim=env.window.test;tap('KeyF');if(stage>=5)sim.journey.scroll(480);tap('Digit'+(stage%5+1))
}
{
 openCourtyard(0)
 const {player:p,run}=sim.data
 const right=frames=>{
   const x=p.x
   sim.keys.add('KeyD');step(frames)
   return (p.x-x)*120/frames
 }
 const near=(got,want)=>assert.ok(Math.abs(got-want)<.01,got+' vs '+want)
 const firstStep=113*(1.35+.65/36)
 near(right(1),113)
 sim.keys.clear()
 for(let i=0;i<16&&sim.data.mobs.length;i++)
   for(const m of [...sim.data.mobs])sim.damage(9999,0,'cut',m)
 assert.equal(sim.data.mobs.length,0)
 // A finishing cut can keep animating, but must not drag us away from loot.
 Object.assign(p,{swing:.18,swingTime:.3,angle:Math.PI,connected:new Set()})
 near(right(1),firstStep)
 assert.ok(p.swing>.18)
 right(16);near(right(1),113*1.675)
 right(17);near(right(1),113*2)
 near(right(1),113*2)
 sim.keys.clear();step(1)
 near(right(1),firstStep)
 sim.enterRoom(0)
 assert.equal(p.stride,0)
 Object.assign(p,{x:240,y:151})
 near(right(1),firstStep)
 right(35);near(right(1),113*2)
 sim.enterRoom(run.trail.rooms.find(r=>r.kind==='guard').id)
 assert.equal(p.stride,0)
 Object.assign(p,{x:240,y:151})
 assert.ok(sim.data.mobs.length)
 near(right(1),113)
 // Keep holding the same direction across both types of combat entrance.
 sim.enterRoom(0)
 Object.assign(p,{x:240,y:151})
 right(36);near(right(1),113*2)
 sim.enterRoom(6)
 assert.equal(p.stride,0)
 near(right(1),113)
}
// A live blast can kill a reinforcement in the same tick it appears.
// Inspect every spawn before any collision is resolved.
const pickSpots=env.window.hordeSpots
env.window.hordeSpots=(p,wave,wall,alive,floor)=>{
 const spots=pickSpots(p,wave,wall,alive,floor)
 for(const o of spots){
   assert.ok(Math.hypot(o.x-p.x,o.y-p.y)>=90)
   assert.ok(!wall(o.x,o.y,7))
   assert.ok(alive.every(m=>Math.hypot(m.x-o.x,m.y-o.y)>=30))
 }
 return spots
}
for(let i=0;i<9;i++){
 openCourtyard(i)
 const {run,player,incident}=sim.data,a=run.trail
 const seen=new Set()
 for(let tick=0;tick<120*28&&sim.data.mobs.length&&sim.data.mode==='play';tick++){
   for(const m of sim.data.mobs)if(!seen.has(m)){
     seen.add(m)
     assert.ok(Math.hypot(m.x-player.x,m.y-player.y)>86)
     assert.ok(!sim.wall(m.x,m.y,7))
   }
   fight()
   if(tick%44===0)tap('KeyE')
   step(1)
 }
 assert.equal(sim.data.mode,'play')
 assert.equal(a.wave,3)
 assert.equal(sim.data.mobs.length,0)
 assert.equal(incident.kills,a.waves.join('').length)
 assert.ok(seen.size>=a.waves[0].length)
 assert.ok(a.bestStreak>=5)
 console.log('Courtyard',i,incident.kills,'kills, best streak',a.bestStreak,'HP',player.hp)
}
env.window.hordeSpots=pickSpots
openCourtyard(0)
step(250)
assert.ok(sim.data.player.hp<6,'Idle players should be attacked in the opening seconds')
openCourtyard(0)
{
 const {player:p,run:r,mobs:pack}=sim.data
 for(const m of pack.slice(0,5))sim.damage(100,0,'cut',m)
 assert.equal(p.frenzy,3)
 assert.equal(r.trail.wave,1)
 sim.damage(100,0,'cut',pack[5])
 assert.equal(r.trail.wave,2)
 assert.equal(sim.data.mobs.length,9)
 tap('KeyK');step(1)
 assert.equal(sim.data.bullets.filter(b=>b.good).length,1)
 const bomb=sim.data.mobs.find(m=>m.role==='b')
 const nearby=sim.data.mobs.find(m=>m.role==='i')
 Object.assign(bomb,{x:70,y:125})
 Object.assign(nearby,{x:76,y:128,stun:1})
 sim.damage(100,0,'cut',bomb)
 step(5);assert.ok(nearby.hp>0)
 step(8);assert.equal(nearby.hp,0)
 assert.equal(p.hp,6)
 assert.ok(r.trail.rings.some(o=>o.r===76))
}
scores.set('nightlamp.lodge.v1',previousSave)
scores.set('nightlamp.weapon',previousWeapon)
console.log('Opening pressure, overlapping waves, frenzy and fire-pot explosion passed')

for(const delay of [0,14]){
 sim.reset(1);sim.start()
 const {player:p,enemy:b}=sim.data
 b.x=p.x+48;b.y=p.y;b.cd=4
 p.energy=1
 sim.keys.add('KeyA');tap('Space');step(delay)
 for(let i=0;i<3;i++)sim.shot({x:p.x+10,y:p.y},Math.PI,90,false)
 step(1)
 assert.equal(p.hp,6)
 assert.equal(p.energy,delay?1:3)
 assert.equal(!!p.aftercut,!delay)
 assert.equal(sim.data.bullets.length,delay?3:0)
 if(!delay)assert.equal(p.aftercut.shards,3)
 assert.equal(b.hp,b.max)
 step(30)
 assert.equal(b.hp,b.max-(delay?0:32))
 assert.equal(p.parries,0)
}
console.log('Perfect dodge timing, single counter and ordinary dodge passed')
for(const mask of [0,1,2,3]){
 openCourtyard(0)
 const {run:r,player:p,enemy:b,profile}=sim.data,a=r.trail
 const base=b.max,dust=profile.dust
 profile.travel.medals=511 // Isolate the challenge payout from one-time achievements.
 p.immune=120
 for(const [i,d] of [...a.route].entries()){
   if(i===4){
     const chief=sim.data.mobs.find(m=>m.captain)
     sim.damage(5,0,'cut',chief)
     const hp=chief.hp
     cross(d)
     assert.ok(sim.data.mobs.some(m=>m.guard))
     assert.ok(sim.data.mobs.some(m=>m.lancer))
     assert.equal(a.keys,mask&1)
     if(!(mask&2))continue
     cross(a.dirs[d][2])
     assert.equal(sim.data.mobs.find(m=>m.captain).hp,hp)
   }
   if(i===5&&mask===0){
     walkTo();walkTo(157);tap('KeyF')
     assert.ok(sim.data.mobs.length)
     assert.equal(r.mods['锋锐'],undefined)
     cross(d);continue
   }
   for(let n=0;n<5&&sim.data.mobs.length;n++)
     for(const m of sim.data.mobs)sim.damage(5000,0,'cut',m)
   if(a.rooms[i].kind==='lamp'&&(mask&1)){walkTo();step(64)}
   cross(d)
 }
 assert.equal(a.keys,mask)
 assert.equal(a.room,6)
 assert.equal(sim.data.mobs.length,0)
 assert.equal(b.max,mask&1?base:Math.round(base*1.25))
 assert.equal(b.hp,b.max)
 b.hp=b.max*.76
 step(2)
 assert.equal(b.strike.chain,mask&2?'JC':'JCJ')
 step(450)
 b.hp=b.max*.24;b.rage=true;b.tabooDone=true
 for(let n=0;n<520&&!b.lastStand;n++)step(1)
 assert.ok(b.eclipse&&b.fury&&b.finishChain)
 for(let n=0;n<600&&!b.strike;n++)step(1)
 assert.equal(b.strike.chain,mask&2?'JCJ':'JCJD')
 step(450)
 const banked=a.rewards.dust
 assert.equal(profile.dust,dust+banked)
 assert.ok(banked>0)
 sim.damage(10000,0,'cut')
 assert.equal(sim.data.mode,'won')
 assert.equal(profile.dust,dust+banked+3+[2,1,1,0][mask])
}
console.log('Optional seals, general bypass and return, boss scaling and rewards passed')

// Scroll without activating the gate under the finger, then traverse the scroll.
scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{wins:511}}))
boot();sim=env.window.test;tap('KeyF')
const scrollMap=sim.journey
scrollMap.press(438,171,4);scrollMap.moveMap(165,4);scrollMap.release(4,false)
assert.equal(sim.data.mode,'journey')
assert.equal(scrollMap.offset,273)
tap('ArrowRight')
assert.equal(scrollMap.offset,369)
tap('ArrowLeft')
scrollMap.scroll(17)
assert.equal(scrollMap.offset,290)
scrollMap.press(238,105,5);scrollMap.release(5,false)
assert.equal(sim.data.mode,'journey')
scrollMap.travelStep(.05)
assert.ok(scrollMap.offset<290)
for(let j=0;j<360&&sim.data.mode==='journey';j++)scrollMap.travelStep(1/60)
assert.equal(sim.data.run.chapterId,5)
const arrivalOffset=scrollMap.offset
tap('Escape');tap('KeyR')
assert.equal(scrollMap.offset,arrivalOffset)
scrollMap.scroll(480-arrivalOffset)
tap('Digit5')
assert.equal(sim.data.run.chapterId,9)
tap('Escape');tap('KeyR')
for(let i=9;i<20;i++){
 sim.assaults.delete(i)
 if(i%5===0)scrollMap.scroll(480)
 tap('Digit'+(i%5+1))
 const {run:r,enemy:b,player:p,incident}=sim.data,a=r.trail
 assert.equal(r.chapterId,i)
 assert.equal(a.rooms.length,11)
 assert.equal(new Set(a.rooms.map(o=>o.x+','+o.y)).size,11)
 assert.equal(a.route,r.realm.route)
 p.immune=240
 for(const d of a.route){
   assert.ok(sim.data.mobs.length)
   for(let n=0;n<7&&sim.data.mobs.length;n++)
     for(const m of sim.data.mobs)sim.damage(5000,0,'cut',m)
   assert.equal(sim.data.mobs.length,0)
   cross(d)
 }
 assert.ok(incident.kills>=190)
 assert.equal(a.room,6)
 assert.equal(b.size,r.realm.size||1)
 step(110)
 assert.equal(b.strike.kind,'S')
 assert.ok(b.strike.zones.length)
 const zones=JSON.stringify(b.strike.zones)
 step(15)
 assert.equal(JSON.stringify(b.strike.zones),zones)
 step(760)
 clearCaseBoss()
 assert.equal(sim.data.mode,'won')
 assert.ok(sim.journey.won(i))
 tap('KeyR')
}
boot();sim=env.window.test
for(let i=0;i<20;i++)assert.ok(sim.journey.won(i))
console.log('Twenty gates, drag navigation, realm hordes, boss signatures and save reload passed')
tap('ArrowDown');tap('Enter');tap('Enter')
tap('ArrowDown');tap('ArrowLeft');tap('ArrowUp');tap('Enter')
assert.equal(sim.data.run.chapterId,49)
assert.ok(sim.data.run.practice&&!sim.data.run.explore)
assert.equal(sim.data.enemy.max,7500)
sim.damage(50000,0,'cut')
tap('Enter')
assert.equal(sim.data.enemy.max,7500)
assert.equal(sim.data.mode,'play')
// A partial ninth screen and a gate beyond 32 must not alias an earlier save bit.
const realms=env.window.realms
const tail=realms.splice(32)
scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{wins:511,cleared:Array.from({length:31},(_,i)=>9+i)}}))
boot();sim=env.window.test;tap('KeyF')
sim.journey.scroll(50000)
tap('Digit7')
assert.equal(sim.data.mode,'journey')
tap('Digit5')
assert.equal(sim.data.run.chapterId,40)
sim.journey.result(40,sim.data.player,1,null,true)
boot();sim=env.window.test
assert.ok(sim.journey.won(40)&&sim.journey.won(8)&&sim.journey.won(32))
realms.push(...tail)
console.log('Practice rematch and automatic nine-screen layout beyond 32 chapters passed')

// Record the live layer separately from the cached backgrounds.
const paint={createLinearGradient:gradient,createRadialGradient:gradient,save:noop,restore:noop,translate:noop,rotate:noop,scale:noop,fillRect:noop}
env.document.createElement=()=>({getContext:()=>({...paint})})
function mapFrame(left,seconds){
 const shapes=[],cities=[]
 let depth=0
 const ctx={...paint,drawImage:noop,
   save(){if(++depth===2)cities.push([])},restore(){depth--},
   rotate(angle){cities.at(-1).push(['rotate',angle])},
   fillRect(...args){
     assert.ok(args.every(Number.isFinite))
     const pixel=[...args,this.fillStyle]
     if(depth>=2)cities.at(-1).push(pixel)
     else shapes.push(pixel)
   }}
 env.window.drawAtlasTerrain(ctx,left,50,seconds)
 assert.equal(depth,0)
 return {cities,shapes}
}
for(let left=0;left<4800;left+=480){
 const a=mapFrame(left,1),b=mapFrame(left,1.42)
 assert.equal(a.cities.length,5)
 for(let j=0;j<5;j++)assert.notDeepEqual(a.cities[j],b.cities[j])
 assert.notDeepEqual(a.shapes,b.shapes)
}
const mid=mapFrame(713,52)
mapFrame(0,53);mapFrame(1440,54)
assert.deepEqual(mapFrame(713,52),mid)
console.log('Living atlas: all 50 landmarks animate and panning preserves animation phase')

for(const protect of [false,true]){
 boot();sim=env.window.test
 sim.practiceFight(9);sim.start()
 const {player:p,enemy:b}=sim.data
 assert.ok(b.arena)
 p.wards=Number(protect)
 sim.lockStrike(b,'J')
 assert.equal(b.strike.wind,.86)
 step(Math.floor(b.strike.wind*120))
 assert.equal(p.hp,6)
 step(2)
 assert.equal(p.hp,protect?6:4)
 assert.equal(!!p.stun,!protect)
 const x=p.x
 sim.keys.add('KeyD');step(14)
 if(!protect)assert.equal(p.x,x)
 step(65)
 assert.equal(p.stun,0);assert.ok(p.immune>0)
 sim.keys.clear()
}
for(const safe of [false,true]){
 boot();sim=env.window.test
 sim.practiceFight(19);sim.start()
 const {player:p,enemy:b}=sim.data
 sim.lockStrike(b,'F')
 const pad=b.strike.safe
 assert.ok(!sim.wall(pad.x,pad.y,7))
 assert.ok(Math.hypot(b.x-pad.x,b.y-pad.y)>72)
 if(safe)Object.assign(p,{x:pad.x,y:pad.y})
 step(202)
 assert.equal(p.hp,safe?6:3)
}
boot();sim=env.window.test
sim.practiceFight(9);sim.start()
{
 const {player:p,enemy:b}=sim.data
 p.immune=8
 sim.lockStrike(b,'B')
 step(90);assert.equal(sim.data.bullets.length,0)
 step(15);assert.equal(b.strike.wave,1)
 assert.ok(sim.data.bullets.length>=10)
 step(119);assert.equal(b.strike.wave,4)
 step(40);assert.equal(b.strike,null)
 sim.keys.add('KeyA');step(200)
 assert.ok(p.x<32)
}
console.log('Enlarged boss room, stun, wards, four volleys and safe zone passed')

for(const realm of [null,...env.window.realms]){
 for(let stage=0;stage<9;stage++){
   const a=env.window.createDungeon(stage,[],realm)
   for(const r of a.rooms){
     if(!r.floor)continue
     const f=r.floor
     assert.ok(f.w>416&&f.h>175)
     for(const v of env.window.createFireVents(r,stage).vents){
       for(const w of f.wind)assert.ok(Math.hypot(v.x-w.x,v.y-w.y)>=80)
     }
     for(const [x,y] of r.layout)assert.ok(!f.outside(x,y,19))
     for(const d in r.doors){
       const [x,y]=f.exits[d]
       for(let j=0;j<=40;j++){
         const u=240+(x-240)*j/40,v=151+(y-151)*j/40
         assert.ok(!f.outside(u,v))
         assert.ok(!r.layout.some(([X,Y])=>Math.abs(X-u)<19&&Math.abs(Y-v)<15))
       }
     }
   }
 }
}
{
 const a=env.window.createDungeon(0,[])
 const r=a.rooms[0],trap=env.window.createFireVents(r,0)
 const {x,y}=trap.vents[0],p={x,y,hp:6},foe={x,y,hp:80}
 const hooks={player:p,mobs:[foe],hurt:()=>p.hp--,hit:(m,n)=>m.hp-=n}
 for(let j=0;j<240;j++)trap.update(1/120,hooks)
 assert.equal(p.hp,6)
 for(let j=0;j<120;j++)trap.update(1/120,hooks)
 assert.equal(p.hp,5);assert.equal(foe.hp,34)
 renderer.window.paintHall(ctx,1,0,r,a.rooms,0,0)
 trap.draw(ctx)
}
console.log('Large halls, unobstructed routes, fire warning and single-hit burns passed')

for(const kind of ['bless','curse','elite']){
 openCourtyard(0)
 const {run,player:p}=sim.data,r=run.trail.rooms.find(q=>q.kind===kind)
 r.cleared=true;sim.enterRoom(r.id);p.hp=2
 pickDrop(sim.treasures()[1])
 assert.equal(p.hp,2)
 const stats=run.trail.stats
 if(kind==='bless')assert.equal(p.cooldown,.84*.8)
 else assert.equal(stats.haste,kind==='elite'?20:30)
 assert.equal(Object.keys(run.mods).length,0)
 sim.enterRoom(0);sim.enterRoom(r.id)
 assert.equal(sim.treasures().length,0)
}
console.log('Single-use room stats independent of gear passed')
function pickDrop(o){
 Object.assign(sim.data.player,{x:o.x,y:o.y})
 tap('KeyF')
}
function forceDrop(id){
 const loot=sim.data.run.trail.loot,deck=loot.deck
 loot.deck={roll:()=>id}
 const o=sim.spawnLoot('mob',{x:240,y:151})
 loot.deck=deck
 pickDrop(o)
}
{
 openCourtyard(0)
 const {player:p,run:r}=sim.data
 const vault=r.trail.rooms.find(q=>q.kind==='armory')
 vault.cleared=true;sim.enterRoom(vault.id)
 assert.equal(sim.treasures().length,1)
 r.trail.loot.deck={roll:()=> 'great'}
 pickDrop(sim.treasures()[0])
 assert.equal(r.mods['斩月'],undefined)
 assert.equal(vault.drops.length,0)
 assert.equal(r.trail.stats.reload,35)
 forceDrop('great')
 assert.ok(sim.data.profile.collection.includes('great'))
 assert.equal(r.mods['斩月'],undefined)
 assert.equal(sim.treasures().length,0)
 sim.enterRoom(0)
 const room=r.trail.rooms.find(q=>q.kind==='guard')
 sim.enterRoom(room.id)
 const pad=room.floor.wind[0]
 p.x=pad.x;p.y=pad.y
 for(const [i,m] of sim.data.mobs.entries())Object.assign(m,{x:pad.x+18+i*9,y:pad.y,stun:2,hp:200,guard:0})
 tap('Space');step(2)
 assert.equal(p.lightning.path.length,5)
 assert.equal(sim.data.mobs.filter(m=>m.hp<200).length,4)
 const until=pad.spentUntil
 step(10);assert.equal(pad.spentUntil,until)
}
for(const great of [false,true]){
 openCourtyard(0,great?['great']:[])
 const {player:p}=sim.data
 const {mobs}=sim.data
 Object.assign(p,{lastCut:0,combo:2,frenzy:great?0:3})
 for(const [i,m] of mobs.entries()){
   const d=i*Math.PI/4
   Object.assign(m,{hp:500,stun:2,guard:0,x:p.x+Math.cos(d)*118,y:p.y+Math.sin(d)*118})
 }
 tap('KeyJ');step(48)
 assert.equal(p.great,great)
 assert.equal(p.connected.size,great?8:0)
 assert.equal(mobs.filter(m=>m.hp<500).length,great?8:0)
}
console.log('Pickup-only great blade, all eight sweep directions and wind lightning passed')
for(const id of [1,2]){
 sim.practiceFight(id);sim.start()
 const {player:p,enemy:b}=sim.data
 Object.assign(b,{x:p.x+61,y:p.y})
 sim.lockStrike(b,'CC')
 const first=b.strike.wind
 p.immune=2
 while(b.strike.chain.length===2)step(1)
 assert.ok(id===1?first<b.strike.wind:first>b.strike.wind)
 step(Math.floor((b.strike.wind-.08)*120))
 p.immune=0;tap('KeyJ');step(14)
 assert.equal(b.strike,null)
 assert.ok(b.opening>0)
 assert.equal(p.parries,1)
 assert.equal(p.hp,6)
}
const storms=new Set()
for(let id=9;id<20;id++){
 sim.practiceFight(id);sim.start()
 const {enemy:b,player:p}=sim.data
 sim.damage(Math.ceil(b.max/2),0,'cut')
 step(115)
 assert.ok(b.fury?.tip)
 assert.ok(b.fury.domain)
 p.immune=60
 // Let the two phase-specific moves finish before checking storm projectiles.
 const demo=require('./boss-show.cjs').demonstrateLaw
 for(let j=0;j<4800&&!(b.fury&&!b.fury.pose);j++){
   const q=b.fury?.trial
   if(q)sim.domainStep(1/120,demo(q,p,b))
   else step(1)
 }
 assert.ok(b.signaturePhase===2&&b.fury&&!b.fury.pose,'storm follows the signature '+id)
 storms.add(b.fury.name)
 let maxCount=0
 for(let j=0;j<360&&b.fury;j++){
   step(1)
   maxCount=Math.max(maxCount,sim.data.bullets.length)
 }
 assert.ok(maxCount>0&&maxCount<=36)
 assert.ok(!b.fury&&b.opening>0)
}
assert.equal(storms.size,11)
console.log('Quick and delayed combo parries plus eleven second-phase storms passed')
function equipRelics(...items){
 openCourtyard(0,items)
 const {player:p,run:r}=sim.data
 for(const [i,k] of items.entries()){
   const room=r.trail.rooms.find(v=>v.kind===['start','guard','trap'][i])
   room.cleared=true;sim.enterRoom(room.id)
   assert.equal(r.mods[k],1)
   assert.equal(sim.treasures().length,0)
 }
 sim.enterRoom(r.trail.rooms.find(v=>v.kind==='armory').id)
 Object.assign(p,{x:210,y:151,angle:0,immune:5})
 const {mobs,kit}=sim.data
 for(const [i,m] of mobs.entries())Object.assign(m,{x:340+i*19,y:151,hp:500,guard:0,stun:4})
 return {p,mobs,kit}
}
{
 const {p,mobs,kit}=equipRelics('wheel','frost','ember')
 const m=mobs[0]
 Object.assign(p,{combo:2,lastCut:sim.data.t})
 tap('KeyJ');step(54)
 assert.ok(m.frostUntil>sim.data.t)
 step(155)
 assert.equal(m.frostUntil,0)
 assert.ok(m.hp<400)
 assert.equal(kit.saws.length,0)
}
{
 const {mobs,kit}=equipRelics('bow','magnet','ember')
 for(let i=0;i<3;i++)sim.damage(1,0,'shot',mobs[0])
 assert.equal(kit.pending.length,1)
 assert.equal(kit.pending[0].group.length,Math.min(4,mobs.length))
 step(9)
 assert.ok(kit.bell)
 assert.ok(mobs.every((m,i)=>i>=4||m.hp<500))
 step(120)
 assert.equal(kit.pending.length+kit.bursts.length+kit.bolts.length,0)
 assert.equal(kit.arrows,3)
 sim.damage(1,0,'reflect',mobs[0])
 assert.equal(kit.pending.length,1)
 sim.enterRoom(0)
 assert.equal(sim.data.kit.pending.length,0)
}
const eclipseNames=new Set()
for(let id=0;id<20;id++){
 sim.practiceFight(id);sim.start()
 const {enemy:b,player:p}=sim.data
 b.rage=b.lastStand=true;p.immune=6;step(3)
 assert.ok(b.fury?.tip)
 eclipseNames.add(b.fury.name)
 step(440)
 assert.ok(!b.fury&&b.eclipse)
}
assert.equal(eclipseNames.size,20)
console.log('Relic drafts, returning saw, frost shatter, chain limits and twenty distinct final attacks passed')
{
 const {mobs,kit}=equipRelics('bow','frost','ember')
 const [first,second]=mobs
 first.hp=1;second.wind=.4
 sim.damage(1,0,'reflect',first)
 step(14)
 assert.equal(first.hp,0)
 assert.equal(second.wind,0)
 assert.ok(second.frostUntil>sim.data.t)
 assert.equal(kit.arrows,0)
 assert.equal(kit.pending.length,0)
}
{
 const a={x:200,y:151,side:1},p={x:240,y:151}
 const hits=[]
 const tick=()=>env.window.shadowStep(a,1/120,{player:p,wall:()=>false,hurt:()=>hits.push(a.wind),sound(){},spark(){}})
 tick()
 assert.equal(a.shadows.length,2)
 for(let j=0;j<95;j++)tick()
 assert.equal(hits.length,1)
 Object.assign(p,a.shadows[1])
 for(let j=0;j<40;j++)tick()
 assert.equal(hits.length,2)
 assert.ok(hits[1]-hits[0]>.27)
 assert.ok(a.stun>0)
}
console.log('Lethal chain trigger, cold interruption and two locked shadow strikes passed')
for(let stage=0;stage<9;stage++){
 openCourtyard(stage)
 for(const r of sim.data.run.trail.rooms.filter(q=>['start','guard','trap'].includes(q.kind))){
   r.cleared=true;sim.enterRoom(r.id)
   sim.spawnLoot('mob',{x:r.floor.l,y:r.floor.t})
   for(const o of sim.treasures())assert.ok(!sim.wall(o.x,o.y,7),stage+' '+r.kind+' '+o.kind)
 }
}
{
 const {p,mobs,kit}=equipRelics('mirror','echo','frost')
 Object.assign(p,{lastCut:sim.data.t,combo:1})
 tap('KeyJ');step(32)
 assert.ok(mobs[0].frostUntil>sim.data.t)
 assert.ok(kit.strikes.some(s=>s.kind==='echo'))
 step(100)
 assert.equal(mobs[0].frostUntil,0)
 assert.equal(kit.strikes.length,0)
 assert.ok(mobs[0].hp<430)
}
{
 const {p,mobs,kit}=equipRelics('comet','blood','echo')
 Object.assign(p,{hp:3,souls:8})
 Object.assign(mobs[0],{x:265,y:151})
 sim.keys.add('KeyD');tap('Space');step(36);sim.keys.clear()
 assert.ok(kit.strikes.some(s=>s.kind==='comet'&&s.spent))
 assert.equal(p.hp,4)
 const n=p.souls
 step(100)
 assert.equal(kit.strikes.length,0)
 assert.equal(p.souls,n*2-8)
}
console.log('All relic displays accessible, mirror ice echo and comet lifesteal passed')
{
 openCourtyard(0,['star'])
 const {run:r,player:p}=sim.data
 assert.equal(r.mods['三连矢'],1)
 sim.enterRoom(0)
 Object.assign(p,{x:240,y:151,volley:2})
 tap('KeyK');step(1)
 assert.equal(sim.data.bullets.filter(b=>b.good).length,3)
 openCourtyard(0)
 assert.equal(sim.data.run.mods['三连矢'],undefined)
 assert.equal(sim.data.run.mods['斩月'],undefined)
}
const phaseNames=new Set()
for(let id=0;id<20;id++){
 sim.practiceFight(id);sim.start()
 const {enemy:b,player:p}=sim.data
 sim.damage(Math.ceil(b.max/2),0,'cut')
 step(115)
 assert.ok(b.fury?.name)
 phaseNames.add(b.fury.name)
 b.fury=null;b.opening=0;b.lastStand=true
 step(2)
 assert.ok(b.fury?.tip)
 b.poise=b.limit
 sim.damage(1,0,'cut')
 assert.equal(b.fury,null)
 assert.ok(b.stun>0)
}
assert.equal(phaseNames.size,20)
console.log('Weapon unlocks, twenty half-health signatures and interruptible finishers passed')
// Exercise the actual kill path without a scripted deck or predetermined loadout.
seed=43 // Isolate drop coverage from earlier campaign combat rolls.
const firstDrops=new Set()
for(let i=0;i<18;i++){
 openCourtyard(i%9)
 const {run:r,player:p}=sim.data,a=r.trail,l=a.loot
 const first=a.rooms[0]
 for(const m of sim.data.mobs.slice(0,5))sim.damage(999,0,'cut',m)
 assert.equal(first.drops.filter(o=>o.spirit).length,1)
 const starter=first.drops.find(o=>o.slot)
 assert.ok(['主武器','副武器'].includes(starter.slot))
 firstDrops.add(starter.slot)
 assert.ok(sim.data.mobs.length)
 pickDrop(starter)
 assert.ok(!l.worn.length&&sim.data.profile.collection.includes(starter.kind))
 for(const room of a.rooms.filter(q=>q.kind!=='boss')){
   if(room!==first)sim.enterRoom(room.id)
   for(let wave=0;wave<8&&sim.data.mobs.length;wave++){
     for(const m of sim.data.mobs){
       const before=l.seen.size
       sim.damage(9999,0,'cut',m)
       if(m.captain)assert.equal(l.seen.size,before+1)
     }
   }
   assert.equal(sim.data.mobs.length,0)
   const chest=sim.treasures().find(o=>o.chest)
   if(chest){
     const before=l.seen.size
     pickDrop(chest)
     assert.equal(l.seen.size,before)
     assert.ok(room.used)
     pickDrop(chest)
     assert.equal(l.seen.size,before)
   }
   obeyTaboo()
   for(const item of room.drops)assert.ok(!sim.wall(item.x,item.y,7))
 }
 assert.equal(l.opened,3)
 const all=a.rooms.flatMap(q=>q.drops).filter(o=>o.slot).concat(starter)
 assert.equal(all.length,3)
 const drops=a.rooms.flatMap(q=>q.drops).filter(o=>o.spirit)
 assert.equal(drops.length,10)
 assert.equal(new Set(drops.map(o=>o.kind)).size,4)
 assert.equal(all.length,l.seen.size)
 assert.equal(new Set(all.map(o=>o.kind)).size,all.length)
 sim.enterRoom(first.id)
 assert.equal(first.drops.length,1)
 assert.ok(!l.worn.length&&sim.data.profile.collection.includes(starter.kind))
}
assert.equal(firstDrops.size,2)
{
 openCourtyard(0)
 const {run:r}=sim.data,a=r.trail
 forceDrop('great');forceDrop('star')
 assert.equal(a.loot.worn.length,0)
 sim.enterRoom(1);sim.enterRoom(0)
 tap('KeyB');assert.equal(sim.data.mode,'pause');tap('KeyB')
 assert.ok(!r.mods['斩月']&&!r.mods['三连矢'])
 assert.equal(sim.data.profile.collection.join(','),'great,star')
}
console.log('Permanent kill drops, separate spirits, room rewards and backtracking passed')
for(const equipped of [false,true]){
 for(const id of ['spear','fan','flame']){
   openCourtyard(0,equipped?[id]:[])
   const {player:p,run:r,mobs,kit}=sim.data
   assert.equal(r.loot.worn.length,Number(equipped))
   for(const [i,m] of mobs.entries())Object.assign(m,{hp:500,guard:0,stun:5,x:380+i*6,y:151})
   Object.assign(p,{x:185,y:151,angle:0})
   if(id==='spear'){
     mobs[0].x=211;mobs[1].x=265
     sim.keys.add('KeyD');tap('Space');step(24);sim.keys.clear()
     assert.deepEqual(Array.from(mobs.slice(0,2),m=>m.hp),equipped?[455,455]:[500,500])
   }else if(id==='fan'){
     for(let i=0;i<2;i++)sim.shot({x:p.x+37,y:p.y},Math.PI,100,false)
     tap('KeyJ');step(10)
     assert.equal(p.parries,2)
     const petals=sim.data.bullets.filter(b=>b.petal&&b.good)
     assert.equal(new Set(petals.map(b=>b.a)).size,equipped?12:0)
   }else{
     mobs[0].x=p.x+126
     Object.assign(p,{combo:2,lastCut:sim.data.t})
     tap('KeyJ');step(1)
     assert.equal(kit.bursts.length,equipped?3:0)
     step(70)
     assert.equal(kit.bursts.length,0)
     assert.equal(mobs[0].hp<500,equipped)
   }
 }
}
// Old forge ranks and lodge training must not change an expedition's base stats.
{
 const stats=rank=>{
   scores.set('nightlamp.lodge.v1',JSON.stringify({levels:[rank,rank,rank],travel:{ranks:[rank,rank,rank],wins:511}}))
   boot();sim=env.window.test;tap('KeyF');tap('Digit1')
   const {player:p,mobs,arm,run:r}=sim.data
   assert.equal(r.loot.worn.length,0)
   const hits=['cut','shot','finisher','reflect'].map((type,i)=>{
     const m=mobs[i]
     Object.assign(m,{hp:500,stun:0,guard:0})
     sim.damage(10,0,type,m)
     return 500-m.hp
   })
   return [p.max,p.cooldown,arm.name,...hits]
 }
 assert.deepEqual(stats(3),stats(0))
}
console.log('Spear dash, fan parry, flame eruption, backpack removal and legacy stat isolation passed')
{
 const branch={...JSON.parse(snapshot),stage:2,path:1,relics:[0],bag:['seal0'],worn:['seal0']}
 scores.set(slot,JSON.stringify(branch))
 boot();sim=env.window.test
 sim.resumeLegacy()
 assert.equal(sim.data.run.relics[0],0)
 assert.ok(!sim.data.run.loot.worn.some(o=>o.kind==='seal0'))
 assert.equal(sim.data.run.mods['锋锐'],undefined)
 assert.equal(sim.data.arm.name,'守夜刀')
}
{
 scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{medals:8,forge:3}}))
 boot();sim=env.window.test;tap('KeyF')
 const data=sim.data.profile.travel
 assert.equal(data.medals&8,0)
 for(let j=0;j<3;j++){
   tap('KeyJ');tap('Enter')
   const {enemy:b,run:r}=sim.data
   sim.damage(Math.ceil(b.max*.81),0,'cut')
   assert.equal(r.loot.worn.length,0)
   b.shift=0;sim.damage(9999,0,'cut')
   tap('KeyR')
 }
 assert.ok(data.medals&8)
 assert.equal(data.duels,3)
}
console.log('Branch relic restore and direct Boss battle loadouts passed')
{
 const {p,kit}=equipRelics('wheel','moon')
 Object.assign(p,{combo:2,lastCut:sim.data.t})
 tap('KeyJ');step(3)
 assert.equal(kit.saws.length,2)
 const solo=equipRelics('wheel')
 Object.assign(solo.p,{combo:2,lastCut:sim.data.t})
 tap('KeyJ');step(3)
 assert.equal(solo.kit.saws.length,1)
}
{
 const {mobs,kit}=equipRelics('bow','split')
 for(let i=0;i<3;i++)sim.damage(1,0,'shot',mobs[0])
 assert.equal(kit.pending.filter(o=>o.split).length,3)
 assert.equal(kit.pending.at(-1).group.length,Math.min(7,mobs.length))
 step(2)
 assert.ok(mobs[1].hp<450)
}
{
 const {kit}=equipRelics('comet','vortex')
 sim.parry()
 assert.ok(kit.bell&&kit.bursts.length===1)
 step(80)
 tap('Space');step(24)
 assert.ok(kit.bell&&kit.strikes.some(s=>s.kind==='comet'))
}
{
 const {mobs,kit,p}=equipRelics('mirror','fuse')
 Object.assign(p,{combo:1,lastCut:sim.data.t})
 tap('KeyJ');step(2)
 assert.ok(kit.strikes.length&&kit.bursts.length)
 sim.damage(999,0,'cut',mobs[0])
 assert.equal(kit.bursts.at(-1).depth,1)
}
for(const blocked of [true,false]){
 const bow=env.window.createRanged(),target={x:30,y:0,hp:100}
 bow.fire('crossbow',{x:0,y:0},0)
 bow.update(1/120,{targets:()=>[target],hit:m=>m.hp--,spark:noop,sound:noop,wall:x=>blocked&&x>=24})
 assert.equal(target.hp,blocked?100:99)
}
for(const id of ['rifle','crossbow']){
 const {p,mobs}=equipRelics(id)
 tap('KeyK');step(60)
 assert.ok(mobs[0].hp<500,id)
 if(id==='rifle')assert.ok(mobs[1].hp<500)
 assert.ok(p.energy<6)
}
{
 openCourtyard(0,['boss14'])
 const {run,player:p,kit}=sim.data
 assert.equal(run.mods.bossArt,15)
 Object.assign(p,{combo:2,lastCut:sim.data.t})
 tap('KeyJ');step(3)
 assert.ok(kit.bossAt>sim.data.t)
}
console.log('Five gear recipes, ranged attacks and permanent boss equipment passed')
{
 openCourtyard(0)
 const {run,player:p,arm}=sim.data,a=run.trail
 for(const kind of ['bless','curse','elite','secret','stash','armory']){
   const r=a.rooms.find(o=>o.kind===kind)
   r.cleared=true;sim.enterRoom(r.id)
   pickDrop(sim.treasures()[0])
   assert.equal(sim.treasures().length,0)
 }
 assert.equal(a.stats.move,8)
 assert.equal(p.max,8)
 assert.equal(p.cooldown,.84*.9)
 assert.equal(run.loot.worn.length,0)
 assert.equal(Object.keys(run.mods).length,0)
 sim.enterRoom(0)
 const m=sim.data.mobs[0]
 Object.assign(m,{hp:500,guard:0,stun:0,opening:0})
 sim.damage(100,0,'cut',m)
 assert.equal(m.hp,350)
 tap('KeyK');step(1)
 assert.equal(p.shot,arm.rate)
 step(1)
 assert.ok(Math.abs(p.reload-1.35/120)<1e-8)
 sim.enterRoom(6)
 assert.equal(p.frenzy,0)
 assert.equal(a.stats.attack,50)
}
console.log('Stacked room stats persist to boss without granting gear or frenzy')

// Hit both edges of each doorway as well as its centre, with a dash still active.
for(const side of [-1,0,1]){
 openCourtyard(0)
 sim.data.profile.travel.cleared=Array.from({length:41},(_,i)=>9+i)
 for(let i=0;i<50;i++){
   if(i){
     tap('Escape');tap('KeyR')
     sim.journey.scroll(480*Math.floor(i/5)-sim.journey.offset)
     tap('Digit'+(i%5+1))
   }
   const {player:p,run:r}=sim.data,a=r.trail,d=a.route[5]
   assert.equal(r.chapterId,i)
   sim.enterRoom(5)
   const [x,y]=a.rooms[5].floor.exits[d],[dx,dy]=a.dirs[d]
   Object.assign(p,{x:x+dy*side*48,y:y+dx*side*26,dash:side?.5:0,heading:Math.atan2(dy,dx),immune:1})
   step(1)
   assert.equal(a.room,6)
   assert.ok(!sim.wall(p.x,p.y,7),'Blocked entry '+i+' '+side)
   const X=p.x,Y=p.y
   sim.keys.add('Key'+({U:'W',D:'S',L:'A',R:'D'})[d])
   step(10)
   assert.ok((p.x-X)*dx+(p.y-Y)*dy>6,'Cannot walk into arena '+i+' '+side)
 }
}
console.log('All 150 boss entrance positions allow immediate movement')
openCourtyard(0)
const patterns=sim.recipes.filter(o=>o[4]&&o[4]!=='haunt')
assert.equal(patterns.length,23)
for(const [a,b,name,,event] of patterns){
 openCourtyard(0,[a,b])
 const {player:p,kit,mobs}=sim.data
 Object.assign(p,{x:200,y:151,angle:0,heading:0,immune:5})
 for(const m of mobs)Object.assign(m,{hp:5000,stun:3,guard:0,x:243,y:151})
 if(event==='parry')sim.parry()
 else if(event==='volley'){p.shots=2;tap('KeyK')}
 else if(event==='dash'){sim.keys.add('KeyD');tap('Space')}
 else{p.combo=event==='cut'?2:1;p.lastCut=sim.data.t;tap('KeyJ')}
 step(event==='dash'?22:2)
 const count=kit.casts.length
 assert.ok(count,name)
 step(100)
 assert.equal(kit.casts.length,0,name)
 assert.ok(mobs.some(m=>m.hp<5000),name)
 openCourtyard(0,[a])
 sim.castGear(event)
 assert.ok(sim.data.kit.casts.length<count,name+' requires both pieces')
}
console.log('All 23 new combination triggers and gear prerequisite checks passed')
// A piercing volley can recover ammo just once, even through a full pack.
for(const distance of [36,110]){
 openCourtyard(0,['storm'])
 const {player:p,mobs}=sim.data
 Object.assign(p,{x:200,y:151,angle:0,energy:1,immune:5,reload:0})
 for(const m of mobs)Object.assign(m,{x:200+distance,y:151,guard:0,hp:5000,stun:3})
 sim.castGear('volley')
 step(10)
 assert.equal(p.energy,distance===36?1:3,'storm distance and refund cap')
}
openCourtyard(0,['sunblade','nova'])
{
 const {player:p,mobs,kit}=sim.data
 Object.assign(p,{x:200,y:151,angle:0,immune:5})
 for(const m of mobs)Object.assign(m,{x:240,y:151,hp:5000,guard:0,stun:3})
 sim.castGear('second')
 tap('KeyK');step(16)
 assert.equal(kit.kindleUntil,0)
 assert.equal(kit.bursts.filter(o=>o.source==='借火还阳').length,1)
}
const discovered=['sunblade','drum','tide','echo','storm','lotus','nova','split']
scores.set('nightlamp.lodge.v1',JSON.stringify({collection:discovered,activeBuild:1}))
boot();sim=env.window.test;tap('Enter')
sim.journey.press(243,15,1)
assert.equal(sim.data.mode,'loadout')
assert.equal(sim.planner.info().name,'沉江镇尸')
assert.equal(sim.planner.info().weapon,'sunblade')
assert.equal(sim.planner.info().weaponName,'七星镇尸剑')
assert.equal(sim.planner.info().secondary,'drum')
assert.ok(sim.planner.info().skills.includes('海啸'))
tap('Digit1')
for(let i=0;i<4;i++){tap('Enter');tap('Enter');tap('ArrowRight')}
sim.bagTap(330,225)
assert.equal(sim.data.mode,'journey')
boot();sim=env.window.test;tap('Enter');tap('Digit1')
assert.equal(sim.data.run.loot.worn.map(o=>o.kind).join(','),'sunblade,drum,tide,echo')
assert.equal(sim.data.run.mods.tide,1)
forceDrop('frost')
tap('KeyB');tap('KeyB')
assert.equal(sim.data.run.mods.frost,undefined)
tap('Escape');tap('KeyR');tap('KeyB')
assert.equal(sim.data.mode,'loadout')
assert.ok(sim.data.profile.collection.includes('frost'))
tap('Escape');tap('Digit1')
assert.ok(sim.data.run.mods.tide&&!sim.data.run.mods.frost)
console.log('Map loadout, discovery, save reload and independent battle swaps passed')

// Migrate the single-build schema and persist it without reviving locked items.
{
 const lodge='nightlamp.lodge.v1'
 const old={loadout:['boss0','wheel','moon','moon','tide','nova','boss1'],collection:['wheel','moon','tide'],trophies:[3]}
 scores.set(lodge,JSON.stringify(old))
 boot();sim=env.window.test
 assert.equal(sim.planner.current().join(','),'boss0,wheel,moon,tide')
 sim.journey.save()
 const stored=JSON.parse(scores.get(lodge))
 assert.equal(stored.builds.length,4);assert.ok(!('loadout' in stored))
 boot();sim=env.window.test
 assert.equal(sim.planner.current().join(','),'boss0,wheel,moon,tide')
 scores.set(lodge,JSON.stringify({...old,builds:[[],['moon'],[],[]],activeBuild:1}))
 boot();sim=env.window.test
 assert.equal(sim.planner.current().join(','),'moon')
 assert.equal(sim.data.profile.builds[0].length,0)
}
console.log('Single loadout migration, ownership filtering and four-slot priority passed')
// Old saves migrate without granting unavailable items or discarding earned weapons.
{
 const restart=()=>{boot();sim=env.window.test;tap('Enter')}
 const lodge='nightlamp.lodge.v1'
 scores.set(lodge,JSON.stringify({builds:[['boss0','wheel','moon','moon','tide','nova','bogus']],collection:[...discovered,'moon','wheel'],trophies:[3]}))
 restart()
 const ids=()=>sim.planner.current().join(',')
 const legacy='boss0,wheel,moon,tide'
 assert.equal(ids(),legacy)
 assert.equal(sim.planner.info().skills.join(','),'双月回旋,潮汐轮')
 sim.journey.press(272,14,1)
 assert.equal(sim.planner.info().index,1)
 assert.equal(sim.planner.info().skills.join(','),'海啸,山崩,日出沧海')
 tap('BracketRight')
 const fire='storm,lotus,nova,split'
 assert.equal(ids(),fire)
 restart()
 assert.equal(ids(),fire)
 tap('Digit1')
 assert.equal(sim.data.run.loot.worn.map(o=>o.kind).join(','),fire)
 tap('Escape');tap('KeyR')
 tap('BracketLeft');sim.journey.press(161,15,2)
 assert.equal(ids(),legacy)
 tap('KeyB')
 sim.bagTap(149,224) // recommended builds
 sim.bagTap(60,202) // requires missing drops
 assert.equal(ids(),legacy)
 const storedBefore=scores.get(lodge)
 sim.bagTap(395,202);tap('Enter') // missing gear can be previewed only
 assert.equal(scores.get(lodge),storedBefore)
 sim.bagTap(395,102)
 assert.equal(ids(),legacy)
 tap('KeyT');tap('KeyZ');tap('Digit4')
 assert.equal(sim.data.mode,'loadout')
 assert.equal(scores.get(lodge),storedBefore)
 sim.bagTap(155,229)
 assert.equal(ids(),legacy)
 // Body taps, repeated taps and button gaps only select a row.
 for(const [x,y] of [[210,102],[210,102],[314,99],[367,99],[340,88],[340,109]]){
   sim.bagTap(x,y);sim.bagTap(310,164)
   assert.equal(scores.get(lodge),storedBefore)
 }
 sim.bagTap(210,102);tap('Enter')
 assert.equal(ids(),legacy)
 tap('Escape')
 sim.bagTap(340,102);sim.bagTap(170,164)
 assert.equal(scores.get(lodge),storedBefore)
 sim.bagTap(340,102);sim.bagTap(324,228) // preview button coordinates are inactive
 assert.equal(ids(),legacy)
 sim.bagTap(310,164)
 assert.equal(ids(),fire)
 tap('KeyZ')
 sim.bagTap(149,224);sim.bagTap(395,102);sim.bagTap(324,228)
 assert.equal(ids(),fire)
 tap('KeyZ')
 assert.equal(ids(),legacy)
 tap('Digit4')
 const mixed=ids()
 sim.bagTap(107,95)
 sim.bagTap(143,227)
 sim.bagTap(395,88)
 assert.equal(ids(),mixed)
 tap('Enter')
 assert.ok(sim.planner.current().includes('sunblade'))
 assert.equal(sim.planner.info().skills.length,3)
 tap('KeyZ')
 assert.equal(ids(),mixed)
 tap('Digit1')
 assert.equal(ids(),legacy)
 restart()
 assert.equal(ids(),legacy)
 assert.ok(!sim.planner.combos(['frost','ember']).length)
 assert.equal(sim.planner.combos(['wheel','frost','ember']).length,1)
}
{
 const starters=['sunblade','drum','tide','echo','storm','lotus','nova','split']
 scores.set('nightlamp.lodge.v1',JSON.stringify({collection:starters,builds:[null,[],['invalid'],['storm','storm','sunblade']],activeBuild:2}))
 boot();sim=env.window.test;tap('Enter');tap('KeyB')
 assert.equal(sim.planner.current().length,0)
 tap('Digit4')
 assert.equal(sim.planner.current().join(','),'storm')
 for(const anchor of starters){
   const picks=sim.planner.recommend(anchor)
   assert.ok(picks.length>0&&picks.length<=3)
   for(const {ids,skills} of picks){
     assert.ok(ids.includes(anchor)&&ids.every(k=>starters.includes(k)))
     assert.equal(new Set(ids).size,4)
     assert.ok(skills.length>0)
   }
 }
 tap('Digit1');tap('Tab');tap('Enter')
 assert.equal(sim.planner.current().length,0)
 tap('Enter')
 const sword='sunblade,drum,tide,echo'
 assert.equal(sim.planner.current().join(','),sword)
 sim.bagTap(369,103);sim.bagTap(240,105) // select nova for the second accessory
 tap('KeyX');tap('Enter')
 assert.ok(sim.planner.current().includes('nova'))
 tap('KeyZ')
 assert.equal(sim.planner.current().join(','),sword)
}
{
 const saved=JSON.stringify(sim.data.profile.builds[0])
 tap('Tab')
 sim.bagTap(380,100)
 sim.bagTap(382,63);sim.bagTap(382,63);sim.bagTap(382,63)
 assert.equal(sim.data.profile.activeBuild,0)
 assert.equal(sim.data.profile.builds[3].join(','),'storm')
 sim.bagTap(323,228)
 assert.equal(sim.data.profile.activeBuild,3)
 assert.equal(sim.planner.current().join(','),'storm,lotus,nova,split')
 assert.equal(JSON.stringify(sim.data.profile.builds[0]),saved)
 tap('KeyZ')
 assert.equal(sim.planner.current().join(','),'storm')
}
console.log('Four independent builds, map cycling, migration, recommendations, anchored search and undo passed')

// Exercise the complete training loop through the same controls as the player.
{
 scores.set('nightlamp.lodge.v1',JSON.stringify({collection:discovered}))
 boot();sim=env.window.test
 tap('Enter');tap('KeyB');tap('Digit3')
 const before=JSON.stringify([...scores]),profile=JSON.stringify(sim.data.profile)
 sim.bagTap(95,39)
 assert.equal(sim.data.mode,'training')
 sim.training.tap(360,145);sim.training.tap(156,112)
 sim.training.tap(375,234)
 const mass=sim.data.run.training
 assert.equal(mass.count,99)
 assert.equal(sim.data.run.loot.worn.map(o=>o.kind).join(','),'storm,lotus,nova,split')
 let hp=0
 for(let i=0;i<99;i++){
   const m=sim.data.mobs[0]
   assert.ok(m&&sim.data.mobs.length<=14)
   hp+=m.hp
   sim.damage(99999,0,'cut',m)
 }
 assert.equal(mass.total,hp)
 assert.equal(mass.kills,99)
 assert.equal(mass.wave,9)
 assert.equal(sim.data.mode,'won')
 tap('KeyR')
 assert.equal(sim.data.run.training.total,0)
 assert.ok(sim.data.run.training.previous)
 tap('KeyT');tap('Digit3');tap('Enter')
 sim.keys.add('KeyK')
 step(45);tap('Escape')
 assert.equal(sim.data.mode,'pause')
 const fight=sim.data.run.training,now=sim.data.t
 tap('Tab');step(60);assert.equal(now,sim.data.t)
 sim.training.reportTap(90,210,true)
 assert.equal(sim.data.mode,'play')
 sim.keys.add('KeyK');step(3600)
 assert.equal(sim.data.mode,'won')
 assert.equal(fight.kills,20)
 assert.ok(fight.sources[1]>0&&fight.sources[2]>0)
 assert.ok(fight.moves.has('五雷丧门炮')&&fight.moves.has('雷霆十字'))
 assert.equal([...fight.moves.values()].reduce((v,m)=>v+m.total,0),fight.total)
 assert.equal(fight.total,fight.sources.reduce((a,b)=>a+b))
 sim.training.reportTap(395,211,false)
 assert.equal(sim.data.mode,'loadout')
 tap('KeyT');tap('Digit1');tap('KeyG');tap('Enter')
 sim.hurt(20);assert.equal(sim.data.player.hp,1)
 tap('KeyT');tap('KeyH');tap('Enter');sim.hurt(20)
 assert.equal(sim.data.mode,'lost')
 tap('Escape');sim.training.tap(331,73)
 for(let i=0;i<50;i++){
   if(i&&i%20===0)sim.training.tap(382,196)
   sim.training.tap(100+i%5*70,104+Math.floor(i%20/5)*23)
   tap('Enter')
   const {run,enemy:b}=sim.data
   assert.equal(run.chapterId,i)
   assert.ok(run.training.boss&&b.arena)
   step(2)
   sim.damage(5,0,'trap')
   sim.damage(99999,0,'finisher')
   assert.equal(run.training.total,b.max-5)
   assert.equal(sim.data.mode,'won')
   tap('KeyT')
 }
 tap('Escape');tap('Escape')
 assert.equal(sim.data.mode,'journey')
 assert.equal(JSON.stringify(sim.data.profile),profile)
 assert.equal(JSON.stringify([...scores]),before)
 tap('Digit1')
 assert.ok(sim.data.run.trail&&!sim.data.run.training&&sim.data.run.mods.storm)
}
console.log('Training waves, DPS attribution, survival, 50 bosses and save isolation passed')
// Use physical screen coordinates for the illustrated layout, including rotated touch.
for(const portrait of [false,true]){
 scores.set('nightlamp.lodge.v1',JSON.stringify({collection:discovered,activeBuild:1}))
 boot();sim=env.window.test;tap('Enter');tap('KeyB')
 hud.getBoundingClientRect=()=>({left:0,top:0,width:portrait?540:960,height:portrait?960:540})
 const point=(x,y)=>hud.onpointerdown({preventDefault:noop,pointerType:'touch',
   clientX:portrait?540-2*y:2*x,clientY:portrait?2*x:2*y})
 point(230,38)
 assert.equal(sim.planner.info().index,0)
 point(370,38)
 assert.equal(sim.planner.info().index,1)
 point(183,102);point(339,109);point(380,224)
 assert.ok(sim.planner.current().includes('storm'))
 point(380,224)
 assert.equal(sim.data.mode,'journey')
 tap('KeyB');point(170,39)
 assert.equal(sim.data.mode,'training')
 point(380,75);point(425,173);point(380,225)
 assert.equal(sim.data.run.chapterId,19)
 assert.equal(sim.data.run.mods.storm,1)
 tap('KeyT');point(208,72);point(408,144);point(377,225)
 assert.equal(sim.data.run.training.count,100)
}
console.log('Illustrated gear and arena touch coordinates passed in both orientations')
// Draft edits stay local until save, including with rotated swipe coordinates.
for(const portrait of [false,true]){
 const lodge='nightlamp.lodge.v1'
 scores.set(lodge,JSON.stringify({collection:[...discovered,'rifle','crossbow','great','flame'],activeBuild:1}))
 boot();sim=env.window.test;tap('Enter');tap('KeyB')
 hud.setPointerCapture=noop
 hud.getBoundingClientRect=()=>({left:0,top:0,width:portrait?540:960,height:portrait?960:540})
 const event=(x,y,type)=>({preventDefault:noop,pointerType:'touch',pointerId:7,type,
   clientX:portrait?540-2*y:2*x,clientY:portrait?2*x:2*y})
 const point=(x,y,end=x,type='pointerup')=>{
   hud.onpointerdown(event(x,y,'pointerdown'))
   hud.onpointerup(event(end,y,type))
 }
 const before=scores.get(lodge),sword=sim.planner.current().join(',')
 point(300,225);point(430,34);point(205,125);point(165,35)
 assert.equal(scores.get(lodge),before)
 assert.equal(sim.planner.current().join(','),sword)
 point(300,225)
 assert.ok(sim.planner.canSwipe(240,130))
 point(330,130,230);point(250,130,250,'pointercancel');point(370,225)
 assert.equal(sim.planner.current().join(','),sword)
 point(300,225);point(430,34);point(330,130,230);point(250,130)
 point(260,75);point(350,130)
 point(340,75);point(205,130)
 point(416,75);point(235,130)
 assert.equal(sim.planner.current().join(','),sword)
 point(370,225)
 assert.equal(sim.planner.current().join(','),'great,lotus,tide,echo')
 boot();sim=env.window.test;tap('Enter');tap('KeyB')
 assert.equal(sim.planner.current().join(','),'great,lotus,tide,echo')
 tap('KeyC');tap('Digit2');tap('KeyX');tap('Enter')
 assert.equal(sim.planner.current().join(','),'great,tide,echo')
 tap('KeyZ')
 assert.equal(sim.planner.current().join(','),'great,lotus,tide,echo')
}
console.log('Draft save, cancel, undo, touch, swipe paging and rotated controls passed')
// Taboo entry owns the rest of the frame, including the triggering sword.
{
 boot();sim=env.window.test
 sim.journey.battle(0);sim.enterRoom(6)
 const {enemy:b,player:p}=sim.data
 Object.assign(p,{x:220,y:151,angle:0})
 Object.assign(b,{x:249,y:151,hp:Math.floor(b.max*env.window.caseTaboos[0].hp/100)+1})
 sim.keys.add('KeyJ')
 for(let i=0;i<12&&!b.taboo;i++)sim.physics(1/120)
 sim.keys.clear()
 assert.ok(b.taboo)
 assert.equal(p.swing,0)
 assert.equal(p.dash,0)
}
console.log('Threshold attacks stay cancelled on taboo entry')
// Mobile combat uses real pointer IDs and the rotated canvas transform.
for(const portrait of [false,true]){
 boot();sim=env.window.test
 sim.practiceFight(0);sim.start()
 const {player:p,enemy}=sim.data
 enemy.stun=8
 hud.setPointerCapture=noop
 hud.getBoundingClientRect=()=>({left:24,top:11,width:portrait?360:640,height:portrait?640:360})
 function finger(type,id,x,y){
   hud['onpointer'+type]({preventDefault:noop,pointerType:'touch',pointerId:id,type:'pointer'+type,
     clientX:24+(portrait?360-y*4/3:x*4/3),clientY:11+(portrait?x*4/3:y*4/3)})
 }
 const tick=n=>{while(n--)sim.physics(1/120)}
 for(const [button,key] of [[0,'shoot'],[1,'cut'],[2,'evade']]){
   const mouse={preventDefault:noop,pointerType:'mouse',button,pointerId:7,clientX:252,clientY:211}
   hud.onpointerdown(mouse)
   assert.ok(sim.input()[key])
   hud.onlostpointercapture({...mouse,type:'lostpointercapture'})
   assert.ok(!sim.input()[key])
 }
 finger('down',1,50,210);finger('move',1,180,210)
 assert.equal(Math.round(sim.input().x),21)
 finger('down',2,434,211)
 tick(3)
 assert.ok(p.swing&&p.x>147)
 finger('move',1,151,210)
 assert.ok(sim.input().x<0)
 finger('move',2,431,147)
 tick(1)
 assert.ok(p.dash&&Math.cos(p.heading)<-.99)
 finger('up',1,151,210)
 assert.equal(sim.input().x,0)
 tick(115)
 assert.equal(p.evade,0,'holding dodge must not repeat')
 finger('move',2,373,222);tick(2)
 assert.equal(p.shots,1)
 finger('down',3,431,147);tick(1)
 assert.ok(p.dash&&sim.input().shoot)
 finger('up',3,431,147);tick(35)
 assert.ok(p.shots>=2)
 finger('cancel',2,373,222)
 assert.ok(!sim.input().shoot)
 p.evade=.09
 finger('down',1,70,210);finger('move',1,70,185)
 finger('down',2,430,147);finger('up',2,430,147);finger('up',1,70,185)
 tick(13)
 assert.ok(p.dash&&Math.sin(p.heading)<-.99,'buffered dodge retains heading')
 finger('down',1,60,201);finger('move',1,95,201);finger('down',2,432,211)
 env.window.onblur()
 assert.equal(sim.data.mode,'pause')
 assert.ok(!sim.input().cut&&!sim.input().x)
 finger('down',4,180,211)
 assert.equal(sim.data.mode,'play')
}
console.log('Mobile combat multi-touch, drag switching, dodge timing and blur passed')
// Permanent equipment progression, deterministic exploration rewards and mode isolation.
{
 const lodge='nightlamp.lodge.v1'
 const map=()=>{boot(false);sim=env.window.test;tap('Enter')}
 const point=(x,y)=>sim.journey.pointer(x,y)
 const stored=()=>JSON.parse(scores.get(lodge))
 scores.set(lodge,JSON.stringify({collection:discovered,dust:4,activeBuild:1,travel:{wins:6,standard:false,medals:511},ranks:{sunblade:3}}))
 map()
 point(380,15);point(350,220);point(178,162)
 assert.equal(sim.data.profile.dust,4)
 assert.ok(!sim.data.profile.collection.includes('rifle'))
 map();tap('Digit1')
 const {run,player,profile,mobs}=sim.data
 const target=mobs[0]
 target.hp=target.max=200;target.stun=0
 sim.damage(100,0,'shot',target)
 assert.equal(target.hp,100)
 while(sim.data.mobs.length)sim.damage(999,0,'cut',sim.data.mobs[0])
 assert.equal(stored().dust,8,'first room, first ten-kill streak and temple bounty')
 player.immune=0;sim.hurt()
 assert.equal(sim.data.mode,'lost')
 tap('Enter')
 assert.equal(sim.data.run.trail.rewards.dust,0)
 assert.equal(profile.dust,8)
 sim.enterRoom(6)
 const b=sim.data.enemy,hp=b.hp
 sim.damage(100,0,'shot')
 assert.equal(b.hp,hp-100,'equipment ranks never increase boss damage')
 clearCaseBoss()
 assert.ok([1,3].includes(stored().trophies[0]))
 assert.equal(stored().dust,8+3+5+3+4+2)
 assert.deepEqual(stored().travel.perfect,[0])
 map();sim.journey.battle(0);sim.enterRoom(6);clearCaseBoss()
 assert.equal(stored().dust,33,'repeat excludes both first-clear awards')
 assert.deepEqual(stored().travel.perfect,[0])
 map();tap('KeyY');point(390,62);point(100,227);point(350,220)
 assert.ok(sim.journey.offset>0,'locked weapon locates its city')
 assert.equal(sim.data.profile.dust,33)
}
console.log('Collection, retired ranks, banked drops, frenzy milestones and first clears passed')
// Every case binds all 11 purposes even when a shortcut changes the room order.
{
 const chapters=env.window.caseRooms
 assert.equal(chapters.length,50)
 assert.equal(new Set(chapters.map(s=>s.trap)).size,50)
 const surface=canvasContext()
 // In the spring, each tracking eye needs several distinct scanlines.
 const eyelids=new Set()
 surface.fillRect=(x,y,w,h)=>{
   if(surface.fillStyle==='#236368')eyelids.add(y)
 }
 renderer.window.paintStoryRoom(surface,chapters[47],3.5,[],{id:5,kind:'armory'},{x:240,y:151})
 assert.ok(eyelids.size>11,'Tracking eyes must not collapse to horizontal lines')
 surface.fillRect=(...args)=>{if(!args.every(Number.isFinite))assert.fail('Invalid prop coordinate')}
 for(const scene of chapters){
   const realm=env.window.realms[scene.id-9]
   const stage=realm?(realm.theme??(scene.id-9)%9):scene.id
   const a=env.window.createDungeon(stage,[[140,100],[315,185]],realm)
   assert.equal(scene.clues.length,2)
   assert.equal(new Set(a.rooms.map(r=>r.name)).size,11)
   for(const r of a.rooms){
     assert.ok(r.name&&r.name===scene.names[r.kind])
     if(r.floor)renderer.window.paintStoryFloor(surface,scene,r.floor)
     renderer.window.paintStoryRoom(surface,scene,2.4,r.layout,r.floor?r:null,{x:240,y:151})
   }
 }
}
console.log('All 550 case room names, animated scenery, floor art and clue pairs passed')
{
 const r={steps:[],nextFoot:0}
 const record=env.window.recordCaseStep
 record(r,{x:130,y:120},0)
 record(r,{x:150,y:120},.1)
 record(r,{x:150,y:135},.2)
 record(r,{x:150,y:135},.6)
 assert.equal(r.steps.length,3)
 assert.equal(r.steps[2].angle,Math.PI/2)
 assert.notEqual(r.steps[0].foot,r.steps[1].foot)
 for(let i=0;i<50;i++)record(r,{x:150+i*14,y:135},.7+i/60)
 assert.equal(r.steps.length,18)
 record(r,{x:150,y:135},5)
 assert.equal(r.steps.length,1)
}
// Venue collision, entrances and arena-specific attacks use the painted bounds.
{
 const surface=canvasContext()
 for(const scene of env.window.caseRooms){
   const v=env.window.makeVenue(scene.id)
   if(!v)continue
   renderer.window.caseRooms=env.window.caseRooms
   renderer.window.paintVenue(surface,v,1.5)
   const realm=env.window.realms[scene.id-9]
   const a=env.window.createDungeon(realm?.theme??scene.id%9,[],realm)
   for(const r of a.rooms.filter(o=>o.floor)){
     const f=r.floor
     renderer.window.paintHall(surface,1.5,0,r,a.rooms,0,0)
     for(const d in r.doors){
       const [x,y]=f.exits[d]
       const spots=env.window.hordeSpots({x,y},1,()=>false,[],f)
       assert.ok(spots.length>=10)
       for(const m of spots)assert.ok(!f.outside(m.x,m.y,14))
     }
   }
 }
 for(const id of env.window.caseRooms.map(o=>o.id).filter(i=>env.window.makeVenue(i))){
   sim.practiceFight(id);sim.start()
   const {enemy,player}=sim.data,v=enemy.venue
   assert.ok(sim.wall(55,235,7))
   assert.equal(sim.wall(240,226,7),id===26)
   for(const x of [24,147,240,390,451])for(const y of [65,100,150,183,228]){
     if(v.outside(x,y,7))continue
     const p={x,y}
     for(let beat=0;beat<(v.scripted?3:2);beat++){
       enemy.beats=beat
       const m={chain:beat?'V':'VV'}
       if(v.scripted)env.window.venueBeat(enemy,p,m)
       else env.window.venueCrossfire(enemy,p,m)
       const safe=(x,y)=>!v.outside(x,y,7)&&!m.zones.some(z=>z.w?
         Math.abs((x-z.x)*Math.sin(z.h)-(y-z.y)*Math.cos(z.h))<=z.w:
         Math.hypot(x-z.x,y-z.y)<=z.r)
       let escape=false
       for(let dx=-100;dx<=100;dx+=5)for(let dy=-100;dy<=100;dy+=5)
         if(Math.hypot(dx,dy)<=100&&safe(x+dx,y+dy)&&!v.outside(x+dx/2,y+dy/2,7))escape=true
       assert.ok(escape,[id,x,y,m.cueText].join(' '))
       if(v.scripted)renderer.window.drawVenueBeat(surface,m,.5)
     }
   }
   enemy.beats=0;player.immune=999
   sim.lockStrike(enemy,v.scripted?'SSS':'VV')
   const cues=new Set()
   for(let j=0;j<(v.scripted?540:270);j++){
     if(enemy.strike)cues.add(enemy.strike.cueText)
     step(1)
   }
   assert.equal(cues.size,v.scripted?3:2)
 }
}
console.log('Venue render, seating and river boundaries, spawn slots and attack escape routes passed')
// New traps must telegraph first, leave room to escape, and never double-hit.
for(let id=9;id<50;id++){
 const player={x:240,y:151},mobs=[],hits=new Set()
 for(let x=66;x<=414;x+=12)for(let y=66;y<=238;y+=12)mobs.push({x,y})
 const hazard=env.window.createTerrain(id,1,0)
 let harm=0
 const hooks={player,mobs,hurt(){harm++},hit(m){assert.ok(!hits.has(m));hits.add(m)}}
 hazard.update(1.11,hooks);hazard.update(1.28,hooks)
 assert.ok(hazard.warningActive)
 hazard.draw(ctx)
 assert.equal(hits.size+harm,0)
 hazard.update(.03,hooks);hazard.update(.03,hooks)
 assert.ok(!hazard.warningActive)
 assert.ok(hits.size>0&&hits.size<mobs.length/2)
 assert.ok(harm<=1)
}
// The shortcut arrows must lead to real walkable doors, including in lethal mode.
{
 const themes=new Set(),hints=new Set(),caches=new Set()
 let shortcuts=0
 for(let id=0;id<20;id++){
   scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{wins:511,cleared:Array.from({length:11},(_,i)=>9+i)}}))
   boot(false);sim=env.window.test;tap('Enter');sim.journey.battle(id)
   const {player:p,run:r,stage}=sim.data,a=r.trail
   const {rule}=a
   assert.equal(rule.id,id)
   themes.add(rule.title);hints.add(a.terrain.hint);caches.add(rule.cache)
   assert.equal(new Set(a.rooms.map(v=>v.kind)).size,11)
   const visited=new Set([0])
   for(const i of visited)for(const [d,j] of Object.entries(a.rooms[i].doors)){
     const [dx,dy,back]=a.dirs[d],next=a.rooms[j]
     assert.equal(next.doors[back],i)
     assert.equal(next.x,a.rooms[i].x+dx*416)
     assert.equal(next.y,a.rooms[i].y+dy*175)
     visited.add(j)
   }
   assert.equal(visited.size,11)
   for(const room of a.rooms.filter(v=>v.floor)){
     const waves=env.window.hordePlan(room.kind,stage,r.realm,true,rule)
     assert.ok(waves.length)
     for(const wave of waves)assert.match(wave,/^[ihbmwClgcs]{1,12}$/)
   }
   if(!rule.path)continue
   shortcuts++
   p.immune=600
   let steps=0
   while(a.room!==6){
     const room=a.rooms[a.room],d=room.shortcut||a.route[room.id]
     assert.ok(++steps<6)
     while(sim.data.mobs.length)sim.damage(99999,0,'cut',sim.data.mobs[0])
     cross(d)
   }
   assert.ok(a.risk.reward>=1)
 }
 assert.equal(shortcuts,17)
 assert.equal(themes.size,20)
 assert.equal(hints.size,20)
 assert.equal(caches.size,5)
}
console.log('Twenty city themes, gated vaults, wave limits and all seventeen physical shortcuts passed')
// Narrative flow: only the first unsolved case can be started.
{
 const key='nightlamp.lodge.v1'
 const atlas=()=>{boot(false,false);sim=env.window.test;tap('Enter')}
 const files=env.window.nightCases
 assert.equal(files.length,50)
 for(const field of ['title','quote','end'])assert.equal(new Set(files.map(f=>f[field])).size,50)
 scores.delete(key);atlas()
 const j=sim.journey
 for(let i=1;i<50;i++){
   j.battle(i);j.duel(i)
   assert.equal(sim.data.mode,'journey')
 }
 tap('Digit2');tap('KeyK');j.pointer(137,106);j.pointer(185,250)
 j.travelStep(5);tap('Enter')
 assert.equal(sim.data.mode,'journey')
 assert.equal(sim.data.profile.travel.visits,0)
 j.scroll(9999);j.pointer(93,15);assert.equal(j.offset,0)
 j.battle(0)
 assert.equal(sim.data.mode,'casefile')
 assert.equal(sim.data.run.casePage,-1)
 tap('Enter')
 assert.equal(sim.data.run.casePage,0)
 assert.equal(sim.data.t,0)
 tap('Enter')
 assert.equal(sim.data.mode,'play')
 assert.deepEqual(JSON.parse(scores.get(key)).travel.readCases,[0])
 sim.data.player.immune=0;sim.hurt()
 tap('Enter')
 assert.equal(sim.data.mode,'play')
 atlas();sim.journey.battle(0)
 assert.equal(sim.data.mode,'play')
 sim.enterRoom(6);clearCaseBoss()
 assert.equal(sim.journey.book.count(),1)
 assert.ok(!sim.journey.book.complete())
 tap('KeyR');tap('KeyN');tap('ArrowRight')
 assert.equal(sim.journey.book.index,1)
 tap('Escape')
 sim.journey.battle(2)
 assert.equal(sim.data.mode,'journey')
 sim.journey.battle(1)
 assert.equal(sim.data.run.casePage,1)
 tap('Escape')
 assert.equal(sim.data.mode,'play')
 const a=sim.data.run.trail,d=a.route[5]
 sim.enterRoom(5)
 const [x,y]=a.rooms[5].floor.exits[d]
 Object.assign(sim.data.player,{x,y,immune:1})
 sim.physics(1/120)
 assert.deepEqual(JSON.parse(scores.get(key)).travel.metBoss,[1])
 // Legacy clear flags count even without story metadata.
 scores.set(key,JSON.stringify({travel:{wins:510,cleared:Array.from({length:11},(_,i)=>9+i)}}))
 atlas();sim.journey.battle(20)
 assert.equal(sim.data.mode,'journey')
 assert.equal(sim.journey.nextChapter(),0)
 atlas();sim.journey.battle(0);tap('Enter')
 sim.enterRoom(6);clearCaseBoss()
 assert.ok(sim.journey.book.mainComplete()&&!sim.journey.book.complete())
 tap('Enter');assert.equal(sim.data.run.casePage,50)
 tap('Enter');assert.equal(sim.data.mode,'journey')
 atlas();sim.journey.pointer(30,250)
 assert.equal(sim.journey.book.index,50)
 sim.journey.pointer(116,230)
 assert.equal(sim.journey.book.index,19)
 sim.journey.pointer(240,230);tap('Digit1')
 assert.equal(sim.data.mode,'play')
}
console.log('Night files, first entry, boss reveal, sequential gates and legacy gaps, archive and finale passed')
// Neither boss shortcuts nor losing unlocks a city. Closing a legacy gap
// picks the next unsolved case even across the original bit mask boundary.
{
 const key='nightlamp.lodge.v1'
 scores.set(key,JSON.stringify({travel:{wins:15,city:48,cleared:[9,40]}}))
 boot();sim=env.window.test;tap('Enter')
 const j=sim.journey
 assert.equal(sim.data.profile.travel.city,4)
 j.scroll(-j.offset);tap('KeyI');assert.ok(sim.data.run.duel)
 sim.damage(99999,0,'cut');assert.equal(sim.data.mode,'won');tap('KeyR')
 assert.equal(j.nextChapter(),4)
 j.battle(5);assert.equal(sim.data.mode,'journey')
 j.battle(4);sim.enterRoom(6);clearCaseBoss()
 assert.equal(j.nextChapter(),5)
 tap('Enter');assert.equal(sim.data.run.chapterId,5)
 assert.ok(j.won(40)&&!j.won(32))
 scores.set(key,JSON.stringify({travel:{wins:255,cleared:[9,11]}}))
 boot();sim=env.window.test;tap('Enter')
 sim.journey.battle(8);sim.enterRoom(6);clearCaseBoss();tap('Enter')
 assert.equal(sim.data.run.chapterId,10)
 assert.ok(sim.journey.won(11))
}
console.log('Duel isolation, scroll boundary and saved gaps passed')
// Lost register: import a completed original atlas and clear every new main route.
{
 const lodge='nightlamp.lodge.v1'
 scores.set(lodge,JSON.stringify({travel:{wins:511,cleared:Array.from({length:11},(_,i)=>9+i)}}))
 boot();sim=env.window.test;tap('Enter')
 const j=sim.journey
 const designs=env.window.caseDesigns
 assert.equal(designs.length,30)
 for(const key of ['route','hint','walls','sigil','squad'])
   assert.equal(new Set(designs.map(d=>JSON.stringify(d[key]))).size,30,key)
 const casts=new Set()
 for(const d of designs){
   const z=d.strike({x:331,y:146},{x:147,y:151})
   assert.ok(z.length&&z.every(o=>Object.values(o).every(Number.isFinite)))
   casts.add(JSON.stringify(z))
 }
 assert.equal(casts.size,30)
 assert.equal(env.window.bossArms.length,50)
 assert.equal(new Set(env.window.bossArms.map(w=>w.name)).size,50)
 assert.ok(j.book.mainComplete()&&!j.book.complete())
 for(let id=20;id<50;id++){
   j.battle(id)
   const {run,player,enemy}=sim.data
   assert.equal(run.chapterId,id)
   assert.equal(new Set(run.trail.rooms.map(r=>r.x+','+r.y)).size,11)
   player.immune=600
   for(const d of run.trail.route){
     assert.ok(sim.data.mobs.length)
     for(let n=0;n<8&&sim.data.mobs.length;n++)
       for(const m of sim.data.mobs)sim.damage(99999,0,'cut',m)
     assert.equal(sim.data.mobs.length,0)
     cross(d)
   }
   assert.equal(run.trail.room,6)
   step(110)
   if(id===35){
     assert.equal(enemy.fury.name,'血线织牢')
     assert.equal(enemy.fury.lines.length,2)
   }else if(id===39){
     assert.equal(enemy.fury.name,'铁骑破阵')
     assert.ok(enemy.fury.path.len>0)
   }else{
     assert.equal(enemy.strike.kind,'S')
     assert.ok(enemy.strike.zones.length)
   }
   clearCaseBoss()
   assert.equal(sim.data.mode,'won')
   assert.ok([1,3].includes(sim.data.profile.trophies[id]))
   if(id<49)tap('KeyR')
 }
 assert.ok(j.book.complete())
 tap('Enter');assert.equal(sim.data.run.casePage,51)
 tap('Enter');assert.equal(sim.data.mode,'journey')
 boot(false,false);sim=env.window.test;tap('Enter');tap('KeyN')
 assert.equal(sim.journey.book.index,51)
}
console.log('All 30 lost cases, legacy save, trophies and epilogue passed')

// Real room triggers, once per run, including optional interactions.
{
 const kinds=new Set()
 for(let i=0;i<50;i++){
   scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{wins:511,cleared:Array.from({length:41},(_,j)=>9+j)}}))
   boot();sim=env.window.test;tap('Enter');sim.journey.battle(i)
   const {enemy,run,player}=sim.data,file=env.window.caseTaboos[i],rule=file.room
   kinds.add(file.kind);kinds.add(rule.kind)
   const room=run.trail.rooms.find(r=>r.kind===rule.room)
   sim.enterRoom(room.id)
   player.x=240;player.y=151
   while(sim.data.mobs.length)sim.damage(99999,0,'cut',sim.data.mobs[0])
   if(rule.event!=='清场')assert.ok(!enemy.taboo)
   if(rule.event==='点灯')step(65)
   if(rule.event==='开箱')sim.claimTreasure()
   assert.equal(enemy.taboo?.name,rule.name,room.name)
   obeyTaboo()
   sim.enterRoom(room.id);step(75)
   assert.ok(!enemy.taboo&&room.tabooDone)
 }
 assert.equal(kinds.size,28)
}
console.log('50 room taboos, optional triggers, movement, actions and revisit passed')
// Cleared-room action buttons, scene objectives and third-knock facing on touch.
for(const portrait of [false,true]){
 hud.setPointerCapture=noop
 hud.getBoundingClientRect=()=>({left:0,top:0,width:portrait?270:480,height:portrait?480:270})
 function touch(type,x,y){
   hud['onpointer'+type]({preventDefault:noop,pointerType:'touch',pointerId:9,type:'pointer'+type,
     clientX:portrait?270-y:x,clientY:portrait?x:y})
 }
 for(const i of [7,25,26,47,48]){
   scores.set('nightlamp.lodge.v1',JSON.stringify({travel:{wins:511,cleared:Array.from({length:41},(_,j)=>9+j)}}))
   boot();sim=env.window.test;tap('Enter');sim.journey.battle(i)
   const {player:p,enemy:b,run}=sim.data
   if(i>=47){
     sim.enterRoom(6);sim.damage(99999,0,'cut')
   }else{
     const room=run.trail.rooms.find(r=>r.kind===env.window.caseTaboos[i].room.room)
     sim.enterRoom(room.id)
     p.x=240;p.y=151
     while(sim.data.mobs.length)sim.damage(99999,0,'cut',sim.data.mobs[0])
   }
   const q=b.taboo
   assert.ok(q);step(5)
   if(i===7){
     for(let n=0;n<3;n++){touch('down',433,211);step(3);touch('up',433,211);step(12)}
     assert.equal(q.index,3);step(550)
   }else if(i===47){
     step(180);assert.ok(q.open)
     touch('down',373,222);step(1);touch('up',373,222)
     assert.equal(sim.data.mode,'lost');continue
   }else if(i===48){
     touch('down',62,186);touch('move',62,186+20*Math.sign(p.y-q.door.y));step(6);touch('up',62,186)
     assert.ok(q.safe);step(530)
   }else{
     for(let n=0;n<1300&&b.taboo;n++){
       const a=q.seat||q.boards[q.order[q.index]]
       const dx=a.x-p.x,dy=a.y-p.y
       touch('down',64,190)
       if(Math.abs(dy)>2)touch('move',64,190+20*Math.sign(dy))
       else if(Math.abs(dx)>2)touch('move',64+20*Math.sign(dx),190)
       step(1);touch('up',64,190)
     }
   }
   assert.equal(sim.data.mode,'play',q.name)
   assert.equal(b.taboo,null,q.name)
 }
}
console.log('Scene taboos and cleared-room attack controls on touch passed')
// A violation kills through wards and immunity. Pause freezes the rule.
{
 scores.delete('nightlamp.lodge.v1')
 boot();sim=env.window.test;tap('Enter');sim.journey.battle(0);sim.enterRoom(6)
 const {enemy,player,run}=sim.data
 player.immune=9;player.wards=2;player.shield=true
 sim.damage(99999,0,'cut')
 const rule=enemy.taboo
 assert.equal(rule.kind,'hush')
 sim.toggle();step(100);assert.equal(rule.left,3);sim.toggle()
 sim.keys.add('KeyJ');step(361)
 assert.equal(sim.data.mode,'lost')
 assert.equal(player.hp,0);assert.equal(player.wards,2)
 assert.equal(run.tabooDeath.name,rule.name);assert.match(run.tabooDeath.tip,/仍在出招/);assert.ok(!sim.journey.won(0))
 tap('Enter')
 assert.equal(run.tabooDeath,null)
 assert.equal(run.trail.room,0)
 assert.equal(env.window.caseTaboos.length,50)
 for(const [i,rule] of env.window.caseTaboos.entries()){
   const p={x:0,y:0,moving:false},q=env.window.startTaboo(i,p)
   assert.ok(q.tip&&q.name)
   assert.equal(q.tick(6,p,{x:1,cut:true}),'dead',rule.name)
 }
}
console.log('Fatal case rules, shield bypass and retry passed')
// Atlas difficulty, including a fresh save and reloads without a fixture override.
{
 scores.set('nightlamp.lodge.v1',JSON.stringify({collection:discovered,travel:{standard:false}}))
 const atlas=()=>{boot(false);sim=env.window.test;tap('Enter')}
 atlas();tap('KeyB');tap('Digit3');sim.bagTap(330,225)
 assert.equal(sim.data.mode,'journey')
 tap('Digit1')
 assert.equal(sim.data.run.mods.storm,1)
 assert.equal(sim.data.run.trail.waves.at(-1),'hhibiii')
 const {player:p,enemy,run,mobs}=sim.data
 assert.equal(run.lethal,true)
 assert.equal(p.hp,1)
 sim.hurt()
 assert.equal(p.hp,1,'doorway immunity')
 const cd=mobs[0].cd
 sim.physics(.01)
 assert.ok(Math.abs(cd-mobs[0].cd-.014)<1e-6)
 const stash=run.trail.rooms.find(r=>r.kind==='stash')
 stash.cleared=true;sim.enterRoom(stash.id)
 const o=sim.treasures()[0]
 Object.assign(p,{x:o.x,y:o.y});sim.claimTreasure()
 assert.equal(run.trail.stats.attack,15)
 assert.equal(p.max,1)
 Object.assign(p,{immune:0,shield:true,wards:2})
 sim.hurt()
 assert.equal(sim.data.mode,'lost')
 tap('Enter')
 assert.equal(sim.data.player.hp,1)
 assert.equal(sim.data.run.retries,1)
 atlas();sim.journey.press(20,15,1)
 atlas();tap('Digit1')
 assert.equal(sim.data.player.hp,6)
 assert.equal(enemy.max,Math.round(sim.data.enemy.max*1.3))
 atlas();tap('KeyH')
 atlas();tap('KeyJ')
 assert.ok(sim.data.run.duel&&sim.data.run.lethal)
 sim.data.player.immune=0;sim.hurt(3)
 assert.equal(sim.data.mode,'lost')
 sim.practiceFight(0)
 assert.equal(sim.data.player.hp,6)
}
console.log('Lethal atlas combat, rewards, retries, difficulty persistence and practice isolation passed')
{
 scores.clear()
 const previousContext=hud.getContext
 hud.getContext=canvasContext
 boot(false)
 hud.getContext=previousContext
 sim=env.window.test
 tap('Enter');tap('KeyB')
 sim.planner.draw(0)
 tap('Enter');sim.planner.draw(0)
 tap('Escape');tap('KeyC');sim.planner.draw(0)
 tap('Escape');tap('Escape')
 assert.equal(sim.data.profile.travel.standard,true)
 assert.equal(sim.planner.current().length,0)
 sim.reset(0,true)
 sim.practiceFight(0,true)
 sim.start()
 assert.equal(sim.data.player.hp,6)
 const normal=sim.scoreKey()
 sim.data.profile.travel.standard=false
 sim.practiceFight(0,true)
 sim.start()
 assert.equal(sim.data.player.hp,1)
 assert.notEqual(sim.scoreKey(),normal)
}
for(const [i,weapon] of env.window.bossArms.entries()){
 openCourtyard(0)
 const id='boss'+i,recipe=sim.recipes.find(r=>r[0]===id)
 openCourtyard(0,[id,recipe[1]])
 const {kit,player:p,mobs}=sim.data
 Object.assign(p,{x:200,y:151,immune:3,angle:0,heading:0})
 for(const m of mobs)Object.assign(m,{x:239,y:151,hp:5000,guard:0,stun:4})
 sim.triggerBossArm(weapon.trigger||'cut')
 const count=kit.casts.length
 assert.ok(kit.casts.some(o=>o.source===recipe[2]),id)
 sim.triggerBossArm(weapon.trigger||'cut')
 assert.equal(kit.casts.length,count)
 step(100)
 assert.equal(kit.casts.length,0)
}
{
 const key='nightlamp.lodge.v1'
 scores.set(key,JSON.stringify({travel:{cleared:[9,9,50,1000]},ranks:{storm:3},levels:[3,3,3],builds:[['storm']],collection:['fake','boss0']}))
 boot();sim=env.window.test
 assert.equal(sim.data.profile.collection.length,0)
 assert.equal(sim.data.profile.travel.cleared.join(','),'9')
 assert.equal(sim.planner.current().length,0)
 assert.ok(!('levels' in sim.data.profile))
 assert.ok(!('ranks' in sim.data.profile.travel))
 // Opening gear coverage must not depend on how many RNG calls earlier
 // room simulations consume as their terrain and monster routes change.
 seed=43
 const weapons=new Set()
 for(let i=0;i<320;i++){
   sim.reset()
   tap('KeyF');tap('Digit1')
   const drops=Array.from({length:4},()=>sim.spawnLoot('mob',{x:209,y:133}))
   weapons.add(drops[0].kind)
   assert.equal(drops.filter(o=>o.slot==='配件').length,2)
   assert.equal(new Set(drops.map(o=>o.slot)).size,3)
   assert.ok(sim.planner.combos(drops.slice(0,2).map(o=>o.kind)).length,drops[0].kind)
 }
 assert.equal(weapons.size,16)
 scores.set(key,JSON.stringify({collection:discovered,activeBuild:1}))
 boot();sim=env.window.test;tap('Enter');tap('Digit1')
 assert.equal(sim.data.run.loot.worn.length,4)
 for(const m of sim.data.mobs.slice(0,5))sim.damage(999,0,'cut',m)
 const loot=sim.data.run.loot
 assert.equal(loot.drops.length,1)
 assert.ok(!sim.planner.current().includes(loot.drops[0]))
}
console.log('All 16 opening weapons, early combos, packed loadouts and profile validation passed')
{
 const key='nightlamp.lodge.v1'
 scores.set(key,JSON.stringify({collection:['rifle','split']}))
 const prev=hud.getContext
 hud.getContext=canvasContext
 boot();sim=env.window.test;hud.getContext=prev
 tap('Enter');tap('KeyB');tap('Enter');tap('Tab')
 assert.equal(sim.planner.recommend('rifle')[0].ids.join(','),'rifle,split')
 sim.planner.draw(0)
 tap('Enter');sim.planner.draw(0);tap('Enter')
 assert.equal(sim.planner.current().join(','),'rifle,split')
 assert.equal(sim.planner.info().skills.join(','),'折光炮')
 tap('KeyZ')
 assert.equal(sim.planner.current().length,0)
}
console.log('Two-item recommendation, preview, confirm and undo passed')
{
 scores.clear();boot();sim=env.window.test
 tap('Enter');tap('KeyB');tap('KeyT');tap('Tab')
 sim.training.tap(177,225)
 const saved=JSON.stringify([...scores])
 for(let i=0;i<50;i++){
   if(i)tap('ArrowRight')
   tap('Enter')
   const {run,enemy:b}=sim.data
   assert.ok(run.training.drill&&b.taboo)
   assert.equal(run.chapterId,i)
   assert.equal(b.taboo.name,env.window.caseTaboos[i].name)
   const left=b.taboo.left
   sim.toggle();step(30);sim.toggle()
   assert.equal(b.taboo.left,left)
   if(i===1){
     assert.ok(b.taboo.stream)
     step(610)
     assert.equal(sim.data.mode,'lost')
     tap('KeyR')
   }
   obeyTaboo()
   assert.equal(sim.data.mode,'won')
   tap('KeyT')
 }
 assert.equal(JSON.stringify([...scores]),saved)
 tap('KeyG');tap('Enter')
 assert.ok(!sim.data.enemy.taboo&&!sim.data.run.training.drill)
}
{
 const v=env.window.makeVenue(1)
 const clear=(x,y)=>!v.outside(x,y,7)
 for(const [x,y] of [[21,151],[459,151],[240,58],[240,245],[23,v.top+8],[450,v.bottom-8]]){
   const hero={x,y},q=env.window.startTaboo(1,hero,false,clear,undefined,v)
   assert.ok(q.stream&&q.stream.every(p=>clear(p.x,p.y)))
   let result
   for(let i=0;i<300;i++){
     const dx=q.target.x-hero.x,dy=q.target.y-hero.y
     const k=Math.min(1,122/60/(Math.hypot(dx,dy)||1))
     hero.x+=dx*k;hero.y+=dy*k
     result=q.tick(1/60,hero,{})
   }
   assert.equal(result,'pass')
 }
}
console.log('50 isolated taboo drills, retry, save isolation and ferry routes passed')
{
 scores.set('nightlamp.lodge.v1',JSON.stringify({trophies:[3],collection:['fuse'],builds:[['boss0','fuse']]}))
 boot();sim=env.window.test
 tap('Enter');tap('KeyB');tap('KeyT');tap('Tab');tap('Enter')
 const {player:p,enemy:b,run:r}=sim.data
 Object.assign(p,{x:200,y:151,angle:0,heading:0,immune:5})
 Object.assign(b,{x:238,y:151,stun:2})
 sim.triggerBossArm('shot');sim.triggerBossArm('shot')
 step(90)
 const s=r.training
 assert.equal(s.casts,1)
 assert.ok(s.armDamage>0)
 assert.equal(s.armDamage,s.moves.get(s.armName).total+s.moves.get(s.link).total)
}
{
 sim.practiceFight(1)
 const swift=sim.data.enemy
 sim.lockStrike(swift,'DD')
 const first=swift.strike
 swift.rage=true;sim.lockStrike(swift,'DD')
 assert.ok(swift.strike.wind<first.wind&&swift.strike.recovery<first.recovery)
 sim.practiceFight(9);sim.start()
 const heavy=sim.data.enemy
 sim.lockStrike(heavy,'J')
 assert.ok(heavy.strike.punish>first.punish&&heavy.strike.wind>first.wind)
 sim.data.player.hp=1;sim.data.player.immune=0
 step(110)
 assert.equal(sim.data.mode,'lost')
 assert.match(sim.data.run.deathTip,/震地/)
}
console.log('Boss weapon attribution, attack timing and defeat cues passed')
{
 sim.practiceFight(44)
 const {enemy:b,player:p}=sim.data
 // Both 10 and 12 pixels along this line are legal, but the corner
 // between them clips the ferryman's right shoulder.
 for(const side of [-1,1]){
   Object.assign(b,{x:240+side*59,y:95})
   Object.assign(p,{x:b.x-side*24,y:65})
   sim.lockStrike(b,'D')
   const m=b.strike
   assert.equal(m.len,10)
   for(let i=0;i<=100;i++)
     assert.ok(!b.venue.outside(m.x+(m.X-m.x)*i/100,m.y+(m.Y-m.y)*i/100,10))
   p.x=240
   sim.lockStrike(b,'D')
   assert.ok(b.strike.len>30)
 }
}
for(const portrait of [false,true]){
 scores.clear();boot();sim=env.window.test
 tap('Enter');tap('KeyB');tap('KeyT');tap('Tab');tap('ArrowRight');tap('KeyG');tap('Enter')
 const p=sim.data.player,q=sim.data.enemy.taboo
 hud.getBoundingClientRect=()=>({left:0,top:0,width:portrait?270:480,height:portrait?480:270})
 const point=(kind,x,y)=>hud['onpointer'+kind]({type:'pointer'+kind,pointerType:'touch',pointerId:9,preventDefault:noop,
   clientX:portrait?270-y:x,clientY:portrait?x:y})
 point('down',64,200)
 for(let i=0;i<600;i++){
   const x=q.target.x-p.x,y=q.target.y-p.y,d=Math.hypot(x,y)
   const k=d>2?7/d:0
   point('move',64+x*k,200+y*k)
   step(1)
 }
 point('up',64,200)
 assert.equal(sim.data.mode,'won')
}
console.log('Portrait and landscape ferry drills with short thumb travel passed')
{
 scores.clear();boot();sim=env.window.test
 tap('Enter');tap('KeyB');tap('KeyT');tap('Tab')
 sim.training.tap(171,224);sim.training.tap(90,224)
 const before=JSON.stringify([...scores])
 for(let i=0;i<50;i++){
   if(i)tap('ArrowRight')
   tap('Enter')
   const {enemy:b,run:r,player:p,mobs}=sim.data
   const spec=env.window.caseTaboos[i].room
   assert.ok(r.training.room)
   assert.equal(r.trail.rooms[r.trail.room].kind,spec.room)
   assert.equal(b.taboo.name,spec.name)
   assert.ok(!sim.wall(p.x,p.y,7),spec.name+' starts in a wall')
   assert.equal(mobs.length,0)
   obeyTaboo()
   assert.equal(sim.data.mode,'won')
   tap('KeyT')
 }
 assert.equal(JSON.stringify([...scores]),before)
}
{
 openCourtyard(0)
 const {run:attempt,player:p}=sim.data
 sim.enterRoom(6)
 Object.assign(p,{x:206,y:146})
 sim.damage(99999,0,'cut')
 assert.ok(sim.data.enemy.taboo)
 const saved=JSON.stringify([...scores])
 sim.keys.add('KeyJ');step(365)
 assert.equal(sim.data.mode,'lost')
 tap('KeyT')
 assert.ok(sim.data.run.training.replay)
 assert.equal(sim.data.player.x,206)
 assert.equal(sim.data.player.y,146)
 obeyTaboo()
 tap('KeyR')
 assert.equal(sim.data.player.x,206)
 obeyTaboo()
 assert.equal(JSON.stringify([...scores]),saved)
 sim.training.reportTap(220,215,false)
 assert.equal(sim.data.run,attempt)
 assert.equal(sim.data.run.trail.room,0)
 assert.equal(attempt.retries,1)
 assert.equal(sim.data.mode,'play')
}
console.log('50 room drills and direct defeat practice with reward isolation passed')
{
 const p={x:240,y:151},still={x:0,y:0}
 const q=env.window.startTaboo(0,p,true)
 for(let i=0;i<119;i++)assert.equal(q.tick(1/120,p,still),'live')
 assert.equal(q.tick(1/120,p,{...still,cut:true}),'live')
 assert.equal(q.tick(1,p,still),'pass')
 assert.ok(q.left>.9)
 const hush=env.window.startTaboo(0,p)
 assert.equal(hush.tick(1,p,still),'live')
 assert.equal(hush.tick(2,p,{...still,shoot:true}),'dead')
}
for(const portrait of [false,true]){
 openCourtyard(0)
 const {run,player:p,enemy:b}=sim.data
 const room=run.trail.rooms.find(o=>o.kind==='guard')
 sim.enterRoom(room.id)
 Object.assign(p,{x:229,y:144})
 while(sim.data.mobs.length)sim.damage(9999,0,'cut',sim.data.mobs[0])
 assert.equal(b.taboo.kind,'quiet')
 const origin={...run.tabooStart}
 sim.keys.add('KeyD');step(380)
 assert.equal(sim.data.mode,'lost')
 const saved=JSON.stringify([...scores])
 hud.getBoundingClientRect=()=>({left:0,top:0,width:portrait?270:480,height:portrait?480:270})
 function press(x,y){
   hud.onpointerdown({preventDefault:noop,pointerType:'touch',pointerId:12,clientX:portrait?270-y:x,clientY:portrait?x:y})
 }
 press(240,170)
 const drill=sim.data.run
 assert.match(run.tabooDeath.tip,/还在移动/)
 assert.ok(drill.training.room)
 assert.equal(drill.trail.room,room.id)
 assert.equal(sim.data.player.x,origin.x)
 assert.equal(sim.data.player.y,origin.y)
 assert.notEqual(drill.trail,run.trail)
 step(370)
 assert.equal(sim.data.mode,'won')
 assert.equal(JSON.stringify([...scores]),saved)
 if(portrait){
   press(346,214)
   assert.equal(sim.data.mode,'journey')
 }else{
   tap('KeyT')
   assert.equal(sim.data.mode,'play')
   assert.equal(sim.data.run,run)
   assert.equal(run.retries,1)
 }
}
{
 openCourtyard(0)
 const {player:p,mobs}=sim.data
 Object.assign(p,{hp:1,immune:0,wards:0,shield:false})
 const m=mobs[0]
 Object.assign(m,{role:null,elite:false,lancer:true,lunge:50,angle:0,x:p.x-14,y:p.y,stun:0})
 step(3)
 assert.equal(sim.data.mode,'lost')
 assert.match(sim.data.run.deathTip,/突刺/)
 tap('Enter')
 assert.equal(sim.data.run.deathTip,null)
}
console.log('Touch defeat replay, room origin, map return and spear death cue passed')
// Play actual attack inputs through the combat loop for every trophy.
{
 const counts={cut:0,shot:0,dash:0,parry:0}
 for(const [i,w] of env.window.bossArms.entries()){
   const id='boss'+i,recipe=sim.recipes.find(r=>r[0]===id)
   counts[w.trigger]++
   scores.set('nightlamp.lodge.v1',JSON.stringify({trophies:Array(50).fill(3),collection:[recipe[1]],builds:[[id,recipe[1]]]}))
   boot();sim=env.window.test
   tap('Enter');tap('KeyB');tap('KeyT');tap('Tab');tap('Enter')
   const {player:p,enemy:b,run:r}=sim.data
   Object.assign(p,{x:170,y:151,angle:0,heading:0,immune:5})
   Object.assign(b,{x:238,y:151,stun:5,hp:50000,max:50000})
   const s=r.training
   if(w.trigger==='shot'){
     sim.keys.add('KeyK');step(145);sim.keys.clear()
     assert.equal(p.shots,6,w.name)
     assert.equal(s.casts,2,w.name)
   }else if(w.trigger==='cut'){
     sim.keys.add('KeyJ');step(185);sim.keys.clear()
     assert.equal(s.casts,2,w.name)
   }else if(w.trigger==='parry'){
     for(const y of [150,151,152])sim.shot({x:p.x+37,y},Math.PI,100,false)
     tap('KeyJ');step(18)
     assert.equal(p.parries,3,w.name)
     assert.equal(s.casts,1,w.name)
   }else{
     sim.keys.add('KeyD');tap('Space');step(28);sim.keys.clear()
     assert.equal(s.casts,1,w.name)
   }
   assert.equal(s.cue,w.cue)
   assert.equal(s.link,recipe[2])
   step(100)
   assert.ok(s.armDamage>0,w.name+' did not hit a stationary target')
 }
 assert.ok(Object.values(counts).every(n=>n>0))
 console.log('All trophy inputs and linked attacks passed',counts)
}
for(const kind of ['D','J'])for(const precise of [true,false]){
 boot();sim=env.window.test;sim.practiceFight(1);sim.start()
 const {enemy:b,player:p}=sim.data
 Object.assign(p,{x:200,y:151,immune:0})
 Object.assign(b,{x:300,y:151,rage:true,lastStand:true})
 sim.lockStrike(b,kind)
 const move=b.strike
 assert.ok(move.intercept)
 const frames=Math.ceil(move.wind*120)
 step(frames-(precise?5:17))
 assert.equal(!!move.cue,precise)
 sim.keys.add('KeyD');tap('Space')
 step(precise?6:18)
 assert.equal(p.hp,6)
 if(precise){
   assert.ok(!b.strike&&b.opening>move.punish+.39)
   assert.equal(sim.data.bullets.length,0)
   assert.ok(p.aftercut)
 }else{
   assert.equal(b.strike,move)
   assert.ok(sim.data.bullets.length>0)
 }
}
{
 const rush=env.window.createKillRush()
 const kill=()=>{rush.add(142,160,.6);return rush.cleave()}
 assert.equal(kill(),false)
 rush.update(.2)
 assert.equal(kill(),false)
 rush.update(.08)
 assert.equal(kill(),false)
 rush.update(.08)
 assert.equal(kill(),true)
 for(let i=0;i<20;i++)assert.equal(kill(),false)
 rush.draw(canvasContext())
 rush.update(.4)
 assert.equal(kill(),false)
}
console.log('Last-stand dash and slam interception, i-frame distinction and kill accents passed')
{
 openCourtyard(0)
 const a=sim.data.run.trail
 a.spirits=[env.window.spiritBuffs.spirits[1]]
 for(const m of sim.data.mobs.slice(0,3))sim.damage(9999,0,'cut',m)
 const spirit=a.rooms[0].drops.find(o=>o.spirit)
 pickDrop(spirit);assert.equal(a.stats.reach,45)
 assert.ok(!a.rooms[0].used)
 assert.ok(!sim.data.profile.collection.length)
 const p=sim.data.player,m=sim.data.mobs[0]
 Object.assign(p,{x:200,y:151,angle:0})
 for(const foe of sim.data.mobs)Object.assign(foe,{hp:500,x:272,y:151,guard:0,stun:5})
 tap('KeyJ');step(13)
 assert.ok(m.hp<500,'enlarged blade reaches beyond 56 pixels')
 sim.enterRoom(1);assert.equal(a.stats.reach,45)
 Object.assign(p,{hp:1,immune:0,wards:0,shield:false})
 sim.hurt();tap('Enter')
 assert.equal(sim.data.run.trail.stats.reach,0)
}
{
 openCourtyard(0,['sunblade','drum','tide','echo'])
 const {run,profile}=sim.data,a=run.trail
 const original=sim.planner.current().join()
 const ids=Object.keys(env.window.createGearCatalog(env.window.bossArms).relicData)
 profile.collection=ids.filter(id=>!id.startsWith('seal')&&!id.startsWith('boss'))
 a.spirits=[env.window.spiritBuffs.spirits[0]]
 while(sim.data.mobs.length)sim.damage(9999,0,'cut',sim.data.mobs[0])
 assert.equal(a.rooms[0].drops.length,2)
 assert.equal(a.rooms[0].drops.filter(o=>o.borrow).length,1)
 const spirit=a.rooms[0].drops.find(o=>o.spirit)
 assert.ok(spirit.spirit)
 pickDrop(spirit);pickDrop(spirit)
 assert.equal(a.stats.move,24)
 assert.equal(run.loot.worn.map(o=>o.kind).join(),original)
 assert.equal(sim.planner.current().join(),original)
 assert.equal(a.rewards.gear,0)
}
console.log('Spirit pickup, full collection, extended melee hitbox and reset passed')
{
 const names=new Set(),patterns=new Set()
 for(let i=20;i<50;i++){
   boot();sim=env.window.test;sim.practiceFight(i);sim.start()
   const {player:p,enemy:b,run}=sim.data
   if(b.venue?.scripted)continue
   b.rage=b.lastStand=true;p.immune=8
   step(3)
   const art=b.fury
   assert.ok(art?.tip,run.chapterId)
   names.add(art.name)
   const d=run.realm.design,plan=env.window.caseFinal(d)
   assert.equal(plan.name,art.name)
   const frames=[]
   for(const [x,y] of [[240,151],[22,151],[458,151],[240,59],[240,244],[80,76],[391,212]]){
     if(sim.wall(x,y,7))continue
     for(const [j,wind] of plan.beats.entries()){
       const zones=plan.lock(j,{x,y},b,sim.wall)
       assert.ok(zones.length)
       const snap=JSON.stringify(zones)
       assert.ok(!snap.includes('null'),plan.name)
       if(x===240&&y===151)frames.push(snap)
       let safe=false
       for(let k=0;k<24&&!safe;k++){
         for(let n=0;n<=wind*110;n+=3){
           const X=x+n*Math.cos(k*Math.PI/12),Y=y+n*Math.sin(k*Math.PI/12)
           if(X<20||X>460||Y<57||Y>246||sim.wall(X,Y,7))break
           if(zones.every(z=>z.w?Math.abs((X-z.x)*Math.sin(z.h)-(Y-z.y)*Math.cos(z.h))>z.w:
             Math.hypot(X-z.x,Y-z.y)>z.r||Math.hypot(X-z.x,Y-z.y)<z.inner)){
             safe=true;break
           }
         }
       }
       assert.ok(safe,plan.name+' '+j+' at '+x+','+y)
     }
   }
   patterns.add(frames.join('/'))
   for(let n=0;n<55&&b.fury;n++){art.draw(canvasContext());step(10)}
   assert.ok(!b.fury&&b.opening>0,plan.name)
 }
 assert.equal(names.size,28)
 assert.equal(patterns.size,28)
}
for(const [dx,dy,hit] of [[28,0,true],[-16,0,false],[3,20,false],[34,0,false]]){
 openCourtyard(0)
 const {mobs,player:p}=sim.data
 for(const m of mobs)m.stun=3
 Object.assign(mobs[0],{x:128,y:151,role:'i',angle:0,wind:.99,stun:0})
 Object.assign(p,{x:128+dx,y:151+dy,immune:0,shield:false,wards:0})
 const before=p.hp
 step(2)
 assert.equal(p.hp,before-Number(hit),'imp slash '+[dx,dy])
}
// The enlarged paper workshop has a pillar centred at (240,96).
for(const cover of [true,false])for(const art of ['cut','finish','great','flame','mirror','sweep']){
 boot();sim=env.window.test
 sim.practiceFight(2);sim.start()
 const {player:p,enemy:b,run,t}=sim.data
 const y=cover?96:151,x=art==='great'?48:24
 assert.equal(sim.wall(240,y,3),cover)
 Object.assign(p,{x:240-x,y,energy:1,immune:0,combo:art==='cut'?0:art==='mirror'?1:2,lastCut:t})
 Object.assign(b,{x:240+x,y,stun:1})
 assert.ok(!sim.wall(p.x,y,7)&&!sim.wall(b.x,y,10))
 const hp=b.hp
 if(art==='sweep'){
   Object.assign(b,{stun:0,wind:.99,delay:.5,art:'横扫'})
   const hearts=p.hp
   step(2)
   assert.equal(p.hp,hearts-(cover?0:2))
 }else{
   if(art==='great')run.mods.斩月=1
   if(art==='mirror'||art==='flame')run.mods[art]=1
   tap('KeyJ');step(1)
   if(art==='mirror')assert.equal(sim.data.kit.strikes.some(o=>o.kind==='mirror'),!cover)
   if(art==='flame')assert.equal(sim.data.kit.bursts.filter(o=>o.source==='焚尸刀').length,cover?0:3)
   step(29)
   assert.equal(b.hp<hp,!cover,art+' through cover')
   assert.equal(p.energy,cover?1:2,art+' energy on contact')
 }
}
for(const type of ['finisher','counter','shot']){
 openCourtyard(0)
 const {mobs,player:p}=sim.data
 Object.assign(p,{x:128,y:151,immune:4})
 for(const m of mobs)Object.assign(m,{x:364,y:211,stun:3,role:'i',hp:200,elite:false})
 const [front,back,last]=mobs
 Object.assign(front,{x:171,y:151,hp:1})
 Object.assign(back,{x:222,y:151,stun:0,cd:3})
 Object.assign(last,{x:259,y:151})
 sim.damage(22,0,type,front)
 assert.equal(back.hp,200)
 step(30)
 assert.equal(back.hp,type==='shot'?200:180)
 assert.equal(last.hp,200)
}
{
 const fx=env.window.createKillRush()
 fx.add(0,0,0,1,false,[{hp:1,x:70,y:0}])
 fx.update(.2,x=>x>=31,()=>assert.fail('thrown enemy went through wall'))
 fx.draw(canvasContext())
}
console.log('28 distinct final patterns, reachable gaps and single-target knockback passed')

{
 boot()
 const sim=env.window.test,{scores,next,step}=env.window.bossBehavior
 const names=new Set(),styles=new Set()
 for(const [id,c] of sim.chapters.entries()){
   if(env.window.makeVenue(id)?.scripted)continue
   const score=scores[c.boss]
   assert.ok(score,c.boss)
   assert.notEqual(score[1],score[2])
   names.add(score.join('/'));styles.add(score[0])
   const b={angle:0,cd:.22}
   for(const rage of [false,true]){
     b.rage=rage
     const v=step(score,b,{moving:true,angle:1},160,1,120)
     assert.ok(v&&v.every(Number.isFinite)&&v[2]>0,c.boss)
     for(let i=0;i<4;i++){
       const art=next(score,b,180,60)
       assert.ok(['散射','冲锋','鬼火轮','冰轮','焰扇'].includes(art),c.boss)
     }
   }
 }
 const {volley}=env.window.bossBehavior
 const patterns=new Set()
 for(const name of ['千针娘','六指仙','鼓腹王','秤命婆','百臂铜尊','吹灯妇','枕山尸','执卷人']){
   const art=['千针娘','秤命婆','吹灯妇'].includes(name)?'散射':'鬼火轮'
   for(const rage of [false,true]){
     const rays=volley(name,{art,rage,angle:0})
     assert.ok(rays.every(r=>Number.isFinite(r.h)&&r.v>=49&&r.v<=158),name)
     patterns.add(JSON.stringify(rays))
   }
 }
 assert.equal(patterns.size,16)
 assert.equal(names.size,48)
 assert.equal(styles.size,8)
 assert.equal(next(scores.无头骑,{},180,60),'冲锋')
 assert.equal(next(scores.千针娘,{},180,60),'散射')
 assert.equal(next(scores.千针娘,{rage:true},180,60),'焰扇')
 assert.equal(next(scores.秤命婆,{},25,60),'横扫')
 assert.equal(step(scores.夜魇,{cd:.5},{},160,1,120),null)
 const mirror=rage=>step(scores.镜中替身,{rage,angle:0},{moving:true,angle:Math.PI/2},80,1,120)
 assert.equal(mirror(false)[1],-mirror(true)[1])
 sim.practiceFight(3);sim.start()
 const {enemy:b,player:p}=sim.data
 Object.assign(b,{cd:0,cycle:1,x:210,y:151})
 Object.assign(p,{x:290,y:151})
 sim.physics(1/120)
 assert.equal(b.art,'散射')
 const locked=[b.x,b.y,b.angle]
 p.y+=35
 for(let i=0;i<24;i++)sim.physics(1/120)
 assert.ok(b.wind>0&&b.wind<1)
 assert.deepEqual([b.x,b.y,b.angle],locked)
}
console.log('48 boss attack scores, eight movement styles and fixed attack tells passed')
for(const id of [35,39]){
 boot();sim=env.window.test;sim.practiceFight(id);sim.start()
 const {enemy:b,player:p}=sim.data
 Object.assign(b,{cd:0,cycle:0})
 sim.physics(1/120)
 assert.ok(b.fury?.pose)
 b.poise=b.limit
 sim.damage(1,0,'cut',b)
 assert.ok(!b.fury&&b.stun>0)
 const hp=p.hp
 for(let i=0;i<80;i++)sim.physics(1/120)
 assert.equal(p.hp,hp)
}
console.log('Breaking poise cancels the web and mounted charge')

// Defensive cues survive large cleaves and draw on top, even on paused frames.
{
 const fx=env.window.hitFX,pixels=[],before=seed
 const ctx={save:noop,restore:noop,fillRect(x,y,w,h){
   assert.ok(Number.isFinite(x+y+w+h)&&w>0&&h>0)
   pixels.push(this.fillStyle)
 }}
 fx.reset()
 fx.add(111,100,0,'break','seal')
 fx.add(100,100,0,'parry','clang')
 fx.add(106,101,0,'parry','duplicate')
 fx.add(150,90,0,'elite','gold')
 fx.add(143,97,0,'frenzy','rush')
 for(let i=0;i<40;i++)fx.add(i*8,200,0,'multi','sweep')
 fx.draw(ctx,0)
 for(const c of ['seal','clang','gold','rush','sweep'])assert.ok(pixels.includes(c))
 assert.ok(!pixels.includes('duplicate'))
 assert.ok(pixels.lastIndexOf('sweep')<pixels.indexOf('clang'))
 const paused=pixels.splice(0)
 fx.draw(ctx,0)
 assert.deepEqual(pixels,paused)
 pixels.length=0
 fx.draw(ctx,.3)
 assert.ok(pixels.includes('seal')&&pixels.includes('gold')&&!pixels.includes('sweep'))
 pixels.length=0
 fx.draw(ctx,.1)
 assert.equal(pixels.length,0)
 fx.add(62,38,0,'cut','slash')
 fx.add(62,40,0,'slay','kill')
 fx.draw(ctx,0)
 assert.ok(pixels.includes('kill')&&!pixels.includes('slash'))
 assert.equal(seed,before)
 fx.reset()
}

// A perfect dodge at impact redirects the trap. Each victim is resolved once.
{
 function redirect(kind,perfect=true){
   const hazard=env.window.createTerrain(1,1,0,null,kind)
   const player={x:240,y:151}
   const mobs=[[0,0],[64,32],[122,0],[76,76],[-120,0]].map(([dx,dy],id)=>({x:240+dx,y:151+dy,id}))
   const hits=[]
   const hooks={player,mobs,hurt:()=>perfect,hit(m,n){
     hits.push([m.id,n]);mobs.splice(mobs.indexOf(m),1)
   }}
   hazard.update(1.11,hooks)
   assert.match(hazard.hint,/闪反/)
   hazard.update(1.31,hooks)
   hazard.draw(ctx)
   hazard.update(.01,hooks)
   return hits
 }
 assert.deepEqual(redirect('guard',false),[[0,32]])
 assert.deepEqual(redirect('guard'),[[0,76],[1,44]])
 assert.deepEqual(redirect('trap'),[[0,76],[2,44]])
 assert.deepEqual(redirect('armory'),[[0,76],[2,44]])
 assert.deepEqual(redirect('elite'),[[0,76],[3,44]])
}

{
 openCourtyard(0)
 forceDrop('sunblade')
 assert.equal(sim.data.run.loot.worn.length,0)
 assert.equal(sim.data.profile.collection[0],'sunblade')
}
console.log('Gear collection never swaps weapons in combat')
{
 openCourtyard(0,['wisp'])
 const {player:p,mobs}=sim.data
 for(const m of mobs)Object.assign(m,{hp:500,guard:0,stun:5,x:395,y:151})
 Object.assign(p,{x:185,y:151,heading:0})
 const [first,next]=mobs
 Object.assign(first,{x:208,hp:1})
 next.x=282
 sim.castGear('dash')
 step(11)
 assert.ok(first.hp<=0)
 assert.equal(next.hp,500)
 step(12)
 assert.ok(next.hp<500)
}
console.log('Shadow blades retarget a nearby foe on kill')

{
 const lodge='nightlamp.lodge.v1'
 scores.set(lodge,'{}')
 boot();sim=env.window.test
 const j=sim.journey
 assert.equal(j.canChallenge(0),true)
 assert.equal(j.canChallenge(49),false)
 const dates=Array.from({length:50},(_,i)=>new Date(2026,0,1+i))
 assert.equal(new Set(dates.map(d=>j.today(d).stage)).size,50)
 for(const date of dates){
   const trial=j.today(date)
   assert.equal(trial.stage,j.today(date).stage)
   assert.ok(sim.chapters[trial.stage].hint)
 }
 for(let i=0;i<3;i++){
   sim.practiceFight(49);sim.start()
   sim.damage(99999,0,'cut')
   assert.equal(sim.data.mode,'won')
   assert.equal(sim.data.profile.trophies[49],0)
   assert.equal(sim.data.profile.travel.duels,0)
 }
 const rand=env.Math.random
 try{
   sim.practiceFight(0);sim.start()
   env.Math.random=()=>.35
   sim.bossPrize(0)
   assert.equal(sim.data.profile.trophies[0],1)
   sim.data.run.duel=false;sim.data.run.explore=true
   env.Math.random=()=>.60
   sim.bossPrize(0)
   assert.equal(sim.data.profile.trophies[0],2)
   env.Math.random=()=>.999
   sim.bossPrize(0)
   assert.equal(sim.data.profile.trophies[0],3)
   assert.equal(sim.bossPrize(0),'')
   sim.data.profile.trophies[0]=0
   env.Math.random=()=>.59
   sim.bossPrize(0)
   assert.equal(sim.data.profile.trophies[0],3)
 }finally{env.Math.random=rand}
}
for(const id of [18,25,26]){
 boot();sim=env.window.test;sim.practiceFight(id);sim.start()
 const {enemy:b,player:p}=sim.data
 if(id===18){
   sim.lockStrike(b,'SDDS');assert.ok(b.strike.setup)
   sim.lockStrike(b,'DDS');assert.ok(!b.strike.intercept)
   sim.lockStrike(b,'DS')
 }else{
   b.beats=0
   sim.lockStrike(b,'SSS');assert.equal(b.strike.finisher,false)
   sim.lockStrike(b,'SS');assert.equal(b.strike.finisher,false)
   sim.lockStrike(b,'S');assert.equal(b.strike.finisher,true)
 }
 assert.ok(b.strike.intercept)
 if(id===18){
   b.x=300;b.y=151;p.x=200;p.y=151;p.immune=0
   sim.lockStrike(b,'DS')
   step(Math.ceil(b.strike.wind*120)-5)
   sim.keys.add('KeyD');tap('Space');step(6)
   assert.ok(!b.strike&&b.opening>1.4)
   assert.equal(p.hp,6)
 }
}
console.log('Locked duels, shared trophy pity, daily rotation and new dodge windows passed')

{
 function spar(){
   boot();sim=env.window.test;sim.practiceFight(0);sim.start()
   sim.data.enemy.stun=8
   return sim.data.player
 }
 for(const hz of [30,60,120]){
   const frame=n=>step(n*120/hz)
   let p=spar()
   p.evade=.145
   sim.keys.add('KeyW');tap('Space');sim.keys.clear()
   frame(Math.ceil(hz*.15))
   assert.ok(p.dash&&Math.sin(p.heading)<-.99,'quick-release dodge heading '+hz)
   p=spar()
   p.evade=.42
   env.window.onkeydown({code:'Space',preventDefault:noop})
   frame(hz/2);env.window.onkeyup({code:'Space'})
   assert.equal(p.dash,0,'expired dodge never fires '+hz)
   p=spar()
   tap('Space');step(1);tap('KeyJ');step(21)
   assert.ok(p.swing,'short tap during dash '+hz)
   p=spar()
   p.evade=p.shot=.25
   sim.hurt(1,.35)
   frame(Math.round(.24*hz))
   tap('Space');step(6)
   assert.ok(p.stun&&!p.dash)
   step(10)
   assert.ok(p.dash&&!p.shot,'recover during stagger '+hz)
 }
 const p=spar()
 sim.shot({x:p.x-37,y:p.y},0,100,false)
 tap('KeyJ');step(9)
 assert.equal(p.parries,1,'tap turns to meet incoming rear projectile')
 assert.equal(p.hp,6)
 const q=spar()
 sim.keys.add('KeyJ');step(15);tap('KeyK');step(20)
 assert.equal(q.shots,1)
 assert.equal(q.combo,2)
}
console.log('Buffered dodge direction, stagger recovery, strike handoff and rear parry passed')

{
 function signature(id,rage=false,alternateSignature=false){
   boot();sim=env.window.test
   sim.practiceFight(id);sim.start()
   const {enemy:b,player:p}=sim.data
   Object.assign(b,{cd:0,cycle:id>=9?1:0,rage,judgement:true,alternateSignature})
   p.immune=8
   step(1)
   assert.equal(b.strike?.kind,'X',sim.chapters[id].boss)
   return {b,p,m:b.strike}
 }
 for(const rage of [false,true])for(const id of [20,22,35,36,38,39,42,49]){
   const {b,p,m}=signature(id,rage)
   p.immune=0
   assert.equal(m.order.length,3+Number(rage)+Number(id===49))
   for(let i=0;i<850&&b.strike===m;i++){
     sim.keys.clear()
     const {x,y}=m.beat.exit
     if(Math.abs(x-p.x)>1)sim.keys.add(x>p.x?'KeyD':'KeyA')
     if(Math.abs(y-p.y)>1)sim.keys.add(y>p.y?'KeyS':'KeyW')
     step(1)
   }
   assert.ok(!p.harmed&&b.opening>0,m.form)
   assert.ok(m.marks.length===m.order.length&&m.marks.every(o=>o.hit))
   const idle=signature(id,rage)
   idle.p.immune=0;step(140)
   assert.ok(idle.p.harmed,m.form)
   const dodge=signature(id,rage)
   dodge.p.immune=0
   step(Math.floor(dodge.m.beat.at*120)-3)
   sim.keys.add('Space');step(6)
   assert.ok(!dodge.p.harmed&&dodge.b.opening>1&&dodge.b.strike===null,m.form)
 }
 for(const rage of [false,true])for(const id of [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,18,19,20,22,23,24,27,30,32,34,35,39,40,41,45,46,47,48,49]){
   const {b,p,m}=signature(id,rage,true)
   step(66)
   assert.equal(m.target.x===p.x||m.form==='eclipse',true)
   if(m.landing){
     assert.ok(b.lift>12)
     const hp=b.hp
     sim.damage(50,0,'cut')
     assert.equal(b.hp,hp)
   }
   if(m.form==='trace'){
     assert.equal(m.marks.length,2)
     const x=m.marks[0].x;p.x+=48;step(19)
     assert.equal(m.marks[0].x,x)
     assert.equal(m.marks[2].x,p.x)
   }
   if(m.landing||m.form==='mirror'){
     for(let i=0;i<180&&!m.hit&&b.strike;i++)step(1)
     assert.ok(m.hit)
     assert.ok(Math.hypot(b.x-m.to.x,b.y-m.to.y)<1)
     assert.ok(!sim.wall(b.x,b.y,10))
   }
   for(let i=0;i<350&&b.strike;i++)step(1)
   assert.ok(!b.strike&&b.opening>0&&!b.lift)
   if(m.sequence)assert.ok(m.marks.every(o=>o.hit),m.form)
   if(m.form==='gate'||m.form==='eyes')assert.ok(m.marks.every(o=>o.hit))
 }
 for(const dodge of [false,true]){
   const {b,p,m}=signature(2)
   step(122);p.immune=0
   if(dodge){sim.keys.add('KeyD');tap('Space')}
   step(34)
   assert.equal(p.hp,dodge?6:4)
   assert.equal(b.lift,0)
   assert.equal(m.hit,true)
 }
 for(const id of [15,20,23,27])for(const action of ['cut','wait','escape']){
   const {p,b,m}=signature(id,true,true)
   assert.ok(m.bound&&m.focus&&!sim.wall(m.focus.x,m.focus.y,10),id)
   const hp=p.hp,focus=m.focus
   p.immune=0
   if(action==='cut'){
     sim.keys.add('KeyD')
     for(let i=0;i<75&&Math.hypot(p.x-focus.x,p.y-focus.y)>44;i++)step(1)
     sim.keys.clear()
     tap('KeyJ');step(12)
     assert.ok(!b.strike&&b.opening>.9&&!m.hit,id+' sword break')
     b.stun=3;step(260)
     assert.equal(p.hp,hp)
     assert.ok(!m.marks.some(o=>o.hit))
   }else{
     if(action==='escape'){
       sim.keys.add(id===23?'KeyD':'KeyS')
       const start=id===23?p.x:p.y
       for(let i=0;i<74&&Math.abs((id===23?p.x:p.y)-start)<(id===23?42:76);i++)step(1)
       sim.keys.clear()
     }
     for(let i=0;i<180&&m.age<m.wind&&b.strike;i++)step(1)
     assert.ok(m.hit)
     assert.equal(p.hp,hp-(action==='wait'?2:0),id+' '+action)
     if(id===15)assert.ok(Math.hypot(b.x-focus.x,b.y-focus.y)<1)
     step(105)
     assert.ok(m.marks[1].hit)
   }
 }
 for(const id of [11,16,22,34])for(const action of ['wait','cut','move','cancel']){
   const {b,p,m}=signature(id,true,true)
   assert.ok(m.rite&&m.orb)
   p.immune=0
   const hp=p.hp
   step(95)
   const orb=sim.data.bullets.find(o=>o.riteOrb===m)
   assert.ok(orb)
   if(action==='cancel'){
     b.strike=null;b.cd=2
     step(1)
     assert.ok(!sim.data.bullets.includes(orb))
     continue
   }
   if(action==='cut'){
     tap('KeyJ');step(18)
     assert.ok(orb.reflect&&!orb.riteOrb&&p.parries===1,id)
     assert.ok(b.opening>0&&!b.strike&&m.reflected===1)
   }else if(action==='move'){
     const o=m.marks[0]
     if(id===11){p.x+=27;p.y+=27}
     if(id===16)p.y+=69
     if(id===22){p.x=o.x;p.y=o.y}
     if(id===34){p.x+=40*Math.cos(o.h);p.y+=40*Math.sin(o.h)}
   }
   step(115)
   assert.equal(p.hp,hp-(action==='wait'?2:0),id+' '+action)
   if(action==='cut')assert.ok(!m.hit&&!m.marks.some(o=>o.hit))
   else{
     assert.ok(m.marks[0].hit&&!m.marks[1].hit)
     assert.ok(!m.cueText.includes('弹反'))
     step(86)
     assert.ok(m.marks[1].hit)
   }
 }
 for(const id of [12,18,45,48])for(const action of ['wait','cut','cue','dash']){
   const {b,p,m}=signature(id,true)
   assert.ok(m.swing)
   const {x,y,h,reach}=m.swing
   if(action==='cue'){
     for(let i=0;i<160&&!m.cue;i++)step(1)
   }else step(Math.floor(m.wind*120)-10)
   assert.ok(m.cue)
   p.x=x+Math.cos(h)*reach*.4;p.y=y+Math.sin(h)*reach*.4;p.immune=0
   const hp=p.hp
   const parrying=action==='cut'||action==='cue'
   if(parrying)tap('KeyJ')
   if(action==='dash')tap('Space')
   step(18)
   assert.equal(p.hp<hp,action==='wait',id+' '+action)
   assert.equal(p.parries,Number(parrying),id+' '+action)
   if(parrying)assert.ok(!b.strike&&b.opening>.9)
   else assert.equal(b.strike,m)
 }
 for(const [id,dx,loss] of [[40,0,0],[40,28,1],[35,0,1],[35,40,0]]){
   const {p,m}=signature(id,true,true)
   step(96)
   if(id===40)assert.ok(m.marks[0].lock)
   p.immune=0;p.x+=dx
   const hp=p.hp
   step(38)
   assert.equal(hp-p.hp,loss,m.form+' offset '+dx)
 }
 const {b,p,m}=signature(0)
 p.immune=0
 for(let i=0;i<310&&b.strike;i++){
   if(!p.swing&&!p.cd&&sim.data.bullets.some(o=>!o.good&&Math.hypot(o.x-p.x,o.y-p.y)<40))tap('KeyJ')
   step(1)
 }
 assert.ok(m.reflected>=2&&b.opening>1&&!b.strike)
}
console.log('Ordered chains and 36 boss signatures, two phases, walkable chains, perfect interrupts, locked landings, shadow trails and volley counters passed')
{
 boot();sim=env.window.test
 const rotation=Array.from({length:50},()=>new Set())
 for(let i=0;i<200;i++){
   const d=sim.journey.today(new Date(2026,0,1+i))
   rotation[d.stage].add(d.rule)
 }
 assert.ok(rotation.every(set=>set.size===4))
}
console.log('200-day rotation passed')
{
 boot();sim=env.window.test
 const shape=()=>{
   const {enemy:b}=sim.data
   const grid=[b.arena,b.venue?.type,b.size,b.max]
   for(let x=25;x<=455;x+=10)for(let y=65;y<245;y+=10)grid.push(sim.wall(x,y,7))
   return grid
 }
 for(let i=0;i<50;i++){
   sim.training.choose(i?'ArrowRight':'Tab')
   sim.training.choose('Enter')
   const arena=shape()
   sim.practiceFight(i);sim.start()
   assert.deepEqual(shape(),arena,'Duel and trial disagree at '+i)
 }
 for(const i of [1,2,13,19,24,30,32]){
   sim.practiceFight(i);sim.start()
   const {enemy:b,player:p}=sim.data
   p.immune=30
   Object.assign(b,{rage:true,cd:0,cycle:i>=9?1:0,judgement:true})
   step(1)
   const cast=b.strike
   assert.ok(cast?.landing&&cast.rays.length)
   const target={...cast.to}
   p.x=240;p.y=155
   for(let n=0;n<200&&!cast.hit;n++)step(1)
   assert.ok(cast.hit)
   assert.deepEqual({...cast.to},target)
   for(const ray of cast.rays)assert.ok(sim.data.bullets.some(o=>o.a===ray.h&&o.v===ray.v),'missing ray '+i)
 }
}
console.log('50 trial and duel arenas agree, second-phase attacks release the telegraphed rays')
{
 boot();sim=env.window.test
 for(const [id,c] of sim.chapters.entries())for(const x of [147,333])for(const y of [132,165]){
   sim.practiceFight(id);sim.start()
   const {enemy:b,player:p}=sim.data
   const label=c.boss+' shift from '+x+','+y
   Object.assign(p,{x,y,immune:4})
   sim.damage(Math.ceil(b.max/2),0,'cut')
   step(1)
   const dest={...b.dest}
   assert.ok(dest.x>=23&&dest.x<=457&&dest.y>=60&&dest.y<=243,label)
   assert.ok(!sim.wall(dest.x,dest.y,10),label)
   assert.equal(dest.x<240,x>240,label)
   // Crossing the centre during the tell must not retarget the teleport.
   p.x=480-x;p.y=297-y
   step(111)
   assert.ok(!b.shift&&!b.dest&&!sim.wall(b.x,b.y,10),label)
   assert.equal(b.x,dest.x,label)
   assert.equal(b.y,dest.y,label)
 }
}
console.log('50 bosses land clear of walls in all four shift quadrants')

{
 openCourtyard(0)
 const {mobs,player:p,run}=sim.data
 const [x,y]=run.trail.rooms[0].layout[0]
 for(const m of mobs)Object.assign(m,{stun:2,x:350,y:150})
 Object.assign(p,{x:x-23,y})
 Object.assign(mobs[0],{x:x+23,y})
 Object.assign(mobs[1],{x:p.x,y:y+52})
 assert.ok(!sim.wall(p.x,p.y,7)&&!sim.wall(mobs[1].x,mobs[1].y,7))
 assert.ok(Math.abs(sim.input().aim-Math.PI/2)<.001)
 const hp=mobs[1].hp
 tap('KeyJ');step(12)
 assert.ok(mobs[1].hp<hp)
}

// Real menu navigation and damage resolution. Skip only the long fight durations.
{
 const ledger='nightlamp.lodge.v1'
 scores.clear()
 scores.set(ledger,JSON.stringify({collection:['great','moon'],builds:[['great','moon']]}))
 scores.set('nightlamp.campaign.v1',snapshot)
 function towerMenu(){
   boot();sim=env.window.test
   for(const k of ['ArrowDown','Enter','ArrowDown','ArrowDown','ArrowDown','ArrowDown','Enter'])tap(k)
 }
 towerMenu()
 const prior=scores.get(slot)
 tap('Enter')
 for(let id=0;id<50;id++){
   if(id===1){
     assert.equal(sim.data.run.loot.worn.map(o=>o.kind).join(),'great,moon')
     sim.hurt(20)
     assert.equal(sim.data.mode,'lost')
     tap('Enter')
     assert.equal(sim.data.run.retries,1)
     assert.equal(sim.data.run.loot.worn.map(o=>o.kind).join(),'great,moon')
   }
   if(id===2||id===20||id===49){
     const worn=sim.data.run.loot.worn.map(o=>o.kind).join()
     towerMenu()
     tap('Enter')
     assert.equal(sim.data.run.loot.worn.map(o=>o.kind).join(),worn)
   }
   const {run,player:p,enemy:b,profile}=sim.data
   assert.ok(run.tower&&b.arena)
   assert.equal(p.max,6-Math.floor(id/10))
   assert.equal(run.tower.floor,id+1)
   assert.equal(run.chapterId,id)
   assert.equal(b.formArt.id,id)
   assert.equal(sim.data.mode,'play')
   assert.equal(p.hp,p.max)
   assert.equal(b.hp,b.max)
   step(2)
   if(id===0){sim.damage(b.max*.81,0,'cut');step(120)}
   sim.damage(999999,0,'cut')
   assert.equal(sim.data.mode,'won')
   assert.equal(profile.tower.highest,id+1)
   assert.equal(profile.dust,(id+1)*2+5*Math.floor((id+1)/10))
   assert.equal(profile.tower.flawless.length,id+1)
   if((id+1)%10===0)assert.match(run.award,/青灯/)
   assert.equal(scores.get(slot),prior)
   assert.equal(profile.travel.wins,0)
   assert.equal(profile.travel.duels,0)
   assert.ok(!profile.trophies.some(Boolean))
   if(id<49)tap('Enter')
 }
 const final=JSON.parse(scores.get(ledger)).tower
 assert.equal(final.next,null)
 assert.ok(final.best>0)
 tap('Enter')
 assert.equal(sim.data.run.chapterId,0)
 assert.equal(sim.data.run.loot.worn.map(o=>o.kind).join(),'great,moon')
 assert.equal(sim.data.profile.tower.highest,50)
 assert.equal(sim.data.profile.tower.best,final.best)
 assert.equal(sim.data.profile.dust,125)
 sim.damage(999999,0,'cut')
 assert.equal(sim.data.profile.dust,125,'replaying cannot duplicate rewards')
 tap('Enter')
 tap('Escape');tap('KeyR')
 assert.equal(sim.data.mode,'ready')
 const raw=JSON.parse(scores.get(ledger))
 raw.tower.next.id=99
 scores.set(ledger,JSON.stringify(raw))
 towerMenu()
 assert.equal(sim.data.profile.tower.next,null)
 assert.equal(sim.data.profile.tower.highest,50)
}
console.log('Tower progression, restart, defeat, permanent builds and campaign isolation passed')
{
 const ledger='nightlamp.lodge.v1'
 const open=()=>{
   boot();sim=env.window.test
   for(const k of ['ArrowDown','Enter','ArrowUp','Enter'])tap(k)
   assert.equal(sim.menuData().page,'tower')
 }
 scores.clear()
 scores.set(ledger,JSON.stringify({collection:['great','moon'],builds:[[],['great','moon']]}))
 open()
 tap('ArrowRight');tap('Enter')
 assert.equal(sim.data.run.loot.worn.map(o=>o.kind).join(),'great,moon')
 sim.hurt(1)
 sim.damage(99999,0,'cut')
 assert.equal(sim.data.profile.dust,1)
 assert.equal(sim.data.profile.tower.flawless.length,0)
 tap('KeyR')
 assert.equal(sim.menuData().floor,2)
 tap('ArrowDown');tap('Enter')
 assert.ok(sim.menuData().again)
 tap('Escape')
 assert.equal(sim.menuData().floor,2)
 tap('ArrowDown');tap('Enter');tap('ArrowDown');tap('Enter')
 assert.equal(sim.data.run.chapterId,0)
 sim.damage(99999,0,'cut')
 assert.equal(sim.data.profile.dust,2,'flawless can be earned later')
 assert.equal(sim.data.profile.tower.flawless.join(), '0')
 open()
 assert.equal(sim.menuData().floor,2)
 tap('Enter')
 const {enemy:b,player:p,profile}=sim.data
 p.immune=40
 sim.damage(Math.ceil(b.max/2),0,'cut')
 for(let i=0;i<1000&&!b.fury?.trial;i++)step(1)
 assert.ok(b.fury?.trial)
 step(1200)
 assert.equal(sim.data.mode,'lost')
 assert.equal(profile.tower.next.retries,1)
 const snapshot=JSON.stringify([...scores])
 tap('KeyT')
 assert.ok(sim.data.run.training.replay.attempt.tower)
 step(1200)
 assert.equal(sim.data.mode,'lost')
 tap('KeyR')
 assert.equal(JSON.stringify([...scores]),snapshot)
 tap('KeyT')
 assert.ok(sim.data.run.tower)
 assert.equal(sim.data.run.chapterId,1)
 assert.equal(sim.data.run.retries,1)
 assert.equal(sim.data.profile.dust,2)
 assert.equal(JSON.stringify([...scores]),snapshot)
}
console.log('Tower build switching, confirmation, flawless replay and isolated domain drills passed')
// Repositioning must leave the boss on walkable ground in every quadrant.
{
 boot();sim=env.window.test
 for(let id=0;id<sim.chapters.length;id++)for(const x of [140,340])for(const y of [120,170]){
   sim.practiceFight(id);sim.start()
   const {player:p,enemy:b}=sim.data
   Object.assign(p,{x,y,immune:5})
   sim.damage(Math.ceil(b.max/2),0,'cut')
   step(1)
   const dest=b.dest
   assert.ok(dest&&!sim.wall(dest.x,dest.y,10),sim.chapters[id].name)
   step(56)
   assert.equal(b.x,dest.x);assert.equal(b.y,dest.y)
 }
}
console.log('200 phase changes match the telegraph and avoid arena obstacles')
{
 for(const id of [0,5,47]){
   sim.practiceFight(id);sim.start()
   const {enemy:b}=sim.data
   const beyondArena=(x,y,r)=>b.venue?b.venue.outside(x,y,r):
     b.arena?x<13+r||x>467-r||y<50+r||y>253-r:x<32+r||x>448-r||y<64+r||y>239-r
   const app=env.window.createApparitions({sound:noop,wall:sim.wall,beyondArena})
   for(let x=40;x<=440;x+=10)for(let y=72;y<=232;y+=10){
     if(sim.wall(x,y,7))continue
     app.begin(b,{x,y},sim.chapters[id].boss)
     const m=b.strike
     for(const o of m.marks){
       const d=Math.hypot(x-o.x,y-o.y)
       assert.ok(o.at+(d-10)/m.speed<m.end)
       for(let i=10;i<d-8;i+=2)assert.ok(!sim.wall(o.x+i*Math.cos(o.h),o.y+i*Math.sin(o.h),2))
     }
   }
 }
 sim.practiceFight(0);sim.start()
 const {enemy:b,player:p}=sim.data
 b.cd=0;step(1)
 const cast=b.strike
 const hostile=sim.shot({x:210,y:100},0,0,false);hostile.omen=cast
 const other=sim.shot({x:210,y:110},0,0,false)
 sim.damage(Math.ceil(b.max/2),0,'cut')
 for(let i=0;i<2;i++)sim.shot({x:p.x+35,y:p.y},Math.PI,128,false).omen=cast
 Object.assign(p,{swing:.45,swingTime:.32,angle:0,combo:3,reflections:0,connected:new Set()})
 step(1)
 assert.equal(cast.reflected,2)
 assert.ok(!sim.data.bullets.includes(hostile)&&sim.data.bullets.includes(other))
 assert.ok(b.opening>1)
 // Remove the reflected shots to test the transition even if both miss.
 sim.data.bullets.length=0;step(146)
 assert.ok(b.rage&&b.shift>0)
}
console.log('Clear apparition lanes, counter cleanup and interrupted phase transition passed')
{
 function hits(index,points){
   const art=env.window.createBossArms()
   const foes=points.map(([x,y])=>({x,y,hp:500,damage:0,hits:0}))
   art.cast(index,{x:0,y:0},foes[0],{x:-60,y:0})
   for(let i=0;i<120;i++)art.update(1/120,{
     targets:()=>foes,hit:(m,n)=>{m.damage+=n;m.hits++},spark:noop,sound:noop
   })
   for(const m of foes)assert.ok(m.hits<=3)
   return foes.map(m=>m.damage)
 }
 for(const id of [4,13,21]){
   const [core,edge]=hits(id,[[0,0],[105,0]])
   assert.ok(edge>0&&core>edge)
 }
 assert.ok(hits(12,[[50,0],[-48,58]])[1]>0)
 assert.ok(hits(22,[[80,0],[80,96]])[1]>0)
 assert.ok(hits(38,[[60,0],[103,104]])[1]>0)
}
console.log('Ring falloff, rear sweep, lateral finishers and hit limits passed')

{
 const rngBefore=seed
 let depth=0,ops=0
 const ctx=new Proxy({
   globalAlpha:1,save(){depth++},restore(){assert.ok(--depth>=0)},
   createRadialGradient(){return {addColorStop:noop}},
   createLinearGradient(){return {addColorStop:noop}}
 },{get(o,key){
   return o[key]??((...args)=>{
     ops++
     for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),key)
   })
 }})
 for(let id=0;id<50;id++){
   const art=env.window.createBossArms(),start=ops
   art.cast(id,{x:134,y:151,angle:0},{x:300,y:151},{x:60,y:192})
   for(let j=0;j<27;j++){
     art.update(1/30,{targets:()=>[],sound:noop,spark:noop})
     art.draw(ctx)
     assert.equal(depth,0)
   }
   assert.ok(ops>start,id+' missing effect')
   const actor={x:134,y:151,angle:.3,formArt:{id}},build={h:1.4,radius:22}
   const paint=()=>env.window.bossAspects.armament(ctx,actor,build,env.window.bossArms[id],.6)
   const idle=ops
   paint()
   assert.equal(ops,idle,'idle boss should not carry a duplicate weapon')
   for(const art of ['冲锋','横扫','散射']){
     actor.art=art
     for(const wind of [.8,0]){
       const before=ops
       actor.wind=wind;actor.swing=wind?0:.7
       paint()
       assert.ok(ops>before,id+' '+art)
       assert.equal(depth,0)
     }
   }
 }
 assert.equal(seed,rngBefore)
}
console.log('All 50 weapon effects draw with balanced canvas state and independent RNG')

{
 const pose=env.window.cutPose
 for(const combo of [1,2,3])for(const angle of [0,Math.PI,-Math.PI/2,Math.PI/2]){
   const a={x:190,y:149,kind:'hero',combo,angle,swing:0}
   assert.equal(pose(a),null)
   const dir=Math.cos(angle)<-.01?-1:1
   for(let i=1;i<=100;i++){
     a.swing=i/100
     const p=pose(a)
     assert.ok(Math.abs(p.handX*dir-8*Math.cos(p.d))<=.51)
     assert.ok(Math.abs(p.handY+10-8*Math.sin(p.d))<=.51)
     if(a.swing<.14)assert.equal(p.span,0)
     assert.ok(p.span>=0&&p.span<=3.9)
     assert.equal(p.sign,dir*(combo===2?-1:1))
   }
   a.great=true
   assert.equal(pose(a),null)
 }
}
console.log('Three cut poses, mirrored grips, windup and great blade isolation passed')

{
 boot();sim=env.window.test
 sim.training.choose('Digit5');sim.training.choose('Enter')
 const {mobs,kit,run}=sim.data
 const m=mobs[0]
 Object.assign(m,{guard:3,hp:120,max:120,angle:Math.PI,wind:0})
 sim.damage(10,0,'cut',m)
 assert.ok(m.reaction.blocked&&m.guard===2)
 sim.damage(10,0,'finisher',m)
 assert.ok(!m.guard&&m.reaction.heavy&&!m.reaction.blocked)
 const ctx=canvasContext(),before=seed,xy=[m.x,m.y]
 m.hit=.72
 env.window.drawRecoil(ctx,m,0)
 assert.deepEqual([m.x,m.y],xy)
 assert.equal(seed,before)
 const original=env.window.drawFoe,seen=[]
 env.window.drawFoe=(g,a,t)=>{seen.push(a.role);original(g,a,t)}
 sim.damage(500,0,'finisher',m)
 assert.equal(run.training.kills,1)
 assert.ok(!sim.data.mobs.includes(m))
 kit.rush.draw(ctx)
 assert.ok(seen.includes(m.role))
 for(const role of ['h','m','w','b',undefined]){
   const rush=env.window.createKillRush()
   const victim={role,stage:0,angle:1.3}
   rush.add(122,135,.2,2,false,null,victim,.2)
   victim.role='changed'
   const rng=seed
   for(let i=0;i<10;i++){
     rush.update(.03)
     rush.draw(ctx)
   }
   assert.equal(seed,rng)
   assert.ok(seen.includes(role)&&!seen.includes('changed'))
   seen.length=0
   rush.update(.05);rush.draw(ctx)
   assert.equal(seen.length,0)
 }
 env.window.drawFoe=original
}
console.log('Guard, directional recoil, death snapshots, cleanup and kill accounting passed')
{
 const art=env.window.spiritArt
 assert.equal(art.forms.length,50)
 assert.equal(new Set(art.forms.map(f=>f.title)).size,50)
 const ctx=canvasContext()
 for(const f of art.forms){
   sim.practiceFight(f.id)
   sim.start()
   const {enemy:b}=sim.data
   assert.equal(b.formArt,f)
   assert.match(f.color,/^#[0-9a-f]{6}$/i)
   assert.ok(f.end.length&&f.sigil)
   const state=seed
   const a={...b,x:0,y:20,artTime:1,rage:true,depart:{x:90,y:90},dest:{x:350,y:162}}
   for(const shift of [.8,.42,.1]){
     a.shift=shift
     art.regalia(ctx,a,1)
     art.shift(ctx,a)
   }
   for(const age of [.04,.75,1.62])art.release(ctx,a,age)
   art.trail(ctx,f,20,32,.6,1)
   assert.equal(seed,state)
 }
}
console.log('50 spirit forms, phase effects, projectile tails and release tableaux passed')
{
 scores.delete('nightlamp.lodge.v1')
 scores.delete('nightlamp.noIntro')
 boot();sim=env.window.test
 tap('Enter')
 const map=sim.journey
 map.pointer(375,15) // Expand the first-case map to exercise the full duel bar.
 map.pointer(185,250)
 assert.equal(sim.data.mode,'journey')
 map.scroll(99999)
 map.pointer(240,250)
 assert.equal(map.offset,0)
 map.pointer(100,250)
 assert.ok(sim.data.run.duel)
 assert.equal(sim.data.mode,'intro')
 sim.start()
 sim.practiceFight(0)
 assert.equal(sim.data.mode,'play')
 sim.practiceFight(1)
 assert.equal(sim.data.mode,'intro')
}
console.log('Visible duels, frontier return and per-boss intro replay passed')
{
 const freshMap=()=>{
   scores.clear();boot(false,false);sim=env.window.test;tap('Enter')
   return sim.journey
 }
 scores.set('nightlamp.campaign.v1',snapshot)
 boot(false,false);sim=env.window.test
 tap('Digit1');tap('KeyJ');tap('KeyK')
 assert.equal(sim.data.mode,'ready')
 tap('ArrowDown');tap('Enter')
 assert.equal(sim.menuData().rows.map(r=>r[1]).join(','),'practice,daily,medals,records,tower')
 assert.equal(scores.get('nightlamp.campaign.v1'),snapshot)
 const gestureMap=freshMap()
 const [gx,gy]=env.window.atlasPoint(0)
 gestureMap.press(gx,gy,1)
 gestureMap.moveMap(gx+1,1,gy+30)
 gestureMap.moveMap(gx,1,gy)
 gestureMap.release(1,false)
 assert.equal(sim.data.mode,'journey','vertical drag must not enter a case')
 gestureMap.scroll(9999)
 tap('Enter')
 assert.equal(gestureMap.offset,0)
 assert.equal(sim.data.mode,'journey','locate offscreen case before entering')
 tap('Enter')
 assert.equal(sim.data.mode,'casefile')
 scores.clear();boot(false,false);sim=env.window.test
 tap('ArrowUp');tap('Enter')
 env.window.paintMenu(canvasContext(),0,sim.menuData())
 assert.equal(env.window.menuAction(190,118,'settings'),'shake')
 assert.equal(env.window.menuAction(190,118,'home'),undefined)
 tap('ArrowUp');tap('Enter');tap('Escape')
 assert.equal(sim.menuData().rows[sim.menuData().focus][1],'help')
 const full=freshMap()
 full.pointer(100,250)
 assert.equal(sim.data.mode,'journey','hidden duel bar must not steal touches')
 full.pointer(375,15);full.pointer(100,250)
 assert.ok(sim.data.run.duel)
 freshMap();tap('KeyF')
 assert.equal(sim.data.mode,'casefile')
 freshMap().pointer(380,250)
 assert.equal(sim.data.run.casePage,-1)
 tap('Enter');tap('Enter')
 assert.ok(sim.data.run.explore&&sim.data.mobs.length)
 hud.getBoundingClientRect=()=>({left:0,top:0,width:480,height:270})
 hud.setPointerCapture=noop
 const touchAt=(x,y)=>hud.onpointerdown({preventDefault:noop,pointerType:'touch',pointerId:88,clientX:x,clientY:y})
 touchAt(380,50)
 assert.equal(sim.data.mode,'play')
 while(sim.data.mobs.length)sim.damage(999,0,'cut',sim.data.mobs[0])
 const drop=sim.data.run.trail.rooms[0].drops.find(o=>o.slot)
 assert.ok(drop)
 Object.assign(sim.data.player,{x:drop.x,y:drop.y})
 tap('KeyF')
 assert.ok(sim.data.profile.collection.includes(drop.kind))
 assert.ok(sim.data.run.lesson.text.includes(drop.name))
 assert.equal(sim.planner.current().length,0)
 touchAt(380,50);assert.equal(sim.data.mode,'pause');tap('Escape')
 sim.enterRoom(6);sim.start();clearCaseBoss()
 assert.equal(sim.data.mode,'won')
 touchAt(240,171)
 assert.equal(sim.data.mode,'loadout')
 assert.equal(sim.planner.current().length,0,'preview must not write the build')
 if(drop.slot==='副武器')tap('ArrowRight')
 tap('Enter');tap('Enter')
 assert.ok(sim.planner.current().includes(drop.kind))
 tap('Escape');assert.equal(sim.data.mode,'journey')
 boot(false,false);sim=env.window.test;tap('Enter')
 sim.journey.battle(1);tap('Enter')
 assert.equal(sim.data.run.chapterId,1)
 assert.ok(sim.data.run.loot.worn.some(o=>o.kind===drop.kind))
}
console.log('First investigation, map controls, permanent equipment pickup and next-case equipment passed')
{
 openCourtyard(0)
 const {run,player:p}=sim.data,a=run.trail
 for(const kind of ['fork','mirror','arc','echo','wave','edge','trail','vortex','orbit','soul']){
   const spirit=env.window.spiritBuffs.spirits.find(o=>o.effect===kind)
   a.rooms[0].drops.push({...spirit,x:p.x,y:p.y})
   sim.claimTreasure()
 }
 assert.equal(a.powers.size,10)
 assert.equal(run.loot.worn.length,0)
 for(const m of sim.data.mobs)Object.assign(m,{x:p.x+100,y:p.y,stun:4,hp:1000,guard:0})
 p.shots=2
 tap('KeyK');step(1)
 assert.equal(sim.data.bullets.filter(b=>b.spirit==='弹雨符').length,2)
 assert.ok(sim.data.mobs.some(m=>m.hp<1000))
 sim.parry();sim.parry()
 assert.equal(sim.data.bullets.filter(b=>b.spirit==='返魂镜').length,5)
 const roomFX=sim.data.kit.spirits
 sim.enterRoom(1)
 assert.notEqual(sim.data.kit.spirits,roomFX)
 assert.equal(a.powers.size,10)
 assert.equal(sim.data.bullets.length,0)
 Object.assign(p,{hp:1,immune:0,wards:0,shield:false})
 sim.hurt();tap('Enter')
 assert.equal(sim.data.run.trail.powers.size,0)
}
console.log('Spirit shots, parry cooldown, room boundaries and retry isolation passed')

{
 const {player:p,run}=sim.data
 const crowd=Array.from({length:9},(_,i)=>({x:150+i*10,y:130}))
 for(const m of crowd)sim.pop(m,12,'white')
 sim.pop(crowd[8],28,'gold',false,true)
 sim.pop(crowd[8],13,'white')
 assert.equal(sim.floats.filter(n=>n.target).length,5)
 assert.ok(sim.floats.some(n=>n.target===crowd[8]&&n.label===41&&n.heavy))
 p.x=sim.camera()+240
 p.y=sim.cameraY()+234
 const box=sim.lootBounds()
 assert.ok(box.y+box.h<100)
 const o={...env.window.spiritBuffs.spirits[3],x:p.x,y:p.y}
 run.trail.rooms[0].drops.unshift(o)
 hud.onpointerdown({preventDefault:noop,pointerType:'touch',pointerId:99,clientX:box.x+box.w-20,clientY:box.y+12})
 assert.equal(run.trail.levels.get('orbit'),1)
 assert.ok(run.receipt.label.includes('鬼手'))
}
console.log('Damage priority, merged heavy hits and raised pickup touch targets passed')

{
 boot();sim=env.window.test
 for(let id=0;id<50;id++){
   sim.practiceFight(id);sim.start()
   const {enemy,player}=sim.data
   player.immune=90
   for(let i=0;i<23*120&&!enemy.fury?.pose;i++)step(1)
   assert.ok(enemy.fury?.pose,'signature rotation '+id)
   sim.damage(Math.ceil(enemy.max*.55),0,'cut')
   for(let i=0;i<19*120&&!enemy.fury?.domain;i++)step(1)
   const ghost=enemy.fury
   assert.ok(ghost?.domain,'domain rotation '+id)
   for(let j=0;j<720&&!ghost.trial;j++)step(1)
   const q=ghost.trial
   assert.ok(q,'verdict '+id)
   const demo=require('./boss-show.cjs').demonstrateLaw
   for(let j=0;j<3600&&enemy.fury&&!q.failed;j++)sim.domainStep(1/120,demo(q,player,enemy))
   assert.ok(q.done&&enemy.opening>1,'law '+id+' '+q.reason)
   assert.ok(!enemy.strike&&!enemy.fury)
   step(120)
   assert.ok(enemy.opening>0&&!enemy.strike&&!enemy.fury)
   step(74)
   assert.equal(enemy.signaturePhase,2,'missing phase art '+id)
   assert.ok(enemy.strike?.kind==='X'||enemy.fury?.marks?.length,'missing locked follow-up '+id)
 }
 for(const safe of [false,true]){
   sim.practiceFight(0);sim.start()
   const {enemy,player,run}=sim.data
   player.immune=60;player.shield=true;player.wards=3
   enemy.rage=true
   enemy.domain=env.window.createGhostDomain(enemy.formArt)
   enemy.fury=enemy.domain.unleash(enemy,player,()=>false,sim.wall)
   for(let j=0;j<720&&!enemy.fury.trial;j++)step(1)
   if(safe)run.training={safe:true}
   const hp=player.hp
   for(let j=0;j<600&&enemy.fury;j++)sim.domainStep(1/120,{x:0,y:0})
   assert.equal(player.hp,safe?hp:0)
   assert.equal(sim.data.mode,safe?'play':'lost')
   if(!safe)assert.match(run.deathTip,/鬼蜮必死/)
 }
 console.log('All 50 live boss rotations, transitions, domain verdicts and punishment windows passed')
}

{
 for(const touch of [false,true]){
   openCourtyard(0);sim.enterRoom(6)
   const {enemy:b,player:p,run}=sim.data
   sim.damage(99999,0,'cut')
   assert.ok(b.taboo&&!b.rage&&!b.shift)
   obeyTaboo()
   assert.ok(b.opening>1&&!b.rage)
   const hp=b.hp
   sim.damage(4,0,'cut')
   assert.ok(b.hp<hp&&!b.rage)
   step(100);assert.ok(!b.rage)
   step(60);assert.ok(b.rage&&b.shift>0)
   p.immune=90
   for(let i=0;i<2400&&!b.fury?.trial;i++)step(1)
   assert.ok(b.fury?.trial)
   const x=p.x,y=p.y,angle=p.angle
   for(let i=0;i<1200&&b.fury;i++)sim.domainStep(1/120,{x:0,y:0})
   assert.ok(run.tabooDeath?.domain)
   assert.equal(sim.data.mode,'lost')
   const saved=JSON.stringify([...scores])
   if(touch){
     hud.getBoundingClientRect=()=>({left:0,top:0,width:480,height:270})
     hud.onpointerdown({preventDefault:noop,pointerType:'touch',pointerId:99,clientX:240,clientY:171})
   }else tap('KeyT')
   assert.ok(sim.data.run.training?.replay?.domain)
   assert.equal(sim.data.player.x,x);assert.equal(sim.data.player.y,y);assert.equal(sim.data.player.angle,angle)
   step(1200);assert.equal(sim.data.mode,'lost')
   tap('KeyR')
   const {enemy,player}=sim.data,q=enemy.fury.trial
   const demo=require('./boss-show.cjs').demonstrateLaw
   for(let i=0;i<1800&&enemy.fury;i++)sim.domainStep(1/120,demo(q,player,enemy))
   assert.equal(sim.data.mode,'won')
   assert.equal(JSON.stringify([...scores]),saved)
   tap(touch?'KeyB':'KeyT')
   assert.equal(sim.data.mode,touch?'journey':'play')
   if(!touch)assert.equal(sim.data.run.trail.room,0)
 }
 console.log('Separated half-health taboo, domain failure drill, retry and save isolation passed')
}

{
 boot();sim=env.window.test
 for(const id of [0,11,35,39,49]){
   sim.practiceFight(id);sim.start()
   const {enemy:b,player:p}=sim.data
   p.immune=30
   sim.damage(Math.ceil(b.max/2),0,'cut')
   step(115)
   assert.ok(b.fury?.domain&&!b.fury.reprise)
   const hp=b.hp
   for(let i=0;i<12;i++)sim.damage(1,0,'relic')
   assert.equal(b.hp,hp-12)
   assert.ok(b.poise>0&&b.poise<1,'clustered procs')
   b.poise=b.limit-.1
   sim.damage(1,0,'cut')
   assert.ok(!b.fury&&b.reprise&&b.stun>0)
   assert.equal(p.breaks,1)
   step(90);assert.ok(!b.fury)
   step(20);assert.ok(b.fury?.reprise&&b.fury.domain)
   const before=b.hp
   for(const type of ['cut','cut','finisher','relic'])sim.damage(1,0,type)
   assert.equal(b.hp,before-4)
   assert.ok(b.fury.reprise&&!b.stun&&b.poise===b.limit)
   if(id===49){
     sim.damage(99999,0,'cut')
     assert.equal(sim.data.mode,'won')
     continue
   }
   step(162)
   const q=b.fury.trial
   assert.ok(q)
   const demo=require('./boss-show.cjs').demonstrateLaw
   for(let j=0;j<3600&&b.fury&&!q.failed;j++)sim.domainStep(1/120,demo(q,p,b))
   assert.ok(q.done&&b.opening>2&&p.breaks===2)
   const duration=b.opening,hpBefore=b.hp
   assert.equal(sim.data.kit.verdictPower,108)
   for(let i=0;i<20;i++)sim.damage(1,0,'cut')
   assert.equal(sim.data.kit.verdict,0)
   assert.equal(hpBefore-b.hp,Math.round(109*1.25)+19)
   assert.equal(b.opening,duration)
   assert.equal(b.poise,0)
   step(268)
   assert.equal(b.signaturePhase,2)
 }
 console.log('Interruptible domain, charged reprise, full damage, kill and follow-up passed')
}

{
 boot();sim=env.window.test
 for(let id=0;id<50;id++){
   sim.practiceFight(id);sim.start()
   const {shrine,stage,run}=sim.data
   assert.ok(!sim.wall(shrine.x,shrine.y,12),'lamp intersects cover in case '+(id+1))
   const map=env.window.createDungeon(stage,run.realm?.design?.walls||sim.chapters[stage].walls,run.realm)
   for(const r of map.rooms)if(r.floor)for(const [d,n] of Object.entries(r.doors)){
     const f=map.rooms[n].floor
     if(!f)continue
     const [dx,dy,back]=map.dirs[d],[x,y]=f.exits[back]
     for(const side of [-1,0,1]){
       const X=x+dx*10+dy*54*side,Y=y+dy*10+dx*30*side
       assert.ok(!f.outside(X,Y,7),'door edge '+r.name+' '+d)
     }
   }
 }
 sim.practiceFight(0);sim.start()
 sim.spawnPack('s',1)
 const {mobs,player:p,bullets}=sim.data,a=mobs[0]
 assert.equal(a.role,'s')
 Object.assign(a,{x:160,y:151,cd:0,stun:0})
 Object.assign(p,{x:300,y:151})
 sim.patrol(1/120)
 assert.ok(a.wind)
 p.y=205
 for(let i=0;i<96;i++)sim.patrol(1/120)
 assert.equal(bullets.length,0)
 for(let i=0;i<6;i++)sim.patrol(1/120)
 assert.equal(bullets.length,1)
 assert.ok(bullets[0].archer&&!bullets[0].good)
 assert.equal(bullets[0].a,0)
 assert.ok(a.cd>1)
}
console.log('50 arena lamps, room entry margins and locked archer shot passed')
