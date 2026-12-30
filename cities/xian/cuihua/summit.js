import {paint} from '../heritage/finishes.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {backing,inscription} from './lettering.js'
import {log} from './boardwalk.js'
import {M} from './finishes.js'

const {cos,sin,PI,ceil}=Math
const cotton=[0xa71929,0xc92e40,0xd13c58,0xdb5761,0x9e1426,0xe05156,0xe79586]
  .map((c,i)=>paint(c,0,i%4?10:11,.06,12))
const lacquer=paint(0x701d21,0,5)
const mesh=paint(0x3d3732,0,0,.08)

function tie(f,x,y,z,r,seed,length=1){
  const material=cotton[Math.floor(seed()*cotton.length)]
  const w=.019+.023*seed(),angle=seed()-.5
  let previous
  for(let i=0;i<=10;i++){
    const a=PI*i/5,b=x+r*.31*sin(a+angle)
    const p=[b-w,y+r*cos(a),z+r*sin(a)],q=[b+w,p[1],p[2]]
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
  for(let x=.058-half;x<half-.055;x+=.019+.098*seed()){
    tie(f,x,1.04,0,.077+.01*seed(),seed)
    if(seed()>.81)tie(f,x+.012,1.035,.026,.087,seed)
  }
}

function plaque(f,key,x,y,w,h,direction=0){
  const l=x-w*.5,r=l+w,b=y+h
  const body=backing(key)
  f.box(x,y,.08,w,h,.037,body)
  f.wall(l,y,r,b,.102,inscription(key))
  if(!direction)return
  const a=direction>0?r:l,p=[a+direction*.112,y+h*.5,.102]
  f.quad(body,p,[a,y,.102],[a,b,.102],p)
}

// Scale the panel stack from the handrail in the summit photograph.
function marker(f,site){
  f.box(0,-.09,0,.151,2.87,.144,lacquer)
  f.box(0,0,0,.25,.33,.25,M.iron)
  plaque(f,'peak',.091,2.504,1.065,.305)
  plaque(f,'ridge',0,1.844,.67,.512)
  plaque(f,'climb',-.016,1.565,.598,.227,1)
  plaque(f,'wind',0,1.018,.657,.49)
  plaque(f,'poem',-.053,.733,.583,.219,-1)
  const seed=random(spotSeed(site.x*16,site.z*16))
  tie(f,.341,2.745,.088,.089,seed,.347)
  for(const y of [.48,.71,1.34,1.73])tie(f,0,y,-.05,.108,seed,.38)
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
