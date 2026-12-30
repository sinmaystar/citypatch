import {face,position} from '../../heritage/layout.js'

const {PI,hypot,atan2,abs,min}=Math

// OSM 607049843 and the sixteen building rings within its walls.
// Sites are identified by the west and north limits of the source
// rings. Retain the ring road on three sides outside the enclosure.
const key=(x,z)=>x+z*65536
const lots=new Set([
  [-625.875,-671.5],[-613,-678.25],[-574.75,-686.875],[-574.125,-652.625],
  [-557.75,-686.875],[-557,-652.375],[-552.625,-669],[-549.875,-686.875],
  [-549.25,-653.125],[-533.75,-672],[-533.25,-686.875],[-533.125,-652.75],
  [-528.625,-686.875],[-527.375,-653.875],[-518,-657.375],[-517.5,-686]
].map(([x,z])=>key(x,z)))

export function northLot(f){
  return f.left>=-626&&f.right<=-508&&f.top>=-687&&f.bottom<=-644&&lots.has(key(f.left,f.top))
}

// Match the curved hips and the changing pitch above them in
// heritage/roof.js. The walking model deliberately ignores the tiny
// ridge finials. On the underside it follows the ceiling, not the deck.
function cover(q,s,bottom,shape){
  const {w,d,eave,rise,run,kick,peak}=s.cover=shape
  const {c,s:sin}=face(s,0)
  const slab=q.block(s,0,0,w,d,peak+.26,bottom)
  slab.roofY=(x,z)=>{
    const a=abs((x-s.x)*c+(z-s.z)*sin),b=abs((z-s.z)*c-(x-s.x)*sin)
    const offset=min(w-a,d-b)
    const base=s.y+eave
    if(offset<run){
      const t=offset/run
      const u=w-a<d-b?b/(d-offset):a/(w-offset)
      return base+rise*t*(.32+.68*t)+kick*u**8*(1-t)**2
    }
    // The ridge beam in the detailed hall mesh is 153 mm either
    // side of the centre and projects 160 mm above the tiles.
    if(b<.153)return s.y+peak+.16+.26*(a/(w-run))**8
    const t=1-b/(d-run)
    return base+rise+(peak-eave-rise)*t*(.38+.62*t)+.26*t**3*(a/(w-run))**8
  }
}

export function passage(q,s){
  const {w,d,outer}=s
  s.open=outer?1.427:1.953
  s.lintel=outer?3.481:3.651
  s.eave=outer?5.334:4.526
  const {open,lintel,eave}=s
  cover(q,s,lintel,{w:w+.723,d:d+.953,eave,rise:1.246,run:1.553,kick:.33,peak:eave+1.937})
  for(const side of [-1,1]){
    const half=(w-open)/2
    q.block(s,side*(half+open),0,half,d,eave)
    for(const end of [-1,1])q.block(s,side*open,end*d,.179,.211,lintel)
  }
}

function pavilion(q,s){
  const {w,d}=s
  s.posts=[]
  for(const x of [-w,w])for(const z of [-d,d]){
    s.posts.push([x,z])
    q.block(s,x,z,.247,.247,3.734)
  }
  q.block(s,0,0,w+.339,d+.339,5.262,3.275)
  q.block(s,0,0,2.23,2.23,8.427,5.157)
}

// The long front of the prayer hall looks east. The narrower rear
// extension shares the full-width hall's centre line. Each tread and
// all supporting posts are used by both the mesh and the walking model.
export function sanctuary(q,s){
  const {w,d}=s
  const back=s.dapi?20.286:20.945,half=s.dapi?10.347:6.382
  const deck=.468,front=d+(s.dapi?2.487:4.826)
  const entry=2.327
  Object.assign(s,{back,half,deck,front,entry,slabs:[],posts:[]})
  function plinth(x,z,w,d,h){
    q.floor(s,x,z,w,d,h)
    s.slabs.push({x,z,w,d,h})
  }
  plinth(0,(front-d)/2,w+.367,(front+d)/2,deck)
  plinth(0,-(d+back)/2,half+.187,(back-d)/2,deck)
  for(const side of [-1,0,1]){
    for(let i=0;i<2;i++)plinth(side*8.533,front+.632*(i+.5),side?1.671:2.82,.317,deck*(2-i)/3)
  }
  // Separate the overhead slabs from the side walls and open doors.
  const [x,z]=position(face(s,0),0,-(d+back)/2)
  s.annex={x,z,id:s.id,angle:s.angle,y:s.y}
  cover(q,s,6.41,{w:w+1.12,d:d+1.09,eave:6.956,rise:1.683,run:3.285,kick:.48,peak:10.675})
  cover(q,s.annex,6.07,{w:half+.7,d:(back-d)/2+.788,eave:6.428,rise:1.47,run:2.762,kick:.39,peak:9.82})
  if(s.dapi){
    // The projecting back room is offset two metres from the main axis.
    const [x,z]=position(face(s,0),-1.872,-back-4.798)
    s.rear={x,z,id:s.id,angle:s.angle,y:s.y,w:4.265,d:4.798}
    q.block(s.rear,0,0,4.265,4.798,5.366)
    cover(q,s.rear,5.27,{w:4.963,d:5.363,eave:5.578,rise:1.029,run:2.163,kick:.26,peak:7.342})
  }
  q.block(s,0,d-1.613,entry,.179,6.51,4.188)
  for(const sign of [-1,1]){
    q.block(s,sign*w,0,.162,d,6.57)
    q.block(s,sign*half,-(d+back)/2,.162,(back-d)/2,6.317)
    q.block(s,sign*(w+half)/2,-d,(w-half)/2,.162,6.511)
    q.block(s,sign*(w+entry)/2,d-1.613,(w-entry)/2,.179,6.512)
  }
  q.block(s,0,-back,half,.165,6.317)
  q.block(s,0,-back+.536,2.05,.613,4.84)
  function column(x,z){
    s.posts.push([x,z])
    q.block(s,x,z,.265,.265,6.518)
  }
  for(let j=0;j<=5;j++)column(w*(j*2/5-1),d-.081)
  for(const side of [-1,1]){
    for(const x of [4.276,9.045])for(const z of [-4.18,3.06])column(side*x,z)
    for(const z of [-d,-15.022])column(side*4.277,z)
  }
}

