import * as T from 'three'
import {pi,half,sides} from '../actors/actors-model.js'
import {garment} from '../actors/gear-tailor.js'
import {canvas,enamel,leather,alloy,lens,loft} from '../actors/rig-surfaces.js'

const {sin,cos,abs,max,sqrt}=Math
const {lerp,smoothstep}=T.MathUtils
const seal=leather(0x171b1c),rubber=leather(0x2c2e2c),shell=enamel(0xd7d4c6),insert=alloy(0x465053)
const dark=enamel(0x303838),red=enamel(0xc2512e),nickel=alloy(0x8a9397),steel=alloy(0x565f61)

// Helmet sections in mm from the visor pivots. The leading edge of the
// chin bar sits well ahead of the mouth. The liner rises at the nape.
const rings=[
 [146,0,4,4],[145,15,14,22],[142,32,32,43],[136,48,52,63],
 [127,65,71,82],[115,80,87,100],[102,91,100,114],[85,102,114,125],
 [66,110,124,135],[53,114,131,140],[37,117,136,143],[14,119,141,145],
 [-9,119,142,144],[-29,117,142,140],[-44,114,144,134],[-60,111,150,127],
 [-79,107,159,115],[-93,103,164,107],[-106,99,167,100],[-117,96,166,94],
 [-123,93,160,90],[-130,87,149,79],[-133,78,136,74]
]
function at(a,h,lift=0){
 let k=1
 while(k<rings.length-1 && rings[k][0]>h)k++
 const A=rings[k-1],B=rings[k],f=(A[0]-h)/(A[0]-B[0])
 const r=lerp(A[1],B[1],f),nose=lerp(A[2],B[2],f),back=lerp(A[3],B[3],f)
 const c=cos(a),s=sin(a),chin=smoothstep(-h,27,97)
 const side=1+chin*(.07-.24*max(c,0)**2)
 const y=h+smoothstep(-h,42,136)*(10.5-30*c-9*c*c)
 // The skirt turns inwards just behind the sealed eye port.
 const crease=-2.3*max(0,1-abs(h+50-13*c)/7)*smoothstep(abs(s),.25,.92)
 return [(side*r+lift+crease)*s*.001,y*.001,
   (.5*(back-nose)-(.5*(nose+back)+lift+crease)*c)*.001]
}

