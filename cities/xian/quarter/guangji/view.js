import {ShapeUtils,Vector2} from 'three'
import {spotSeed} from '../../../../src/engine/sampling.js'
import {paint} from '../../heritage/finishes.js'
import {roast} from './roast.js'
import {plantRoom} from './plant.js'
import {shop} from './displays.js'
import {frame,side,turn} from '../../zhonglou/architecture.js'
import {compressor,windows} from '../west/hardware.js'
import {west,paper} from '../print.js'
import {gateway,tunnel} from './passage.js'

const {min,round}=Math
const wall=paint(0xe9e3da,.152,west.stucco,.098)
const claret=paint(0x994f48,.16,west.brick,.156)
const ash=paint(0x99938f,.145,paper.brick,.156)
const stone=paint(0xb4afa7,.156,west.stucco,.176)
const ledge=paint(0xe5dbcd,.204,0,.205)
const tar=paint(0x857e77,.159,west.stucco,.137)
const slate=paint(0x83777a,.208,paper.eave,.224)
const steel=paint(0x797879,.188,0,.553)
const iron=paint(0x383538,.105,0,.33)
const wood=paint(0x78433b,.168,0,.29)
const mirror=paint(0x3e4b55,.221,0,.746)
const glass=[
  paint(0xb4bdc1,.27,west.glazing,.53),paint(0x84959e,.242,west.glazing,.552),
  paint(0xbbbbbd,.22,west.glazing,.52),paint(0xd6b797,1.248,west.glazing,.445)
]

function structure(batch,site){
  const {h,y,bot,house,court,roof:{corners,hips,rise,run}}=site
  const m=frame(batch,0,y,0),low=h-rise
  const ring=f=>Array.from({length:f.pts.length/2},(_,i)=>[f.pts[2*i],f.pts[2*i+1]])
  const outer=ring(house),inner=ring(court)
  const north=[corners[3],...inner.slice(0,5),corners[2],outer[3],outer[5]]
  for(const [a,b,c,d] of site.soffits){
    m.quad(stone,a,b,c,d,[0,-3,6,0],[.78,.71,.71,.78])
  }
  // Use a world-space texture scale across both terraces, including
  // the long thin triangles between the well and the party walls.
  for(const ring of [north,hips]){
    const flat=ring.map(([x,z])=>new Vector2(x,z))
    for(const [a,b,c] of ShapeUtils.triangulateShape(flat,[])){
      const point=i=>[ring[i][0],h,ring[i][1]]
      const uv=[a,b,c,a].flatMap(i=>ring[i].map(t=>t/4.13))
      m.quad(tar,point(a),point(b),point(c),point(a),uv)
    }
  }
  for(let i=0;i<4;i++){
    const j=(i+1)%4,a=corners[i],b=corners[j]
    const at=([x,z],t)=>[x,t,z]
    const width=Math.hypot(b[0]-a[0],b[1]-a[1])/2.81,u=run/2.81
    m.quad(slate,at(a,low),at(b,low),at(hips[j],h),at(hips[i],h),
      [0,-4,width,-4,width-u,0,u,0],[.75,.75,1,1])
    if(batch.level>=0){
      m.rod(at(a,low),at(hips[i],h),.121,steel,6,.121,false)
      m.rod(at(hips[i],h),at(hips[j],h),.082,steel,6,.082,false)
    }
  }
  // The flat-topped wings meet the end of the hipped roof on
  // either side of the open well. Close only these two returns.
  for(const [a,b,t] of [
    [corners[1],corners[2],low],[corners[2],outer[3],h],
    [outer[5],corners[3],h],[corners[3],corners[0],low],
    [corners[3],inner[0],h],[inner[4],corners[2],h]
  ]){
    const g=side(batch,y,...a,...b)
    g.wall(-g.span/2,a[1]===b[1]?low:-.72,g.span/2,t,0,stone,[0,-5,g.span/3,0])
  }
  if(batch.level>=0){
    for(const [i,a] of north.entries()){
      const b=north[(i+1)%north.length]
      const g=side(batch,y,...a,...b)
      g.box(0,h-.01,-.061,g.span,.119,.147,ledge)
    }
  }
  for(const row of site.rows){
    const g=batch.facade(row)
    const {w}=row
    if(batch.level<2)g.wall(-w,-.64,w,bot,0,ash,[0,-3.89,w/.73,0])
    else{
      for(const side of [-1,1]){
        const x=side*(w-.232)
        g.box(x,-.629,.039,.468,bot+.629,.267,stone)
      }
      g.wall(-w,-.642,w,bot,-1.132,ash,[0,-3.89,w/.73,0])
      g.wall(-w,bot-1.229,w,bot,.015,ash,[0,-.925,w/.73,0])
      for(const x of row.posts)g.box(x,-.63,.023,.146,bot+.553,.129,stone)
    }
  }
}

function cornice(g,w,h,d){
  g.box(0,h-.364,.131,2*w,.237,.374,wood)
  g.box(0,h-.136,d*.414,2*w,.149,d*.966,iron)
  g.quad(slate,[-w,h,d],[w,h,d],[w,h+d*.329,0],[-w,h+d*.329,0],
    [0,-.678,w*.8,0],[.85,.85,1,1])
  g.wall(-w,h-.077,w,h,d,steel)
  if(g.level<2)return
  const n=round(w*2/1.33)
  for(let i=0;i<n;i++){
    const x=(i+.5)*w*2/n-w
    g.box(x,h-.291,d*.435,.156,.164,d*.774,wood)
  }
}

