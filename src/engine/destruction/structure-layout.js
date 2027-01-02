import earcut from 'three/src/extras/lib/earcut.js'
import {random,spotSeed} from '../sampling.js'
import {closest,contains} from '../survey/data.js'
import {localRoof,slab,slabPatch,roofSlopes} from './structure-slabs.js'
import {deckContact,pierSolids} from './structure-piers.js'

export {slabPatch,localRoof}

const {abs,ceil,floor,hypot,max,min,round}=Math
const clamp=(x,lo,hi)=>min(hi,max(lo,x))

function signedArea(pts){
  const x=pts[0],z=pts[1]
  let sum=0
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    sum+=(pts[j]-x)*(pts[i+1]-z)-(pts[j+1]-z)*(pts[i]-x)
  }
  return sum*.5
}

function wallEdge(pts,i,sign){
  const j=i||pts.length
  const x=pts[j-2],z=pts[j-1],a=pts[i]-x,b=pts[i+1]-z,width=hypot(a,b)
  if(width<.015)return
  const dx=a/width,dz=b/width,nx=sign*dz,nz=-sign*dx
  return {i,x,z,dx,dz,nx,nz,width,yaw:Math.atan2(dz,dx)}
}

export function surveyContact(data,f,position,direction){
  const {x,y,z}=position,base=data.base(f),top=base+f.h,foot=f.bot?base+f.bot:data.land(x,z)-.18
  if(y<foot-.17||y>top+.16)return
  if(f.voidDeck&&y<f.voidDeck.ceiling+.015){
    const gap=abs(y-f.voidDeck.ceiling)
    if(gap<.015&&direction.y>.02&&contains(f,x,z))
      return {underside:true,position,incidence:direction.y,gap}
    return deckContact(f,position,direction)
  }
  const profile=data.roofProfile?.(f,top-y)
  if((profile||abs(direction.y)>.05)&&(contains(f,x,z)||closest(f,x,z,.014**2,true))){
    const gap=abs(y-(profile?.height(x,z)??top))
    const incidence=profile?profile.incidence(x,z,direction):-direction.y
    if(gap<.095&&incidence>0)return {level:profile?.peak??top,roof:true,position,incidence,gap}
    if(f.bot&&abs(y-foot)<.095&&direction.y>0)return {level:foot,position,incidence:direction.y,gap:abs(y-foot)}
  }
  const side=closest(f,x,z,.16**2,true)
  if(!side)return
  const edge=wallEdge(f.pts,side.i,Math.sign(signedArea(f.pts)))
  if(!edge)return
  const incidence=-(direction.x*edge.nx+direction.z*edge.nz)
  if(incidence<.025)return
  return {position,edgeId:edge.i,u:side.t*edge.width,incidence,gap:Math.sqrt(side.d2)}
}

export function structureLayout(data,f,style){
  const pts=f.pts,winding=signedArea(pts),area=abs(winding)
  if(area<.3)return
  const base=data.base(f),floor0=base+f.bot,roof=base+f.h+(style.ridge?.lift??0)
  const floors=max(1,style.floors)
  const rise=style.ridge?.rise??0,top=roof-rise
  const first=floor0+(style.firstHeight??(top-floor0)/floors)
  const floorHeight=floors>1?(top-first)/(floors-1):top-floor0
  const edges=[]
  for(let i=0;i<pts.length;i+=2){
    const edge=wallEdge(pts,i,Math.sign(winding))
    if(!edge)continue
    edge.foot=f.voidDeck?.ceiling??(f.bot?floor0:min(floor0-.29,data.land(edge.x,edge.z)-.18,
      data.land(edge.x+edge.dx*edge.width,edge.z+edge.dz*edge.width)-.18))
    edge.bays=max(1,round(edge.width/style.bayWidth))
    edge.gable=style.ridge?.ends.includes(i)??false
    edges.push(edge)
  }
  if(edges.length<3)return
  // On level sites the ground-floor slab is one shallow step up from
  // grade. On hills keep the natural terrain instead of bridging the slope.
  const levelSite=!f.bot&&!f.voidDeck&&first-floor0>2.33&&edges.every(e=>abs(data.land(e.x,e.z)-floor0)<.18)
  const piers=pierSolids(data,f.voidDeck)
  const plan={f,style,pts,area,base,floor0,roof,top,first,floors,floorHeight,edges,levelSite,piers,
    thickness:style.material==='glass'?.16:style.material==='metal'?.18:.29}
  if(style.ridge)plan.slopes=roofSlopes(plan)
  return plan
}

