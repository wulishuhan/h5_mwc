// The player and the developer gallery share grip, swing and release clocks.
;(()=>{
 const {cos,sin,min,max,PI,abs}=Math,TAU=PI*2
 const clamp=(n,a,b)=>max(a,min(b,n))
 const names={blade:'挥斩',gun:'枪弩横扫',pole:'直刺',blunt:'蓄势重击',hook:'回钩',twin:'双刃交剪',charm:'浮空法器',fan:'开扇'}
 function styleOf(id){
   const relic=id?.startsWith('boss')?window.bossArms[+id.slice(4)]:null
   const shape=relic?.name.slice(-1)
   if(relic?.form||['storm','rifle','crossbow','star'].includes(id))return 'gun'
   if(id==='spear'||shape&&'枪戟杖桨笔'.includes(shape))return 'pole'
   if(id==='great'||shape&&'槌斧锤钟杵'.includes(shape))return 'blunt'
   if(shape==='镰')return 'hook'
   if(shape==='剪'||relic?.name.includes('双刃'))return 'twin'
   if(shape&&'轮钱枕秤'.includes(shape))return 'charm'
   if(id==='fan'||shape==='扇')return 'fan'
   return 'blade'
 }
 window.weaponMotion={styleOf,names}
  // Phase, forward weight, crouch, stance width, blade turn, trailing cloth.
  // The two light cuts meet on opposite sides. Contact starts at 14%.
  const cuts=[
    [[0,0,0,0,.38,0],[.12,-2,2,1,-1.43,3],[.29,4,1,3,-.34,8],[.48,5,2,4,.98,12],[.69,3,3,3,1.39,9],[1,0,0,0,.38,0]],
    [[0,0,0,0,.38,0],[.12,-2,3,2,1.44,4],[.28,4,1,4,.46,9],[.49,5,-2,3,-.99,14],[.68,3,-1,2,-1.4,10],[1,0,0,0,.38,0]],
    [[0,0,0,0,.38,0],[.14,-3,3,3,-1.96,6],[.32,5,0,4,-.42,13],[.54,4,-2,3,1.97,17],[.72,2,3,5,4.32,14],[1,0,0,0,6.66,0]]
  ]
  window.cutPose=function(a,style){
    if(a.kind!=='hero'||!a.swing||a.great)return null
    const keys=cuts[a.combo-1]||cuts[0],p=Math.min(1,a.swing)
    let j=1
    while(j<keys.length-1&&p>keys[j][0])j++
    const left=keys[j-1],right=keys[j],u=(p-left[0])/(right[0]-left[0])
    const at=i=>left[i]+(right[i]-left[i])*u
    const facing=Math.cos(a.angle)<-.01?-1:1
    const lean=Math.round(at(1)*Math.abs(Math.cos(a.angle))),bob=Math.round(at(2))
    // Keep the same contact window and return pose for every grip.
    const phase=Math.min(1,Math.max(0,(p-.12)/.60))
    const drive=Math.sin(Math.PI*phase),sign=a.combo===2?-1:1
    let turn=at(4)
    if(style==='pole'&&a.combo!==3)turn*=1-.72*drive
    if(style==='blunt')turn-=sign*.36*Math.sin(phase*2*Math.PI)
    if(style==='gun'&&a.combo!==3)turn+=sign*.24*drive
    if(style==='hook')turn+=sign*.46*Math.sin(phase*2*Math.PI)*drive
    if(style==='twin')turn+=sign*.32*drive
    if(style==='charm'&&a.combo!==3)turn*=1-.42*drive
    if(style==='fan')turn-=sign*.24*drive
    const d=a.angle+turn*facing
    const x=a.x+lean*facing,y=a.y-10+bob
    const travel=a.combo===2?1.44-turn:turn+(a.combo===3?1.96:1.43)
    return {lean,bob,x,y,d,stance:Math.round(at(3)),cloth:Math.round(at(5)),
      handX:Math.round(8*Math.cos(d)*facing),handY:Math.round(8*Math.sin(d))-10,
      sign:(a.combo===2?-1:1)*facing,span:p<.14?0:Math.max(0,Math.min(travel,a.combo===3?3.9:2.35))}
  }
window.createWeaponPainter=function({g,px,line,arc,ink,amber,white,cyan,red,violet,roomStat,bonus,weaponColor,state}){
function weapon(a,pose){
 const scale=1+roomStat('reach')
 if(scale===1)return drawWeapon(a,pose)
 const x=pose?.x??a.x,y=pose?.y??a.y-9
 g.save();g.translate(x,y);g.scale(scale,scale);g.translate(-x,-y)
 drawWeapon(a,pose)
 g.restore()
}
function drawWeapon(a,pose){
 const {anim,t,kit,run,weaponIndex,arm,collection}=state()
 if(a.great&&a.swing){window.drawGreatBlade(g,a,anim,amber);return}
 const x=pose?.x??a.x,y=pose?.y??(a.y-9),p=a.swing
 const trophy=window.bossArms[bonus('bossArt')-1]
 const id=run.loot.main?.kind
 const style=styleOf(id),ranged=style==='gun',blunt=style==='blunt',pole=style==='pole'
 const beat=p?sin(PI*clamp((p-.08)/.66,0,1)):0
 const spin=a.combo===3
 const sign=pose?.sign??(a.combo===2?-1:1)
 const swing=p?clamp((p-.08)/.66,0,1):0
 const rotation=p?sign*(spin?TAU*(swing-.32):(-1.32+2.7*(1-(1-swing)**3))):0
 const dir=cos(a.angle)<0?-1:1
 const age=kit.release?t-kit.release.at:Infinity
 const kick=!p&&ranged?max(0,1-age/(id==='crossbow'?.058:.095))**2:0
 const d=kick?kit.release.angle:pose?.d??a.angle+rotation+(!p&&!a.dash&&!a.shot&&!ranged?.38*dir:0)
 // Extend the third strike to meet its outer arc, then retract during recovery.
 const extension=pose&&spin?13*clamp(min(p/.14,(1-p)/.26),0,1):0
 const heavy=bonus('斩月'),fire=bonus('flame'),sun=bonus('sunblade')
 const dx=cos(d),dy=sin(d),L=(heavy?31:[27,31,24][weaponIndex])+extension
 const X=x+dx*8,Y=y+dy*8
 const hot=a.frenzy>t
 const edge=hot?'#ff8036':id?weaponColor():spin?amber:arm.color
 if(p&&p<.79&&p>(pose ? .14 : .1)){
   const span=pose?.span??min(swing*5,spin?3.9:1.95),r=L+9
   window.combatInk.slash(g,x,y,d,sign,r,span,edge,min(1,(.79-p)*8))
   if(hot)window.combatInk.slash(g,x,y,d-.21*sign,sign,r+7,span*.74,amber,.56)
   if(style==='twin'){
     const h=d-sign*min(span,.62)
     arc(x,y,r-6,h-sign*.54,h,white,2)
     arc(x,y,r-8,h-sign*.54,h,edge)
   }else if(style==='hook'){
     const h=d-sign*min(span,.32)
     arc(x+cos(h)*(r-8),y+sin(h)*(r-8),7,h-sign*.6,h+sign*1.9,edge,2)
   }else if(blunt&&p<.48){
     for(let j=1;j<=3;j++){
       const h=d-sign*span*j*.22,l=r-2*j
       line(x+cos(h)*l,y+sin(h)*l,x+cos(h)*(l-6),y+sin(h)*(l-6),amber,2)
     }
   }
   // Only paint accents inside the active arc; never extend collision.
   if(id&&span>0){
     const count=blunt?5:3
     for(let j=1;j<=count;j++){
       const a=d-sign*span*j/(count+1),l=r-(pole?3:j%2?7:12)
       const X=x+cos(a)*l,Y=y+sin(a)*l
       if(blunt||fire)px(X,Y,blunt?3:2,2,j%2?edge:white)
       else if(ranged||pole)line(X,Y,X+cos(a)*5,Y+sin(a)*5,edge,1)
       else if(sun||trophy||bonus('fan'))arc(x,y,l,a-.08,a+.08,j%2?edge:white)
     }
   }
   if((collection&63)===63){
     arc(x,y,r+7,d-sign*span*.93,d-sign*span*.18,violet)
     for(let j=1;j<5;j++){
       const h=d-sign*span*j/5,X=x+(r+8)*cos(h),Y=y+(r+8)*sin(h)
       px(X-1,Y,3,1,white);px(X,Y-1,1,3,white)
     }
   }
 }
 // Join the leading sleeve to the grip and build the blade from pixel cross sections.
 line(x,y,X,Y,ink,4);line(x,y,X,Y,'#8e3636',2)
 if(trophy||ranged){
   const push=extension*.58+beat*(pole?6:blunt?3:ranged?2:style==='hook'?4:1)
   const hover=style==='charm'?4+2*sin(anim*5)+beat*7:0
   const grip=ranged?3:8+hover
   if(hover){
     for(let i=0;i<3;i++){
       const h=anim*4+i*TAU/3
       px(x+dx*(grip+13)+cos(h)*15,y+dy*(grip+13)+sin(h)*8,2,2,edge)
     }
   }
   window.carryWeapon(g,id,anim,x+dx*grip,y+dy*grip,d,1+push/32,{beat,kick,facing:p?a.angle:d})
   return
 }
 function point(i,offset){return [X+dx*i-dy*offset,Y+dy*i+dx*offset]}
 function span(i,lo,hi,color,size=1){line(...point(i,lo),...point(i,hi),color,size)}
 for(let i=-5;i<7;i++){
   span(i,-2,2,ink,2);span(i,-1,1,i%3?'#893f29':amber)
 }
 if(bonus('spear')){
   if(kit.spearUntil>t){
     const charge=min(1,(kit.spearUntil-t)*4)
     for(const side of [-1,1])for(let i=0;i<6;i++){
       const u=24+i*2,v=side*charge*(5+2*sin(anim*33+i*2))
       line(...point(u,v),...point(u+2,v*.6),i%2?cyan:white,1)
     }
   }
   line(...point(-14,0),...point(31,0),ink,5)
   line(...point(-14,0),...point(31,0),'#b46b3a',2)
   for(let j=0;j<=13;j++){
     const w=min(j,13-j)*.62
     span(26+j,-w-1,w+1,ink,2);span(26+j,-w,w,cyan);span(26+j,0,0,white)
   }
   for(let j=0;j<12;j++)span(27-j,2+sin(j*.6+anim*8),5+sin(j*.6+anim*8),red,2)
   return
 }
 if(bonus('fan')){
   for(let n=-24;n<=24;n++){
     const a=n*(.022+beat*.019),r=22+abs(n%6)*.35
     line(X,Y,X+cos(d+a)*r,Y+sin(d+a)*r,n%6?'#9f284c':amber,2)
     line(X+cos(d+a)*(r-6),Y+sin(d+a)*(r-6),X+cos(d+a)*r,Y+sin(d+a)*r,n%6?'#ff839a':white,2)
   }
   return
 }
 for(let layer=0;layer<4;layer++)for(let i=6;i<=L;i+=.45){
   const v=(i-6)/(L-6)
   const w=min(heavy?4.5:[2.1,4,1.5][weaponIndex],(1-v)*(heavy?24:12))
   const curve=sun?0:-dir*(heavy?5:3)*v**4
   if(layer===0){span(i,curve-w-1,curve+w+1,ink,2);continue}
   if(layer===1){span(i,curve-w,curve+w,'#276583');continue}
   if(layer===2){span(i,curve-w*.4,curve+w,edge);continue}
   span(i,curve+w,curve+w,white)
 }
 if(fire)for(let j=0;j<6;j++){
   const i=9+j*3,h=4+2*sin(anim*9+j*1.8)
   line(...point(i,-2*dir),...point(i-3,-h*dir),'#e74020',2)
   span(i,-2,1,amber)
 }
 if(sun)for(let j=0;j<7;j++)span(8+j*2.7,-1,0,white)
 span(5,-5,5,ink,3);span(5,-4,4,amber,2);span(5,-2,2,'#ef8437')
 px(X-2,Y-2,5,5,ink);px(X-1,Y-1,3,3,'#f6b470')
}
return weapon
}
})()
