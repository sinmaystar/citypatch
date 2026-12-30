import {ShapeUtils,Vector2} from 'three'
import {paint} from '../heritage/finishes.js'
import {P} from '../nanshaomen/finish.js'

const {cos,sin,hypot,atan2,round,max}=Math
const concrete=paint(0xc0b6a6,.145,1,.182)
const office=paint(0x508d79,.12,7,.64)
const curtain=paint(0x49796d,.12,6,.68)
const lacquer=paint(0xcec3b0,.27,4,.36)
const bronze=paint(0x584938,.21,0,.562)
const lamp=paint(0xffdaa2,1.07,0,.25,1)

export function roofs(g,site){
  for(const {ring,h} of Object.values(site.bodies)){
    const pts=ring.map(([x,z])=>new Vector2(x,z))
    const at=i=>[pts[i].x,h,pts[i].y]
    for(const [i,j,k] of ShapeUtils.triangulateShape(pts,[])){
      g.quad(P.roof,at(i),at(k),at(j),at(i))
    }
  }
}

function segment(batch,y,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],angle=atan2(dz,dx)
  const half=hypot(dx,dz)*.5
  return {g:batch.facade({x:a[0]+dx*.5,z:a[1]+dz*.5,y,angle}),half}
}

function podium(batch,site,b){
  const {ring,h}=b
  for(let i=0;i<ring.length;i++){
    const entry=b.street&&i>=12&&i<11+b.street.length
    if(entry)continue
    const {g,half:w}=segment(batch,site.y,ring[i],ring[(i+1)%ring.length])
    const l=-w,r=w
    g.wall(l,-.78,r,h,0,concrete)
    if(g.level<0||w<1.55)continue
    g.wall(l+.17,.38,r-.17,4.15,.026,P.glass,[0,0,round(w*1.37),1])
    for(const y of [5.37,9.23,13.09,16.95]){
      g.wall(l+.14,y,r-.14,y+1.83,.038,curtain,[0,y,round(w*1.27),y+1])
      if(g.level>=1)g.box(0,y-.17,.058,w*2-.21,.17,.19,P.zinc)
    }
  }
}

function officeBay(batch,site,i){
  const {points:p,h}=site.bodies.tower
  const {g,half:w}=segment(batch,site.y,p[i],p[(i+1)%p.length])
  const low=site.podium
  const end=i>=6&&i<14||i>=22&&i<30
  const belt=i>=16&&i<20||i>=35||i<3
  if(i<=5||i>=31)g.wall(-w,-.67,w,low,0,concrete)
  if(end){
    g.wall(-w,low,w,h,0,curtain,[i,0,i+1,site.storeys])
    if(g.level>=1)g.box(w,low,.023,.065,h-low,.063,P.iron)
  }else if(belt&&g.level>=0){
    const count=max(1,round(2*w/1.32))
    let y=low
    for(let j=0;j<site.storeys;j++){
      const a=y+1.12,b=y+2.69,top=y+site.pitch
      g.wall(-w,y,w,a,0,concrete)
      g.wall(-w,a,w,b,0,office,[i*9,j,i*9+count,j+1])
      g.wall(-w,b,w,top,0,concrete)
      if(g.level>=1){
        g.box(0,a-.079,.042,w*2,.078,.113,P.zinc)
        g.box(0,b,.057,w*2,.042,.141,bronze)
        if(g.level===2)for(let k=1;k<count;k++){
          g.box(w*(2*k/count-1),a,.025,.041,b-a,.072,bronze)
        }
      }
      y=top
    }
    g.wall(-w,y,w,h,0,lacquer)
  }else{
    g.wall(-w,low,w,h,0,belt?office:lacquer,[0,0,round(2*w/1.32),site.storeys])
    if(!belt&&w>1.4&&g.level>=0)for(let t=-w+.384;t<w;t+=1.49){
      g.box(t,low,.046,.071,h-low,.125,P.granite)
    }
  }
  if(g.level<0)return
  g.box(0,h-.235,.062,2*w+.022,.249,.214,P.silver)
  g.wall(-w,h-.43,w,h-.325,.043,lamp)
}

function heating(g,{x,z,level:y,angle,w,d,h}){
  const s=w/4
  const dx=cos(angle),dz=sin(angle)
  const ax=(a,b)=>[x+dx*a-dz*b,z+dz*a+dx*b]
  const unit=g.batch.facade({x,z,angle,y:g.frame.site.y+y})
  unit.box(0,0,0,w,h,d,P.zinc)
  for(const side of [-1,1]){
    const a=side*s
    const [u,v]=ax(a,0)
    g.rod([u,y+1.65,v],[u,y+1.93,v],.876,P.granite,12)
    g.rod([u,y+1.93,v],[u,y+1.951,v],.769,P.iron,12)
    unit.wall(-s*1.9*side,.22,s*1.9*side,1.487,1.437*side,P.louvre)
  }
}

export function envelope(batch,site){
  const {tower,...lower}=site.bodies
  const g=batch.facade(site)
  roofs(g,site)
  for(const b of Object.values(lower))podium(batch,site,b)
  for(let i=0;i<tower.ring.length;i++)officeBay(batch,site,i)
  const {deck,banks}=site.plant
  const service=batch.facade({...deck,y:site.y})
  service.box(0,tower.h,0,deck.w,deck.h-.32,deck.d,P.granite)
  service.box(0,tower.h+deck.h-.32,0,deck.w+.43,.32,deck.d+.41,P.zinc)
  if(batch.level>=0)for(const bank of banks)heating(g,bank)
}
