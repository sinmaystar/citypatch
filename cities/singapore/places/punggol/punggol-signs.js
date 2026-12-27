import * as T from 'three'
import {mesh} from '../../streets/kit.js'
import {P} from './punggol-plan.js'
import {box,segment} from '../botanic/botanic-kit.js'
const signs=[[-3.627,47.748,1],[4.702,36.645,-1],[-9.854,-4.346,1]]
let map
// A small two-sided fingerpost. The Kelong Bridge is east of Adventure
// and the Jewel Bridge lies around the bend to the west.
function panels(){
 if(map)return map
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const g=c.getContext('2d')
 function arrow(x,y,s){
    g.save();g.translate(x,y);g.scale(s,1)
    g.fillStyle='#ffdf80';g.beginPath()
    for(const [u,v] of [[-35,-7],[15,-7],[-5,-26],[6,-36],[42,0],[6,36],[-5,26],[15,7],[-35,7]])g.lineTo(u,v)
    g.closePath();g.fill();g.restore()
 }
 const data=['Jewel Bridge','Kelong Bridge','Adventure Bridge','Punggol Waterway Park']
 for(let i=0;i<4;i++){
   g.save();g.translate(0,i*128)
   g.fillStyle=i===3?'#54744d':i===2?'#674630':'#2c4943';g.fillRect(0,0,1024,128)
   g.fillStyle='#fbf3df'
   g.font=i===3?'bold 67px Arial':'bold 72px Arial';g.textAlign='center'
   g.fillText(data[i],512,89,i>=2?868:760)
   if(i<2)arrow(85,64,-1)
   else if(i===2){
      g.strokeStyle='#f5ae56';g.lineWidth=7
      for(const j of [-1,1]){
         g.beginPath();g.moveTo(512+j*452,26);g.lineTo(512+j*452,102);g.stroke()
      }
   }else{
      g.fillStyle='#bed5ad';g.fillRect(39,108,946,3)
   }
   g.restore()
 }
 // Render a second set of arrows without mirroring any lettering.
 const back=document.createElement('canvas')
 back.width=c.width;back.height=c.height
 const h=back.getContext('2d')
 h.drawImage(c,0,0)
 for(let i=0;i<2;i++){
   h.fillStyle='#2c4943';h.fillRect(0,i*128,153,128)
   h.save();h.translate(1024,0);h.scale(-1,1)
   h.drawImage(c,0,i*128,153,128,0,i*128,153,128);h.restore()
 }
 const full=document.createElement('canvas')
 full.width=1024;full.height=1024
 const t=full.getContext('2d');t.drawImage(c,0,0);t.drawImage(back,0,512)
 const tx=new T.CanvasTexture(full);tx.anisotropy=4;tx.colorSpace=T.SRGBColorSpace
 map=new T.MeshLambertMaterial({map:tx})
 return map
}
function ground(sg,u,v){
 const [x,,z]=P(u,0,v)
 return sg.land(x,z)
}
export function reserveSigns(sg){
 for(const [u,v] of signs){
    const y=ground(sg,u,v)
    segment(sg,P,[u-.083,v],[u+.083,v],.083,y+2.751)
 }
}
export function postSigns(sg,root,k,level){
 if(!level||typeof document==='undefined')return
 const xyz=[],uv=[],index=[]
 for(const [u,v,s] of signs){
    const y=ground(sg,u,v)
    const col=0x3d433c
    k.rod(col,P(u,y-.129,v),P(u,y+2.717,v),.071,.063,9)
    k.rod(0x71756c,P(u,y+2.721,v),P(u,y+2.806,v),.074,.013,9)
    k.rod(col,P(u,y-.089,v),P(u,y+.137,v),.133,.118,10)
    for(let i=0;i<4;i++){
       const w=i===3?1.581:i===2?1.492:1.22
       const h=w/8,m=y+1.958+i*.223
       const center=i<2?u+s*(i?.15:-.15):u
       box(k,P,col,center,m,v,w+.052,h+.044,.14)
       for(const a of [-1,1]){
          const id=i<2&&((a===1)===(i===1))?i+4:i
          const top=1-(id+.011)/8,bottom=top-.978/8
          const n=xyz.length/3
          for(const [r,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
             xyz.push(...P(center+r*a*w*.5,m+t*h*.5,v+a*.075))
             uv.push(r<0?.002:.998,t<0?bottom:top)
          }
          index.push(n,n+1,n+2,n,n+2,n+3)
       }
    }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 mesh(root,'Punggol Waterway • route signs',g,panels())
}