export function ranges(q){
  function place(kind,x,z,w,d,angle=0){
    const s={x,z,w,d,y:q.grade(x,z),id:'hall',kind,angle,piyuan:true}
    q.add('courts',s)
    return s
  }
  function wall(x,z,u,v){
    const w=hypot(u-x,v-z)/2
    const s=place('wall',(x+u)/2,(z+v)/2,w,.183,atan2(v-z,u-x))
    q.block(s,0,0,w,.21,3.159)
  }
  function lodge(x,z,w,d,n,angle=0){
    const s=place('wing',x,z,w,d,angle)
    s.n=n
    q.block(s,0,0,w,d,5.921)
    return s
  }
  return {place,wall,lodge}
}

export function northCourt(data,q){
  const {place,wall,lodge}=ranges(q)
  // The side rooms on the east and the north-facing main entrance
  // have different alignments. Keep the through passage under the latter.
  const entry=place('northDoor',-530.938,-681.833,2.374,3.337,PI)
  entry.outer=true
  passage(q,entry)
  passage(q,place('northDoor',-530.375,-666.314,5.493,3.222,-PI/2))
  pavilion(q,place('lookout',-549.122,-665.735,3.107,2.926))
  sanctuary(q,place('sanctuary',-604.482,-664.784,13.226,8.298,-PI/2-.021))
  // Rows of side rooms return along each courtyard. Combine touching
  // neighbouring bays under one roof, retaining the breaks at the gates.
  for(const [x,w,n] of [[-562.312,12.438,7],[-541.577,8.311,5],[-522.992,5.618,3]]){
    lodge(x,-681.883,w,3.197,n).streetWall=true
  }
  lodge(-562.1,-651.174,12.123,2.811,7,PI)
  lodge(-538.386,-651.534,11.598,2.986,7,PI)
  lodge(-521.693,-653.124,5.091,2.984,3,PI)
  lodge(-515.767,-669.844,13.353,1.492,7,PI/2)
  wall(-626.895,-684.917,-574.75,-684.917)
  wall(-626.895,-684.917,-626.895,-664.26)
  wall(-626.895,-664.26,-625.998,-657.353)
  wall(-625.998,-657.353,-619.571,-648.763)
  wall(-619.571,-648.763,-574.215,-648.763)
  wall(-517.43,-683.11,-515.782,-683.11)
  wall(-515.315,-656.49,-513.104,-656.49)
  wall(-513.104,-656.49,-513.104,-650.168)
  wall(-513.104,-650.168,-516.631,-650.168)
  for(const [x,z,w,d] of [[-581.572,-675.937,4.615,2.105],[-581.572,-655.841,4.615,2.105],
    [-544.65,-675.646,4.623,1.691],[-544.65,-657.66,4.623,1.691]]){
    const s=place('garden',x,z,w,d)
    q.block(s,0,0,w,d,.318)
    for(const sign of [-1,1]){
      q.trees.push({x:x+sign*w*.593,z:z+.383*sign,y:s.y+.15,h:(x< -560?9.343:6.984)+sign*.831,
        kind:sign>0?'pine':'scholar'})
    }
    for(let i=-2;i<=2;i++)q.trees.push({x:x+i*1.218,z:z+.779,y:s.y+.16,h:.666+.065*i,kind:'shrub'})
  }
  for(const [x,z] of [[-587.6,-669.6],[-587.6,-660.292],[-537.3,-675.72],[-532.846,-657.422]]){
    const lamp=place('lamp',x,z,.208,.208)
    q.block(lamp,0,0,.208,.208,2.718)
  }
  for(const [x,z] of [[-573.1,-671.256],[-573.1,-659.737]]){
    const s=place('stele',x,z,.872,.543,-PI/2)
    q.block(s,0,0,s.w,s.d,4.22)
  }
  const height=(x,z)=>data.surface(x,z,data.land(x,z)+.701)
  for(const [from,to] of [
    [[-530.938,-685.924],[-530.938,-674.58]],
    [[-535.526,-675.28],[-535.523,-660.211]],
    [[-534.61,-665.542],[-579.404,-665.542]],
    [[-578.414,-664.551],[-594.547,-664.551]]
  ]){
    q.paths.push({from,to,height,open:7.61,close:19.23,spacing:10.923,kind:'court'})
  }
}
