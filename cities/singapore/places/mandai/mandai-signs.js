import * as T from 'three'
import {mesh} from '../../streets/kit.js'
const {PI,cos,sin,atan2}=Math
const panels=[
 ['Iora’s Nest','Common iora   ·   Aegithina tiphia','bird'],
 ['Kingfisher’s Cove','Upper Seletar Reservoir','bird'],
 ['Eagle’s Perch','Upper Seletar Reservoir','wing'],
 ['Damselfly’s Wing','Upper Seletar Reservoir','dragon'],
 ['Boat Dock 2','Upper Seletar Reservoir','wave'],
 ['Pavilion by the Lake','Singapore Zoo','leaf'],
 ['Boat Plaza','Upper Seletar Reservoir','wave'],
 ['Nature Walk Trail','Rainforest resort','leaf']
]
let prints
function plaques(){
 if(prints)return prints
 const c=document.createElement('canvas')
 c.width=1024;c.height=2048
 const g=c.getContext('2d')
 const poly=(hue,v)=>{
    g.beginPath()
    for(let i=0;i<v.length;i+=2)g[i?'lineTo':'moveTo'](v[i],v[i+1])
    g.closePath();g.fillStyle=hue;g.fill()
 }
 const ellipse=(x,y,a,b,t,hue)=>{
   g.beginPath();g.ellipse(x,y,a,b,t,0,PI*2);g.fillStyle=hue;g.fill()
 }
 for(let i=0;i<panels.length;i++){
   const [title,detail,kind]=panels[i]
   const forest='#26443b',cream='#fcf4d8',gold='#f3c671',fern='#79a285',charcoal='#293532'
   g.save();g.translate(0,i*256);g.fillStyle=forest;g.fillRect(0,0,1024,256)
   g.fillStyle=gold;g.font='bold 25px Arial';g.fillText('M A N D A I     /     '+(i>3?'R E S E R V O I R':'B O A R D W A L K'),224,49)
   g.fillStyle=cream;g.font='bold 77px Arial';g.fillText(title,221,144,765)
   g.fillStyle='#c8d4bf';g.font='33px Arial';g.fillText(detail,225,211,753)
   g.strokeStyle='#78977b';g.lineWidth=3;g.beginPath();g.arc(111,131,81,0,2*PI);g.stroke()
   if(kind==='bird'){
      const crown=i? '#4ca9ad':'#deae28'
      poly(fern,[50,186,88,136,96,161,65,180])
      ellipse(112,137,34,48,.677,i?'#c98954':'#e6c843')
      ellipse(130,103,29,24,0,crown)
      ellipse(131,114,16,9,.14,cream)
      poly(i?'#157884':charcoal,[61,169,83,124,117,117,106,147])
      poly(cream,[89,145,99,134,115,128,106,138])
      ellipse(138,96,4.7,4.7,0,charcoal)
      poly(gold,[155,98,187,106,153,109])
   }else if(kind==='wing'){
      poly(cream,[39,125,78,111,101,128,119,125,160,92,181,89,144,127,126,136,116,132,106,145,79,120])
      poly(gold,[82,145,112,157,133,148,164,132,132,159,116,161,109,167])
   }else if(kind==='dragon'){
      for(const side of [-1,1]){
         ellipse(112+side*26,106,9,38,-side*.976,cream)
         ellipse(112+side*31,135,8,37,-side*1.966,fern)
      }
      ellipse(112,137,5.8,53,0,gold);ellipse(112,83,12,8,0,gold)
   }else if(kind==='wave'){
      for(let j=0;j<3;j++){
         g.strokeStyle=j===2?gold:cream;g.lineWidth=6
         g.beginPath()
         for(let i=0;i<54;i++)g.lineTo(57+i*2,113+19*j+7*cos(i*.268+.73*j))
         g.stroke()
      }
   }else{
      for(let j=0;j<5;j++)ellipse(111+21*cos(j*1.257),131+21*sin(j*1.257),8,31,j*1.257+PI/2,j===1?gold:fern)
   }
   g.restore()
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return prints=new T.MeshLambertMaterial({map})
}
export function wayfinding(root,k,tile,m,level){
 if(level!==2||typeof document==='undefined')return
 const xyz=[],uv=[],ix=[]
 function plate(id,x,y,z,fx,fz,w,posts=false){
    if(x<tile.x||z<tile.z||x>=tile.x+256||z>=tile.z+256)return
    const n=xyz.length/3,h=w/4,a=atan2(fx,-fz)
    const p=(t,v,d=.041)=>[x-fz*t+fx*d,y+v,z+fx*t+fz*d]
    xyz.push(...p(-w*.5,-h*.5,-.05),...p(w*.5,-h*.5,-.05),...p(w*.5,h*.5,-.05),...p(-w*.5,h*.5,-.05))
    const top=1-(id+.013)/8,bot=top-.974/8
    uv.push(.005,bot,.995,bot,.995,top,.005,top)
    ix.push(n,n+1,n+2,n,n+2,n+3)
    k.box(0x513c29,x,y,z,w+.047,h+.056,.086,a)
    if(posts)for(const s of [-1,1])k.rod(0x5a4d39,p(s*.368*w,-1.758),p(s*.368*w,.104),.046,.046,7)
    for(const t of [-1,1])for(const v of [-1,1])k.rod(0xa8a48d,p(t*w*.479,v*h*.409,-.045),p(t*w*.479,v*h*.409,-.058),.01,.01,5)
 }
 for(const q of m.sites){
    const id=panels.findIndex(p=>p[0]===q.name)
    if(id<0)continue
    if(id===0){
       const f=-4.483,r=2.489
       plate(id,q.x+q.fx*f+r*q.rx,q.y+1.463,q.z+q.fz*f+r*q.rz,q.fx,q.fz,1.55,true)
    }else{
       const u=.41,v=q.width-.064
       plate(id,q.x+q.fx*u+v*q.rx,q.y+.771,q.z+q.fz*u+v*q.rz,q.rx,q.rz,1.334)
    }
 }
 const p=m.docks?.p
 if(p){
   const [x,y,z]=p(3.253,0,3.127)
   plate(4,x,y,z,cos(p.angle),sin(p.angle),2.487)
   for(const u of [-1,1]){
       const [a,b,c]=p(3.286,1.014*u,3.323)
       if(a>=tile.x&&a<tile.x+256&&c>=tile.z&&c<tile.z+256)k.rod(0x6d5941,[a,b,c],[a,b+.478,c],.024)
   }
 }
 if(!xyz.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals()
 mesh(root,'Mandai • trail signs',g,plaques())
}
