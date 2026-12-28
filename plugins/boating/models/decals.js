import {t as msg} from '../messages.js'
import * as T from 'three'
import {paintSheet} from '../../../src/models/materials/source.js'

export function decals({registrationPrefix='CP',sternLabel='R E E F    1 8'}){
 const labels=new Map(),geometry=new Set()
 const width=1024,rowHeight=96
 const registrations=['1837 C','6813 E','3928 M','2465 X','8651 B','7142 K','3952 R','2744 A']
   .map(id=>registrationPrefix+' '+id)
 let atlas,serial=0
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
  for(const [i,id] of registrations.entries()){
    label('sea'+i,8+(i>>1),i%2,id,'#eeeae1',null,82)
  }
  label('name',13,0,'R E E F    1 8','#18364a',null,74)
  label('motor',13,1,/* on sign */'90  EFI','#dcdfda',null,75)
  label('stern',15,0,sternLabel,'#253d4c',null,68)
  k.save();k.translate(532,1560)
  k.beginPath();k.rect(0,0,470,238);k.clip()
  k.fillStyle='#142426';k.fillRect(-4,-4,476,246)
  k.fillStyle='#89b5b9';k.fillRect(5,4,340,229)
  for(let i=0;i<4;i++){
    k.fillStyle=['#a1c7c4','#a9d9d4','#e1dfb6','#c4bc87'][i]
    k.beginPath();k.moveTo(7,5)
    k.lineTo(312-i*42,5);k.bezierCurveTo(210-i*31,91,119-i*15,41,112-i*19,126)
    k.lineTo(32,182-i*24);k.lineTo(7,202-i*27);k.fill()
  }
  k.strokeStyle='#cb3931';k.lineWidth=4;k.setLineDash([7,5])
  k.beginPath();k.moveTo(254,132);k.lineTo(159,86);k.lineTo(102,129);k.stroke();k.setLineDash([])
  k.fillStyle='#153e4b';k.beginPath();k.moveTo(256,127);k.lineTo(277,129);k.lineTo(267,146);k.fill()
  k.fillStyle='#cee7df';k.font='bold 25px Arial';k.fillText(msg('depthGauge'),409,48);k.fillText(msg('headingGauge'),409,152)
  k.font='38px Arial';k.fillText('5.2 m',403,88);k.fillText('074°',403,191)
  k.restore()
  labels.set('plot',[532,1560,469,237])
  const texture=new T.CanvasTexture(c)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
  atlas=new T.MeshStandardMaterial({map:texture,alphaTest:.34,roughness:.48,metalness:.17})
 }
 function markings(parent){
  if(typeof document==='undefined')return
  if(!atlas)makeAtlas()
  const idx=serial++%registrations.length
  const points=[],uv=[],indices=[]
  function quad(id,a,b,c,d,u0=0,u1=1){
    const at=points.length/3
    points.push(...a,...b,...c,...d)
    const [x,y,w,h]=labels.get(id)
    const s=(x+w*u0)/width,j=(x+w*u1)/width,v=1-(y+h)/2048,k=1-y/2048
    uv.push(s,v,j,v,j,k,s,k)
    indices.push(at,at+1,at+2,at,at+2,at+3)
  }
  function flat(id,x,y,z,w,h,ang=0){
    const p=(u,v)=>[x+u*w*.5,y+v*h*.5*Math.cos(ang),z+v*h*.5*Math.sin(ang)]
    quad(id,p(-1,-1),p(1,-1),p(1,1),p(-1,1))
  }
  flat('plot',-.201,.974,-.286,.276,.146,-.491)
  flat('stern',0,.435,2.221,.216,.034)
  for(const s of [-1,1]){
    // Follow the gentle flare in the aft section of the moulded hull.
    const side=(u,y)=>{
     const z=.418-s*(u-.5)*.741
     const w=1.176-.012*z*z
     return [s*(w*(.946+(y-.412)*.216)+.003),y,z]
    }
    for(let j=0;j<8;j++){
      const a=j/8,b=(j+1)/8
      quad('sea'+idx,side(a,.395),side(b,.395),side(b,.505),side(a,.505),a,b)
    }
    const p=(u,v)=>[s*1.177,.638+.026*v,.111-s*.435*u]
    quad('name',p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5))
  }
  const g=new T.BufferGeometry()
  geometry.add(g)
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,atlas)
  mesh.receiveShadow=true
  mesh.name='registration • '+registrations[idx]
  parent.add(mesh)
  return mesh
 }
 function motorBadge(parent){
  if(typeof document==='undefined')return
  if(!atlas)makeAtlas()
  const [x,y,w,h]=labels.get('motor')
  const g=new T.PlaneGeometry(.259,.076)
  geometry.add(g)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+w*uv.getX(i))/width,1-(y+h*(1-uv.getY(i)))/2048)
  const panel=new T.Mesh(g,atlas)
  panel.position.set(0,.753,.407)
  panel.rotation.x=-.123
  parent.add(panel)
 }

 function dispose(){
  for(const mesh of geometry)mesh.dispose()
  geometry.clear()
  atlas?.map.dispose()
  atlas?.dispose()
 }
 return {markings,motorBadge,dispose}
}
