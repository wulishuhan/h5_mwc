// Lantern burst. Positions are in arena coordinates until the HUD pass.
;(()=>{
 const {PI,round,sin,cos}=Math
 const radius=88,life=.42,buttonX=375,buttonY=180
 const gains={cut:10,finisher:15,shot:5,parry:16,reflect:9}
 const gold='#ffcd73',light='#fff5c8',teal='#7fefdf',ink='#091626'

 window.createBurst=function(){
   let charge=0,time=0,age=life,x,y
   function gain(type){
     charge=Math.min(100,charge+(gains[type]||0))
   }
   function activate(player,targets,bullets,hit){
     if(charge<100)return false
     const near=a=>(a.x-player.x)**2+(a.y-player.y)**2<=radius**2
     // A kill can start the next wave. Only strike enemies present at release.
     const foes=targets.filter(a=>a.hp>0&&!a.shift&&!(a.lift>12)&&near(a))
     const before=bullets.length
     for(let i=before-1;i>=0;i--){
       const b=bullets[i]
       if(!b.good&&!b.dead&&near(b))bullets.splice(i,1)
     }
     if(!foes.length&&before===bullets.length)return false
     charge=0;age=0;x=player.x;y=player.y-11
     for(const a of foes)hit(a,52)
     return true
   }
   function update(dt){time+=dt;age+=dt}
   function draw(g){
     if(age>=life)return
     const f=age/life,r=radius-(radius-16)*(1-f)**4
     g.save()
     g.globalAlpha=Math.min(1,(1-f)*2)
     // Broken gold rim with eight curling tongues of light.
     for(let i=0;i<8;i++){
       const a=i*PI/4+f*.5
       for(let j=0;j<48;j++){
         const h=a+j*.015,d=r-(1-j/48)**2*11
         g.fillStyle=j<18?teal:j<39?gold:light
         const w=j<28?2:3
         g.fillRect(round(x+d*cos(h))-1,round(y+d*sin(h))-1,w,w)
       }
     }
     for(let i=0;i<32;i++){
       const a=i*2.4,d=r*(.36+i%7*.11),X=round(x+d*cos(a)),Y=round(y+d*sin(a)-16*f)
       g.fillStyle=i%3?gold:teal
       g.fillRect(X,Y,2,3)
       if(i%4===0){g.fillStyle=light;g.fillRect(X-2,Y+1,6,1);g.fillRect(X,Y-2,1,7)}
     }
     g.restore()
   }
   function contains(x,y){return (x-buttonX)**2+(y-buttonY)**2<=19**2}
   function hud(u,touch){
     const full=charge===100,color=full?gold:teal
     u.save()
     u.textBaseline='middle';u.textAlign='center'
     if(touch){
       u.translate(buttonX,buttonY)
       u.beginPath();u.arc(0,0,15,0,2*PI)
       u.fillStyle=full?'#a73920ed':'#091626bd';u.fill()
       u.lineWidth=2;u.strokeStyle='#617581';u.stroke()
       u.beginPath();u.arc(0,0,15,-PI/2,-PI/2+charge*PI/50)
       u.strokeStyle=color;u.stroke()
       u.fillStyle=full?light:'#c1d6dd';u.font='bold 11px "Microsoft YaHei",sans-serif'
       u.fillText('爆',0,0)
     }else{
       u.translate(122,16)
       u.fillStyle=full?'#8a301fee':ink;u.fillRect(-27,-9,54,19)
       u.fillStyle=full?light:'#c1d6dd';u.font='bold 8px "Microsoft YaHei",sans-serif'
       u.fillText('E  灯爆',0,-2)
       u.fillStyle='#354052';u.fillRect(-25,5,50,3)
       u.fillStyle=color;u.fillRect(-25,5,charge/2,3)
     }
     if(full){
       u.globalAlpha=.7+.3*sin(time*6)
       u.fillStyle=light
       for(const d of [-1,1]){
         const a=d*(touch?15:21)
         u.fillRect(a-2,-2,5,1);u.fillRect(a,-4,1,5)
       }
     }
     u.restore()
   }
   return {gain,activate,update,draw,hud,contains,get ready(){return charge===100}}
 }
})()