function elevation(batch,site,facade,detail){
  const {kind,x,z,w}=facade
  const street=kind==='avenue',low=street||kind==='inside'
  const h=low?site.h-site.roof.rise:site.h
  const first=site.bot,rise=(h-first-.38)/3
  const g=batch.facade(facade)
  const body=street?claret:kind==='side'?wall:ash
  g.wall(-w,first,w,h,0,body,[0,-(h-first)/3.1,w/1.55,0],[.74,.74,.96,.96])
  const {opening}=facade
  if(opening)gateway(batch,opening,kind,first)
  const middle=opening?(opening.x-x)*g.frame.c+(opening.z-z)*g.frame.s:0
  if(batch.level<0)return
  const near=detail?.(x,z).facade(facade)
  const count=street?10:round(w/1.95),span=w*2/count
  const start=-w
  const post=street?ledge:stone
  for(let i=0;i<=count;i++){
    const a=start+span*i
    if(g.level>0){
      const outer=i===0||i===count
      g.box(a,first,.086,outer?.329:.255,h-first-.21,.247,street&&i%4===1?steel:post)
    }
    if(i===count)continue
    for(let j=0;j<3;j++){
      const s=spotSeed(round(x*8)+i,round(z*8)+j)
      const v=first+j*rise
      const portal=opening&&!j&&Math.abs(a+span/2-middle)<opening.w+span/2
      if(!street&&!portal&&i%3===1){
        const center=a+span/2
        windows(turn(g,center,0),near&&turn(near,center,0),span/2,v,rise,s,j>0)
        continue
      }
      const wide=street||kind==='side'||s%6===1
      const margin=wide?.249:span*.222
      const l=a+margin,r=a+span-margin,t=v+rise-.263
      const b=v+(portal?(street?1.527:.968):wide?.757:.915)
      const casing=street?steel:s%3?steel:ledge
      g.wall(l-.087,b-.086,r+.087,t+.079,.047,iron)
      const q=(s%5)*.2,offset=s%2*.5
      const lit=s%9===2
      g.wall(l,b,r,t,.068,glass[lit?3:s%3],[q,offset-.5,q+(wide?.8:.4),offset],[.86,.93,.79,.74])
      if(g.level===0)continue
      for(const x of [l,r,(l+r)*.5])g.wall(x-.038,b-.05,x+.038,t+.048,.097,casing)
      g.wall(l,t-.468,r,t-.412,.102,casing)
      g.box((l+r)/2,b-.138,.101,r-l+.273,.105,.343,street?ledge:stone)
      if(!near)continue
      if(wide&&!lit&&s%5===3){
        const u=l+(s%4)*(r-l)/4
        near.wall(u,b+.027,u+(r-l)/4,t-.471,.079,mirror,[0,-1,1,0])
      }
      if(street&&i%3===1&&!portal){
        near.box((r+l)/2,b-.356,.24,r-l+.07,.348,.553,wood)
        near.wall(l,b-.324,r,b+.143,.535,iron)
        for(let k=0;k<16;k++){
          const u=l+(r-l)*k/15
          near.wall(u-.039,b-.348,u+.039,b+.182,.56,wood)
        }
        near.box((r+l)/2,b+.158,.32,r-l+.173,.085,.57,wood)
        if(s%4===0)compressor(near,r-.556,b-.083,.152)
      }
      if(street||wide&&s%5===2){
        for(let k=1;k<4;k+=2){
          const a=l+(r-l)*k/4
          near.wall(a-.02,b,a+.02,t,.124,casing)
        }
        if(street)near.wall(l,b+.432,r,b+.489,.127,casing)
      }else if(!portal&&s%3===1){
        compressor(near,r-.41,b-.707,.091)
      }
    }
  }
  if(g.level<1)return
  if(street){
    for(const lift of [first+rise,first+rise*2]){
      g.box(0,lift-.149,.15,w*2,.276,.369,wood)
      g.wall(-w,lift+.066,w,lift+.453,.349,ledge)
    }
    cornice(g,w,h-.39,1.44)
    const section=(w-facade.opening.w-1.64)/2
    for(const side of [-1,1])cornice(turn(g,side*(w-section),0),section,first-.213,.974)
  }else{
    g.box(0,h-.319,.186,w*2,.239,.429,ledge)
    for(const side of [-1,1]){
      const x=side*(w-.373)
      g.rod([x,first,.321],[x,h-.261,.321],.087,steel,6,.087,false)
      if(near){
        for(let j=0;j<3;j++){
          const y=first+j*rise+.292
          near.box(x,y,.208,.207,.087,.427,steel)
        }
      }
    }
  }
  // The drip edge stops at each jamb. Carrying it across the lintel
  // would reduce the visual clearance below the collision slab.
  const band=(a,b)=>g.box((a+b)/2,first-.242,.161,b-a,.201,.399,stone)
  if(opening){
    band(-w,middle-opening.w)
    band(middle+opening.w,w)
  }else band(-w,w)
}

export function drawGuangji(batch,site,lights,detail){
  structure(batch,site)
  if(batch.level>=0)for(const unit of site.plant)plantRoom(batch,unit,site.h,detail)
  for(const wall of site.walls)elevation(batch,site,wall,detail)
  for(const [i,wall] of site.passages.entries())tunnel(batch,wall,site.bot,lights,detail,i)
  if(batch.level>=0){
    if(site.roast)roast(batch,site.roast,lights,detail)
    for(const s of site.stores)shop(batch,s,lights,detail)
  }
}