// UV is a local 2D patch on the helmet. Matching samples on the return of
// every seal avoid slits between independently shaded pieces.
function panel(add,color,cols,rows,fn,flip=false){
 const pos=[],idx=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const k=j*(cols+1)+i
   pos.push(...fn(i/cols,j/rows))
   if(i&&j){
     if(!flip)idx.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
     else idx.push(k-cols-2,k,k-cols-1,k-cols-2,k-1,k)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setIndex(idx);g.computeVertexNormals()
 add(g,color)
}

function eyePort(add) {
 // One broad spherical shield, a black EPDM seal and two small rolled
 // steps. Angle is measured from the front and tapers at the hinges.
 const pane=(u,v,depth,border=0)=>{
    const w=u*2-1,a=(1.401+.011*border)*w
    const end=smoothstep(abs(w),.812,1)
    const top=50-7*w*w+border-6*end
    const bot=-41+22*w*w-4*max(0,1-abs(w)*5)-border+16*end
    const h=lerp(top,bot,v)
    const rx=120.5+depth-.00142*h*h
    const rz=156+depth-((h+12)**2)*.0047
    return [sin(a)*rx*.001,h*.001,-rz*cos(a)*.001]
 }
 const glass=(u,v)=>pane(u,v,4)
 panel(add,lens(0x15232b),56,12,glass)
 for(const [point,n,flip] of [[t=>[t,0],56,true],[t=>[t,1],56,false],[t=>[0,t],12,false],[t=>[1,t],12,true]]){
    for(const [c,d0,d1,b0,b1] of [[dark,4,4.7,0,1],[nickel,4.7,4.1,1,1.8],[seal,4.1,3,1.8,5.2],[rubber,3,-12,5.2,5.2]])
      panel(add,c,n,1,(u,v)=>pane(...point(u),lerp(d0,d1,v),lerp(b0,b1,v)),flip)
 }
}

function shellStripe(add){
 // Cream enamel, a narrow rescue-orange line rounding onto the flanks,
 // and dark composite reinforcements below the visor pivot.
 for(const s of sides){
  for(const [c,top,depth] of [[dark,0,15],[red,17,5]]){
   panel(add,c,36,2,(u,v)=>{
      const a=lerp(1.27,pi,u)
      return at(a*s,lerp(-47,7,u**.8)+5*sin(pi*u)+4*sin(2*pi*u)-top-v*depth,1.08)
   },s<0)
  }
  for(const [c,edge,width] of [[dark,0,.202],[red,.238,.056]]){
   panel(add,c,6,14,(u,v)=>{
     const h=lerp(127,55,v)
     return at((.245+.69*v+edge+width*u)*s,h,1.96)
   },s<0)
  }
  // A chamfered vent, closed on all four sides.
  const scoop=(a,b,c,d,lift,shade)=>{
    const pts=(u,v,e=1)=>at(s*lerp(a,b,u),lerp(c,d,v)+2*sin(u*pi),1.04+e*lift*(.8+.2*sin(pi*u))*(.23+.77*smoothstep(v,.12,1)))
    panel(add,shade,10,5,pts,s<0)
    for(const [edge,flip] of [[0,s>0],[1,s<0]]){
      panel(add,rubber,5,1,(u,v)=>pts(edge,u,v),flip)
      panel(add,edge?seal:insert,10,1,(u,v)=>pts(u,edge,v),!flip)
    }
  }
  scoop(.39,.87,120,91,6,dark)
  scoop(.437,.823,100,89,6.5,seal)
  scoop(2.09,3.12,88,59,19,dark)
  scoop(2.17,3.11,67,54,17,seal)
  scoop(2.26,3.08,63,57,18.5,insert)
  scoop(2.37,2.98,47,34,7,dark)
  for(const h of [-58,-71,-84])scoop(.495,1.19,h,h-8,3.2,rubber)
  panel(add,red,18,3,(u,v)=>at(s*lerp(.448,1.65,u),-102+11*u-v*(7-3*u),1.55),s<0)
 }
}

export function helmet(head,mat){
 garment(head,'pilot-helmet',mat,({box,tube,add,bar})=>{
   panel(add,shell,72,rings.length-1,(u,v)=>at(u*pi*2,rings[Math.round((rings.length-1)*v)][0]))
   panel(add,seal,64,3,(u,v)=>at(2*pi*u,-116-v*15,2.2))
   panel(add,rubber,64,1,(u,v)=>at(2*pi*u,-115-v*3,3.2))
   panel(add,seal,64,1,(u,v)=>at(2*pi*u,-131,2.2-28*v))
   add(loft([[-.054,.086,.087,0,.67],[-.11,.084,.085,-.008],[-.141,.076,.076,-.012,.67],[-.176,.067,.063,-.007,.58],[-.197,.061,.06]],32),canvas(0x27292a))
   eyePort(add)
   shellStripe(add)
   for(const s of sides){
     // One flush pivot housing per temple, vented chin trim and a
     // reveal molded around the central filter.
     const pivot=(x,r,t,c,n=24)=>tube(c,s*x,.009,-.004,r,t,0,half,r,n)
     pivot(.119,.038,.008,seal)
     pivot(.124,.033,.005,dark)
     pivot(.127,.023,.003,insert)
     pivot(.129,.017,.002,rubber)
     pivot(.13,.0084,.002,nickel,12)
     pivot(.131,.005,.002,seal,6)
     for(const k of [-1,0,1]){
       const a=k*.85
       tube(nickel,s*.1268,.009+.028*cos(a),-.004+.028*sin(a),.0027,.0024,0,half,.0027,6)
     }
     panel(add,dark,8,6,(u,v)=>at(s*lerp(.001,.46-.172*v,u),-56-54*v+5*u,3.8),s<0)
     panel(add,seal,6,6,(u,v)=>at(s*lerp(.04,.396-.156*v,u),-63-39*v+5*u,4.5),s<0)
     for(let i=0;i<5;i++){
       const a=.081+.063*i
       panel(add,insert,2,4,(u,v)=>at(s*(a*(1-.4*v)+u*.021),-64-36*v+3*u,5.2),s<0)
     }
     box(rubber,s*.033,-.036,-.154,.013,.008,.013,.002,0,-s*.23)
   }
   // Embossed fleet number on the back and small retroreflective tabs.
   for(const s of sides){
     box(seal,s*.012,.034,.144,.022,.03,.005,.002,0,s*.09)
     box(shell,-.012,.034+s*.009,.147,.012,.0028,.001)
     box(shell,-.012+s*.005,.034,.147,.0028,.019,.001)
     box(nickel,.032*s,.025,.141,.01,.009,.002,.001,0,s*.232)
   }
   box(shell,.012,.043,.147,.014,.0028,.001)
   box(shell,.012,.034,.147,.003,.021,.001,0,0,0,-.48)
   // Rounded radio intercom on the left, adjusted to the jaw rake.
   box(seal,-.109,-.058,.016,.018,.041,.079,.007,-.229,-.145)
   box(insert,-.118,-.058,.016,.008,.034,.073,.004,-.229,-.145)
   tube(rubber,-.123,-.06,.007,.012,.005,0,half,.012,16)
   bar(red,[-.121,-.05,.031],[-.122,-.053,.042],.0019)
 }).position.z=-.023
}
