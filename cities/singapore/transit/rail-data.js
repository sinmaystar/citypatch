// The centre of an island platform is at d metres of the eastbound
// (or northbound) chainage. Positive u is to the driver's right.
import survey from '../geo/rail.json' with {type:'json'}
import {contains} from '../map/data.js'
import {occupied} from '../streets/kit.js'
import {aliasesFor,t} from '../travel/messages.js'
const {abs,max,min,floor,hypot,sin,cos,atan2,PI}=Math
export const CAR=23.11,HALF=CAR*3,DECK=1.132,END=74.8
export const DOORS=[-8.517,-2.839,2.839,8.517]
const lineOrder=['EW','NS','CG','NE','DT','TE','CC']
export const ENGLISH=Object.fromEntries(lineOrder.map(id=>[id,aliasesFor('line.'+id)[0]]))
export const colors={EW:0x00974e,NS:0xd33141,CG:0x008e66,NE:0x9900aa,DT:0x005ec4,TE:0x9d5b25,CC:0xfa9e0d}
export const channels=Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,'#'+v.toString(16).padStart(6,'0')]))
export const CAR_COUNT={EW:6,NS:6,CG:6,CC:3,DT:3,TE:4,NE:6}
export const centre=line=>(line.count-1)*.5
export const railPoint=(f,u,v,h=0)=>[f.x+f.rx*u+f.fx*v,f.y+h,f.z+f.rz*u+f.fz*v]
export const across=(f,p)=>(p.x-f.x)*f.rx+(p.z-f.z)*f.rz
export const along=(f,p)=>(p.x-f.x)*f.fx+(p.z-f.z)*f.fz
const bin=(x,z)=>floor(x/64)+floor(z/64)*4096
const tileID=(x,z)=>floor(x/256)+floor(z/256)*4096
const dot=(a,b)=>a.fx*b.fx+a.fz*b.fz
export const clamp=(x,a,b)=>min(b,max(a,x))
const cubic=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
function sample(arr,j,k,t){
 const a=arr[j-4+k],b=arr[j+k],c=arr[j+4+k],d=arr[j+8+k]
 return cubic(a,b,c,d,t)
}
function derivative(arr,j,k,t){
 const a=arr[j-4+k],b=arr[j+k],c=arr[j+4+k],d=arr[j+8+k]
 return .5*(c-a+t*(4*a-10*b+8*c-2*d+3*t*(3*(b-c)+d-a)))
}
export class Alignment{
 constructor(blank){
   const {id,step,start,stations,tunnels,data}=blank
   const count=CAR_COUNT[id]||6
   const sub=tunnels.length===1&&tunnels[0][0]<0&&tunnels[0][1]>=stations.at(-1).d
   Object.assign(this,{id,start,step,tunnels,count,sub,span:count*CAR*.5+5.47,stations:[],name:t('line.'+id),
     length:blank.loopEnd??stations.at(-1).d,loopStart:blank.loopStart,loopEnd:blank.loopEnd})
   this.layer=6+lineOrder.indexOf(id)
   const knots=this.knots=new Float64Array(data.length)
   for(let i=0;i<data.length;i++)knots[i]=(i<4?0:knots[i-4])+data[i]/(i%4<2?64:256)
   for(const [index,o] of stations.entries()){
     const q=this.at(o.d)
     Object.assign(q,o,{index,line:id,route:this,rail:q.y})
     q.y=q.rail+DECK
     q.envelope=max(q.w+3.215,q.side?11.83:11.06)
     q.edge=q.w+(q.side?1:-1)*1.719
     q.deck=q.side?q.edge+6.28:q.edge
     q.stairX=q.side?q.edge+3.28:q.w>12?q.w-6:0
     q.localizedName=t('station.'+o.code)
     q.aliases=aliasesFor('station.'+o.code)
     this.stations.push(q)
   }
   this.loopStation=this.stations.find(q=>q.d===this.loopStart)
 }
 // A C1 cubic in survey chainage drives all rail sections, both bogies of
 // every coach, the collision field and the passenger camera. No chords
 // between stations or snapped heading changes at 12 metre knot borders.
 at(d,side=0,out={}){
   const a=this.knots,h=(d-this.start)/this.step,k=clamp(floor(h),1,a.length/4-3)
   const j=k*4,t=clamp(h-k,-1,2)
   const x=sample(a,j,0,t),z=sample(a,j,1,t)
   const dx=derivative(a,j,0,t),dz=derivative(a,j,1,t),inv=1/hypot(dx,dz)
   const fx=dx*inv,fz=dz*inv,w=sample(a,j,3,t)
   out.x=x-side*w*fz;out.z=z+side*w*fx;out.y=sample(a,j,2,t)
   out.w=w;out.fx=fx;out.fz=fz;out.rx=-fz;out.rz=fx
   out.yaw=atan2(fx,-fz);out.pitch=derivative(a,j,2,t)*inv
   return out
 }
 tunnel(d,pad=0){
   for(const [a,b] of this.tunnels)if(d>=a-pad&&d<=b+pad)return true
   return false
 }
 stop(d,pad=this.span){
   if(this.loopEnd&&abs(this.loopEnd-d)<pad)return this.loopStation
   for(const o of this.stations)if(abs(o.d-d)<pad)return o
 }
}
function populate(map,id,x){
 let bucket=map.get(id)
 if(!bucket)map.set(id,bucket=[])
 bucket.push(x)
}
function index(map,x,z,w,q){
 for(let i=floor((x-w)/64);i<=floor((x+w)/64);i++)
 for(let j=floor((z-w)/64);j<=floor((z+w)/64);j++)populate(map,i+j*4096,q)
}
// If the mapped node is inside a shop footprint, choose the nearest
// usable setback. Test for an unobstructed run-up as well as the canopy:
// the seat of a second escalator cannot overlap the front of this one.
function entranceClear(sg,x,z,a,reserved,entries){
 const c=cos(a),s=sin(a),X=x+s*1.479,Z=z-c*1.479
 for(const list of [reserved,entries])for(const b of list){
    if(b.shared||abs(b.x-X)>7.25||abs(b.z-Z)>7.25)continue
    const f=cos(b.yaw),t=sin(b.yaw)
    const dx=b.x+t*1.479-X,dz=b.z-f*1.479-Z
    const ca=abs(c*f+s*t),sa=abs(c*t-s*f)
    const W=1.951*(1+ca)+1.783*sa,D=1.783*(1+ca)+1.951*sa
    if(abs(c*dx+s*dz)<W&&abs(s*dx-c*dz)<D&&
       abs(f*dx+t*dz)<W&&abs(t*dx-f*dz)<D)return -1
 }
 let clearance=0
 for(const v of [.5,1.12,1.67,2.24,2.85,3.48,4.11]){
    const u=x-s*v,w=z+c*v
    if(sg.inside(u,w)||sg.inside(u-.651*c,w-.651*s)||sg.inside(u+.651*c,w+.651*s))break
    clearance=v
 }
 return clearance
}
const approachAngles=[0,PI/4,-PI/4,PI/2,-PI/2,.75*PI,-.75*PI,PI,
 ...[1,2,4,5,7,8,10,11].flatMap(i=>[i*PI/12,-i*PI/12])]
