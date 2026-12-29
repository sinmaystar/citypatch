import {at,frame,front,rectangle,footprint} from './plan.js'
import {coolers,entrance} from './business.js'
import {METAL,GLASS,LOBBY,FIN,LOUVRE,LIMESTONE,PRISM,SOFFIT,WARM} from './finishes.js'

const {hypot,round,min,atan2}=Math
const silver=0xc4cacb,iron=0x474f57,stone=0xd0c1a7,zinc=0x717e85,frost=0x899ea3

export function service(site,f){
  const ring=footprint(f),h=site.z<6020?10.1:5.22
  site.solid(ring,0,h-.62,GLASS,0x647487,round(h/5),1.8)
  site.solid(ring,h-.62,h,LOUVRE,silver,1,1,0x939594)
  site.detail=p=>{
    if(p.level>0){
      p.trim(ring,h-.08,.53,zinc)
      p.trim(ring,.54,.22,stone)
    }
  }
}

function grove(site,x,z,count,kind){
  const base=site.data.land(x,z)-site.y
  site.solid(rectangle(x,z,4.84,count*6.75),0,base+.32,METAL,stone,1,1,0x708751)
  for(let i=0;i<count;i++){
    const v=z+(i+.5-count*.5)*6.75
    site.trees.push({x,y:site.y+base+.26,z:v,h:8.16+1.38*Math.cos(i*3+v),kind})
    for(let j=-2;j<=2;j++){
      site.trees.push({x:x+(j%2?.96:-1),y:site.y+base+.289,z:v+j*1.1,h:1.21,kind:'shrub'})
    }
  }
}

function park(site){
  for(const x of [-10430.53,-10362.14]){
    grove(site,x,6005,4,'plane')
    grove(site,x,6064,4,'ginkgo')
  }
  grove(site,-10496,5917,5,'plane')
  grove(site,-10496,5963,3,'ginkgo')
  grove(site,-10393,5873,2,'ginkgo')
  grove(site,-10378,5908,6,'ginkgo')
  site.yard(-10404,5928,36,90)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const z=5892+17*i
      site.hedge(-10404+10.6*s,z,10.34,2.32,Math.PI/2,i%2===0?'ginkgo':'plane')
      site.post(-10404+7.22*s,z-5,3.55)
    }
  }
  for(const s of [-1,1]){
    const x=-10404+5.23*s
    for(let i=0;i<3;i++){
      const z=5909+17*i
      const base=site.data.land(x,z)-site.y+.1
      site.solid(rectangle(x,z,.68,4.62),0,base+.43,METAL,0x7b7368,1,1,0xb47f4e)
      site.solid(rectangle(x+s*.32,z,.11,4.52),base+.43,base+.815,METAL,0x97633c)
    }
  }
}

// Rotate each mapped quad to start with its southern edge. Keep the
// measured skew along the narrow lanes separating individual offices.
function fromSouth(f){
  const ring=footprint(f)
  let corner=0
  for(let i=1;i<ring.length;i++){
    if(ring[i][0]-ring[i][1]<ring[corner][0]-ring[corner][1])corner=i
  }
  return ring.slice(corner).concat(ring.slice(0,corner))
}

function canopy(site,wall,id,width){
  const a=atan2(wall.s,wall.c)
  const lab=id==='D',w=lab?18:11.24,d=lab?7.94:3.92
  const main=entrance(site,wall,w,d,4.13,lab?'park':null,zinc)
  const mark=frame(...at(wall,0,d+.32),a)
  const second=id==='samsung'||lab
  const size=second?8.4:id.length*1.08
  const label=lab?null:rectangle(...at(wall,0,d+.055),size+1.14,.32,a)
  if(label)site.block(label,4.62,6.34)
  if(!lab)site.yard(...at(wall,0,1.96),width,5.34,a)
  else site.yard(...at(wall,0,4.85),width,12,a)
  return p=>{
    if(p.level<0)return
    main(p)
    if(!label)return
    p.prism(label,4.62,6.34,METAL,0x244c66)
    p.sign(mark,id,4.76,size,1.46)
  }
}

