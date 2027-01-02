import {deck,roofTone} from './cladding.js'
import earcut from 'three/src/extras/lib/earcut.js'
import {closest,contains} from '../../../src/engine/survey/data.js'
import {BAY} from './atlas.js'
import {PAINT,FLAT_DECK} from './glass.js'
import {shijiaRoof} from './shijia.js'
import {point} from './mesh.js'

const {min,max,hypot,floor}=Math
const iron=[0x8293a5,0x7390a6,0x6589aa,0x939c9d,0x868d8c,0x9a7368]
const tiles=[0x91918c,0xa5a4a2,0x898a87,0x797a7e,0x8f8b85,0x7a7c7a]

function plan(f){
  const pts=Array.from(f.pts),holes=[]
  for(const ring of f.innerRings){
    holes.push(pts.length/2)
    pts.push(...ring.pts)
  }
  return {pts,holes}
}

// Split every crossing triangle at the ridge. Clipping the whole ring at
// once can fill an open courtyard when one half has disconnected wings.
function ridge(shell,f,m,level,top,color,wall){
  const {c,s,mid,width,rise}=m,eave=top-rise
  const {pts:p,holes}=f.innerRings?plan(f):f
  const shed=m.style==='shed',kind=shed?BAY.steel:BAY.tiles
  const scale=2*rise/width,len=1/Math.sqrt(1+scale*scale)
  const unit=shed?3.5:2.36
  const ring=[],ends=[]
  for(let i=0;i<p.length;i+=2){
    const x=p[i],z=p[i+1],v=z*c-x*s-mid
    ring.push({x,z,v,u:(x-f.x)*c+(z-f.z)*s,y:top-Math.abs(v)*scale})
  }
  function cut(a,b){
    const t=a.v/(a.v-b.v)
    return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,u:a.u+(b.u-a.u)*t,v:0,y:top}
  }
  function line(a,b,reverse){
    const h=max(a.y,b.y)-eave
    if(h<.001)return
    const l=[a.x,eave,a.z],r=[b.x,eave,b.z],u=[a.x,a.y,a.z],v=[b.x,b.y,b.z]
    const w=hypot(a.x-b.x,a.z-b.z)
    if(w<.001)return
    if(b.y-eave<.001)shell.face(l,r,u,null,BAY.brick,wall,w/3,h/3,reverse)
    else shell.face(l,r,v,a.y-eave<.001?null:u,BAY.brick,wall,w/3,h/3,reverse)
  }
  function edges(start,end,reverse){
    for(let i=start,j=end-1;i<end;j=i++){
      const a=ring[j],b=ring[i]
      if((a.v<0)===(b.v<0)){line(a,b,reverse);continue}
      const k=cut(a,b)
      ends.push(k)
      line(a,k,reverse);line(k,b,reverse)
    }
  }
  edges(0,f.pts.length/2,m.reverse)
  if(holes)for(let j=0;j<holes.length;j++)edges(holes[j],holes[j+1]??ring.length,false)
  const tris=earcut(p,holes,2)
  function corner(q,side){
    if(q.index!==undefined)return q.index
    const index=shell.pos.length/3
    shell.vertex(q.x,q.y,q.z,-s*scale*len*side,len,c*scale*len*side,
      kind,color,q.u/unit,Math.abs(q.v)/2.95)
    if(q.v!==0)q.index=index
    return index
  }
  function patch(a,b,d,e,side){
    const l=corner(a,side),r=corner(d,side)
    shell.indices.push(l,r,corner(b,side))
    if(e)shell.indices.push(l,corner(e,side),r)
  }
  for(let i=0;i<tris.length;i+=3){
    let a=ring[tris[i]],b=ring[tris[i+1]],d=ring[tris[i+2]]
    const lo=a.v<0,left=b.v<0,far=d.v<0
    if(lo===left&&lo===far){patch(a,b,d,null,lo?-1:1);continue}
    if(lo===left)[a,b,d]=[d,a,b]
    else if(lo===far)[a,b,d]=[b,d,a]
    const q=cut(a,b),r=cut(a,d),side=a.v<0?-1:1
    patch(a,q,r,null,side)
    patch(q,b,d,r,-side)
  }
  if(level<1||shed)return
  ends.sort((a,b)=>a.u-b.u)
  for(let i=1;i<ends.length;i+=2){
    const a=ends[i-1],w=ends[i].u-a.u
    if(w<.18)continue
    const frame={x:a.x,z:a.z,c,s}
    shell.box(frame,-.08,w+.08,top-.078,top+.109,-.145,.145,0x68645e)
    if(level<2||m.style!=='court')continue
    for(const x of [0,w]){
      shell.box(frame,x-.122,x+.122,top+.066,top+.27,-.158,.158,0x474339)
      shell.box(frame,x-.093,x+.093,top+.27,top+.386,-.128,.128,0x57534c)
    }
  }
}

