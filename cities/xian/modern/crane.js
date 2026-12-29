import {at,frame,oval,rectangle} from './plan.js'
import {BEACON,METAL,GLASS,LOUVRE} from './finishes.js'

const {PI,cos,sin}=Math
const iron=0x545451,rope=0x4e4c44,cab=0xebe7d8

// Coordinates along a local horizontal jib axis, across it, and above
// grade. The section is triangular along the boom and square on the mast.
function truss(p,beam,section,n,color,r){
  const base=section(0),end=section(1)
  for(const [i,a] of base.entries())beam(a,end[i],r,color)
  if(p.level<0)return
  const steps=p.level===0?Math.ceil(n/2):n
  let prev=base
  for(let i=1;i<=steps;i++){
    const next=section(i/steps)
    for(let j=0;j<next.length;j++){
      const k=(j+1)%next.length
      if(!(i%2)||i===steps)beam(next[j],next[k],r*.72,color)
      if(i%2)beam(prev[j],next[k],r*.64,color)
      else beam(prev[k],next[j],r*.64,color)
    }
    prev=next
  }
}

// Two luffing cranes parked at different angles. Only the mast and
// machinery deck are solid. Guy lines and the jib are cosmetic.
export function crane(site,x,z,angle,base,h,incline,color){
  const axis=frame(x,z,angle),point=(u,v=0)=>at(axis,u,v)
  const boom=56,run=cos(incline)*boom,rise=sin(incline)*boom
  const mast=rectangle(x,z,3.5,3.5,angle)
  const deck=rectangle(...point(-3.81),14.5,5.67,angle)
  site.block(mast,base,h)
  site.block(deck,h,h+1.53)
  const tail=rectangle(...point(-9.38),3.36,5.27,angle)
  site.block(tail,h+1.53,h+4.29)
  return p=>{
    const vector=([u,v,w])=>p.p(point(u,v),w)
    const beam=(a,b,w,t=color)=>p.beam(vector(a),vector(b),w,t)
    truss(p,beam,t=>[
      [1.6,1.6,base+t*(h-base)],[-1.6,1.6,base+t*(h-base)],
      [-1.6,-1.6,base+t*(h-base)],[1.6,-1.6,base+t*(h-base)]
    ],9,color,.32)
    p.prism(oval(x,z,2.64,12),h-.45,h+.36,METAL,iron)
    p.prism(deck,h+.34,h+1.53,METAL,color)
    p.prism(tail,h+1.53,h+4.29,LOUVRE,0x7d7d78)
    p.slab(...point(-5.32),4.35,4.52,h+1.53,h+3.95,color,METAL,angle)
    p.slab(...point(1.5,2.17),2.94,1.87,h+1.01,h+4.42,cab,METAL,angle)
    p.prism(rectangle(...point(1.56,2.2),3.07,1.99,angle),h+1.93,h+3.96,GLASS,0x628496)
    const jib=t=>{
      const r=1.12-.46*t,u=2+t*run,y=h+1.81+t*rise
      return [[u,r,y],[u,-r,y],[u-1.73*r*sin(incline),0,y+1.73*r*cos(incline)]]
    }
    truss(p,beam,jib,22,color,.253)
    const [u,,y]=jib(1)[0]
    p.link(point(u),y+.4,point(u),y+1.03,.53,0xff3627,BEACON)
    for(const s of [-1,1]){
      const apex=[-3.82,s*.74,h+13.25]
      beam([-7.43,s*1.79,h+1.54],apex,.34)
      beam([.42,s*1.58,h+1.56],apex,.29)
      beam(apex,[u,s*.56,y+.08],.102,rope)
      beam(apex,[-10.54,s*1.67,h+4.27],.106,rope)
      if(p.level>=0){
        beam(apex,jib(.56)[2],.089,rope)
        beam([u,s*.23,y],[u,s*.23,h+1.82],.078,rope)
      }
    }
    if(p.level<0)return
    p.prism(oval(...point(u),.64),h+.54,h+2.11,METAL,color)
    p.link(point(u),h+.56,point(u),h-.47,.25,iron)
    p.link(point(u),h-.47,point(u+.41),h-.22,.228,iron)
    p.link(point(u),y,point(u),y+.55,.95,color)
    p.link(point(-3.82,-.82),h+13.25,point(-3.82,.82),h+13.25,.53,color)
    for(const y of [h+2.53,h+4.16])p.trim(tail,y,.143,cab)
    if(p.level===2){
      for(let j=0;j<2;j++){
        const pos=point(-2.16,1.22-j*2.44)
        p.link(pos,h+1.51,pos,h+3.36,.143,cab)
      }
      for(const s of [-1,1]){
        for(let i=0;i<=6;i++){
          const foot=point(-10.71+i*2.19,2.72*s)
          p.link(foot,h+1.28,foot,h+2.57,.089,cab)
        }
        for(const d of [2.57,2.01])p.link(point(-10.71,2.72*s),h+d,point(2.43,2.72*s),h+d,.072,cab)
      }
      for(let i=0;i<20;i++){
        const a=PI*2*i/20,foot=[x+cos(a)*2.24,z+sin(a)*2.24]
        p.link(foot,h-.67,foot,h+.35,.185,color)
      }
    }
  }
}
