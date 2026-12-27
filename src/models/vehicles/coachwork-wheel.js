import * as T from 'three'
import {distant,joint,half,p,pi,sides} from '../actors/actors-model.js'
import {piece,tyre,blocks,nickel,steel,bezel,polish,sidewall,flank} from './coachwork.js'

// A radial cross-section keeps the shoulder round and the alloy lip
// continuous. All rolling parts rotate about local X, including tread.
const tau=2*pi
function casing(parts,close){
 const {add,tube,box,ring,bar}=parts
 const lathe=(color,profile,n)=>add(new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),n).rotateZ(-half),color)
 const steps=close?48:20
 lathe(tyre,close?[
    [-.142,.227],[-.155,.244],[-.164,.267],[-.174,.302],[-.168,.36],[-.15,.394],[-.129,.415],[-.091,.423],
    [0,.426],[.091,.423],[.13,.416],[.153,.396],[.172,.35],[.178,.302],[.17,.267],[.159,.245],[.145,.224]
 ]:[[-.152,.225],[-.162,.385],[-.123,.436],[.114,.436],[.168,.39],[.171,.29],[.15,.219]],steps)
 lathe(bezel,[[-.16,.224],[-.137,.241],[.145,.241],[.173,.25],[.182,.24],[.18,.227],[.144,.222],[.081,.218]],steps)
 tube(steel,.038,0,0,.225,.227,0,half,.225,steps)
 tube(flank,.153,0,0,.213,.009,0,half,.213,steps)
 if(close){
   // The shoulders wrap through a turn onto the sidewall. A chevron
   // planform leaves drainage channels between the interleaved tread rows.
   // Build a single indexed surface to avoid generating hundreds of boxes.
   const pts=[],idx=[]
   function block(side,angle,u,v,tread,width){
      const start=pts.length/3
      const face=(x,a,r)=>pts.push(side*x,r*Math.cos(angle+a),r*Math.sin(angle+a))
      for(const [x,y,dy,dx] of tread){
        face(x,u+dx,y);face(x,v+dx,y);face(x,v+dx+width,y-dy);face(x,u+dx-width,y-dy)
      }
      function quad(a,b,c,d){
         if(side>0)idx.push(a,b,c,a,c,d)
         else idx.push(a,c,b,a,d,c)
      }
      for(let i=1;i<tread.length;i++)for(let j=0;j<4;j++){
        const a=start+(i-1)*4+j,b=start+(i-1)*4+(j+1)%4
        quad(a,b,b+4,a+4)
      }
      quad(start+3,start+2,start+1,start)
      const end=start+(tread.length-1)*4
      quad(end,end+1,end+2,end+3)
   }
   for(let j=0;j<41;j++)for(const sign of sides){
      const a=j*tau/41+(sign===1?.058:0)
      block(sign,a,-.053,.051,[
        [.077,.435,.014,-.023],[.114,.431,.017,.009],[.14,.416,.021,.004],
        [.159,.397,.026,-.012],[.175,.368,.022,-.004],[.179,.347,.008,.003]
      ],.007)
      block(sign,a+.057,-.054,.048,[
        [.003,.443,.018,.015],[.036,.444,.022,-.004],[.063,.439,.015,-.027]
      ],.009)
   }
   const tread=new T.BufferGeometry()
   tread.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   tread.setIndex(idx)
   tread.computeVertexNormals()
   add(tread,blocks)
   lathe(sidewall,[[.173,.365],[.174,.36],[.17,.347]],steps)
   lathe(sidewall,[[.171,.269],[.177,.264],[.173,.257]],steps)
   lathe(sidewall,[[.176,.34],[.18,.3365],[.176,.334]],steps)

   lathe(bezel,[[.147,.22],[.165,.214],[.175,.202],[.175,.194],[.169,.191]],steps)
   for(let i=0;i<16;i++){
    const a=i*tau/16
    const x=(r)=>r*Math.cos(a),z=r=>r*Math.sin(a)
    tube(polish,.181,x(.235),z(.235),.0065,.013,0,half,.0065,5)
   }
 }
 // Six swept spokes join an inset, perforated hub to a beadlock ring.
 for(let j=0;j<6;j++){
   const a=tau*j/6,y=Math.cos(a),z=Math.sin(a)
   if(close){
     for(const s of sides){
      const t=a+.226*s
      const y1=Math.cos(t),z1=Math.sin(t)
      const spoke=(r,angle,x)=>[x,r*Math.cos(angle),r*Math.sin(angle)]
      const A=spoke(.076,a+.068*s,.205),B=spoke(.207,t-.079*s,.183)
      const C=spoke(.207,t+.079*s,.183),D=spoke(.076,a+.391*s,.205)
      const front=s===1?[A,B,C,D]:[D,C,B,A],back=front.map(([x,y,z])=>[x-.024,y,z])
      parts.quad(s>0?bezel:steel,...front)
      for(let i=0;i<4;i++)parts.quad(steel,front[i],back[i],back[(i+1)%4],front[(i+1)%4])
      bar(bezel,[.203,.104*y,.104*z],[.181,.196*y1,.196*z1],.004,5)
     }
     tube(flank,.209,.079*y,.079*z,.019,.019,0,half,.019,9)
     tube(polish,.222,.079*y,.079*z,.013,.013,0,half,.013,6)
   }else box(nickel,.174,.144*y,.144*z,.023,.138,.039,0,a)
 }
 tube(bezel,.18,0,0,.096,.049,0,half,.103,close?24:12)
 tube(flank,.211,0,0,.061,.039,0,half,.062,close?24:12)
 tube(0x55615d,.234,0,0,.045,.012,0,half,.048,close?24:12)
 if(close){
   ring(bezel,.241,0,0,.036,.003,0,half,18)
   box(p.ink,.241,0,0,.003,.033,.033,0,pi*.25)
 }
}

export function wheel(parent,mat,side,spare=false){
 const mount=joint(parent),rim=joint(mount)
 if(side<0)rim.rotation.y=pi
 const near=piece(rim,'wheel-harbor',mat,parts=>casing(parts,true))
 const far=piece(rim,'wheel-road',mat,parts=>casing(parts,false))
 distant(rim,near,far,26)
 return mount
}
