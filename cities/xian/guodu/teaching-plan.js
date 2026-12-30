import {palmCourt} from './palm-court.js'
import {quads} from './quad.js'
import {offset} from './campus.js'
import {seminar} from './language-lab.js'

const {atan2,PI}=Math

// Ring keys in the packed survey, followed by the pair of vertices
// under the photographed porch and the depth of the ground-floor recess.
const blocks=[
  ['A',-6568.125,13633.5,13,14,1.34],['B',-6720.375,13632.25,1,2,28.32],
  ['C',-6816.625,13678.375,6,7,1.49],['D',-6858.25,13732,2,3,2.82],
  ['E',-6721.75,13700.125,1,2,2.82],['F',-6569.25,13730.25,4,5,2.82],
  ['G',-6610.625,13692.875],['H',-6667.125,13693.75],['I',-6711.75,13655.75],
  ['AB',-6583.5,13626.75],['BC',-6731.5,13644.25],
  ['DE',-6730,13719.125],['EF',-6579.625,13710.375]
]

export const facultyKeys=blocks.map(([,x,z])=>[x,z])

function section(q,wing,ring,foot,overhead=false){
  const [x,z]=ring.reduce(([a,b],[c,d])=>[a+c/ring.length,b+d/ring.length],[0,0])
  const y=q.grade(x,z)
  const low=4.95,high=overhead?17.23:22.1
  const s=q.add('faculty',x,z,{wing,ring,foot,y,low,high,overhead})
  const upper=wing==='D'?foot:ring
  q.shelter(q.data.obstacle(upper.flat(),y,high,low))
  if(foot)q.data.obstacle(foot.flat(),y,low,-1.82)
  return s
}

// The three north-south classroom bars touch the long wings only above
// the paths. On G the cross-passage extends under the wider stair core.
function courtyard(q,wing,p){
  const g=wing==='G',i=wing==='I'
  const start=i?1:0,b=1+start,a=4+start
  const link=(...points)=>section(q,wing,points,null,true)
  link(p[b],p[b+1],p[b+2],p[a])
  const main=[...p.slice(0,b+1),p[a],p[a+1]]
  if(g){
    const l=[-6582.21,13636.97],r=[-6597.31,13636.97]
    link(l,...p.slice(6,11),r)
    main.push(l,r,p[11],p[12])
  }else{
    link(...p.slice(7+start,11+start))
    main.push(...p.slice(a+2,8+start),...p.slice(10+start))
  }
  const site=section(q,wing,main,main)
  site.tower=i?0:3
  const [x,z]=main[site.tower],[u,v]=main[site.tower+1]
  const w=Math.hypot(u-x,v-z)
  const frame={x:(x+u)/2,z:(z+v)/2,y:site.y,angle:atan2(v-z,u-x)}
  site.post=(i?-1:1)*(w/2-3.63)
  q.block(frame,site.post,1.477,6.24,3.12,22.788,-1.22)
  q.block(frame,0,2.7,w,5.4,22.788,22.374)
}

function porch(q,block,ring){
  const [wing,,,a,b,recess]=block
  const [x,z]=ring[a],[u,v]=ring[b]
  const angle=atan2(v-z,u-x)
  const at={x:(x+u)/2,z:(z+v)/2,angle}
  const lab=wing==='B',atrium=wing==='D',high=['D','E','F'].includes(wing)
  const r=lab?7.16:high?3.74:3.25
  const cut=[q.point(at,-r,0),q.point(at,-r,-recess),q.point(at,r,-recess),q.point(at,r,0)]
  if(atrium){
    const p=(x,v)=>q.point(at,x,v-recess)
    cut.splice(2,0,p(-10.8,0),p(-10.8,-29.58),p(10.8,-29.58),p(10.8,0))
  }
  const foot=[...ring.slice(0,lab?1:a+1),...cut,...ring.slice(lab?3:b)]
  section(q,wing,ring,foot)
  const rise=high?1.074:.456
  const y=q.grade(at.x,at.z)+rise
  const face=lab?0:-recess
  const landing=wing==='C'?.163:high?-.237:2.063
  const run=high?2.127:.984
  const deck=(l,h,w)=>q.deck(offset(at,0,(h+l)*.5),w,h-l,y,'marble')
  if(lab)deck(-recess,0,2*r)
  deck(face,landing,high?7.476:6.482)
  q.pad(offset(at,0,landing+run+.514),7.28,3.12,'granite')
  const stair=q.flight(offset(at,0,landing+run/2),high?3.34:4.86,run,y,1,atrium?8:high?7:3)
  stair.nosings=true
  stair.levelSides=atrium
  const open=lab||atrium
  const doorway=q.place('facultyDoor',{...offset(at,0,face),y},2*r,1,{wing,open,high,landing:landing-face})
  if(!open)q.block(doorway,0,.077,2*r,.154,3.71)
  if(lab)seminar(q,doorway,recess)
  if(atrium)palmCourt(q,doorway)
  for(const sign of [-1,1]){
    const u=sign*(high?2.966:2.91)
    const width=atrium?1.411:.67
    q.block(doorway,u,doorway.landing-.463,width,width,4.16)
    if(high){
      const w=atrium?4.29:2.166,v=landing+(atrium?run:0)-w/2
      const rail=q.place('bleacherRail',{...offset(at,u-sign*.987,v,PI/2),y},w,.098,{pickets:atrium})
      q.block(rail,0,0,w,.098,1.09)
    }
  }
}

function build(q,block,f){
  const [wing]=block
  const p=[]
  for(let i=0;i<f.pts.length;i+=2)p.push([f.pts[i],f.pts[i+1]])
  if(wing.length===2)return section(q,wing,p,null,true)
  if(block.length===3)return courtyard(q,wing,p)
  // Along A the north edge meets the centreline of Lixing Road in the
  // survey. Set it back to the edge of the footway at the three bends.
  if(wing==='A'){
    p[7][1]-=1.96
    p[9][1]+=2.81
    p[10][1]+=3.97
    p[11][1]+=4.17
  }
  porch(q,block,p)
}

function walks(q){
  q.plot({x:-6651,z:13674,angle:0},421,123)
  for(const [a,b] of [
    [[-6732.5,13625.75],[-6725.25,13658.25]],[[-6725.25,13658.25],[-6725.125,13740.75]],
    [[-6576.75,13608.875],[-6576.625,13740.25]],
    [[-6790.25,13695.75],[-6725.125,13697.125]],[[-6725.125,13697.125],[-6576.625,13696.75]],
    [[-6576.625,13696.75],[-6476.75,13696.5]],[[-6725.25,13658.25],[-6678,13644.625]],
    [[-6678,13644.625],[-6644.375,13637.75]],[[-6644.375,13637.75],[-6602.875,13634]],
    [[-6602.875,13634],[-6576.75,13634]]
  ])q.path(a,b,10.49).social=true
}

export function teachingDistrict(q){
  for(const f of q.data.buildings){
    if(f.left< -6860||f.right> -6439||f.top<13611||f.bottom>13733)continue
    const block=blocks.find(([,x,z])=>x===f.pts[0]&&z===f.pts[1])
    if(block)build(q,block,f)
  }
  walks(q)
  quads(q)
}