function plantRoom(site,id,axis,width,angle,h,tall,west){
  const street=site.z>6045,atrium=id==='D'
  const u=width*(street?.17:tall?-.1:-.17),v=street?-5.8:tall?5.37:0
  const roof=rectangle(...at(axis,u,v),width*(atrium?.18:.261),west?13.12:8.7,angle)
  const deck=h+(tall?3.63:2.68)
  site.solid(roof,h,deck,LOUVRE,silver,1,1,0xb6b7b6)
  const lights=[]
  if(atrium){
    const ring=rectangle(...at(axis,9,0),19.73,27.62)
    site.solid(ring,h,h+3.4,PRISM,frost,1,1.6,0x718d9a)
    lights.push([9,0,3.4,13.81,6])
  }else if(street||tall){
    const u=id==='C4'?width*.251:tall?0:-width*.23,v=id==='C4'?6:8.5
    site.solid(rectangle(...at(axis,u,v),10.1,6.42,angle),h,h+1.06,PRISM,frost,1,1.6,0x5d737d)
    lights.push([u,v,1.06,3.21,3])
  }
  return p=>{
    if(p.level<1)return
    p.trim(roof,deck,.16,iron)
    for(const [u,v,d,r,n] of lights){
      for(let i=-n;i<=n;i++){
        const a=u+i*1.6
        p.link(at(axis,a,v-r),h+d,at(axis,a,v+r),h+d,.177,silver)
      }
    }
    if(atrium)return
    const offset=street?-width*.14:width*.22
    const head=at(axis,offset,tall?-7.5:street?-6:0)
    coolers(p,...head,h,p.level===2?(tall||west?5:width>40?3:2):1,angle)
    for(const d of [0,.51]){
      const elbow=at(axis,offset+d,v)
      if(tall)p.link(at(axis,offset+d,-8),h+.22,elbow,h+.22,.24,silver)
      p.link(elbow,h+.22,at(axis,u,v+d),h+.22,.24,zinc)
    }
  }
}

function sunscreens(p,ring,width,h,office){
  const n=round(width/(office?2.24:4.83))
  for(let i=0;i<=2;i+=2){
    const wall=front(ring[i],ring[i+1])
    if(p.level<1)continue
    for(let j=0;j<=n;j++){
      const point=at(wall,(j/n-.5)*width,.19)
      const accent=j===0||j===n
      if(!office&&!accent&&j%2)continue
      const w=accent?.76:.275
      p.link(point,5.36,point,h-.45,w,office?silver:stone,METAL,.857)
    }
  }
}

export function office(id,stories,north=false){
  return (site,f)=>{
    const {x,z}=site
    const ring=fromSouth(f),[[u,v],[a,b]]=ring
    const width=hypot(a-u,b-v),angle=atan2(b-v,a-u)
    const axis=frame(x,z,angle),tall=id[0]==='C',west=id[0]==='B'||id==='samsung'
    const h=id==='B2'?f.h:stories*3.78+2.31
    site.solid(ring,0,5.2,LOBBY,0x849797,1,1.76)
    site.solid(ring,5.2,h-.73,tall||west?FIN:GLASS,tall?0x859ca8:west?0x687580:frost,stories-1,1.55)
    site.solid(ring,h-.73,h,LIMESTONE,tall?silver:west?zinc:stone)
    const wall=north?front(ring[2],ring[3]):front(ring[0],ring[1])
    const door=canopy(site,wall,id,min(33,width-.7))
    const plant=plantRoom(site,id,axis,width,angle,h,tall,west)
    if(id==='D')park(site)
    if(id==='A9'){
      site.solid([[-10277.25,5968.875],[-10252.375,5969.5],[-10252,5959.875],
        [-10254.25,5959.875],[-10254.25,5964.15],[-10277.25,5964.15]],0,5.45,LOBBY,zinc,1,1.53)
    }
    for(const s of [-1,1]){
      const pos=at(wall,(min(width,32)*.5-2.11)*s,2.5)
      if(id!=='A9')site.hedge(...pos,3.91,1.25,angle)
    }
    const name=west?id==='samsung'?'samsung':null:id==='C2'||id==='A2'?'park':null
    site.detail=p=>{
      if(p.level<0)return
      const color=west?iron:tall?silver:stone
      p.trim(ring,h-.41,.95,color,METAL,.9)
      p.trim(ring,5.28,.93,color,METAL,.61)
      p.trim(ring,5.09,.99,0xffcf84,WARM,.102)
      sunscreens(p,ring,width,h,tall)
      if(name){
        const sign=front(ring[0],ring[1],.91)
        const w=width*.39
        p.link(at(sign,-w*.61,0),h-2.72,at(sign,w*.61,0),h-2.72,.45,iron,METAL,3.69)
        p.sign(frame(...at(sign,0,.31),angle),name,h-4.42,w,3.4)
      }
      door(p)
      if(id==='D'){
        const tag=at(wall,11.45,.47)
        p.slab(...tag,2.02,.54,.31,3.51,0x244c66,METAL,angle)
        p.sign(frame(...at(wall,11.45,.79),angle),id,1.47,1.74,1.77)
      }
      if(p.level>0){
        const step=(h-5.93)/(stories-1)
        for(let i=1;i<stories-1;i++){
          if(!tall||i%4===0)p.trim(ring,5.24+i*step,.64,color,METAL,west?.57:.71)
        }
        plant(p)
        if(west||tall){
          for(const i of [1,3]){
            const wall=front(ring[i],ring[(i+1)%4])
            p.link(at(wall,0,.32),5.31,at(wall,0,.32),h,1.08,tall?0xb0bcc3:iron,LOUVRE,6.22)
            p.link(at(wall,2.96,.94),5.41,at(wall,2.96,.94),h,.16,silver,SOFFIT)
          }
        }
      }
    }
  }
}
