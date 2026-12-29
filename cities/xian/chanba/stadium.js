import {arena} from './grade.js'

const {PI,sin,cos,abs,round,max,min,hypot}=Math

// One turn is 28 structural bays. Whole numbers are the valleys in the
// canopy, half numbers the spring points of the concrete V columns.
export const bays=28,angle=PI*2/bays
export const ring=(t,w,d,y=0)=>[w*cos(t*angle),y,d*sin(t*angle)]
export const deck=8.34,apron=.14
export const outer=[166,174],inner=[86,117],front=[66,100]
const widths=[108,21,46,21]
export const support=[131,141]
export const turnstile=t=>abs(t-7*round(t/7))<.25
export const access=t=>abs(t-3-7*round((t-3)/7))<.25

// A 58.3 m crest and ten metres of fall along the long axis.
export function canopy(t){
  const a=t*angle,s=sin(a)
  const crest=abs(sin(PI*t))**.78
  return {
    x:cos(a),z:s,crest,
    high:58.3-10*s*s-(1-crest)*7.6,low:18.1+6.9*(1-crest),
    eye:55.8-10*s*s
  }
}

function enclose(park,site,t,u,a,b,top,bot=0){
  const pts=[ring(t,...a),ring(u,...a),ring(u,...b),ring(t,...b)]
  return park.data.obstacle(pts.flatMap(([x,,z])=>[x+site.x,z+site.z]),site.y,top,bot)
}

function apronRamps(park,venue,cuts){
  const {x,z,y}=venue
  for(const [left,right,north,south,u,start,end] of [
    [131,178,-92,-54,167,-92,-246],[84,139,108,139,128,139,296]
  ]){
    const w=right-left,d=south-north
    const bridge=park.add('landing',x+(left+right)*.5,z+(north+south)*.5,{y:y+deck,w,d})
    park.plot(bridge,w,d,()=>bridge.y)
    park.block({...bridge,y},0,0,w,d,deck,deck-1.24).platform=true
    cuts.push([left,right,north,south])
    const r=8.75,length=abs(end-start),sign=Math.sign(end-start)
    const low=park.data.land(x+u,z+end)+apron
    const slope=(a,b)=>y+deck+(low-y-deck)*(b-z-start)/(end-start)
    const ramp=park.add('ramp',x+u,z+(start+end)/2,{y:y+deck,r,length,sign,low})
    park.plot(ramp,r*2,length,slope)
    // Short spans leave headroom beneath the ramp. One deep bounding
    // volume would close the path between the pitch and practice courts.
    const n=Math.ceil(length/4),base={...ramp,y:y-5}
    for(let j=0;j<n;j++){
      const a=(j+.5)*length/n-length/2
      const top=slope(ramp.x,ramp.z+sign*a)
      const panel=park.block(base,0,sign*a,r*2,length/n,top-base.y,top-base.y-1.2)
      panel.platform=true;panel.roofY=slope
      for(const side of [-1,1]){
        const wall=park.block(base,side*(r-.13),sign*a,.25,length/n,top-base.y+1.14,top-base.y-.26)
        wall.roofY=(a,b)=>slope(a,b)+1.14
      }
    }
    for(const side of [-1,1]){
      for(let j=1;j<7;j++){
        const v=sign*length*(j/8-.5)
        const top=slope(ramp.x,ramp.z+v)
        if(top-1.2>park.data.land(ramp.x,ramp.z+v)){
          park.block(base,side*5.3,v,1.1,1.1,top-base.y-1.2)
        }
      }
    }
  }
  venue.rails=[]
  for(let i=0;i<8*bays;i++){
    const a=i/8,b=a+.125
    const [p,,q]=ring((a+b)/2,...outer)
    if(cuts.some(([l,r,n,s])=>p>l-2&&p<r+2&&q>n-2&&q<s+2))continue
    enclose(park,venue,a,b,[165.77,173.77],outer,deck+1.14,deck)
    venue.rails.push(a)
  }
}

