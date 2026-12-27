// Event Plaza coordinates in metres. The prism is at the origin.
// Positive U is to the audience's right, positive V towards the steps.
const {cos,sin,abs,hypot,floor,max,min}=Math
export const azimuth=1.0644775314588808,X=-2730.375,Z=-1069.125
const C=cos(azimuth),S=sin(azimuth)
export const fp=(u,v,y=0)=>({x:X+C*u+S*v,z:Z-S*u+C*v,y,yaw:-azimuth})
export const local=(x,z)=>({u:C*(x-X)-S*(z-Z),v:S*(x-X)+C*(z-Z)})
export const height=1.151,top=2.058
export const rear=[[-70,88.31],[-.56,26.46],[70.29,88.73]]
export const lamps=[[-38.2,69.13],[-21.69,67.84],[0,63.53],[21.58,67.64],[37.39,70.24]]
export const brass=[-42,-28,-14,0,14,28,42]
export const arc=x=>73.15+.00397*x*x
export function audience(sg){
 const rim=sg.quays[1],edges=[]
 // These vertices are shared with the quay walls. Drop six risers from
 // each opening and span the curve with short courses of timber planks.
 for(let i=68;i<74;i++){
    const a=local(rim[2*i],rim[2*i+1]),b=local(rim[2*i+2],rim[2*i+3])
    const span=b.u-a.u,k=(b.v-a.v)/span
    edges.push({i,a,b,k,span,mid:.5*(a.u+b.u),stairs:i===69||i===72})
 }
 const edge=u=>edges.find(t=>t.b.u>=u)??edges.at(-1)
 const bank=u=>{const t=edge(u);return t.a.v+(u-t.a.u)*t.k}
 const near=u=>bank(u)-.458
 const water=u=>88.13+.00416*(u-2.25)**2
 const left=-45,right=45
 const rise=(top-height)/6,run=.381
 const floorAt=(u,v)=>{
   if(u<left||u>right||v<water(u)||v>bank(u)+.372)return
   const a=edge(u),b=near(u)-v
   if(b<=0)return top
   if(a.stairs&&abs(u-a.mid)<=1.906)return top-min(6,1+floor(b/run))*rise
   return height
 }
 const a=edges.filter(q=>q.stairs)
 const entries=a.map(q=>({...fp(q.mid,bank(q.mid)+1.068,top),pitch:-.181}))
 return {edges,near,water,bank,floorAt,left,right,entries,rise,run}
}
export function installStage(sg){
 const deck=audience(sg)
 const {floorAt,near,left,right}=deck
 // A short segmented rail protects the back of the lower boardwalk
 // except at its two stairs. Leave the water side open to swimming.
 const block=(u,v,w,d,h,low=0)=>{
    const points=[]
    for(const [a,b] of [[-w,-d],[w,-d],[w,d],[-w,d]]){
       const p=fp(u+a*.5,v+b*.5)
       points.push(p.x,p.z)
    }
    const f=sg.obstacle(points,low,h);f.fountain=true
 }
 for(const edge of deck.edges){
    const {a,b,mid,stairs}=edge
    const list=stairs?[[a.u,mid-1.888],[mid+1.888,b.u]]:[[a.u,b.u]]
    for(const [l,r] of list){
       let j=max(left,l)
       while(j<min(right,r)-.002){
          const end=min(j+1.024,right,r)
          block((j+end)/2,near((j+end)/2)+.321,end-j,.156,3.16)
          j=end
       }
    }
    if(stairs)for(const d of [-1,1]){
       const u=mid+d*1.873
       block(u,near(u)-1.103,.079,2.434,1.831,height)
    }
 }
 block(0,0,3.367,3.369,12.783)
 for(const [i,[x,z]] of lamps.entries())block(x,z,i%2?3.639:3.916,i%2?3.476:2.44,i%2?1.456:.932)
 block(.11,15.51,4.38,4.63,1.613)
 sg.bayY=(x,z,limit)=>{
   const {u,v}=local(x,z)
   if(abs(u)<6&&abs(v)<5.86&&limit>=.57)return .57
   if(abs(u)>45||v<87||v>116||limit<height)return
   const y=floorAt(u,v)
   if(y<=limit)return y
 }
 const lights=deck.lights=[]
 const bulb=(u,v,y,p,c,r)=>{
   const spot=fp(u,v)
   lights.push([spot.x,y,spot.z,p,c,0,r])
 }
 // Fresnels under the rail, light scattered by mist above the spillway,
 // and warm recessed strips on each flight. No floating billboard bulbs.
 for(let i=-9;i<=9;i++){
   const u=i*4.738
   const c=abs(i)%6<3?9:10
   bulb(u,deck.water(u)-.794,height+.501,.292,c,6.71)
   bulb(u,deck.water(u)-1.034,height+2.873,1.267,c,10.623)
   if(i%2===0)bulb(u,near(u)-.25,top+.896,.337,3,6.724)
 }
 for(const {stairs,mid} of deck.edges)if(stairs){
    for(const s of [-1,1])bulb(mid+s*1.87,near(mid)-.731,top+.352,.393,3,4.312)
 }
 return deck
}

// The upper promenade includes an 80 mm platform on top of the OSM
// footpaths. Never put the foot on the roof of the gallery behind it.
export function promenadeY(sg,x,z,y){
   if(!sg.eventPlaza||abs(x+2641)>67||abs(z+1022)>87||y<1.814||y>2.371)return y
   const level=sg.ground(x,z,y+.179)
   return abs(level-y)<.184?level:y
}
