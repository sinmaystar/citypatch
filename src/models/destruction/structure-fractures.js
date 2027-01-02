import {breachSteps,localRoof,wallPosition} from '../../engine/destruction/structure-layout.js'
import {ringContains} from '../../engine/survey/data.js'
import {hash} from '../structures/kit.js'

const {abs,ceil,min,max}=Math

// Torn facing stays on the moving panel. Use a few irregular splinters
// per joint rather than building the full, inspectable breach rim.
export function splitFacing(kit,plan,panel){
  const {edge,left,right,w,y,top}=panel,h=top-y
  if(w<.77||h<1||panel.gable)return
  const front=plan.style.surfaceOffset??0
  const seed=edge.z+left+y,material=plan.style.material
  const shade=material==='glass'?0x334952:material==='metal'?0x635858:0x6e6357
  function rake(point,length,depth){
    const n=min(8,ceil(length/.57))
    const cut=v=>min(depth*.43,.027+.26*v*v)
    let prev=cut(hash(length,seed,17))
    for(let i=0;i<n;i++){
      const t=i*length/n,u=(i+1)*length/n
      const s=hash(seed,t,22),v=hash(length,u,2)
      const mid=t+(.16+.72*v)*(u-t),next=cut(s)
      const a=point(t,0,front+.019),b=point(u,0,front+.019)
      const peak=point(mid,-.014-.164*s,front-.045-.11*v)
      kit.face(shade,a,point(t,prev,front+.022),point(u,next,front+.016),b,.53+.52*v)
      kit.face(0x978d81,a,b,peak,undefined,.63+.59*s)
      kit.face(0x615850,a,peak,point(mid,0,-plan.thickness),undefined,.6+.42*s)
      if(s>.67&&v>.46)fissure(kit,point,mid,next*.66,depth,u-t,front+.036,s)
      prev=next
    }
  }
  if(left>.08)rake((t,d,z)=>wallPosition(edge,left+d,y+t,z),h,w)
  else if(right<edge.width-.08)rake((t,d,z)=>wallPosition(edge,right-d,y+t,z),h,w)
  rake((t,d,z)=>wallPosition(edge,left+t,y+d,z),w,h)
}

export function splitSlab(kit,plan,part){
  const {pts,top,y,roof}=part
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    const x=pts[j],z=pts[j+1],dx=pts[i]-x,dz=pts[i+1]-z
    const span=Math.hypot(dx,dz)
    if(span<1.12)continue
    const nx=dz/span,nz=-dx/span
    const midX=x+dx*.5,midZ=z+dz*.5
    if(!ringContains(plan.pts,midX+nx*.025,midZ+nz*.025)||
       !ringContains(plan.pts,midX-nx*.025,midZ-nz*.025))continue
    const at=(u,d,h)=>{
      const X=x+u*dx+d*nx,Z=z+u*dz+d*nz
      return [X,(roof?localRoof(plan,X,Z):top)+h,Z]
    }
    const count=min(7,ceil(span/.94))
    let prev=at(0,.012,-.078)
    for(let k=0;k<count;k++){
      const t=k/count,b=(k+1)/count
      const s=hash(x+top,k,48),v=hash(z+k,top,14)
      const next=at(b,.022+.159*v,-.02-.146*s)
      kit.face(0x898479,at(t,0,.003),at(b,0,.003),next,prev,.65+.48*s)
      kit.face(0x554e46,prev,next,at(b,0,y-top-.003),at(t,0,y-top-.003),.82+.47*v)
      if(s>.86&&v>.48){
        const u=t+(b-t)*v
        kit.rod(0x70422e,at(u,-.076,-.105),at(u,.16+.39*v,-.27*s),.018,.013,4)
      }
      prev=next
    }
  }
}

