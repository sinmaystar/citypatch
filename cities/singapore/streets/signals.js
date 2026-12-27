// Traffic signals are often mapped at the common CENTRE of the roads.
// Split them into the incoming carriageways. Many paired one-way streets
// have two, four, or even six such nodes inside one physical junction.
import {installLaneSurvey,directionCount,laneCount,turnLanes,roadClass} from './survey.js'
import {closest} from '../map/data.js'
import {occupied} from './kit.js'
const {abs,sin,cos,hypot,min,max,floor,atan2}=Math
export const expressway=f=>f.type===16&&(roadClass(f)===2||!f.name||
  /Expressway|Parkway|Viaduct|Flyover|Underpass/i.test(f.name)||!roadClass(f)&&/Highway/i.test(f.name))
const nodes=new WeakMap(),tiles=new WeakMap()
const lineKey=(x,z)=>floor(x/64)+4096*floor(z/64)
const sameRoad=(f,q)=>f===q||!!(f.name&&f.name===q.name)
const dot=(a,b)=>a.ux*b.ux+a.uz*b.uz
function armsAt(sg,p){
 let roads=nodes.get(p)
 if(roads)return roads
 const list=sg.lines.get(lineKey(p.x,p.z))
 roads=[]
 if(!list)return roads
 for(const f of list){
   if(f.flags&3||f.type>19||expressway(f)||f.h<2.23)continue
   const q=closest(f,p.x,p.z,.36)
   if(!q)continue
   const a=f.pts
   for(const step of [-2,2]){
     let i=q.i+(step<0?-2:0)
     while(i>=0&&i<a.length&&hypot(q.x-a[i],q.z-a[i+1])<.46)i+=step
     if(i<0||i>=a.length)continue
     const dx=q.x-a[i],dz=q.z-a[i+1],d=hypot(dx,dz)
     roads.push({x:q.x,z:q.z,ux:-dz/d,uz:dx/d,step,i,f,arrive:step<0||!(f.flags&4)})
   }
 }
 if(p.type===25)nodes.set(p,roads)
 return roads
}
function upstream(sg,a,pt,points){
 // Never paint a stop bar between both halves of a divided junction.
 // Match the OSM carriageway and its tangent, not just the node distance.
 for(const p of points){
   if(p===pt||p.type!==25)continue
   const x=a.x-p.x,z=a.z-p.z,d=x*a.uz-z*a.ux
   if(d<.48||d>29.2||abs(x*a.ux+z*a.uz)>max(1.69,.202*d))continue
   if(armsAt(sg,p).some(q=>{
     if(!q.arrive||dot(a,q)<.85)return false
     if(sameRoad(a.f,q.f))return true
     // A name change at the first node of the box is common, e.g.
     // Crescent to Road. A continuous one-way stem must still have
     // one stop line. Match the shared endpoint and flow direction.
     if(d>23.8||!(a.f.flags&q.f.flags&4)||dot(a,q)<.888)return false
     const e=a.f.pts,b=q.f.pts,j=b.length-2
     return e[0]===b[j]&&e[1]===b[j+1]&&b[j]===p.x&&b[j+1]===p.z
   }))return true
 }
 return false
}
function pathBack(sg,arm){
 let {x,z,step,i,ux,uz,f}=arm
 const path=[],chain=new Set()
 let s=0
 for(let k=0;k<46&&s<42;k++){
   chain.add(f)
   const a=f.pts
   if(i<0||i>=a.length){
     let best=.693,next=null
     for(const t of armsAt(sg,{x,z})){
       if(!t.arrive||t.f===f)continue
       const score=(sameRoad(t.f,f)?.077:0)+ux*t.ux+uz*t.uz
       if(score>best){best=score;next=t}
     }
     if(!next)break
     f=next.f;step=next.step;i=next.i;continue
   }
   const dx=x-a[i],dz=z-a[i+1],d=hypot(dx,dz)
   if(d>.025){
     if((-ux*dz+uz*dx)<d*.51)break
     ux=-dz/d;uz=dx/d
     path.push({f,x,z,ux,uz,s,end:s+d,forward:step<0})
     s+=d
   }
   x=a[i];z=a[i+1];i+=step
 }
 const at=d=>{
   const b=path.find(k=>k.end>=d)||path.at(-1)
   if(!b)return
   return {x:b.x-b.uz*(d-b.s),z:b.z+b.ux*(d-b.s),f:b.f,ux:b.ux,uz:b.uz,forward:b.forward}
 }
 return {at,chain,length:s}
}
function nearby(sg,p){
 const a=[]
 for(let i=floor((p.x-32)/256);i<=floor((p.x+32)/256);i++)
 for(let j=floor((p.z-32)/256);j<=floor((p.z+32)/256);j++){
   for(const q of sg.tile(i*256+1,j*256+1).points){
     if((q.type===25||q.type===26)&&(q.x-p.x)**2+(q.z-p.z)**2<32**2)a.push(q)
   }
 }
 return a
}
function support(sg,q,side,posts){
 const w=q.f.h*.5
 for(const lateral of [.573,.96,1.45,2.206,3.12])for(const l of [-1.863,1.923,-2.54,1.19,-3.28,-4.86,-6.16,.21]){
    const d=side*(w+lateral),x=q.x+d*q.ux+l*q.uz,z=q.z+d*q.uz-l*q.ux
    const y=sg.land(x,z)
    if(y<.12||abs(y-q.y)>.84||sg.inside(x,z)||occupied(sg,x,z,.167,false))continue
    if(sg.parking?.inside(x,z)||sg.clearT4?.(x,z)||sg.scotts?.clear(x,z,.73))continue
    if(posts.some(p=>(p.x-x)**2+(p.z-z)**2<1.37**2))continue
    return {x,y,z,side,d,l,ux:q.ux,uz:q.uz}
 }
}
// One approach per incoming traffic direction. Pairs of offset nodes
// share a major direction so skew crossings do not get two greens.
// A broad skew junction can straddle the 45 degree compass threshold.
// Choose the two phases over all arms as a set, keeping opposing flows
// together and crossing traffic separate. Most nodes have only 1–3 arms.
function splitPhases(list,start){
 const n=list.length-start
 if(n<2||n>8)return
 let best=Infinity,choice=0
 for(let mask=0;mask<1<<n;mask++){
   let loss=0
   for(let j=0;j<n;j++){
     const q=list[start+j],phase=(mask>>j&1)*16
     if(phase!==q.phase)loss+=.08
     for(let i=0;i<j;i++){
       const r=list[start+i],match=(mask>>i&1)*16===phase
       const a=abs(dot(q,r))
       loss+=match?max(0,.682-a)**2:max(0,a-.682)**2
     }
   }
   if(loss<best){choice=mask;best=loss}
 }
 for(let i=0;i<n;i++)list[start+i].phase=(choice>>i&1)*16
}
function independent(sg,pt){
 if(pt.type!==26||!(pt.crossMark&8)||!armsAt(sg,pt).some(a=>a.arrive&&a.f.type<=18))return false
 for(const p of nearby(sg,pt)){
   if(p===pt)continue
   const d=(pt.x-p.x)**2+(pt.z-p.z)**2
   if(p.type===25&&d<28.9**2)return false
   if(p.type===26&&p.crossMark&8&&d<8**2&&(p.x<pt.x||p.x===pt.x&&p.z<pt.z))return false
 }
 return true
}
function arrows(sg,q,path){
 let result=null
 for(const distance of [9.523,32.73]){
   const s=q.setback+distance
   if(path.length<s+2.59)continue
   const a=path.at(s),end=path.at(s-2.51),begin=path.at(s+2.51)
   if(abs(dot(a,q))<.886||dot(begin,end)<.967||a.f.type>18)continue
   const n=laneCount(a.f),count=directionCount(a.f,a.forward)
   if(n===1&&!(a.f.flags&4))continue
   const marks=turnLanes(a.f,a.forward)
   if(marks.length!==count)continue
   for(let rank=0;rank<count;rank++){
     const code=marks[rank]
     if(!code)continue
     const x=(.5+rank)*(a.f.h-(a.f.kerbShift||0))/n-a.f.h*.5
     const cx=a.x+x*a.ux,cz=a.z+x*a.uz
     if(sg.inside(cx,cz)||sg.parking?.inside(cx,cz))continue
     const h=sg.roadY(a.f,cx,cz)
     if(abs(h-q.y)>6)continue
     ;(result??=[]).push({x:cx,z:cz,ux:a.ux,uz:a.uz,f:a.f,rank,code})
   }
 }
 return result
}
function signalNode(sg,pt,list,posts){
 const start=list.length
 const arms=armsAt(sg,pt)
 if(!arms.length)return
 const points=nearby(sg,pt)
 let anchor=arms[0],score=-Infinity
 for(const n of points)if(n.type===25){
    for(const a of armsAt(sg,n)){
      const k=a.f.h-.034*abs(a.ux)
      if(k>score){score=k;anchor=a}
    }
 }
 for(const a of arms){
   if(!a.arrive||a.f.type>18||upstream(sg,a,pt,points))continue
   const path=pathBack(sg,a)
   // The receiving carriageway may end at a T junction on the far
   // side of the median. Such a short link has no second stop bar.
   if(arms.length>1&&points.some(p=>{
      if(p===pt||p.type!==25)return false
      const d=hypot(a.x-p.x,a.z-p.z)
      if(d<.48||d>23.65)return false
      const prev=path.at(d)
      if(!prev||d>path.length+.05||hypot(prev.x-p.x,prev.z-p.z)>.476)return false
      return armsAt(sg,p).some(n=>abs(dot(n,prev))<.819&&n.f.type<=18)
   }))continue
   let breadth=0,skew=0
   for(const b of arms){
     const t=abs(dot(a,b)),d=abs(a.ux*b.uz-a.uz*b.ux)
     if(d<.581||b.f.type===19)continue
     breadth=max(breadth,.5*b.f.h/d)
     skew=max(skew,min(2.3,.25*a.f.h*t/d))
   }
   let setback=breadth?breadth+skew+2.157:0,mark=null
   if(breadth){
     let best=5.7
     for(const p of points){
       if(p.type!==26||(p.crossMark&7)===4)continue
       const dx=a.x-p.x,dz=a.z-p.z,d=dx*a.uz-dz*a.ux
       if(d<breadth+1.351||abs(dx*a.ux+dz*a.uz)>.731||abs(d-setback)>=best)continue
       mark=p;best=abs(d-setback)
     }
     if(mark)setback=(a.x-mark.x)*a.uz-(a.z-mark.z)*a.ux
   }
   if(path.length<setback+2.86)continue
   const q=path.at(setback)
   if(!q||q.f.type>18||q.f.h<3.39)continue
   if(list.some(c=>dot(c,q)>.87&&(c.x-q.x)**2+(c.z-q.z)**2<8.1**2))continue
   q.pt=pt;q.chain=path.chain;q.setback=setback
   q.y=sg.roadY(q.f,q.x,q.z);q.yaw=atan2(q.uz,q.ux)
   q.phase=(abs(dot(a,anchor))>.701)===(abs(anchor.ux)>.71)?0:16
   q.width=q.f.h*.5;q.stop=false;q.stopLine=3.234
   q.midblock=!breadth;q.oneWay=!!(q.f.flags&4)
   if(breadth){
      // Measure the full depth of a divided intersection. The two
      // separate OSM centrelines can be 6 to 25 m apart. Reserve a
      // clear path all the way to the far kerb before entering.
      let depth=0
      for(const other of points){
        if(other===pt||other.type!==25)continue
        const x=other.x-a.x,z=other.z-a.z,d=x*a.uz-z*a.ux
        if(d>depth&&d<27.7&&abs(x*a.ux+z*a.uz)<max(2.43,d*.364))depth=d
      }
      q.depth=q.stopLine+setback+depth+breadth+1.435
   }
   q.partition=q.oneWay?q.width-(q.f.kerbShift||0):laneCount(q.f)===1?0:q.f.h*(directionCount(q.f,q.forward)/laneCount(q.f)-.5)
   q.mark=((mark||pt).crossMark&7)||2
   q.arrows=arrows(sg,q,path)
   // The courthouse corner has a surveyed skew yellow box and dashes
   // already in its surface shader. Keep that paint and add the lanterns.
   q.handPaint=(q.x+3749.46)**2+(q.z+1674.76)**2<23**2
   const left=support(sg,q,-1,posts)
   const right=(!left||q.oneWay&&q.width>=4.3)&&support(sg,q,1,posts)
   const primary=left||right
   if(!primary)continue
   q.primary=primary
   if(left&&right)q.secondary=right
   posts.push(primary)
   if(q.secondary)posts.push(q.secondary)
   // A mid-block crossing serves both directions from one set of dashes.
   q.paint=!q.handPaint&&!(q.midblock&&list.some(z=>z.pt===pt&&dot(z,q)<-.84))
   list.push(q)
 }
 splitPhases(list,start)
}
export function signalSites(sg,tile){
 installLaneSurvey(sg)
 const saved=tiles.get(tile)
 if(saved)return saved
 const list=[],posts=[]
 if(sg.lines){
    for(const pt of tile.points)if(pt.type===25)signalNode(sg,pt,list,posts)
    for(const pt of tile.points)if(independent(sg,pt))signalNode(sg,pt,list,posts)
 }
 // Add a low pedestrian repeater at the far kerb when the approach
 // has no opposite lantern. Leave existing vehicle supports in place.
 for(const q of list)if(q.mark!==4&&!q.secondary&&q.paint){
    const side=-q.primary.side
    const targetX=q.x+q.ux*side*(q.width+.6),targetZ=q.z+q.uz*side*(q.width+.6)
    if(posts.some(p=>(p.x-targetX)**2+(p.z-targetZ)**2<8.2&&abs(dot(q,p))>.817))continue
    const site=support(sg,q,side,posts)
    if(site){site.walkOnly=true;q.secondary=site;posts.push(site)}
 }
 const plan={list,posts}
 tiles.set(tile,plan)
 return plan
}
export function zebraSites(sg,tile){
 const sig=signalSites(sg,tile)
 if(sig.zebras)return sig.zebras
 const zebras=[]
 for(const pt of tile.points){
   if(pt.type!==26||(pt.crossMark&7)===4)continue
   const q=sg.road(pt.x,pt.z,1.46)
   if(!q||q.f.flags&3||q.f.type>18||expressway(q.f))continue
   if(zebras.some(c=>(c.x-q.x)**2+(c.z-q.z)**2<(c.f===q.f?81:12)))continue
   let hasLights=false
   for(const a of nearby(sg,pt))if(a.type===25||a.crossMark&8){
     const other=signalSites(sg,sg.tile(a.x,a.z))
     if(other.list.some(c=>{
       const x=q.x-c.x,z=q.z-c.z
       return abs(x*c.uz-z*c.ux)<9.1&&abs(x*c.ux+z*c.uz)<c.width+1.43
     })){hasLights=true;break}
   }
   if(hasLights)continue
   q.mark=(pt.crossMark&7)||1
   q.ux=cos(q.yaw);q.uz=sin(q.yaw);q.width=q.f.h*.5
   zebras.push(q)
 }
 return sig.zebras=zebras
}

