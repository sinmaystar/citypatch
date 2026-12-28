import * as T from 'three'
import {paintSheet} from '../materials/source.js'
import {Strait} from '../../../art/sg-people-motors.js'
import {moulding} from '../actors/rig-blender.js'
import {surfaceData} from './coachwork.js'

// Three editable Blender collections. Geometry is indexed, with hard edges
// and baked local ambient occlusion preserved at mouldings and panel gaps.
const groups={Strait},cache=new Map()
export function panels(parent,mat,name){
 if(!cache.has(name))cache.set(name,moulding(groups[name],surfaceData))
 const o=new T.Mesh(cache.get(name),mat)
 o.name=name
 o.castShadow=o.receiveShadow=true
 parent.add(o)
 return o
}

// One shared decal atlas. Fictional markings follow the colour and placement
// of a local registration, without relying on a photo or a copied car badge.
const labels=new Map()
let atlas,serial=0
const width=1024,rowHeight=96
const letters=['SMP 3816K','SLT 5207S','SGK 7584D','SPC 1908G','SKA 3813U','SNU 4139A','SJC 2943J','SLL 7061V']
function makeAtlas(){
 const c=paintSheet(width,2048)
 const k=c.getContext('2d')
 k.textAlign='center';k.textBaseline='middle'
 function label(key,row,col,txt,fg,bg,size=76,narrow=1){
   const x=col*512+6,y=row*rowHeight+6,w=500,h=84
   if(bg){k.fillStyle=bg;k.fillRect(x-2,y-2,w+4,h+4)}
   k.fillStyle=fg
   k.font='bold '+size+'px Arial, sans-serif'
   k.save();k.translate(x+w/2,y+h/2+3)
   const sx=w*narrow/Math.max(1,k.measureText(txt).width)
   k.scale(sx,1);k.fillText(txt,0,0);k.restore()
   labels.set(key,[x,y,w,h])
 }
 for(let i=0;i<8;i++){
   label('front'+i,i,0,letters[i],'#131e22','#e7e7dc',82,.925)
   label('rear'+i,i,1,letters[i],'#131e22','#e6bb41',82,.925)
 }
 label('trim',12,0,'S T R A I T','#cad0c9',null,72)
 label('door',12,1,'4 × 4  /  T D','#272f2f',null,70)
 label('stop',14,1,'P   R   N   D','#f5f3e7','#191f23',63,.82)
 k.save();k.translate(20,1560)
 k.beginPath();k.rect(0,0,470,238);k.clip()
 k.fillStyle='#142426';k.fillRect(-4,-4,476,246)
 k.fillStyle='#132926';k.fillRect(0,0,470,238)
 k.strokeStyle='#55766e';k.lineWidth=9
 for(let i=0;i<10;i++){
   k.beginPath();k.moveTo(i*65-210,0);k.lineTo(i*65-80,239);k.stroke()
   k.beginPath();k.moveTo(0,i*65-100);k.lineTo(471,i*65-410);k.stroke()
 }
 k.strokeStyle='#7ebcc6';k.lineWidth=15
 k.beginPath();k.moveTo(4,212);k.lineTo(258,68);k.lineTo(361,81);k.lineTo(427,47);k.stroke()
 k.fillStyle='#192c30';k.fillRect(0,0,472,47)
 k.fillStyle='#ccddd5';k.font='bold 26px Arial';k.fillText(/* on sign */'NAVIGATION    /    GPS',232,25)
 k.restore()
 labels.set('nav',[20,1560,469,237])
 const texture=new T.CanvasTexture(c)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
 atlas=new T.MeshStandardMaterial({map:texture,alphaTest:.34,roughness:.48,metalness:.17})
}
export function markings(parent){
 if(typeof document==='undefined')return null
 if(!atlas)makeAtlas()
 const idx=serial++%8
 const points=[],uv=[],indices=[]
 function quad(id,a,b,c,d,u0=0,u1=1){
   const at=points.length/3
   points.push(...a,...b,...c,...d)
   const [x,y,w,h]=labels.get(id)
   const s=(x+w*u0)/width,j=(x+w*u1)/width,v=1-(y+h)/2048,k=1-y/2048
   uv.push(s,v,j,v,j,k,s,k)
   indices.push(at,at+1,at+2,at,at+2,at+3)
 }
 function flat(id,x,y,z,w,h,ang=0,front=false){
   const p=(u,v)=>[x+(front?-u:u)*w*.5,y+v*h*.5*Math.cos(ang),z+v*h*.5*Math.sin(ang)]
   quad(id,p(-1,-1),p(1,-1),p(1,1),p(-1,1))
 }
 flat('front'+idx,0,.522,-2.084,.467,.118,0,true)
 flat('rear'+idx,-.574,.525,2.022,.454,.115)
 flat('trim',0,.936,-1.981,.537,.045,0,true)
 flat('nav',.022,1.061,-.231,.271,.125,.154)
 flat('stop',.074,.838,-.112,.192,.044,-Math.PI*.5)
 for(const s of [-1,1]){
   const p=(u,v)=>[s*.905,.774+.032*v,-.288-s*.216*u]
   quad('door',p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5))
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices)
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,atlas)
 mesh.receiveShadow=true
 mesh.name='registration • '+letters[idx]
 parent.add(mesh)
 return mesh
}