function glazingEdge(kit,P,start,end,depth,front,seed){
  const frame=min(.04,depth)
  kit.face(0x303d3e,P(start,0,front),P(end,0,front),P(end,frame,front+.009),P(start,frame,front+.009))
  for(let t=start;t<end;){
    const s=hash(seed,t,23),v=hash(t,seed,42),gap=hash(seed,t,51)
    const w=min(end-t,.093+.58*s)
    if(w<.023)break
    const n=ceil(w/.124)+1,h=min(.19,w*(.15+.31*v))
    const corner=t===start
    let u=t,r=corner?h*(.36+.55*s):0,lip=front+.012
    for(let i=1;i<=n;i++){
      const f=hash(t,i,seed+9),k=hash(i,t,seed+77)
      const b=i===n?t+w:t+w*(i+f*.68-.34)/n
      const d=i===n?(b===end?h*.62:0):h*(.074+.926*k**1.68)
      const side=front+.005+f*.038
      const a=P(u,0,front+.006),c=P(b,0,front+.006)
      const left=P(u,-r,lip),right=P(b,-d,side)
      const tint=k>.74?0x85a8b4:k>.41?0x446570:0x354c58
      kit.face(tint,a,c,right,left,.77+.52*f)
      kit.face(0xb8d6d9,left,right,P(b,-d,side+.009),P(u,-r,lip+.009),.72+f*.54)
      if(r>.07&&f>.37)kit.face(0xd5eaeb,left,a,P(u+.013,0,front+.014))
      u=b;r=d;lip=side
    }
    t+=w+.041+.54*gap*gap
  }
}

function fissure(kit,P,t,start,depth,width,front,seed){
  const reach=min(depth-start,.33+seed*.56)
  if(reach<.1)return
  const drift=width*(.3-seed*.6)
  let center=t,u=start-.01
  for(let i=1;i<=4;i++){
    const next=start+reach*i/4
    const offset=t+drift*i/4+min(.075,width*.22)*(hash(t,u,i)-.5)
    const r=.022*(1.18-i*.20)
    kit.face(0x403934,P(center-r,u,front),P(center+r,u,front),
      P(offset+r*.66,next,front),P(offset-r*.66,next,front))
    if(i===2)kit.face(0x54493d,P(center-r,u,front),P(center+r,u,front),
      P(center-drift*.72,next+reach*.18,front))
    center=offset;u=next
  }
}

// P runs along a surviving cut, then into the intact material, then out of
// the facade. Decorative chips taper into the physical edge on both faces.
function seam(kit,plan,hole,P,start,end,depth,seed,fine,front=plan.style.surfaceOffset??0,back=-plan.thickness){
  const span=end-start
  if(span<.026)return
  const pane=hole.kind==='pane'
  const hot=hole.scorched
  const tone=hot?0x493d35:0x847b6f
  if(!fine){
    const tint=pane?0x41636b:tone,width=min(depth,pane?.064:hot?.29:.154)
    const mid=(start+end)*.5
    const a=P(start,0,front+.021),b=P(end,0,front+.021)
    const c=P(mid,width,front+.023)
    kit.face(tint,a,b,c,undefined,.81)
    kit.face(tint,a,c,P(start,width*.57,front+.021))
    kit.face(tint,c,b,P(end,width*.69,front+.021),undefined,.91)
    return
  }
  if(pane)return glazingEdge(kit,P,start,end,depth,front,seed)
  const count=ceil(span/.215)
  const split=s=>min(depth,(hot?.135:.075)+s*(hot?.29:.156))
  let prev=split(hash(start,seed,11))
  for(let i=0;i<count;i++){
    const t=start+span*i/count,u=start+span*(i+1)/count
    const s=hash(seed,t,1),v=hash(seed,u,2)
    const width=split(v),mid=t+(u-t)*(.21+.59*s)
    const a=P(t,0,front+.021),b=P(u,0,front+.021)
    const A=P(t,prev,front+.012),B=P(u,width,front+.012)
    const lip=P(mid,-.018-.084*s,front-.013-v*.065)
    const ridge=P(mid,min(prev,width)*(.45+s*.38),front+.033)
    kit.face(tone,a,A,ridge,undefined,.61+v*.44)
    kit.face(tone,A,B,ridge,undefined,.79+s*.26)
    kit.face(tone,ridge,B,b,undefined,.66+v*.52)
    kit.face(hot?0x382d26:0x524d49,a,ridge,b)
    kit.face(hot?0x696055:0xb8ac98,a,b,lip,undefined,.6+v*.68)
    const c=P(t,-.008,back-.005),d=P(u,-.008,back-.005)
    kit.face(0x84796b,a,lip,c,undefined,.61+s*.44)
    kit.face(0x736b62,c,lip,d,undefined,.6+v*.64)
    kit.face(0xaaa090,d,lip,b,undefined,.52+s*.4)
    kit.face(0x63584e,c,d,P(mid,min(depth,.05+s*.14),back-.011))
    if(s>.58)kit.face(0xb3a798,P(t,prev*.76,front+.019),P(mid,width*.9,front+.025),ridge)
    if(i===(count>>1)&&span>.36)fissure(kit,P,(start+end)*.5,min(prev,width)*.75,depth,span,front+.041,v)
    if(v>.77&&span>.41&&plan.style.material!=='wood'){
      const point=P(mid,min(.04,depth),back*.46),bar=P(mid,-.098-s*.12,back*.35)
      const tip=P(t,-.13-s*.14,front+s*.113)
      kit.rod(0x4c3a2c,point,bar,.018,.017,4)
      kit.rod(0x72523b,bar,tip,.017,.012,4)
    }
    prev=width
  }
}

