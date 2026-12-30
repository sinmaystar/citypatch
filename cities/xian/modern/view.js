import {ShapeUtils,Vector2} from 'three'
import {Shell} from '../blocks/mesh.js'
import {at,oval,rectangle} from './plan.js'
import {METAL,PLAQUE,COURT,PAVING,WARM} from './finishes.js'
import {glazing,letterSpan} from './material.js'
import {Displays} from './displays.js'
import words from './signs.json' with {type:'json'}

const {ceil,hypot,round,max}=Math
const labels=Object.keys(words)

class Facade extends Shell{
  constructor(level){
    super()
    this.level=level
  }
  p([x,z],y){return [x,this.site.y+y,z]}
  cap(ring,y,color,underside=false,kind=METAL){
    const path=ring.map(([x,z])=>new Vector2(x,z))
    for(const [a,b,c] of ShapeUtils.triangulateShape(path,[])){
      this.face(this.p(ring[c],y),this.p(ring[b],y),this.p(ring[a],y),null,kind,color,1,1,underside)
    }
  }
  skin(ring,lo,upper,hi,kind,color,rows=1,bay=1.6){
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[j],b=ring[i],d=upper[j],c=upper[i]
      const width=hypot(a[0]-b[0],a[1]-b[1])
      this.face(this.p(a,lo),this.p(b,lo),this.p(c,hi),this.p(d,hi),kind,color,max(1,round(width/bay)),rows)
    }
  }
  prism(ring,lo,hi,kind,color,rows=1,bay=1.6,roof=color){
    this.skin(ring,lo,ring,hi,kind,color,rows,bay)
    this.cap(ring,hi,roof)
    if(lo>0)this.cap(ring,lo,0x616366,true)
  }
  slab(x,z,w,d,lo,hi,color,kind=METAL,angle=0){
    this.prism(rectangle(x,z,w,d,angle),lo,hi,kind,color)
  }
  // A solid strut between two XYZ points, including the vertical case.
  beam(a,b,w,color,kind=METAL,depth=w){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const span=hypot(x,z),d=hypot(span,y)
    const u=span?z/span:1,v=span?-x/span:0
    const cross=[y*v/d,span/d,-y*u/d]
    const side=(p,h,k)=>[p[0]+(u*h*w+cross[0]*k*depth)*.5,p[1]+cross[1]*k*depth*.5,p[2]+(v*h*w+cross[2]*k*depth)*.5]
    let s=side(a,-1,-1),t=side(b,-1,-1)
    const p=s,q=t
    for(const [i,j] of [[1,-1],[1,1],[-1,1],[-1,-1]]){
      const f=side(a,i,j),g=side(b,i,j)
      this.face(s,f,g,t,kind,color)
      s=f;t=g
    }
    this.face(p,side(a,-1,1),side(a,1,1),side(a,1,-1),kind,color)
    this.face(q,side(b,1,-1),side(b,1,1),side(b,-1,1),kind,color)
  }
  link(a,lo,b,hi,w,color,kind,depth){
    this.beam(this.p(a,lo),this.p(b,hi),w,color,kind,depth)
  }
  trim(ring,y,w,color,kind,depth){
    for(let i=0,j=ring.length-1;i<ring.length;j=i++)this.link(ring[j],y,ring[i],y,w,color,kind,depth)
  }
  sign(f,key,y,w,h,color=0xfef7db,u0=0,u1=1){
    const slot=labels.indexOf(key)
    const span=letterSpan(words[key]),uv=u=>slot*2+.5+(u-.5)*span
    this.panel(f,-w/2,w/2,this.site.y+y,this.site.y+y+h,0,PLAQUE,color,uv(u1),1,uv(u0))
  }
  post({x,z,h,base}){
    const y=base+h
    this.prism(oval(x,z,.085),base,y-.48,METAL,0x434b4d)
    this.prism(oval(x,z,.207),y-.48,y-.06,WARM,0xffdb94)
    this.prism(oval(x,z,.27),y-.06,y,METAL,0x373434)
    if(this.level>0){
      this.prism(oval(x,z,.16),base-.04,base+.52,METAL,0x3e4142)
      this.trim(oval(x,z,.22),y-.48,.055,0xc7a466)
    }
  }
  pavingVertex(x,y,z,kind,tint,mesh=this){
    let brightness=.022,ambient=1
    for(const pool of this.site.pools){
      const t=1-((x-pool.x)**2+(z-pool.z)**2)*pool.scale
      if(t<=0)continue
      brightness+=pool.night*t**3
      ambient*=1-pool.shade*t*t
    }
    mesh.vertex(x,y,z,0,1,0,kind,tint,ambient,brightness)
  }
  paving(yard,mesh){
    const {w,d,kind=PAVING,tint=0xa8a29a}=yard,spacing=this.level>0?2.64:7
    const n=ceil(w/spacing),m=ceil(d/spacing)
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,z]=at(yard,(i/n-.5)*w,(j/m-.5)*d)
      const k=mesh.pos.length/3
      this.pavingVertex(x,this.site.data.land(x,z)+.1,z,kind,tint,mesh)
      if(i&&j)mesh.indices.push(k-1,k,k-n-1,k-n-1,k-n-2,k-1)
    }
  }
}

export function drawModern(root,data,tile,level,uniforms){
  const sites=data.modern.tiles.get(tile.id)
  if(!sites)return
  const panel=new Facade(level),displays=new Displays()
  for(const site of sites){
    panel.site=site
    if(level>=0){
      for(const yard of site.yards)if(!yard.deck)panel.paving(yard,yard.kind===COURT?displays:panel)
      for(const post of site.posts)panel.post(post)
    }
    for(const {ring,lo,hi,kind,color,rows,bay,roof} of site.parts){
      if(level<0&&hi<3)continue
      panel.prism(ring,lo||-2,hi,kind,color,rows,bay,roof)
    }
    site.detail?.(panel,displays)
  }
  displays.mount(root,uniforms,level)
  if(!panel.indices.length)return
  panel.put(root,glazing(uniforms,data.modern),level)
  root.children.at(-1).name='Xi’an towers'
}
