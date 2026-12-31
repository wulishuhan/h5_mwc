// One animated prop per case. The cast snapshot owns timing and placement.
// No callbacks, textures, game state mutations or independent damage zones.
;(()=>{
 const {cos,sin,PI,round:R,min,max}=Math,T=PI*2
 const ink='#150e20',red='#c12a40',ivory='#fff1c9',gold='#ffbf59',wood='#814237',jade='#5bf7dc',blue='#74cbff'
 function draw(g,id,x,y,heading,phase,beat=0,scale=1){
   const hit=phase>=0,k=max(0,phase),p=hit?1:1+phase
   const open=hit?1-k*k:p*p,bounce=sin(k*PI),tick=p+k,flip=beat%2?-1:1
   const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
   const both=fn=>{fn(-1);fn(1)}
   function at(x,y,a,fn){
     g.save();g.translate(R(x),R(y));g.rotate(a);fn();g.restore()
   }
   function box(c,x,y,w,h){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
   function path(c,points,w=0){
     g.beginPath();g.moveTo(R(points[0]),R(points[1]))
     for(let i=2;i<points.length;i+=2)g.lineTo(R(points[i]),R(points[i+1]))
     if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
     else{g.fillStyle=c;g.fill()}
   }
   function bar(c,w,...pts){path(ink,pts,w+2);path(c,pts,w)}
   function disc(c,x,y,r){
     g.fillStyle=c;g.beginPath();g.arc(R(x),R(y),max(.1,r),0,T);g.fill()
   }
   function eye(x,y,r,look=0){
     const h=max(1,r*open*.6)
     path(ink,[x-r-3,y,x,y-h-3,x+r+3,y,x,y+h+3])
     path(ivory,[x-r,y,x,y-h,x+r,y,x,y+h])
     disc(red,x+look,y,h*.8);disc(ink,x+look,y,h*.48);box(ivory,x+look-2,y-2,2,2)
   }
   function tag(x,y,a,c=ivory){
     at(x,y,a,()=>{
       box(ink,-6,-9,12,21);box(c,-5,-8,10,18)
       path(red,[-3,-5,3,-5,-2,0,3,1,0,7,0,-6],1)
     })
   }
   function bell(x,y,a){
     at(x,y,a,()=>{
       bar(gold,3,0,-24,0,-11)
       disc(gold,-7*sin(a*3),11,4)
       path(ink,[-17,10,-11,-9,-5,-15,6,-15,12,-8,17,10])
       path('#ae6623',[-13,7,-9,-8,-4,-12,5,-12,10,-6,13,7])
       box(gold,-16,6,32,3);box(ivory,-14,6,22,1);box(gold,-8,-6,3,10)
       each(3,i=>box(ink,-1+i*4,-3,2,3))
     })
   }
   function lantern(x,y,a){
     at(x,y,a,()=>{
       bar(gold,1,0,-27,0,-11);disc(ink,0,0,12);disc(red,0,0,10)
       box(gold,-5,-9,10,18);box(ivory,-2,-7,4,13)
       both(s=>box(ink,-7,s*10-2,14,4));box(red,-2,12,4,9)
     })
   }
   function face(x,y,a,c){
     at(x,y,a,()=>{
       path(ink,[-13,-13,13,-13,10,8,0,16,-10,8])
       path(c,[-11,-11,11,-11,8,7,0,13,-8,7])
       both(s=>path(ink,[s*10,-6,s*2,-2,s*7,0]))
       path(red,[-5,4,0,8,6,3],2)
     })
   }
   function tooth(x,y,a,l){
     at(x,y,a,()=>{
       path(ink,[-8,0,8,0,4,l*.75,-4,l+3])
       path(ivory,[-6,0,6,0,2,l*.7,-3,l])
       path('#c88b71',[-6,0,-1,1,-3,l])
     })
   }
   function coin(x,y,a){
     at(x,y,a,()=>{
       disc(ink,0,0,16);disc(gold,0,0,14);disc('#b46325',0,0,11)
       box(ivory,-6,-6,12,12);box(ink,-4,-4,8,8)
       each(4,j=>at(0,0,j*PI/2,()=>box(gold,-2,-11,4,3)))
     })
   }
   g.save();g.translate(R(x),R(y))
   g.scale(scale,scale)
   g.globalAlpha*=hit?min(1,1.7*(1-k)):.4+.48*p
   switch(id){
     case 0: // bone knocker parts the temple doors
       both(s=>at(s*(12+20*bounce),0,0,()=>{
         box(ink,-13,-27,26,52);box(wood,-11,-25,22,48)
         each(3,j=>box(gold,-8,-20+16*j,16,2))
         disc(ink,-s*5,0,5);disc(gold,-s*5,0,3)
       }))
       bar(ivory,5,0,27,0,-12+16*open);disc(ivory,0,-12+16*open,6)
       break
     case 1: // ferry cuts through the wake
       at(0,0,heading-PI/2,()=>{
         path(wood,[-39,-9,-22,6,22,6,39,-9,19,-3,-19,-3])
         bar(ivory,2,-36,-8,-19,-3,19,-3,36,-8)
         at(0,-7,flip*(tick-1),()=>{bar(gold,2,-23,-19,20,18);bar(blue,6,12,11,25,23)})
         each(3,i=>bar(blue,1,-28-i*5,10+i*5,0,7+i*5,28+i*5,10+i*5))
       });break
     case 2:
       both(s=>at(s*(13+24*bounce),-4,flip*s*(.4-open*.5),()=>{
         box(ivory,-6,-18,12,11);box(ivory,-6,-6,12,13);box(red,-6,2,12,3)
         both(t=>{bar(ivory,4,t*4,-4,t*14,-12*open);bar(ivory,4,t*3,5,t*5,16)})
         if(p>.65)box(red,-3,-15,6,2)
       }))
       bar(wood,4,0,-8-21*(1-open),16,-37-21*(1-open));disc(red,0,-7-21*(1-open),4)
       break
     case 3:
       at(0,0,heading,()=>both(s=>at(0,0,s*(.79-.86*open),()=>{
         bar(jade,4,-22,0,24,0);disc(wood,-22,0,8);disc(ink,-22,0,5)
         path(ivory,[0,0,42,-s*5,21,s*3])
       })));disc(gold,0,0,3);break
     case 4:
       each(5,i=>coin((i-2)*19*(1-open),-28*sin(PI*i/4)*(1-open),i+tick*5))
       if(hit)bar(red,2,-23,-18,23,18)
       break
     case 5:
       path('#503562',[-32,-16,0,-12,32,-16,27,0,32,17,0,12,-32,17,-27,0])
       both(s=>eye(s*14,0,11,s*2*sin(tick*5)))
       if(hit)each(4,i=>bar('#c897ff',2,-25+i*16,6,-20+i*16,8+17*bounce))
       break
     case 6:
       each(5,i=>at(0,0,T*i/5+tick*.8,()=>{
         const d=10+20*open
         path('#9bf9ee',[-8,-d,0,-d-17,9,-d,2,-d+9])
         path(ivory,[-5,-d,0,-d-13,0,-d+1])
       }))
       face(0,0,-tick*.5,ivory);break
     case 7:
       bell(0,-10,flip*sin(tick*6)*.53)
       at(0,0,-.25,()=>{bar(wood,6,20+32*(1-open),0,59+32*(1-open),0);bar(gold,10,20+32*(1-open),-10,20+32*(1-open),10)})
       break
     case 8:
       disc('#fa5137',0,0,24);disc(gold,0,0,20);disc(ink,-34*(1-open),0,22)
       each(8,i=>at(0,0,i*PI/4+tick*.5,()=>path(red,[-4,-23,0,-25-24*bounce,5,-23])))
       break
     case 9:
       each(5,i=>{const x=(i-2)*16,h=(i%2?26:40)*open
         path(ink,[x-11,6,x-6,-h,x+4,-h-8,x+10,6])
         path('#996055',[x-8,3,x-5,-h,x+3,-h-4,x,-4])
         path(gold,[x+2,-h-4,x,-h*.45,x+5,0],2)
       });break
     case 10:
       each(9,i=>at(0,0,(i-4)*.31*open,()=>{
         path('#9bddff',[-4,-2,-7,-32,0,-52,6,-30,4,-1])
         path(ivory,[0,-52,5,-29,0,-6])
       }))
       face(0,0,0,ivory);path(red,[-17,-6,0,-23,17,-6]);break
     case 11:
       each(4,i=>{const d=(i+tick*3)%4;box('#7c4f51',-19,5-d*4,38,3)})
       bar(gold,2,0,-38,0,-30+33*open);coin(0,-30+33*open,tick*4)
       both(s=>tag(s*(20+12*bounce),-7,s*open));break
     case 12:
       at(0,0,heading,()=>{
         const x=42*(open-.5)
         bar(red,2,-50,-15,x,0,50,15)
         at(x,0,flip*(tick*2-2),()=>{bar(wood,4,-6,25,0,-17);path(ivory,[0,-19,23,-14,32,2,13,-8,0,-10])})
       });break
     case 13:
       each(6,i=>{const h=(20+i%3*9)*(1-open)
         box(wood,i*10-29,-h,8,h);box(gold,i*10-27,-h,3,3)
       })
       each(12,i=>at(0,0,T*i/12+tick,()=>tooth(0,-48+24*open,0,17)));break
     case 14:
       at(0,0,heading,()=>{
         bar(blue,2,-50,-8,46,-8);bar(blue,2,-50,8,46,8)
         at(64*(open-.5),0,-.1,()=>{
           box(ivory,-16,-10,32,20);path(wood,[-16,-10,0,3,16,-10],2);disc(red,0,2,4)
         })
       });break
     case 15:
       both(s=>at(s*(36-29*open),s*9,s*PI/2,()=>{
         face(0,0,0,s===1?jade:ivory);path(blue,[-10,8,0,36,10,8])
       }));break
     case 16:
       each(8,i=>at(0,0,i*PI/4-flip*tick,()=>{
         bar(gold,5,0,-9,-9,-25,0,-28-11*open)
         each(3,j=>box(ivory,-4+j*3,-36-11*open,2,9))
       }))
       bell(0,0,-tick);break
     case 17:
       disc('#ff7024',0,0,19-11*open)
       both(s=>each(5,i=>tooth((i-2)*10,s*(36-21*open),s>0?PI:0,i%2?14:21)))
       break
     case 18:
       both(s=>{path('#574865',[0,-9,s*23,-31,s*18,4,0,16])
         bar(blue,2,s*6,-5,s*17,-10,s*11,-1,s*34,(1-open)*32)})
       both(s=>tooth(s*7,8,0,6+14*open));break
     case 19:
       both(s=>at(s*7,5,s*.42*open,()=>{
         bar(gold,5,0,6,0,-17,s*10,-31,s*9,-44);bar(ivory,2,s*5,-25,s*18,-28)
       }))
       path(ivory,[1,-46,-6,-18,5,-24,-2,35*open,14,-31,4,-25]);break
     case 20:
       bar(wood,4,-39,6,39,6);box(ink,-19,-21,38,32)
       path(red,[-27,-19,0,-31,27,-19]);bar(gold,2,-26,-19,26,-19)
       both(s=>{box(red,s*17-3,-18,6,30)
         path('#f03645',[0,-17,s*17,-17,s*17,8,s*14*open,8])
         bar(gold,1,0,-17,s*14*open,8)
       });break
     case 21:
       each(8,i=>at(0,0,T*i/8+tick,()=>{
         const d=19+13*open
         bar(ivory,4,-8,-d,8,-d);both(s=>disc(ivory,s*9,-d,4))
       }))
       bar(red,3,0,0,14*sin(tick*7),-14*cos(tick*7));disc(gold,0,0,4);break
     case 22:
       lantern(0,-10+5*sin(tick*7),flip*(open-.5))
       path('#ffce7355',[-6,-5,6,-5,42*open,25,-42*open,25])
       each(7,i=>box(gold,-24+i*8,13,3,4));break
     case 23:
       at(0,-bounce*12,-.15*open,()=>{
         path(ivory,[-29,-11,-6,-7,9,-10,13,-25,28,-19,14,-14,12,5,-17,5])
         path('#b98c68',[-18,3,9,-10,5,3])
         both(s=>bar(ivory,4,s*10,2,s*(12+18*open),15))
         path(red,[10,-15,20,-14,29,-19],2);box(ink,18,-21,3,2)
       });break
     case 24:
       each(3,i=>at((i-1)*21,4-open*(i===1?18:10),0,()=>{
         box(wood,-9,-3,18,15);face(0,-4,0,'#cca578')
         path(ink,[-14,-10,-5,-21,6,-21,14,-10]);box(gold,-2,-20,4,10)
         bar(wood,2,-11,-17,-11,17);tooth(-11,-15,PI,12)
       }));break
     case 25:
       both(s=>{const x=s*(17+20*(1-open))
         path(red,[s*42,-32,x*.52,-32,x,7,s*44,18])
         bar(gold,2,x*.52,-32,x,7,s*44,18)
       })
       face(0,-6,sin(tick*8)*.35,red)
       both(s=>bar(ivory,2,s*6,-14,s*16,-28,s*30,-23+s*9*sin(tick*6)));break
     case 26:
       both(s=>at(s*4,0,s*open*.6,()=>{
         bar(wood,4,s*48,1,0,1);bar(gold,1,s*48,-19,0,-9)
         each(4,i=>box('#cab38e',s*(6+i*11)-4,-5,8,12))
         bar(ivory,1,s*28,-13,s*28,2)
       }));break
     case 27:
       box(wood,-18,-23,36,46);box('#c49871',-16,-21,32,42)
       face(0,0,0,ink);face(22*open,-9*open,open*.54,ivory)
       bar(red,2,-10,15,24*open,9);break
     case 28:
       box(wood,-16,1,32,12);box(gold,-19,-2,38,4)
       each(3,i=>{const x=(i-1)*9,y=-33+19*open
         bar(red,2,x,0,x,y);disc(gold,x,y,3)
         path(ivory,[x,y,x+sin(tick*8+i)*7,y-11,x-3,y-22-13*bounce],2)
       });break
     case 29:
       at(0,-17,flip*(open-.45)*.9,()=>{
         bar(gold,3,-35,0,35,0)
         both(s=>at(28*s,0,-flip*(open-.45)*.9,()=>{
           path(ivory,[-10,22,0,0,10,22],1);path(gold,[-14,20,0,27,14,20])
           if(s===flip)path(red,[0,19,-7,12,-3,8,0,11,4,7,7,12])
           else box(ink,-5,12,10,8)
         }))
       });bar(wood,4,0,-25,0,12);break
     case 30:
       each(14,i=>{
         const a=i*.41+tick*3,r=34-i*1.8
         disc(ink,r*cos(a),r*sin(a)*.65,7);disc(jade,r*cos(a),r*sin(a)*.65,5)
       })
       at(34*cos(tick*3),22*sin(tick*3),tick*3,()=>{
         face(0,0,0,jade);both(s=>bar(gold,2,s*7,-8,s*14,-22))
       });break
     case 31:
       each(4,i=>at(41-i*24,6*sin(i+tick*6),0,()=>{
         box(wood,-3,-15,6,33);path(ivory,[8,-13,-4,-13,-13,-7,-4,-2,8,-2])
       }))
       at(41-open*82,0,-.2,()=>{box(red,-9,-6,18,12);bar(gold,1,-9,-6,0,1,9,-6)})
       break
     case 32:
       each(6,i=>at((i-3)*12,-30+(i*17+tick*48)%41,tick*3+i,()=>{
         path('#b4adbf',[-4,-6,4,-4,3,5,-3,8]);box(ink,-2,-3,3,2)
       }))
       at(0,5,.18,()=>{bar(ivory,6,-30,0,30,0);both(s=>bar('#e8cdac',3,s*19,-14+open*14,s*19,-9+open*14))})
       break
     case 33:
       both(s=>bar(wood,5,s*36,15,s*31,-21,s*15,-31,s*6,-22))
       at(0,-24,sin(tick*6)*.55,()=>{
         both(s=>bar(jade,1,s*8,0,s*15,26))
         path(wood,[-19,21,19,21,9,34,-10,34]);bar(gold,2,-19,21,19,21)
       })
       each(6,i=>disc('#ff9ac5',(i%2?1:-1)*(14+i*3),-26+((tick*31+i*13)%36),3));break
     case 34:
       disc('#fff1b3',0,6-27*open,16);disc(ink,5,1-27*open,13)
       each(5,i=>bar(blue,1,-24+i*3,6+i*3,24-i*3,6+i*3))
       path(jade,[-33,-21,-20,16,17,14,32,-24],2);break
     case 35:
       each(6,i=>{
         const s=i%2?1:-1,y=i*7-18,x=(38-61*open)*s
         bar(red,2,s*55,y-6,x,y,x+16*s,y+3)
         bar(ivory,2,x,y,x+19*s,y)
         box(ink,x+15*s,y-1,2,2)
       });break
     case 36:
       box('#d3b082',-26,-19,52,38)
       each(6,i=>bar(ink,2,i*7-19,-14,i*7-19,10-i%3*4))
       at(44*open-22,0,.62,()=>{bar(wood,5,0,-38,0,-8);tooth(0,-8,0,13)})
       bar(ink,6,-22,8,-22+44*open,-3);break
     case 37:
       both(s=>at(s*(34-24*open),sin(tick*7+s)*7,0,()=>{
         box('#665388',-13,-9,26,20);path('#b896bf',[-19,-8,0,-23,19,-8])
         box(gold,-4,-3,8,14);each(3,i=>bar('#9ee2ff',1,-10+i*10,12,-14+i*10,23))
       }));break
     case 38:
       each(3,i=>{const x=(i-1)*20,y=-21+open*(15+i*3)
         box(red,x-5,y,10,14-y);box('#ff8e64',x-4,y,3,12-y)
         bar(ivory,1,x,y,x,y-4)
         if(!hit)path(gold,[x-4,y-4,x+24*open,y-19,x+5,y-5])
         else bar('#dcbac3',1,x,y-4,x+18*k,y-12,x+12*k,y-24)
       });break
     case 39:
       at(0,0,heading,()=>both(s=>each(3,i=>{
         const u=(tick*83-i*26)%92
         at(u-35,s*9,0,()=>{
           path('#ff7634',[-31,2,0,-5,5,3])
           bar(ivory,3,-6,-4,1,-5,5,0,1,5,-6,4)
         })
       })));break
     case 40:
       face(0,0,0,blue)
       both(s=>each(3,i=>{const x=s*(10+(1-open)*22+i*7)
         bar(blue,2,x,-9,x+s*4,0,x,10)
       }))
       bar(red,3,-9,5,9,5);each(4,i=>bar(ivory,1,i*4-7,2,i*4-5,8));break
     case 41:
       at(0,-22*(1-open),0,()=>{
         path('#c76a48',[-18,-8,16,-8,13,13,3,21,-14,13])
         each(6,i=>{const x=i*6-15;bar(gold,4,x,-6,x*1.4,-19-(i%3)*4)})
         eye(0,3,11)
       });break
     case 42:
       each(9,i=>{const h=6+15*open*(.55+.45*sin(tick*12+i))
         box('#956356',i*10-44,16-h,9,h);box(gold,i*10-44,15-h,9,2)
       })
       disc(ink,0,-5,16+7*bounce);disc(red,0,-5,14+7*bounce)
       bar(ivory,2,-18,-5,-6,-5,-3,-13,1,4,6,-5,18,-5);break
     case 43:
       box(wood,-19,-21,38,9);box(gold,-21,-12,42,3)
       each(3,i=>{const x=(i-1)*9
         bar(gold,2,x,-10,x,3);bar(ivory,1,x,3,x+9*sin(tick*8+i),12,x-5,15+19*open)
       })
       at(0,15+12*open,PI,()=>face(0,0,0,gold));break
     case 44:
       at(0,0,heading,()=>{
         path('#aa936f',[-42,0,-22,15,22,15,42,0])
         each(7,i=>{const x=i*9-27;bar(ivory,3,x,9,x*.86,-12-6*sin(i+tick*6));disc(ivory,x*.86,-12-6*sin(i+tick*6),3)})
         bar(wood,2,-34,2,34,2)
       });break
     case 45:
       at(0,0,-.39,()=>{
         box(ink,-14,-26,28,52);both(s=>box(wood,s*13-2,-24,4,48))
         at(17*(1-open),0,.53*(1-open),()=>{
           box(wood,-12,-24,24,48);tag(0,0,.08)
           both(s=>both(t=>disc(gold,s*8,t*18,2)))
         })
       });break
     case 46:
       each(3,i=>at((i-1)*27,-15+6*(i%2),.4*sin(tick*6+i),()=>{
         bar(jade,1,0,-17,0,12);path(blue,[-10,2,-5,-8,5,-8,10,2]);tag(0,14+23*bounce,.13)
       }))
       bar(red,2,-39,13,39*open,4);break
     case 47:
       each(9,i=>{const a=i*T/9+tick*.4;eye(36*cos(a),24*sin(a),7,-2*cos(a))})
       eye(0,0,20,flip*5*(1-open));break
     case 48:
       each(5,i=>{const x=i*13-26
         box(wood,x-6,-24,12,48);each(3,j=>disc(gold,x,-17+j*17,2))
       })
       bar(ink,5,-36,5,36,5);bar(gold,5,-34*open,5,34*open,5)
       each(3,i=>bar(ivory,2,-17+i*14,-24,-21+i*14,-6+21*open));break
     case 49:
       box(ivory,-34*open,-22,68*open,44)
       both(s=>bar(wood,5,s*34*open,-26,s*34*open,26))
       each(6,i=>box(ink,(i*9-24)*open,-17,2,24-i%3*4))
       bar(red,4,-32*open,12,32*open,-15)
       if(hit){box(red,8,1,18,18);path(ivory,[11,4,22,4,11,15,22,15,17,4],2)}
       break
   }
   g.restore()
 }
 window.caseAct=draw
})()