function cap(shell,f,m,y,kind,color,under){
  const {pts:p,holes}=f.innerRings?plan(f):f
  const n=p.length/2
  const start=shell.pos.length/3
  if(kind===BAY.roof&&n===4&&m.width>4&&m.area>m.width*m.length*.974)kind=FLAT_DECK
  for(let i=0;i<p.length;i+=2){
    const x=p[i],z=p[i+1]
    const u=((x-f.x)*m.c+(z-f.z)*m.s)/3.58
    const v=((z-f.z)*m.c-(x-f.x)*m.s)/3.58
    shell.vertex(x,y,z,0,under?-1:1,0,kind,color,u,v)
  }
  if(n===4&&m.area>m.width*m.length*.91){
    shell.index(start,m.reverse!==under)
    return
  }
  const triangles=earcut(p,holes,2)
  for(let i=0;i<triangles.length;i+=3){
    shell.indices.push(start+triangles[i],start+triangles[i+(under?1:2)],start+triangles[i+(under?2:1)])
  }
}

function housing(shell,frame,w,d,y,top,n,paint,cover){
  const a=point(frame,-w,y,d),b=point(frame,w,y,d)
  const c=point(frame,w,y,-d),e=point(frame,-w,y,-d)
  const p=point(frame,-w,top,d),q=point(frame,w,top,d)
  const r=point(frame,w,top,-d),s=point(frame,-w,top,-d)
  shell.face(a,b,q,p,BAY.vent,paint,n)
  shell.face(b,c,r,q,PAINT,paint)
  shell.face(c,e,s,r,BAY.vent,paint,n)
  shell.face(e,a,p,s,PAINT,paint)
  shell.face(p,q,r,s,cover,cover===BAY.extract?0xc8c8c1:0xb7b2a7,n)
}

// Deck hardware stays below the step height. Reserve the existing
// penthouse and leave surveyed heights and courtyards untouched.
function ventilation(shell,f,m,y,level,compact){
  const {style,length,width,plant,c,s}=m
  if(level<1||f.bot||f.innerRings||f.flags&4||width<9.4||length<(level===1?40:15.5))return
  const low=style==='slab'||style==='brick'
  if(low&&(!compact||level<2||plant||m.r>.69||length<23))return
  if(!low&&style!=='tower'&&style!=='office'&&style!=='campus')return
  const rows=length>49?2:1
  const v=width*(m.group<.42?-.153:.153)
  const primary=low?1:style==='office'?4:m.r<.53?2:3
  const d=.69
  for(let i=0;i<rows;i++){
    const n=i?(m.r>.25?2:1):primary
    const w=n*d
    const side=i>0||rows===1&&m.r<.42?1:-1
    const u=side*length*(.237+.077*m.r)
    if(plant&&Math.abs(u-(plant.z-f.z)*s)<plant.w+w+.7)continue
    const x=f.x+u*c-v*s,z=f.z+u*s+v*c
    if(!contains(f,x,z)||closest(f,x,z,(w+.81)**2,true))continue
    const frame={x,z,c,s}
    housing(shell,frame,w,d,y,y+.22,n,0x706e69,i&&m.r<.39?BAY.vent:BAY.extract)
    if(i||plant||level<2||low)continue
    const span=min(length*.082,3.69)
    const u0=side*(w-span),v0=v<0?.94:-.94
    const a=x+u0*c-v0*s,b=z+u0*s+v0*c
    if(contains(f,a,b)&&!closest(f,a,b,(span+.41)**2,true)){
      shell.box(frame,u0-span,u0+span,y,y+.123,v0-.25,v0+.25,0xa8a598,BAY.vent)
    }
  }
}