export function wallPosition(edge,u,y,outward=0){
  return [edge.x+edge.dx*u+edge.nx*outward,y,edge.z+edge.dz*u+edge.nz*outward]
}

export function wallPiece(plan,edge,left,right,y,top){
  const {thickness:depth}=plan
  const [x,,z]=wallPosition(edge,(left+right)*.5,0,-depth*.5)
  return {kind:'wall',edge,left,right,x,z,w:right-left,d:depth,y,top,yaw:edge.yaw,material:plan.style.material}
}

export function paneBounds(plan,edge,u,y){
  const {style,top,floor0,first,floorHeight}=plan
  if(!style.windows||u<.03||u>edge.width-.03||y<floor0||y>=top)return
  const w=edge.width/edge.bays,x=floor(u/w)*w
  const base=y<first?floor0:first+floor((y-first)/floorHeight)*floorHeight
  const height=y<first?first-floor0:floorHeight
  const rect=style.glazing?style.glazing(edge,(u-x)/w,y<first):
    edge.width<1.46?null:style.windows===2?[.019,.981,.077,.923]:[.195,.805,.224,.776]
  if(!rect)return
  const left=x+w*rect[0],right=x+w*rect[1],bottom=base+height*rect[2],ceiling=base+height*rect[3]
  return {left,right,bottom,top:ceiling}
}

export function wallPane(plan,edge,u,y){
  const pane=paneBounds(plan,edge,u,y)
  if(pane&&u>=pane.left&&u<=pane.right&&y>=pane.bottom&&y<=pane.top)return pane
}

export function breachSteps(plan,edge,hole){
  if(hole.kind==='pane'){
    const {left,right,bottom,top}=hole
    return [{left,right,y:bottom,top}]
  }
  const {u,level,energy}=hole
  const width=clamp(.69+energy*.0082,1.62,5.05),height=clamp(1.42+energy*.006,2.35,4.3)
  const foot=max(edge.foot,level-height*.53-(hole.ground?.27:0))
  const bottom=hole.ground?min(foot,edge.foot+.035):foot
  const ceiling=edge.gable?plan.roof:plan.top
  const crown=min(ceiling,level+height*.48+(hole.ground?.27:0))
  const h=crown-bottom
  if(h<.06)return []
  const middle=clamp(u,min(.48,edge.width*.25),max(edge.width-.48,edge.width*.75))
  const noise=random(spotSeed((edge.x+edge.dx*u)*29,(edge.z+edge.dz*u)*29)^round(level*23))
  const bands=[0,.12+.12*noise(),.4+.1*noise(),.6+.16*noise(),.82+.09*noise(),1]
  return [.4,.46,.43,.34,.23].map((r,i)=>({
    left:max(0,middle-width*(r+.1*noise())),right:min(edge.width,middle+width*(r+.1*noise())),
    y:bottom+h*bands[i],top:bottom+h*bands[i+1]
  }))
}

export function structureWalls(plan,openings){
  const panels=[]
  function fill(edge,left,right,y,top,cuts,gable=false){
    const levels=[...new Set([y,top,...cuts.flatMap(r=>[clamp(r.y,y,top),clamp(r.top,y,top)])])].sort((a,b)=>a-b)
    for(let k=1;k<levels.length;k++){
      const y=levels[k-1],top=levels[k],middle=(y+top)*.5
      if(top-y<.018)continue
      const open=cuts.filter(c=>c.y<middle&&c.top>middle&&c.right>left&&c.left<right).sort((a,b)=>a.left-b.left)
      let start=left
      for(const cut of open){
        const lo=max(left,cut.left),hi=min(right,cut.right)
        if(lo-start>.015)panels.push({...wallPiece(plan,edge,start,lo,y,top),gable})
        start=max(start,hi)
      }
      if(right-start>.015)panels.push({...wallPiece(plan,edge,start,right,y,top),gable})
    }
  }
  for(const edge of plan.edges){
    const cuts=[]
    for(const hole of openings)if(hole.edge===edge)cuts.push(...breachSteps(plan,edge,hole))
    fill(edge,0,edge.width,edge.foot,plan.top,cuts)
    if(edge.gable){
      const segments=min(20,ceil(edge.width/.47)),span=edge.width/segments
      for(let j=0;j<segments;j++){
        const [x,,z]=wallPosition(edge,(j+.5)*span,0)
        fill(edge,j*span,(j+1)*span,plan.top,localRoof(plan,x,z),cuts,true)
      }
    }
  }
  return panels
}

