import * as T from 'three'
import words from './inscriptions.json' with {type:'json'}
import {box,point} from './stairs.js'
import {hash} from '../../../src/models/structures/kit.js'

const {PI,ceil,floor,cos,sin}=Math
const w=1024,h=512,height=4*h+224,scale=1.73
const pixel=(x,z)=>[236+scale*(x+66),284+scale*z]
const circle=(ctx,x,y,r,ink)=>{
  ctx.beginPath()
  ctx.arc(x,y,r,0,2*PI)
  ctx.fillStyle=ink
  ctx.fill()
}

function directory(c,hall,text){
  c.fillStyle='#edf1ed'
  c.fillRect(0,0,w,h)
  c.fillStyle='#19363d'
  c.fillRect(0,0,w,72)
  text(words.directory,24,37,577,39,'white')
  text('Bell Tower Pedestrian Underpass',496,37,501,25,'#e9c88c')
  c.strokeStyle='#c1c9c6'
  c.lineWidth=41
  c.beginPath()
  c.moveTo(0,285)
  c.lineTo(464,285)
  c.moveTo(246,80)
  c.lineTo(246,h)
  c.stroke()
  circle(c,246,285,115,'#c1c9c6')
  circle(c,246,285,86,'#bbcf9e')
  c.fillStyle='#92583b'
  c.fillRect(213,252,66,66)
  text(words.bell[0],219,283,55,24,'#fff')
  c.beginPath()
  for(const [i,p] of hall.boundary.entries()){
    if(!i)c.moveTo(...pixel(...p))
    else c.lineTo(...pixel(...p))
  }
  c.closePath()
  c.strokeStyle='#1d6572'
  c.lineWidth=2
  c.fillStyle='#468b9a'
  c.fill()
  c.stroke()
  for(const [i,f] of hall.stairs.entries()){
    const [x,z]=pixel(...f.point(f.len,0))
    c.beginPath()
    c.moveTo(...pixel(f.x,f.z))
    c.lineTo(x,z)
    c.strokeStyle='#447583'
    c.lineWidth=7
    c.stroke()
    const left=510+248*floor(i/5),top=120+57*(i%5)
    for(const [a,b] of [[x,z],[left,top]]){
      circle(c,a,b,17,'#17343d')
      text(i+1,a-(i<9?6:11),b,24,21,'#fff')
    }
    text(words[f.id][0],left+26,top-10,187,23)
    text(words[f.id][1],left+26,top+15,187,17,'#566165')
  }
  for(const g of hall.rails){
    const [x,z]=pixel(g.x,g.z)
    circle(c,x,z,12,'#b11b32')
    text(g.ref,x-7,z,14,18,'white')
  }
  circle(c,515,422,12,'#c62227')
  text(words.station+' C / J',542,421,408,24)
  text('Metro',844,423,128,23)
  circle(c,515,473,11,'#e55915')
  text(words.location,542,473,234,24)
  text('You are here',802,473,200,22)
  text('↑ '+words.northArrow,24,111,70,26)
}

function plaque(c,word,scheme,text){
  const [paper,ink,trim,sun]=scheme
  c.fillStyle=paper
  c.fillRect(0,0,w,h)
  circle(c,772,217,178,sun)
  const base=381,width=word==='bell'?332:438
  const x=word==='bell'?735:733
  c.fillStyle=trim
  c.fillRect(x-width*.498,base,width*.996,131)
  c.fillStyle=ink
  c.fillRect(x-width*.529,base-6,width*1.058,14)
  for(let i=-7;i<=7;i++){
    c.fillRect(x+width*i/14-3,base-32,6,27)
  }
  c.fillRect(x-width*.51,base-26,width*1.02,5)
  for(let i=0;i<(word==='bell'?3:2);i++){
    const r=width*(.57-.074*i),y=base-33-i*(word==='bell'?78:93)
    c.fillStyle=ink
    c.fillRect(x-.769*r,y-46,r*1.538,46)
    c.fillStyle=trim
    for(let j=-3;j<=3;j++){
      c.fillRect(x+.212*r*j-.088*r,y-41,r*.176,37)
      c.fillStyle=paper
      c.fillRect(x+.212*r*j-.068*r,y-31,r*.136,3)
      c.fillRect(x+.212*r*j-1,y-41,2,36)
      c.fillStyle=trim
    }
    c.fillStyle=ink
    c.beginPath()
    c.moveTo(x-r,y-76)
    c.quadraticCurveTo(x,y-28,x+r,y-76)
    c.bezierCurveTo(x+r*.89,y-63,x+r*.61,y-88,x+r*.56,y-106)
    c.lineTo(x-r*.56,y-106)
    c.bezierCurveTo(x-r*.59,y-88,x-r*.94,y-65,x-r,y-76)
    c.fill()
    c.fillRect(x-r*.65,y-109,r*1.3,7)
    if(i===2){
      c.beginPath()
      c.moveTo(x-.68*r,y-94)
      c.lineTo(x,y-145)
      c.lineTo(x+.68*r,y-94)
      c.fill()
      c.fillRect(x-4,y-164,8,36)
      circle(c,x,y-162,7,ink)
    }
  }
  c.fillStyle=paper
  c.beginPath()
  c.arc(x,445,34,PI,0)
  c.lineTo(x+34,h)
  c.lineTo(x-34,h)
  c.fill()
  for(let i=0;i<3900;i++){
    c.fillStyle=i%2?'#0000000b':'#ffffff10'
    c.fillRect(hash(i,17)*w,hash(i,20)*h,2,1)
  }
  const [title,subtitle,copy,en]=words[word]
  text(title,60,131,350,112,ink,'serif')
  text(en,65,229,372,32,ink,'serif')
  c.fillStyle=trim
  c.fillRect(66,277,329,3)
  text(subtitle,66,334,357,34,trim)
  text(copy,66,410,410,22,ink,'serif')
}