function roofScreen(shell,f,crest,level){
  const frame={x:0,z:0,c:1,s:0}
  for(const {left:a,right:b,top:c,bottom:d,bot,h,baseY:y} of f.roofScreen){
    const beam=h===crest,trim=beam&&level>=1
    const edge=y+h-(trim?.22:0)
    shell.box(frame,a,b,y+bot,edge,c,d,beam?0xa8a59e:0xb9b6ae,BAY.plaster)
    if(trim){
      shell.box(frame,a,b,edge,edge+.07,c,d,0x656565)
      shell.box(frame,a,b,edge+.07,y+h,c,d,0xd1cabc)
    }
  }
}

function plant(shell,f,m,top,level,compact){
  const {w,d,z}=m.plant
  const frame={x:f.x,z,c:m.c,s:m.s}
  const tall=f.h>32
  const home=m.style==='tower'||m.style==='slab'||m.style==='brick'
  const masonry=home&&m.group>.58?0xbeb6a7:0xb8b5ac
  if(compact||level<2){
    housing(shell,frame,w,d,top-m.rise,top,max(1,Math.round(w/3.5)),masonry,PAINT)
    return
  }
  const h=top-.16
  const base=top-m.rise
  shell.box(frame,-w,w,base,h,-d,d,masonry,home?BAY.plaster:BAY.vent)
  const overhang=home?.109:0
  shell.box(frame,-w-overhang,w+overhang,h,top,-d-overhang,d+overhang,0xb7b2a7)
  if(home){
    const back={x:f.x,z,c:-m.c,s:-m.s}
    for(const side of [frame,back]){
      shell.panel(side,-w,w,base,base+.263,d+.012,PAINT,0x75746c)
      const u=w*.59
      const span=min(w*.23,1.27)
      shell.panel(side,u-span,u+span,base+.47,h-.33,d+.016,BAY.vent,0x76746e)
    }
    if(m.rise>2.5){
      const u=-w*.565
      shell.panel(frame,u-.64,u+.64,base,base+2.232,d+.036,BAY.shutter,0x6e7774)
      shell.band(frame,u-.83,u+.83,base+2.224,base+2.359,d,d+.59,0x787971,true)
    }
  }
  if(tall||m.style==='mall'){
    const count=min(7,max(2,floor(w/1.46)))
    for(let i=0;i<count;i++){
      const u=(i+.5)/count*w*2-w
      shell.box(frame,u-.66,u+.66,top,top+.47,-.67,.67,0xaca9a1,BAY.vent)
      shell.face(point(frame,u-.59,top+.488,.59),point(frame,u+.59,top+.488,.59),
        point(frame,u+.59,top+.488,-.59),point(frame,u-.59,top+.488,-.59),BAY.extract,0xc9c8c2)
    }
  }else{
    shell.box(frame,-w*.78,-w*.62,top,top+.34,-.26,.26,0x888880)
    shell.box(frame,-w*.83,-w*.57,top+.34,top+.45,-.32,.32,0xb6afa2)
  }
}

function collector(shell,frame,y){
  const l=point(frame,-1.1,y+.06,.72),r=point(frame,1.1,y+.06,.72)
  const a=point(frame,-1.1,y+.376,-.43),b=point(frame,1.1,y+.376,-.43)
  shell.face(l,r,b,a,BAY.collector,0xc7cdd4)
  shell.face(a,b,r,l,PAINT,0x555b5d)
  const left=point(frame,-1.138,y+.386,-.493),right=point(frame,1.138,y+.386,-.493)
  let prev
  for(let i=0;i<=6;i++){
    const t=i*Math.PI/3
    const h=y+.386+.128*Math.sin(t),d=-.493+.128*Math.cos(t)
    const l=point(frame,-1.138,h,d),r=point(frame,1.138,h,d)
    if(prev){
      const [p,q]=prev
      shell.face(p,q,r,l,PAINT,0xc6cecc)
      shell.face(left,p,l,null,PAINT,0x627982)
      shell.face(right,r,q,null,PAINT,0x627982)
    }
    prev=[l,r]
  }
  for(const x of [-.89,.89]){
    shell.band(frame,x-.045,x+.045,y,y+.29,-.52,-.447,0x737a7d,true)
  }
}