export function tornDeck(kit,plan,slab,fine){
  const {pts,edges,roof,top,y}=slab
  for(const edge of edges){
    const {x,z,nx,nz,span,limit}=edge
    for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
      // Retain only edge spans still backed by this patch. Another bomb can
      // remove half a lip, and a cut can cross a ridge or the building edge.
      if(abs(pts[i]*nx+pts[i+1]*nz-limit)>.0001||abs(pts[j]*nx+pts[j+1]*nz-limit)>.0001)continue
      const a=(pts[i+1]-z)*nx-(pts[i]-x)*nz,b=(pts[j+1]-z)*nx-(pts[j]-x)*nz
      const lo=max(0,min(a,b)),hi=min(span,max(a,b))
      if(hi<=lo)continue
      const P=(t,d,h)=>{
        const u=x-t*nz,v=z+t*nx
        if(d>0&&!ringContains(pts,u+nx*d,v+nz*d))d=0
        const X=u+d*nx,Z=v+d*nz
        return [X,h+(roof?localRoof(plan,X,Z):top),Z]
      }
      seam(kit,plan,edge,P,lo,hi,.87,x+z,fine,0,y-top)
    }
  }
}

export function tornEdges(kit,plan,openings,panels,fine){
  if(!openings.length)return
  const byEdge=new Map()
  for(const panel of panels){
    if(!byEdge.has(panel.edge))byEdge.set(panel.edge,[])
    byEdge.get(panel.edge).push(panel)
  }
  for(const hole of openings){
    const {edge}=hole
    const walls=byEdge.get(edge)
    if(!walls)continue
    for(const cut of breachSteps(plan,edge,hole))for(const wall of walls){
      const y=max(cut.y,wall.y),top=min(cut.top,wall.top)
      const l=max(cut.left,wall.left),r=min(cut.right,wall.right)
      if(top>y){
        const sign=abs(wall.right-cut.left)<.001?-1:abs(wall.left-cut.right)<.001?1:0
        if(!sign)continue
        const side=sign<0?cut.left:cut.right
        seam(kit,plan,hole,(t,d,z)=>wallPosition(edge,side+sign*d,t,z),y,top,wall.w,side+edge.z,fine)
      }else if(r>l){
        const sign=abs(wall.top-cut.y)<.001?-1:abs(wall.y-cut.top)<.001?1:0
        if(!sign)continue
        const side=sign<0?cut.y:cut.top
        seam(kit,plan,hole,(t,d,z)=>wallPosition(edge,t,side+sign*d,z),l,r,wall.top-wall.y,side+edge.x,fine)
      }
    }
  }
}
