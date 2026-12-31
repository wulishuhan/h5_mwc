// Runs inside the game closure in the developer build only.
;(()=>{
const $=id=>document.getElementById(id)
const ui={boss:'首领',item:'道具',combo:'组合技',buff:'灵符'}
const cases=window.caseIndex
const pad=n=>String(n).padStart(2,'0')
const items=Object.keys(relicData).filter(id=>!id.startsWith('seal'))
const trigger={cut:'第三刀',second:'第二刀',shot:'第三发',volley:'第三发',dash:'闪避',parry:'弹反'}
const actionFor=id=>{
 if(id.startsWith('boss'))return window.bossArms[+id.slice(4)].trigger
 if(['storm','star','lotus','nova','split','bow','rifle','crossbow'].includes(id))return 'shot'
 if(['spear','thorn','comet','wisp'].includes(id))return 'dash'
 if(['vortex','rune'].includes(id))return 'parry'
 return id==='mirror'?'second':'cut'
}
const support=['echo','magnet','blood','ember','frost']
const catalog={
 boss:cases.map(({id,boss,name,weapon,title},i)=>({id:i,name:boss,sub:'第 '+pad(i+1)+' 关 · '+name,group:'第 '+(10*Math.floor(i/10)+1)+'–'+(10*Math.floor(i/10)+10)+' 关',extra:[weapon,title,window.domainLaws.laws[i].name,window.caseTaboos[i].name,window.bossAspects.rows[i].name].join(' ')})),
 item:items.map(id=>({id,name:relicData[id][0],sub:id.startsWith('boss')?cases[+id.slice(4)].boss+' · 收容物':lootSlot(id)+' · '+quality(id),group:id.startsWith('boss')?'收容物':lootSlot(id),extra:relicData[id][1],icon:id})),
 combo:recipes.map(([a,b,name,desc,act],id)=>({id,name,sub:relicData[a][0]+' + '+relicData[b][0],group:act==='haunt'?'收容物组合':'常规组合',extra:desc,icon:a})),
 buff:buffs.spirits.map(o=>({id:o.kind,name:o.name,sub:'进化 · '+buffs.label(o,3),group:'灵符',extra:o.desc,glyph:o.glyph}))
}
const node=(tag,label,cls)=>{
 const n=document.createElement(tag)
 if(label!=null)n.textContent=label
 if(cls)n.className=cls
 return n
}
function button(parent,label,fn,active){
 const el=node('button',label)
 el.onclick=fn
 if(active!=null)el.setAttribute('aria-pressed',String(active))
 parent.append(el)
 return el
}
let tab='boss',entry,visible=[],part=0,paused=false,elapsed=0,end=0,done=0,carry=0,frames=0,action,group=[],focus='',dead=false
const modes=['法器','二阶法器','招牌技','二阶招牌','变身','鬼蜮','破法','绝招','禁忌','退场','鬼蜮招式','半血弹幕','连招','房间禁忌']
const icons=new Map()
function thumb(o){
 if(o.glyph)return node('span',o.glyph,'glyph')
 const key=o.icon||'case'+o.id
 if(!icons.has(key)){
   const el=node('canvas');el.width=el.height=48
   const c=el.getContext('2d')
   c.imageSmoothingEnabled=false
   if(o.icon){
     c.translate(24,23);c.scale(1.35,1.35);window.drawDrop(c,0,13,o.icon,0,1,false)
   }else{
     c.translate(24,24)
     window.bossAspects.token(c,o.id,window.bossArms[o.id].color,.7,.2)
   }
   icons.set(key,el)
 }
 const out=node('canvas');out.width=out.height=48
 out.getContext('2d').drawImage(icons.get(key),0,0)
 return out
}
function list(){
 const keyword=$('query').value.trim().toLowerCase(),filter=$('filter').value
 visible=catalog[tab].filter(o=>(!filter||o.group===filter)&&[o.name,o.sub,o.extra,tab==='boss'?o.id+1:o.id].join(' ').toLowerCase().includes(keyword))
 $('count').textContent=visible.length+' / '+catalog[tab].length
 $('entries').replaceChildren()
 for(const o of visible){
   const b=button($('entries'),'',()=>select(o),o===entry)
   const label=node('span',o.name)
   label.append(node('small',o.sub));b.append(thumb(o),label)
 }
 if(!visible.length)$('entries').append(node('p','没有匹配项，请换一个关键词。'))
 for(const id of ['prev','next'])$(id).disabled=!visible.length
}
function go(type,id,which=0){
 tab=type
 $('sections').replaceChildren()
 for(const [k,v] of Object.entries(ui))button($('sections'),v,()=>go(k),tab===k)
 $('filter').replaceChildren(new Option('全部'+ui[tab],''))
 for(const v of new Set(catalog[tab].map(o=>o.group)))$('filter').add(new Option(v,v))
 $('filter').hidden=tab==='buff'
 $('query').value=''
 select(catalog[tab].find(o=>String(o.id)===String(id))||catalog[tab][0],which)
}
function select(o,which=0){
 entry=o
 const labels=tab==='boss'?modes:tab==='buff'?['一重','二重','三重 · 进化']:tab==='item'&&o.id==='fan'?['双刃夹击','弹反飞刃']:['效果演示']
 part=labels[which]?Number(which):0
 $('modes').replaceChildren()
 labels.forEach((v,i)=>button($('modes'),v,()=>select(o,i),part===i))
 $('title').textContent=o.name
 $('path').textContent=ui[tab]+'　/　'+o.sub
 list()
 const selected=$('entries').querySelector('[aria-pressed=true]')
 if(selected){
   const box=$('entries'),r=selected.getBoundingClientRect(),b=box.getBoundingClientRect()
   if(r.top<b.top||r.bottom>b.bottom)box.scrollTop+=r.top-b.top-(b.height-r.height)/2
   if(r.left<b.left||r.right>b.right)box.scrollLeft+=r.left-b.left-(b.width-r.width)/2
 }
 try{history.replaceState(null,'','#'+[tab,o.id,part].join('/'))}catch{}
 $('info').replaceChildren()
 paused=false
 restart()
 details()
 paint(0)
}
function section(title,...lines){
 const area=node('section')
 area.append(node('h2',title))
 for(const v of lines)if(v)area.append(node('p',v))
 $('info').append(area)
 return area
}
function link(area,kind,id,label){
 button(area,label||catalog[kind].find(o=>o.id===id).name,()=>go(kind,id))
}
function details(){
 const {id,sub}=entry
 if(tab==='boss'){
   const c=cases[id],law=window.domainLaws.laws[id],rule=window.caseTaboos[id],arm=window.bossArms[id],style=window.bossAspects.rows[id]
   const plan=part<2?window.weaponScore(enemy,player,arm):null
   const phases=plan?.beats.map((beat,i)=>{
     const zones=beat.zones||[]
     const spec=beat.rays?beat.rays.length+' 发 · 速度 '+beat.rays[0].v:zones.map(z=>z.w?'直线宽 '+2*z.w:z.inner?'环 '+z.inner+'–'+z.r:'圆半径 '+Math.round(z.r)).filter((v,i,all)=>all.indexOf(v)===i).join(' ／ ')
     return '第 '+(i+1)+' 击　'+spec+(zones.length>1?' × '+zones.length:'')
   })
   if(part<2)section(arm.name,...phases,'起手锁定方向。红区要躲，飞弹可弹反，破势可中断后续攻击。')
   else if(part===5||part===6)section(enemy.domain.name,law.name+' · '+law.object,law.steps.join(' → '),'演示自动执行破解动作。')
   else if(part===13)section(rule.room.name,rule.room.event+' · '+rule.room.tip)
   else if(part===8)section(rule.name,'血量阈值 '+rule.hp+'% · '+rule.tip,'房间禁忌 · '+rule.room.name+'　'+rule.room.tip)
   else section(modes[part],focus,enemy.fury?.tip||'')
   section('案卷 · '+c.title,'生命 '+enemy.max+'　破势 '+enemy.limit,window.createGhostDomain(enemy.formArt).name,'鬼蜮招式 · '+style.name+'　'+style.tip)
   const area=section('关联收容物',arm.cue+' · '+arm.desc)
   link(area,'item','boss'+id,arm.name)
   link(area,'combo',recipes.findIndex(r=>r[0]==='boss'+id),c.combo)
   area.append(node('code','case '+pad(id+1)+' / boss'+id))
 }else if(tab==='buff'){
   const o=buffs.spirits[id]
   for(let i=0;i<3;i++){
     const rank=buffs.upgrade(o,new Map([[buffs.key(o),i]]))
     section((i===part?'◆ ':'')+['一重','二重','三重'][i]+' · '+rank.name,rank.desc)
   }
   section('预览环境','使用关卡内灵符逻辑。自动触发挥刀、射击、闪避或击杀。').append(node('code','spirit '+id+' / '+buffs.key(o)))
 }else{
   const combo=tab==='combo',a=combo?recipes[id][0]:id
   const area=section(combo?'组合效果':quality(a)+' · '+lootSlot(a),combo?recipes[id][3]:relicData[a][1])
   area.append(node('code',combo?recipes[id].slice(0,2).join(' + '):a))
   const equipped=section('演示配装',support.includes(a)?'使用索命飞锯触发副武器效果。':'')
   for(const k of group)link(equipped,'item',k,relicData[k][0]+(k==='wheel'&&support.includes(a)?' · 辅助':''))
   if(a.startsWith('boss'))link(equipped,'boss',+a.slice(4),'查看首领 · '+cases[+a.slice(4)].boss)
   const meter=section('命中明细 · 本轮')
   meter.id='meter'
   if(!combo){
     const links=recipes.map((r,i)=>[r,i]).filter(([r])=>r.slice(0,2).includes(id))
     if(links.length){
       const area=section('关联组合 · '+links.length)
       for(const [r,i] of links)link(area,'combo',i,r[2]+' · '+relicData[r[0]===id?r[1]:r[0]][0])
     }
   }
 }
}

function bossPreview(id){
 if(part===13){
   trainingAction('start',{room:true,id})
   focus=enemy.taboo.name
   end=enemy.taboo.duration-.03
   return
 }
 practiceFight(id);finishIntro()
 const a=enemy,p=player
 Object.assign(a,{cd:99,angle:angle(a,p),weaponAt:Infinity})
 p.immune=99
 special=null;nextHazard=Infinity
 const raised=[1,3,5,6,7,9,10,11].includes(part)
 if(raised){
   a.rage=true;a.hp=Math.floor(a.max/2);a.domain=window.createGhostDomain(a.formArt);a.domainAt=Infinity
 }
 switch(part){
   case 0:case 1:
     beginWeapon(a,p);focus=a.weaponMove.name;break
   case 2:case 3:
     a.fury=window.caseManeuver(a,p,beyondArena,wall);focus=a.fury.name;break
   case 4:
     a.hp=Math.floor(a.max/2);enrage(a);focus=a.formArt.title;break
   case 5:case 6:
     a.fury=a.domain.unleash(a,p,beyondArena,wall,false,{practice:part===6})
     focus=a.domain.name;break
   case 7:
     a.eclipse=true;a.lastStand=true
     if(a.venue?.scripted)lockStrike(a,'SSSDS')
     else a.fury=run.realm?window.createRealmFinal(stage,run.realm.pattern,run.realm.design):window.createEclipseArt(stage)
     focus=a.fury?.name||'场地连击';break
   case 8:invokeTaboo(false);focus=a.taboo.name;end=a.taboo.duration-.03;break
   case 10:
     a.fury=a.domain.cast(p,beyondArena);focus=a.fury.name;break
   case 11:
     storm(a);focus=a.fury.name||'半血弹幕';break
   case 12:
     if(a.venue?.scripted)lockStrike(a,'SSS')
     else if(apparitions.styles[chapter().boss])castSignature(a,p)
     else lockStrike(a,run.realm?.chain||'VV')
     focus=strikeTip(a.strike)||'连招';break
   case 9:
     dead={fallen:{...a,x:0,y:20,artTime:anim},age:0,preview:true}
     end=window.spiritArt.duration;focus=a.formArt.end;break
 }
}
function itemPreview(id){
 const combo=tab==='combo',spirit=tab==='buff'?buffs.spirits[id]:null
 const recipe=combo?recipes[id]:null
 group=spirit?[]:combo?recipe.slice(0,2):[id]
 const a=group[0]
 if(support.includes(a))group.push('wheel')
 if(spirit){
   practiceFight(0);finishIntro()
   run.duel=false;run.explore=true;run.lethal=false
   enemy.arena=false;enemy.venue=null
   expedition()
   const trail=run.trail,k=buffs.key(spirit)
   for(let i=0;i<=part;i++){
     const o=buffs.upgrade(spirit,trail.levels)
     trail.levels.set(k,o.rank)
     buffs.add(trail.stats,o.stats)
   }
   if(spirit.effect)trail.powers.add(spirit.effect)
   action=['move','cut','dash','orbit','kill','shot','cut','cut','shot','dash','parry','kill','cut'][id]
 }else{
   profile.builds[0]=group.slice()
   trainingAction('start',null)
   action=recipe?.[4]||actionFor(a)
   if(action==='haunt')action=actionFor(a)
   if(action==='volley')action='shot'
   if(a==='fan'&&part===1)action='parry'
   if(a==='fuse')action='kill'
 }
 if(a==='blood'){player.hp=3;player.souls=8}
 const ranged=action==='shot'
 Object.assign(player,{x:ranged?139:191,y:151,angle:0,immune:99})
 // Keep the dummies still so the cast is easy to inspect.
 mobs.splice(8)
 const spots=[[236,151],[260,117],[271,172],[306,146],[216,190],[217,112],[152,156],[333,185]]
 mobs.forEach((m,i)=>{
   const [x,y]=spots[i]
   Object.assign(m,{x:ranged&&i===6?310:x,y,stun:60,hp:10000,max:10000,guard:0,localFoe:false,role:'i'})
 })
 focus=({move:'来回移动',kill:'连续击杀',orbit:'环绕切割',...trigger})[action]||'自动演示'
 end=action==='kill'?3.9:3.25
}
function drive(){
 keys.clear()
 if(action==='move'){keys.add(frames<130?'KeyD':'KeyA');return}
 if(action==='kill'&&frames>=36&&frames<=180&&(frames-36)%36===0&&mobs.length>1){
   const m=mobs[0];m.hp=1;damage(2,0,'cut',m);return
 }
 if(frames!==38&&frames!==198)return
 const p=player
 p.angle=angle(p,aimTarget());p.cd=p.evade=p.shot=0;p.swing=0
 switch(action){
   case 'parry':parry();break
   case 'dash':keys.add('Space');keys.add(frames===38?'KeyD':'KeyA');break
   case 'shot':p.shots=p.volley=kit.arrows=2;keys.add('KeyK');break
   case 'second':case 'cut':
     p.lastCut=t;p.combo=action==='second'?1:2;keys.add('KeyJ');break
 }
}
function restart(){
 elapsed=carry=frames=done=0;end=32;dead=false;keys.clear();queued={};mouse=null
 pointers.clear();farewell=null;freeze=shake=flash=0
 profile.activeBuild=0;profile.builds[0]=[]
 if(tab==='boss')bossPreview(entry.id)
 else itemPreview(entry.id)
 paint(0)
}
function tick(dt){
 anim+=dt;elapsed+=dt;frames++
 if(dead)dead.age=elapsed
 else{
   if(tab!=='boss')drive()
   const q=enemy.fury?.trial
   if(q)domainStep(dt,demonstrateLaw(q,player,enemy))
   else if(mode==='play')physics(dt)
   if(tab==='boss'){
     const active=enemy.weaponMove||enemy.fury||enemy.strike||enemy.taboo||enemy.shift
     if(!done&&(!active||part===4&&!enemy.shift))done=elapsed
     if(done)end=Math.min(end,done+(part<=1?1.6:.65))
     enemy.cd=99;enemy.weaponAt=Infinity
   }
   for(const b of bits){b.life-=dt;b.x+=dt*b.vx;b.y+=dt*b.vy;b.vy+=175*dt}
   bits=bits.filter(b=>b.life>0)
   numbers=numbers.filter(n=>(n.age+=dt)<.63)
   echoes=echoes.filter(e=>(e.life-=dt)>0)
   shake=max(0,shake-dt*28);flash=max(0,flash-dt)
 }
 if(elapsed>=end||mode!=='play')restart()
}
function paint(dt){
 fxTime=dt
 if(dead)drawFarewell(dead,0)
 else render(dt)
 const meter=tab==='item'||tab==='combo'?$('meter'):null
 if(meter&&run.training?.moves&&meter.dataset.hits!==String(run.training.hits)){
   meter.dataset.hits=String(run.training.hits)
   const rows=Array.from(run.training.moves.values()).sort((a,b)=>b.total-a.total)
   meter.replaceChildren(node('h2','命中明细 · 本轮'),...rows.map(r=>node('p',r.name+'　'+r.hits+' 次　'+r.total)))
   if(!rows.length)meter.append(node('small','等待命中…'))
 }
 $('time').textContent=elapsed.toFixed(2)+' s'
 $('play').textContent=paused?'播放':'暂停'
 const move=enemy.weaponMove,q=enemy.fury?.trial
 $('status').textContent=tab==='boss'?(move?focus+' · 第 '+(move.index+1)+' 击 · '+move.hint:q?q.law.name+' · '+q.tip:focus):focus+'　·　'+(run.training?'累计伤害 '+run.training.total:'关卡内演示')
}
function loop(now){
 const dt=min(.06,(now-last)/1000);last=now
 if(!paused&&!document.hidden){
   const delta=dt*parseFloat($('speed').value)
   carry+=delta
   while(carry>=1/120){carry-=1/120;tick(1/120)}
   paint(delta)
 }
 requestAnimationFrame(loop)
}
function shiftEntry(d){
 if(!visible.length)return
 const i=visible.indexOf(entry)
 select(visible[i<0?0:(i+d+visible.length)%visible.length],part)
}
$('query').oninput=$('filter').onchange=list
$('prev').onclick=()=>shiftEntry(-1)
$('next').onclick=()=>shiftEntry(1)
$('restart').onclick=()=>{paused=false;restart()}
$('play').onclick=()=>{paused=!paused;$('play').textContent=paused?'播放':'暂停'}
$('step').onclick=()=>{paused=true;tick(1/120);tick(1/120);paint(1/60)}
hud.onpointerdown=hud.onpointerup=hud.onpointermove=hud.onpointercancel=hud.onlostpointercapture=null
$('overlay').onclick=()=>{
 const hide=$('overlay').getAttribute('aria-pressed')!=='true'
 $('overlay').setAttribute('aria-pressed',String(hide))
 hud.hidden=hide
}
window.onblur=()=>keys.clear()
window.onkeyup=null
window.onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||['INPUT','SELECT'].includes(e.target.tagName))return
 const k={Space:'play',KeyR:'restart',ArrowLeft:'prev',ArrowRight:'next'}[e.code]
 if(k){e.preventDefault();$(k).click()}
}
touch=false;hints=false;tutorialDone=true
profile.collection=regularIds.slice();profile.trophies.fill(3)
const [kind,id,which]=location.hash.slice(1).split('/')
go(Object.hasOwn(ui,kind)?kind:'boss',id,which)
requestAnimationFrame(loop)
})()
