'use strict'

window.createDrawing=function({g,u,white}){
 const {round,max,hypot,abs,cos,sin}=Math,TAU=2*Math.PI
 function px(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
 function line(x,y,X,Y,col,size=1){
  const n=max(1,Math.ceil(hypot(X-x,Y-y)))
  for(let i=0;i<=n;i++)px(x+(X-x)*i/n,y+(Y-y)*i/n,size,size,col)
 }
 function oval(x,y,w,h,col){
  for(let i=-h;i<=h;i++){
    const r=round(w*Math.sqrt(1-(i/h)**2))
    px(x-r,y+i,r*2+1,1,col)
  }
 }
 function arc(x,y,r,start,end,c,w=1){
  const n=Math.ceil(abs(end-start)*r*1.4)
  for(let i=0;i<=n;i++){const d=start+(end-start)*i/n;px(x+r*cos(d),y+r*sin(d),w,w,c)}
 }
 function glow(x,y,r,color){
  const f=g.createRadialGradient(x,y,0,x,y,r)
  f.addColorStop(0,color);f.addColorStop(1,'#00000000')
  g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function box(x,y,w,h,c){u.fillStyle=c;u.fillRect(x,y,w,h)}
 function text(s,x,y,size=7,c=white,align='center'){
  u.font='bold '+size+'px "Microsoft YaHei",sans-serif';u.textBaseline='middle';u.textAlign=align
  u.lineWidth=1.5;u.strokeStyle='#060f1ccf';u.strokeText(s,x,y+.45)
  u.fillStyle=c;u.fillText(s,x,y)
 }
 function heart(x,y,on){
  const rows=['0110110','1111111','1111111','0111110','0011100','0001000']
  for(let j=0;j<6;j++)for(let i=0;i<7;i++)if(rows[j][i]==='1')box(x+i*1.42,y+j*1.42,1.5,1.5,on?(j>3?'#ad3143':'#fa5257'):'#4b3849')
  if(on)box(x+1.6,y+1.5,2,1.3,'#ffdbbb')
 }
 function panel(x,y,w,h,c){
  const large=w>215
  box(x,y,w,h,large?'#091627f7':'#0b192bee')
  if(large){
    box(x,y,w,1,c);box(x,y+h-1,w,1,'#85623b')
    for(const X of [x,x+w-2])box(X,y,2,6,c)
  }else{
    box(x,y,1.4,h,c)
    box(x+1.4,y,w-1.4,h,c+'12')
  }
 }
 function circle(x,y,r,color){
  u.beginPath();u.arc(x,y,r,0,TAU);u.fillStyle=color;u.fill()
 }
 return {px,line,oval,arc,glow,box,text,heart,panel,circle}
}