function entrances(park,venue){
  const entries=[]
  for(let i=0;i<4;i++){
    const upright=i%2?143:123
    const frame={...venue,angle:(i-1)*Math.PI/2}
    const radius=i%2?166:158,fixtures=[],tents=[]
    for(const x of [-39,-11,23,49]){
      const z=radius-x*x/344
      park.block(frame,x,z,.27,.27,deck+12,deck)
      fixtures.push([x,z])
    }
    for(const side of [-1,1]){
      const x=side*21,z=upright+15
      park.block(frame,x,z,13.4,5.6,deck+4.08,deck+3.13)
      for(let j=-2;j<=2;j++){
        park.block(frame,x+j*2.41,z,.4,1.32,deck+1,deck)
      }
      tents.push([x,z])
    }
    entries.push({upright,fixtures,tents})
  }
  return entries
}

export function stadium(park){
  const {x,z,y}=arena,cuts=[]
  const venue=park.add('stadium',x,z,{y})
  venue.entries=entrances(park,venue)
  const inside=(a,b,w,d)=>((a-x)/w)**2+((b-z)/d)**2<=1
  park.plot(venue,350,366,(a,b)=>inside(a,b,174,182)?y+apron:0)
  park.plot(venue,332,348,(a,b)=>inside(a,b,...outer)&&!inside(a,b,...inner)?y+deck:0)
  for(let n=0;n<4*bays;n++){
    const t=n/4,u=t+.25,m=t+.125
    const gate=turnstile(m)
    // The access cuts at ground level alternate with the upper portals.
    if(!access(m)){
      enclose(park,venue,t,u,front,inner,deck)
      enclose(park,venue,t,u,inner,[117,136],deck)
    }
    enclose(park,venue,t,u,inner,outer,deck,deck-1.24).platform=true
    const wall=enclose(park,venue,t,u,[91,121],[123,143],22,gate?13.1:deck)
    if(gate)park.shelter(wall)
    enclose(park,venue,t,u,inner,[86.24,117.24],deck+1,deck)
    const roof=canopy(m)
    const panel=enclose(park,venue,t,u,[75,102],[153,161],
      max(roof.eye,roof.high),min(roof.eye,roof.high)-3.8)
    panel.roofY=(a,b)=>{
      const span=hypot(a-x,b-z)
      const start=hypot(75*roof.x,102*roof.z)
      return y+roof.eye+(roof.high-roof.eye)*max(0,min(1,(span-start)/(154-start)))
    }
    if(n%4===2){
      const [a,,b]=ring(t,...support)
      park.block(venue,a,b,2.4,2.4,11,deck)
      const [c,,d]=ring(t,153,161)
      park.block(venue,c,d,1.1,1.1,deck)
    }
  }
  for(let i=0;i<4;i++){
    const t=7*i,side=i%2
    const a=ring(t,89,119),b=ring(t,161,166)
    park.walk([x+a[0],z+a[2]],[x+b[0],z+b[2]],()=>y+deck,12)
    const [p,,q]=ring(t,189,197)
    const width=widths[i]
    const run=park.add('stair',x+p,z+q,{y,angle:t*angle,w:width})
    const slope=(a,b)=>max(0,min(1,((x-a)*cos(run.angle)+(z-b)*sin(run.angle)+(side?219:211))/44))
    park.plot(run,44,width,(a,b)=>y+apron+(deck-apron)*slope(a,b))
    const [l,r]=park.point(run,-29,0)
    park.plot({...run,x:l,z:r},14,width,()=>y+deck)
    cuts.push(side?[-width/2,width/2,q-38,q+38]:[p-38,p+38,-width/2,width/2])
    park.block(run,-29,0,14,width,deck,deck-1.24).platform=true
    park.plot(run,48,width+1,null)
    park.block(run,-21.93,0,.14,width,deck-.1)
    // A person can walk under the ring, but the flights have solid returns.
    for(const sign of [-1,1]){
      const wall=park.block(run,0,sign*(width*.5-.15),44,.3,deck+1)
      wall.roofY=(a,b)=>y+apron+1+(deck-apron)*slope(a,b)
    }
    for(const sign of [-1,1]){
      const points=[]
      for(let k=0;k<8;k++){
        const [a,,b]=ring(t+sign*(k+.5)*.38,146,157)
        points.push([x+a,z+b])
      }
      for(let j=1;j<points.length;j++)park.walk(points[j-1],points[j],()=>y+deck,17)
    }
  }
  apronRamps(park,venue,cuts)
  for(const sign of [-1,1]){
    for(const u of [-3.66,3.66])park.block(venue,u,sign*52.5,.12,.12,2.58)
    park.block(venue,0,sign*52.5,7.44,.12,2.7,2.58)
  }
}