function chooseEntry(sg,o,reserved){
 const {x,z,sub}=o,entries=o.gates=[]
 // No surface entrance nodes for this underground platform in the
 // extract. Land the two public exits on the terminal walkway axes.
 // The stair head faces back towards the train, leaving the other end
 // clear for a walker to continue directly into the arrivals halls.
 if(o.code==='CG2'&&!o.entry.length){
   for(const [ref,u] of [['T2',79.26],['T3',-83.28]]){
      const a=.40362,c=cos(a),s=sin(a),v=343.54
      const x=11986.86+u*c-v*s,z=-9412.2+u*s+v*c
      entries.push({x,z,y:sg.surface(x,z,4.56)+.043,ref,shared:false,yaw:a+(u>0?-PI/2:PI/2)})
   }
   o.entrance=entries[0]
   return
 }
 const add=(X,Z,ref,range)=>{
   if(o.code==='NE4'&&ref==='C'){
      // The node is inside a shophouse. Align the C doors with the
      // pedestrian alley, leaving its full centre aisle as an approach.
      const x=-4327.99,z=-1051.59
      entries.push({x,z,y:sg.surface(x,z,2.73)+.043,yaw:.52328,ref,shared:false})
      return
   }
   if(o.code==='EW14'&&ref==='A'){
      // The colonnade opening in the retained John Little frontage.
      entries.push({x:-3393.10,z:-989.75,y:2.0115,yaw:-1.5045,ref,shared:false})
      return
   }
   if(entries.some(a=>(a.x-X)**2+(a.z-Z)**2<9))return
   let selected,best=-Infinity
   for(const d of [0,.86,1.7,2.69,4.29,6.62,9.91,15.21,22,29]){
     if(selected&&best>=4.11-.197*d)break
     if(d>range)break
     const probes=d?sub&&d>=4&&best<2.49?Math.ceil(d*11.7):19:1
     for(let i=0;i<probes;i++){
       const a=i*2.399963
       const x=X+d*cos(a),z=Z+d*sin(a)
       const y=sg.land(x,z)
       if(y<.52||sg.inside(x,z)||occupied(sg,x,z,1.41,false))continue
       if([[-1,0],[1,0],[0,-1],[0,1]].some(([u,v])=>sg.inside(x+u,z+v)))continue
       const taken=reserved.find(a=>(x-a.x)**2+(z-a.z)**2<12.25)
       if(taken&&!entries.length)continue
       if(entries.some(e=>(e.x-x)**2+(e.z-z)**2<14.))continue
       let yaw=atan2(o.x-x,z-o.z)
       if(sub){
          const acceptable=angle=>{
             const cx=sin(angle),cz=-cos(angle)
             for(const v of [1.262,3.148]){
                const X=x+cx*v,Z=z+cz*v
                if(abs(sg.land(X,Z)-y)>.262||occupied(sg,X,Z,1.939,false))return false
                for(const u of [-1.623,0,1.623])if(sg.inside(X-cz*u,Z+cx*u))return false
             }
             return true
          }
          if(!taken&&!(o.code==='NE4'&&ref==='D')){
             for(const diff of approachAngles){
                if(!acceptable(yaw+diff))continue
                const r=entranceClear(sg,x,z,yaw+diff,reserved,entries)
                if(r<0)continue
                const score=r-.197*d-.013*abs(diff)-(r<2.24?1.33:0)
                if(score>best){
                   best=score
                   selected={x,z,y:sg.surface(x,z,y+.5)+.043,ref,shared:false,yaw:yaw+diff}
                }
                if(r>=4.1)break
             }
             continue
          }
          if(selected)continue
          if(!approachAngles.some(diff=>acceptable(yaw+diff)))continue
       }
       entries.push({x,z,y:sg.surface(x,z,y+.5)+.043,ref,shared:!!taken,yaw})
       return
     }
   }
   if(selected)entries.push(selected)
 }
 if(!sub){
   for(const j of [1,-1]){
     const [X,_,Z]=railPoint(o,o.stairX*(o.side?j:1),-29*j)
     add(X,Z,'',5)
   }
   for(const s of [-1,1]){
     const [X,_,Z]=railPoint(o,s*(o.envelope+1.1),0)
     add(X,Z,s===1?'A':'B',7.5)
   }
 }
 const overlaps=([,x8,z8])=>+reserved.some(e=>(e.x-x8/8)**2+(e.z-z8/8)**2<16.)
 const options=o.other?[...o.entry].sort((a,b)=>overlaps(a)-overlaps(b)):o.entry
 for(const [n,x8,z8] of options){
   if(entries.length>=7)break
   add(x8/8,z8/8,n,6.72)
 }
 if(!entries.length)add(x,z,'',29)
 if(!entries.length){
   for(let j=1;j<320&&entries.length<1;j++)add(x+sin(j*2.39)*j*.38,z+cos(j*2.39)*j*.38,'',3)
 }
 if(!entries.length)throw Error('No reachable MRT entrance for '+o.name)
 o.entrance=entries[0]
}
// Keep the visible entrance plinth, tactile strip, passenger feet and
// the collision deck in the same local frame, including Changi's setback.
function entranceDeck(sg,q,a){
 if(!q.sub&&abs(a.x-q.x)+abs(a.z-q.z)<=68)return
 const c=cos(a.yaw),s=sin(a.yaw),shift=q.code==='CG2'?4.617:0
 const p=(u,v)=>[a.x+c*u+s*(shift+v),a.z+s*u-c*(shift+v)]
 const pts=[...p(-1.8945,-.2695),...p(1.8945,-.2695),...p(1.8945,3.2275),...p(-1.8945,3.2275)]
 const deck=sg.obstacle(pts,a.y,.088,-.106)
 deck.platform=true
 a.deck=deck
}
function stationShells(sg){
 // Replace only footprints positively tagged as active train stations.
 // Concourse shops, adjoining towers, underground sites and malls survive.
 const removed=new Set()
 // Chinatown D is a separate train_station building at layer=1, along
 // Upper Cross Street. Its combined plan includes the covered walkway.
 // Keep the MRT structure here without a second solid, ground-level shell.
 const chinatown=sg.inside(-4259.776,-1131.093)
 if(chinatown?.type===1&&chinatown.x===-4258.35&&chinatown.h===5){
   chinatown.flags|=1;chinatown.mrt='NE4'
   removed.add(chinatown)
 }
 for(const {replace} of survey)for(const [id,x8,z8,area] of replace){
   const x=x8/8,z=z8/8
   const candidates=sg.walls.get(bin(x,z))||[]
   for(const f of candidates){
     if(f.portIcon||f.flags&1||f.h>46||!f.type||!contains(f,x,z))continue
     let a=0,p=f.pts
     for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)a+=p[j]*p[i+1]-p[i]*p[j+1]
     if(abs(abs(a)*.5-area)>max(17,area*.08))continue
     f.flags|=1
     f.mrt=id
     removed.add(f)
   }
 }
 if(!removed.size)return removed
 for(const f of removed){
   for(let j=floor((f.top-2.4)/64);j<=floor((f.bottom+2.4)/64);j++)for(let i=floor((f.left-2.4)/64);i<=floor((f.right+2.4)/64);i++){
     const id=i+j*4096,v=sg.walls.get(id)
     if(v&&v.includes(f))sg.walls.set(id,v.filter(a=>a!==f))
   }
 }
 return removed
}
export function stair(o){
 const entry=o.entrance
 const x=across(o,entry)
 if(o.sub||abs(x-o.stairX)>1.85||abs(along(o,entry)+29)>2.1)return
 const [X,_,Z]=railPoint(o,o.stairX,-26.44)
 return {x:X,z:Z,start:-26.44,end:-.22,width:2.58,height:o.y-entry.y,y:entry.y}
}
function addSegments(sg,rail,o){
 const limit=o.loopEnd?o.length-o.span:o.length+88
 for(let i=-88;i<limit;){
   const next=min(limit,i+28)
   const a=o.at(i),b=o.at(next),d=(i+next)*.5,f=o.at(d)
   const tunnel=o.tunnel(d)
   const station=o.stop(d,o.span+8)
   const side=station?station.envelope:max(a.w,b.w)+2.872
   const top=f.y-sg.land(f.x,f.z)
   const seg={a,b,d,i,next,route:o,tunnel,station,f,side}
   const tile=sg.tile(f.x,f.z)
   if(!sg.blocks.has(tile.id))sg.blocks.set(tile.id,tile)
   populate(rail.parts,tile.id,seg)
   if(!tunnel||top>-.75)index(rail.mask,f.x,f.z,49,seg)
   i=next
 }
}
// A few station parts and mall connections span the track centre in the
// raw projection. Only the obstructing portions are moved. Keep the two
// upper-level connections and all of the street-facing portions intact.
function clearance(sg,rail){
 const EW=rail.lines[0]
 const find=(x,z)=>{
   const list=sg.walls.get(bin(x,z))||[]
   return list.find(f=>abs(f.x-x)<1.16&&abs(f.z-z)<1.16)
 }
 function deck(f,h){
   if(!f||f.mrt||f.portIcon||f.flags&1)return
   f.type=4;f.h=h;f.bot=0
 }
 for(const [x,z] of [[-19610,-7026],[7166,-5793],[7173,-5773]]){
   const roof=sg.tile(x,z).buildings.find(f=>abs(f.x-x)<1&&abs(f.z-z)<1&&f.type===5&&f.flags===6)
   if(roof)roof.flags|=1
 }
 const deckAccess=find(-14481,-9320)
 if(deckAccess&&!deckAccess.name)deck(deckAccess,4.106)
 const pavilion=find(-14816,-14085)
 if(pavilion?.name==='Kampong Pavilion')deck(pavilion,4.032)
 const roof=find(-5236,-17018)
 if(roof&&!roof.name)deck(roof,4.33)
 for(const [x,z] of [[7260,-5813],[7077,-5762],[7087,-5736],[7089,-5766],[7099,-5740]]){
   const f=find(x,z)
   if(f&&!f.name&&f.flags&2)deck(f,4.73)
 }
 for(const [x,z,d,s,name] of [[-19553,-7118,10530,-1,'Jurong Point'],[-10399,-3525,21555,1,'The Star Vista']]){
   const f=find(x,z)
   if(!f||f.name!==name||f.flags&1)continue
   const axis=EW.at(d),p=f.pts
   for(let j=0;j<p.length;j+=2){
     const P={x:p[j],z:p[j+1]},t=along(axis,P)
     if(abs(t)>151)continue
     const edge=EW.at(d+t)
     const amount=edge.w+3.361-s*across(edge,P)
     if(amount>0&&amount<25){
       p[j]+=s*amount*edge.rx;p[j+1]+=s*amount*edge.rz
     }
   }
 }
 // Jurong East interchange sits inside an H-shaped development. The
 // pedestrian link across both lines belongs above the rail clearance.
 const f=find(-15655,-6607)
 if(f&&f.pts.length===70&&!f.name&&f.flags===0){
   const p=f.pts
   const left=Float32Array.from([...p.slice(0,30),...p.slice(62)])
   const right=p.slice(30,62)
   const walk=Float32Array.from([...p.slice(28,32),...p.slice(60,64)])
   f.pts=left
   for(const [outline,h,bot] of [[right,f.h,0],[walk,20.476,17.183]]){
     const extra={...f,pts:outline,h,bot,baseY:sg.base(f)}
     const collision=sg.obstacle(outline,extra.baseY,h,bot)
     Object.assign(extra,collision)
     sg.tile(f.x,f.z).buildings.push(extra)
   }
 }
}