function texture(hall){
  const page=document.createElement('canvas')
  page.width=w
  page.height=height
  const c=page.getContext('2d')
  function text(label,x,y,width,size,ink='#16303a',font='system-ui,sans-serif'){
    c.fillStyle=ink
    c.textBaseline='middle'
    c.font='600 '+size+'px '+font
    c.fillText(label,x,y,width)
  }
  directory(c,hall,text)
  for(const [word,...colors] of [
    ['bell','#ede2c8','#17393c','#9c4136','#d79854'],
    ['drum','#112e35','#f0ca8c','#ba5a39','#753421'],
    ['wall','#c2cec9','#233846','#755342','#d79465']
  ]){
    c.translate(0,h)
    plaque(c,word,colors,text)
  }
  c.translate(0,h)
  c.fillStyle='#a02c2c'
  c.fillRect(0,0,224,220)
  text(words.fire,16,62,189,55,'#fff')
  text('119',27,136,158,50,'#fff')
  c.fillStyle='#652125'
  c.fillRect(105,174,14,31)
  const map=new T.CanvasTexture(page)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function boards(root,hall,k){
  if(typeof document==='undefined')return
  const vertices=[],uv=[],indices=[]
  const cyan=0x2e3938
  function panel(f,t,index){
    const size=1.84,y=hall.base+1.58
    box(k.rail,cyan,f,t,-.047,y,.112,size+.084,2*size+.084)
    const start=vertices.length/3
    const pos=(x,v,d)=>point(f,t+size*(1-2*x),-d,y+size*(.5-v))
    vertices.push(...pos(0,1,.106),...pos(1,1,.106),...pos(1,0,.106),...pos(0,0,.106))
    const top=1-(index*h+2)/height,bottom=top-(h-4)/height
    uv.push(0,bottom,1,bottom,1,top,0,top)
    indices.push(start,start+1,start+2,start,start+2,start+3)
    if(index!==0)return
    const [x,z]=pixel(...f.point(t,-.91))
    const p=pos(x/w,z/h,.117)
    for(let i=0;i<12;i++){
      const dot=t=>pos((x+10*cos(t*PI/6))/w,(z+10*sin(t*PI/6))/h,.117)
      k.light.face(0xe55915,p,dot(i),dot(i+1))
    }
  }
  let i=0
  for(const f of hall.walls){
    if(f.len<10)continue
    const n=ceil((f.len-7)/14)
    for(let j=0;j<n;j++)panel(f,(j+.5)*f.len/n,[0,1,2,0,3][i++%5])
    if(n<2)continue
    const t=f.len/n,start=vertices.length/3,y=hall.base+1.07
    box(k.rail,0x673735,f,t,-.05,y,.127,.995,.736)
    const at=(a,b)=>point(f,t+a,-.118,y+b)
    vertices.push(...at(.34,-.47),...at(-.34,-.47),...at(-.34,.47),...at(.34,.47))
    const u=222/w,v=222/height
    uv.push(.002,.003,u,.003,u,v,.002,v)
    indices.push(start,start+1,start+2,start,start+2,start+3)
  }
  const map=texture(hall)
  const m=new T.MeshBasicMaterial({map})
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.addEventListener('dispose',()=>{map.dispose();m.dispose()})
  const mesh=new T.Mesh(g,m)
  mesh.name='Neighbourhood plans and illustrated history'
  root.add(mesh)
}