export function halfPlane(pts,nx,nz,limit){
  const out=[]
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    const x=pts[j],z=pts[j+1],a=pts[i],b=pts[i+1]
    const A=x*nx+z*nz-limit,B=a*nx+b*nz-limit
    if((A<=0)!==(B<=0)){
      const t=A/(A-B)
      out.push(x+(a-x)*t,z+(b-z)*t)
    }
    if(B<=0)out.push(a,b)
  }
  return out.length>=6&&abs(signedArea(out))>.001?out:null
}

function fracture({x,z,energy,scorched}){
  const r=clamp(.62+energy*.009,1,2.52)
  const rand=random(spotSeed(x*32,z*32)),spin=rand()*Math.PI
  const ring=Array.from({length:8},(_,i)=>{
    const a=spin+i*Math.PI/4,d=r*(.916+rand()*.142)
    return [x+d*Math.cos(a),z+d*.85*Math.sin(a)]
  })
  return ring.map(([a,b],i)=>{
    const [c,d]=ring[(i+1)%ring.length],span=hypot(c-a,d-b)
    const nx=(d-b)/span,nz=(a-c)/span
    return {x:a,z:b,nx,nz,span,limit:nx*a+nz*b,scorched}
  })
}

function cutSlab(pts,ring){
  // Leave remote triangles alone, even if they intersect an extended cut line.
  for(const {nx,nz,limit} of ring){
    let i=0
    while(i<pts.length&&nx*pts[i]+nz*pts[i+1]>=limit-.00001)i+=2
    if(i===pts.length)return [pts]
  }
  const kept=[]
  for(const {nx,nz,limit} of ring){
    const patch=halfPlane(pts,-nx,-nz,-limit)
    if(patch)kept.push(patch)
    pts=halfPlane(pts,nx,nz,limit)
    if(!pts)break
  }
  return kept
}

export function structureFloors(plan,holes){
  const pieces=[]
  const {f,floor0,first,floors,floorHeight,roof}=plan
  if(f.bot)pieces.push(slab(plan,floor0))
  if(plan.levelSite)pieces.push({...slab(plan,floor0+.15),foundation:true})
  // Keep the lobby ceiling and the landing below a breached roof even
  // when several middle storeys share one physical floor.
  const last=floors-2,maxDecks=44
  const stride=max(1,ceil(last/(maxDecks-1)))
  for(let i=0;i<last;i+=stride)pieces.push(slab(plan,first+i*floorHeight))
  if(last>=0)pieces.push(slab(plan,first+last*floorHeight))
  if(plan.slopes)pieces.push(...plan.slopes)
  else pieces.push(slab(plan,roof,true))
  return pieces.flatMap(piece=>{
    const cuts=holes.filter(h=>h.level===piece.level).map(fracture)
    if(!cuts.length)return [piece]
    let patches=floorTriangles(piece.pts)
    for(const hole of cuts)patches=patches.flatMap(pts=>cutSlab(pts,hole))
    const edges=cuts.flat()
    return patches.map(pts=>({...slabPatch(piece,pts),edges}))
  })
}

export function floorTriangles(pts){
  const triangle=[]
  const ix=earcut(pts,null,2)
  for(let i=0;i<ix.length;i+=3)triangle.push(ix.slice(i,i+3).flatMap(k=>[pts[k*2],pts[k*2+1]]))
  return triangle
}