export function installRails(sg){
 if(sg.rail)return sg.rail
 const lines=survey.map(data=>new Alignment(data))
 const stations=lines.flatMap(l=>l.stations)
 const parts=new Map(),mask=new Map(),halls=new Map(),foyers=new Map(),entries=new Map()
 const shells=stationShells(sg)
 const rails=sg.rail={lines,stations,parts,mask,halls,shells}
 clearance(sg,rails)
 const lookup=rails.codes=new Map(stations.map(q=>[q.code,q]))
 const routesByStation=new Map()
 const reserved=[]
 for(const q of stations)populate(routesByStation,q.name.toLowerCase(),q)
 for(const group of routesByStation.values()){
    if(group.length<=1)continue
    for(const [j,q] of group.entries()){
       const alternate=group.slice(j+1).concat(group.slice(0,j))
       q.transfers=alternate.filter(b=>hypot(b.x-q.x,b.z-q.z)<618)
       q.other=q.transfers[0]
    }
 }
 for(const [a,b] of [['EW4','CG0'],['EW24','NS1'],['EW13','NS25'],['EW14','NS26']]){
   const one=lookup.get(a),two=lookup.get(b)
   one.other=two;two.other=one
   if(!one.sub){one.outer=two;two.inner=one;one.sign=two.sign=dot(one,two)<0?-1:1}
 }
 for(const q of stations){
   if(!q.inner){
     chooseEntry(sg,q,reserved)
     if(q.code==='NE4'){
       const exit=q.gates.find(a=>a.ref==='D')
       if(exit)exit.yaw=-.88935
     }
     reserved.push(...q.gates.filter(a=>!a.shared))
     const r=q.stair=stair(q)
     if(r)r.y=sg.surface(r.x,r.z,sg.land(r.x,r.z)+.66)+.052
     if(r)r.height=q.y-r.y
     populate(halls,tileID(q.x,q.z),q)
     index(foyers,q.x,q.z,90,q)
     for(const entry of q.gates)if(!entry.shared)index(entries,entry.x,entry.z,41,entry)
   }else{
     q.gates=q.inner.gates;q.entrance=q.gates[1]||q.gates[0]
   }
 }
 // Insert after all entrances have been chosen to avoid skewing the
 // surface samples for a neighbouring station sharing this interchange.
 for(const q of stations)if(!q.inner)for(const a of q.gates)if(!a.shared)entranceDeck(sg,q,a)
 sg.gateY=(x,z,upTo)=>{
   const bucket=entries.get(bin(x,z))
   if(bucket)for(const a of bucket){
      if(!a.deck||a.y+.088>upTo||abs(a.x-x)>8.1||abs(a.z-z)>8.1)continue
      if(contains(a.deck,x,z))return a.y+.088
   }
 }
 for(const line of lines)addSegments(sg,rails,line)
 rails.blocked=(x,z,margin=2.88)=>{
   const bucket=mask.get(bin(x,z))
   if(!bucket)return false
   for(const {f,side} of bucket){
     const u=x-f.x,v=z-f.z
     if(abs(f.fx*u+f.fz*v)<17+margin&&abs(f.rx*u+f.rz*v)<side+margin)return true
   }
   return false
 }
 // Crowd placement and static clearance only. Shared interchange doors
 // have one physical footprint even when multiple services use a doorway.
 rails.nearestGate=(x,z,radius)=>{
   const sites=entries.get(bin(x,z))
   if(!sites)return
   let nearest,d2=radius*radius
   for(const gate of sites){
     const d=(gate.x-x)**2+(gate.z-z)**2
     if(d<=d2){nearest=gate;d2=d}
   }
   return nearest
 }
 sg.railY=(x,z,upTo)=>{
   if(!Number.isFinite(upTo))return
   const near=foyers.get(bin(x,z))
   if(!near)return
   for(const q of near){
     if(q.sub||q.y<upTo-4.4)continue
     const dx=x-q.x,dz=z-q.z,u=dx*q.rx+dz*q.rz,v=dx*q.fx+dz*q.fz
     if(abs(v)>END||abs(u)>q.deck)continue
     const a=q.stair
     if(a&&abs(u-q.stairX)<a.width*.5&&v>=a.start&&v<=a.end){
       const h=a.y+a.height*(v-a.start)/(a.end-a.start)
       if(h<=upTo&&h>upTo-3.8)return h
     }
     if(q.y+.03<=upTo&&(!q.side||abs(u)>q.edge))return q.y
   }
 }
 return rails
}

