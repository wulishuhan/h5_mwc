// The old art ID still selects an inventory icon. These skills belong to the
// individual cases and share only the underlying hit shapes with the first act.
;(()=>{
const {PI,sin,cos}=Math
const items=[
 ['parry','双扇交叠，轿帘夹击'],
 ['cut','双轮外弱内强，圆心炸裂'],
 ['dash','两端立灯，火线穿身，枪尖横扫'],
 ['shot','纸灰散射，落地复燃'],
 ['cut','三座荒冢依次破土'],
 ['parry','戏影复演两次交叉斩'],
 ['dash','沿闪避路径追剪，落点断索崩裂'],
 ['shot','画框合围，墨箭贯心'],
 ['cut','三炷愿火追烧目标'],
 ['parry','双秤落地，秤杆震击'],
 ['cut','井壁收缩，枪刺破水'],
 ['shot','驿雷从目标背后折返'],
 ['shot','雪弩六棱齐射，中心冰爆'],
 ['parry','槐花旋散，树根追刺'],
 ['dash','原地留月，落点潮汐回卷'],
 ['dash','针线沿路径交错缝合'],
 ['cut','横竖两笔，末笔勾名'],
 ['shot','梦箭从侧翼汇聚再贯穿'],
 ['shot','四滴烛火沿路炸开，末焰横扫'],
 ['dash','骑阵并排冲锋，斧刃横扫截路'],
 ['parry','回声两度穿阵，震响近身'],
 ['cut','六指合印，掌心重击'],
 ['cut','三次鼓震逐步逼近目标'],
 ['parry','倒悬光柱向内合拢'],
 ['dash','两岸骨刺夹击落点'],
 ['shot','棺钉封四角，棺盖砸落'],
 ['dash','旧影出镰，新影回割一圈'],
 ['shot','标记近敌，三只泉眼追爆'],
 ['shot','三声叩门，末响贯穿'],
 ['cut','卷轴合拢，朱印封魂']
]
window.lostArms=items.map(([trigger,desc])=>({desc,...window.armTrigger(trigger)}))
window.castLostArm=(id,{p,q,h,n,reach,target,origin,step,angle,dist,blast,ring,ray,line,dart,each})=>{
 const from=origin||p,path=angle(from,p),length=dist(from,p)
 const across=(gap,fn)=>{for(const d of [-1,1])fn(step(q,n,d*gap),d)}
 const around=(k,r,fn)=>each(k,i=>{const a=h+2*PI*i/k;fn(step(q,a,r),a,i)})
 switch(id){
   case 20:
     across(86,o=>each(4,i=>dart(o,angle(o,q)+(i-1.5)*.19,175,i*.045,22)))
     line(q,h,185,.31,30);break
   case 21:
     ring(q,129,0,24,true);ring(q,75,.16,18,true);blast(q,46,.43,26);break
   case 22:
     blast(from,71,.01,23);blast(p,72,.07,23)
     ray(step(from,path,-42),path,length+108,.1,24,24,true)
     ray(p,h,reach,.18,27,24,true)
     line(q,n,216,.24,22,21);break
   case 23:
     each(5,i=>dart(p,h+(i-2)*.21,reach,0,12))
     each(3,i=>blast(step(q,n,42*(i-1)),38,.23+i*.08,16));break
   case 24:
     each(3,i=>{const o=step(q,h,(i-1)*58);blast(o,47,.11*i,23);line(o,n,155,.11*i+.07,20,12)});break
   case 25:
     each(2,i=>{line(q,h+.6,243,i*.31,28);line(q,h-.6,243,i*.31+.08,28)})
     break
   case 26:
     ray(from,path,length+12,.03,19,17)
     each(4,i=>line(step(from,path,length*i/3),path+(i%2?-.84:.84),142,.08+i*.06,23,19))
     blast(p,71,.29,28);break
   case 27:
     each(4,i=>{const a=h+PI*i/2;line(step(q,a,39),a+PI/2,96,.04*i,15,10)})
     ray(p,h,reach,.22,39,14,true);break
   case 28:
     each(3,i=>{blast({...q},31+i*10,.07+i*.22,22,target);dart(step(p,n,(i-1)*34),h,reach,i*.1,13)});break
   case 29:
     across(48,(o,d)=>blast(o,56,d<0?.08:.26,26))
     line(q,n,228,.4,32,22);break
   case 30:
     ring(q,126,.04,23,true);each(3,i=>ray(step(q,h,92),h+PI+(i-1)*.2,226,.27+i*.07,23,12));break
   case 31:
     ray(p,h,reach,.02,17,9,true)
     each(2,i=>dart(step(q,h,80+i*40),h+PI,reach+100,.16+i*.15,19));break
   case 32:
     around(6,100,(o,a,i)=>dart(o,a+PI,150,.04*(i%3),16));blast(q,49,.29,22);break
   case 33:
     each(9,i=>dart(q,h+i*PI*2/9,152,i*.028,19))
     blast({...q},66,.4,36,target);break
   case 34:
     ring(from,107,0,27);ring(p,123,.15,28,true);blast(p,42,.54,18);break
   case 35:
     each(5,i=>{const o=step(from,path,length*i/4)
       line(o,path+PI/2+(i%2?-.35:.35),143,.05*i,18,12)})
     break
   case 36:
     line(q,0,215,0,19);line(q,PI/2,164,.14,23);line(q,-.74,160,.32,30);break
   case 37:
     across(87,o=>dart(o,angle(o,q),143,.04,17))
     ray(p,h,reach,.29,24,19);break
   case 38:
     each(4,i=>blast(step(q,h,(i-2)*43),49+i*6,.085*i,17))
     line(step(q,h,43),n,237,.28,23,21);break
   case 39:
     each(3,i=>ray(step(p,n,49*(i-1)),h,reach,.05+.08*Math.abs(i-1),i===1?39:24,24))
     line(q,n,214,.23,30,24);break
   case 40:
     ring(p,96,0,23);ray(p,h,reach,.08,29,16,true);ray(step(p,h,reach),h+PI,reach,.35,31,22,true);break
   case 41:
     around(6,64,(o,a,i)=>blast(o,33,i*.05,17));blast(q,65,.38,48);break
   case 42:
     each(3,i=>ring(step(p,h,dist(p,q)*(i+1)/3),102-i*15,i*.16,23));break
   case 43:
     each(3,i=>across((2-i)*49,(o,d)=>{if(i!==2||d>0)line(o,h,280,.14*i,33,19)}));break
   case 44:
     for(const d of [-1,1])each(3,i=>{
       const o=step(p,h,(i-1)*43)
       dart(step(o,n,d*86),n+(d>0?PI:0),151,.075*i,24)
     });break
   case 45:
     around(4,55,(o,a,i)=>blast(o,32,i*.07,15))
     line(q,h,138,.34,36,41);break
   case 46:
     line(from,path+.52,161,0,26,22);line(p,path-.52,161,.19,27,22)
     ray(p,path+PI,length+42,.26,18,17)
     ring(p,105,.1,26);break
   case 47:
     each(3,i=>{const o=step(q,h+2*PI*i/3,62)
       ring(o,29,i*.15,9,true);blast({...q},32,.13+i*.15,18,target)})
     break
   case 48:
     blast(q,26,0,13);blast(q,46,.19,16);ray(p,h,reach,.39,30,15,true);break
   case 49:
     across(75,(o,d)=>ray(o,n+(d>0?PI:0),151,.08,20,26))
     blast(q,86,.33,40);break
 }
}
})()