function solar(shell,f,m,y){
  if(!contains(f,f.x,f.z)||closest(f,f.x,f.z,2.1**2,true))return
  const n=m.length<17||m.r<.62?1:m.length<29?2:4
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*3.57
    const frame={x:f.x+u*m.c,z:f.z+u*m.s,c:1,s:0}
    if(u&&(!contains(f,frame.x,frame.z)||closest(f,frame.x,frame.z,1.87**2,true)))continue
    collector(shell,frame,y)
  }
}

// Keep small roof vents below the step height. On an L-shaped deck
// a candidate near the shorter wing can fall outside the footprint.
function deckFittings(shell,{f,m,y}){
  if(m.r>=.34)solar(shell,f,m,y)
  const n=min(4,max(1,floor(m.length/15)))
  const v=max(2.24,m.width*.278)
  for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*m.length
    const {c,s}=m
    const x=f.x+c*u-s*v,z=f.z+s*u+c*v
    if(!contains(f,x,z)||closest(f,x,z,1.24**2,true))continue
    const e={x,z,c,s}
    const w=i%2?.466:.724
    shell.box(e,-w,w,y,y+.157,-.462,.462,0x85837b,BAY.vent)
    shell.box(e,-w-.054,w+.054,y+.157,y+.22,-.517,.517,0xb7b5af)
    shell.face(point(e,-.367,y+.228,.367),point(e,.367,y+.228,.367),
      point(e,.367,y+.228,-.367),point(e,-.367,y+.228,-.367),BAY.extract,0xa6a59e)
  }
}

function terrace(shell,f,m,top,wall){
  cap(shell,f,m,top,BAY.earth,wall,false)
  if(!Array.isArray(f.blockRoof))return
  let low=top
  for(const part of f.blockRoof){
    const high=top+part.h-f.h,p=part.pts
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const a=m.reverse?i:j,b=m.reverse?j:i
      const x=p[a],z=p[a+1],dx=p[b]-x,dz=p[b+1]-z,w=hypot(dx,dz)
      if(!w)continue
      shell.panel({x,z,c:dx/w,s:dz/w},0,w,low,high,0,BAY.earth,wall,w/3)
    }
    cap(shell,{...f,pts:p},m,high,BAY.earth,wall,false)
    low=high
  }
}

export function roofs(shell,f,m,top,bottom,detail,wall){
  const {level,compact}=detail
  if(m.style==='ruin')return terrace(shell,f,m,top,wall)
  const shed=m.style==='shed'||m.style==='cover'
  const tile=m.style==='court'||m.rise>0&&!m.plant
  const options=shed?iron:tile?tiles:deck
  const color=m.school?.roof??roofTone(f,m.palette,options[floor(m.r*options.length)])
  if(m.rise&&!m.plant)ridge(shell,f,m,level,top,color,wall)
  else{
    if(m.school?.cap)m.school.cap(shell,f,m,top-m.rise)
    else cap(shell,f,m,top-m.rise,shed?BAY.steel:tile?BAY.tiles:BAY.roof,color,false)
    if(f.shijia)shijiaRoof(shell,f.shijia,top,level)
    else if(!m.school)ventilation(shell,f,m,top-m.rise,level,compact)
    if(f.roofScreen)roofScreen(shell,f,m.plant.crest,level)
    if(m.plant)plant(shell,f,m,top,level,compact)
    else if(level===2&&!compact&&!f.bot&&!(f.flags&4)&&m.width>6.3&&m.area>=63&&
        ['lane','brick','slab'].includes(m.style)){
      detail.local(f.x,top,f.z,deckFittings,{f,m,y:top})
    }
  }
  if(f.bot||f.type===5)cap(shell,f,m,bottom,PAINT,0x99958d,true)
  if(level>=0&&f.posts)for(const post of f.posts){
    const frame={x:post.x,z:post.z,c:1,s:0}
    shell.box(frame,-.106,.106,post.base,bottom,-.106,.106,0xbcbeb9)
    if(level===2){
      shell.box(frame,-.152,.152,post.base,post.base+.67,-.152,.152,0x777d79)
      shell.box(frame,-.214,.214,bottom-.35,bottom,-.214,.214,0xa0a09b)
    }
  }
}
