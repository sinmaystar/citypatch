import {paint} from '../heritage/finishes.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {backing,inscription} from './lettering.js'
import {log} from './boardwalk.js'
import {M} from './finishes.js'

const {cos,sin,PI,ceil}=Math
const cotton=[0xa71929,0xc92e40,0xd13c58,0xdb5761,0x870c1d,0xe05156,0xe79586,0xe9a9ad,0xcd2e44]
  .map((c,i)=>paint(c,0,i%4?10:11,.06,12))
const lacquer=paint(0x701d21,0,5)
const mesh=paint(0x3d3732,0,0,.08)
const brass=paint(0xc69c5c,0,1,.48)
const charm=paint(0xa21422,0,5,.21)
const wrap=paint(0x5a99b8,0,1)

function tie(f,x,y,z,r,seed,length=1){
  const material=cotton[Math.floor(seed()*cotton.length)]
  const w=.019+.023*seed(),angle=seed()-.5
  let previous
  for(let i=0;i<=12;i++){
    const a=PI*i/6,b=x+r*.31*sin(a+angle)
    const p=[b-w,y+r*cos(a),z+r*sin(a)],q=[b+w,y+(r+.006)*cos(a),z+(r+.006)*sin(a)]
    if(previous)f.quad(material,...previous,q,p,[0,0,1,0])
    previous=[p,q]
  }
  for(const k of [-1,1]){
    const reach=(.21+.77*seed())*length,drift=(seed()-.5)*.18
    let old
    for(let j=0;j<=6;j++){
      const t=j/6,bend=angle*3+sin(8*t+k)*.73
      const u=x+t*drift+.041*k*sin(t*4),h=y-r*.55-t*reach
      const v=z+r*.91+.033*sin(t*6+angle)+k*.021
      const p=[u-w*cos(bend),h,v+w*sin(bend)],q=[u+w*cos(bend),h,v-w*sin(bend)]
      if(old)f.quad(material,...old,q,p,[0,t-1/6,1,t],[.93,.71,.77,.94])
      old=[p,q]
    }
  }
}

function pendant(f,x){
  f.rod([x,.948,.071],[x,.77,.093],.005,charm,5,.005,false)
  for(const side of [-1,1]){
    const p=(u,h)=>[x+side*u,.728+h,.093+.14*h]
    f.quad(charm,p(0,.038),p(.034,.064),p(.067,.039),p(.058,-.009))
    f.quad(charm,p(0,.038),p(.058,-.009),p(0,-.071),p(0,.038))
  }
  f.rod([x,.75,.089],[x,.75,.1],.011,brass,7)
}

function ribbons(f,site){
  const seed=random(spotSeed(site.x*32,site.z*32))
  const half=site.w*.5,posts=ceil(site.w/1.66)
  for(const y of [.29,1.04])log(f,[-half,y,0],[half,y,0],.067,M.pole)
  for(let i=0;i<=posts;i++){
    const x=-half+site.w*i/posts
    f.rod([x,-.17,0],[x,1.139,0],.105,M.pole,6,.087)
  }
  if(f.level<1)return
  for(let x=-half;x<half;x+=.092)f.wall(x,.035,x+.006,1.011,-.02,mesh)
  for(let y=.053;y<1;y+=.098)f.wall(-half,y,half,y+.006,-.025,mesh)
  for(let x=.058-half;x<half-.055;x+=.014+.099*seed()){
    if(seed()<.071)x+=.116
    if(x>half-.055)break
    tie(f,x,1.04,0,.077+.019*seed(),seed)
    if(seed()>.81)tie(f,x+.012,1.035,.026,.087,seed)
  }
  if(f.level===2)for(const k of [-1,1])pendant(f,half*k*.54)
}

function plaque(f,key,x,y,w,h,direction=0,tilt=0){
  const body=backing(key),front=inscription(key)
  const at=(u,v,z=.102)=>[x+(u-.5)*w,y+v*h+(u-.5)*w*tilt,z]
  const edge=(u,v,a,b)=>f.quad(body,at(u,v),at(a,b),at(a,b,.061),at(u,v,.061))
  const line=key==='peak'?[[0,1],[.681,1],[.713,.839],[.796,.837],[.811,1],[.857,1],[1,.18]]:[[0,1],[1,1]]
  for(let i=1;i<line.length;i++){
    const [u,v]=line[i-1],[a,b]=line[i]
    f.quad(front,at(u,0),at(a,0),at(a,b),at(u,v),[u,0,a,0,a,b,u,v])
    f.quad(body,at(u,0,.061),at(a,0,.061),at(a,b,.061),at(u,v,.061))
    edge(u,v,a,b)
  }
  edge(0,0,1,0)
  for(const k of [-1,1]){
    const u=k<0?0:1
    if(direction!==k){
      edge(u,0,u,line.at(k<0?0:-1)[1])
      continue
    }
    const tip=u+k*.112/w
    for(const z of [.061,.102]){
      const point=at(tip,.5,z)
      f.quad(body,point,at(u,0,z),at(u,1,z),point)
    }
    edge(u,0,tip,.5)
    edge(u,1,tip,.5)
  }
}

// Scale the panel stack from the handrail in the summit photograph.
function marker(f,site){
  f.box(0,-.09,0,.151,2.87,.144,lacquer)
  f.box(0,0,0,.25,.33,.25,M.iron)
  plaque(f,'peak',.091,2.504,1.065,.305,0,.026)
  plaque(f,'ridge',0,1.844,.67,.512,0,-.012)
  plaque(f,'climb',-.016,1.565,.598,.227,1,.086)
  plaque(f,'wind',0,1.018,.657,.49,0,.024)
  plaque(f,'poem',-.053,.733,.583,.219,-1,.039)
  const seed=random(spotSeed(site.x*16,site.z*16))
  tie(f,.341,2.745,.088,.089,seed,.347)
  for(const y of [.48,.71,1.34,1.73])tie(f,0,y,-.077,.108,seed,.38)
  if(f.level!==2)return
  // The blue binding passes behind the wire that holds the locks.
  for(let i=0;i<4;i++){
    const y=.076+i*.139
    f.beam(-.119,y,.119,y+.108,.139,.143,.014,i===2?M.ivory:wrap)
    f.beam(.119,y+.108,.124,y-.004,.024,.143,.22,wrap)
    f.beam(-.12,y,-.114,y+.024,.022,.143,.222,wrap)
  }
  f.beam(-.119,.255,.124,.329,.164,.046,.014,charm)
  for(const x of [.058,-.055]){
    const y=x>0?.121:.006
    f.box(x,y,.173,.075,.116,.034,brass)
    f.wall(x-.014,y+.038,x+.014,y+.073,.193,mesh)
    f.rod([x,y+.139,.172],[x,.311+.3*x,.162],.009,mesh,5)
    for(const k of [-1,1])f.rod([x+k*.024,y+.1,.172],[x,y+.152,.172],.006,M.ring,5)
  }
}

export function summit(f,site){
  if(f.level<0)return
  if(site.kind==='ribbons')ribbons(f,site)
  else marker(f,site)
}

export function trailSign(f,site){
  if(f.level<1)return
  if(site.kind==='cave'){
    for(const k of [-1,1])f.rod([k*.41,-.87,0],[k*.41,1.79,0],.063,M.pole,7)
    plaque(f,'cave',0,1.106,1.16,.611)
    return
  }
  for(const k of [-1,1]){
    f.box(k*.56,-.4,-.14,.089,1.52,.091,M.iron)
    f.box(k*.56,-.31,-.14,.155,.48,.155,M.concrete)
  }
  f.rod([-.76,1.153,-.14],[.76,1.153,-.14],.042,M.iron)
  const ink=inscription('geology'),wood=backing('geology')
  const face=[[-.85,.822,.431],[.85,.822,.431],[.85,1.411,-.371],[-.85,1.411,-.371]]
  const back=face.map(([x,y,z])=>[x,y-.033,z-.024])
  f.quad(ink,...face)
  f.quad(wood,...back)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    f.quad(wood,face[i],face[j],back[j],back[i])
  }
  if(f.level<2)return
  for(const [x,y,z] of face){
    const a=x*.93,b=y+(1.1-y)*.104,c=z+(.015-z)*.104
    f.rod([a,b-.011,c-.01],[a,b+.007,c+.006],.012,M.iron,6)
  }
}
