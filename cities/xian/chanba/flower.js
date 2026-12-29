import {angle,bays,canopy,deck,support,ring} from './stadium.js'
import {M} from './finishes.js'

const {sin,PI,hypot}=Math
const pearl=[.88,.88,1,1]
const shade=[.5,.5,.86,.86]

// The spacing opens up in the centre of the screen. The upper lips close
// together against the tensile roof, the lower ones expose the V frames.
function louvre(c,h,inset=0){
  const radius=134+14*h+5.9*c.crest+2.6*sin(PI*h)-inset
  return [radius*c.x,c.low+(c.high-c.low)*h,(radius+10)*c.z]
}

function fabric(c,s){
  const camber=sin(PI*s)*(.52+c.crest*.26)
  const drop=(1-c.crest)*7.6*s*s*s
  const y=c.eye+(c.high+7.6*(1-c.crest)-c.eye)*s-drop+camber
  const extent=(73+5.9*c.crest)*s
  return [(75+extent)*c.x,y,(102+extent-17*s)*c.z]
}

function normalAt(t,s,point){
  const a=point(canopy(t-.001),s),b=point(canopy(t+.001),s)
  const c=point(canopy(t),s-.001),d=point(canopy(t),s+.001)
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
  const i=d[0]-c[0],j=d[1]-c[1],k=d[2]-c[2]
  const x=v*k-w*j,y=w*i-u*k,z=u*j-v*i
  const length=hypot(x,y,z)
  return [x/length,y/length,z/length]
}

function sheet(f,t,u,a,b){
  const strips=f.level>=2?20:f.level>=0?9:4
  const na=normalAt(t,.5,louvre),nb=normalAt(u,.5,louvre)
  for(let i=0;i<strips;i++){
    const h=i/strips
    const vent=.025*Math.exp(-((h-.45)**2)/.0021)
    const gap=strips<20?0:.0035+.0087*sin(PI*h)**5+.0057*(1-h)**5+vent
    const top=i===strips-1?1:(i+1)/strips-gap,bottom=h
    const p=louvre(a,bottom),q=louvre(b,bottom)
    f.quad(strips===20?M.blade:M.screen,p,q,louvre(b,top),louvre(a,top),
      [t,bottom,u,top],pearl,[na,nb,nb,na])
    if(f.level>=2&&(i<4||i===10)){
      f.quad(M.steel,p,q,louvre(b,bottom,.34),louvre(a,bottom,.34),undefined,shade)
    }
  }
}

function sails(f,t,u,a,b){
  const segments=f.level>=1?8:f.level===0?5:2
  let p=fabric(a,0),q=fabric(b,0),np=normalAt(t,0,fabric),nq=normalAt(u,0,fabric)
  for(let i=1;i<=segments;i++){
    const s=i/segments
    const r=fabric(b,s),v=fabric(a,s),nr=normalAt(u,s,fabric),nv=normalAt(t,s,fabric)
    f.quad(M.membrane,p,q,r,v,[t,(i-1)/segments,u,s],undefined,[np,nq,nr,nv])
    p=v;q=r;np=nv;nq=nr
  }
  const rim=(t,c,h,d=0)=>ring(t,75-d,102-d,c.eye+h)
  f.quad(M.alu,rim(t,a,-3.72),rim(u,b,-3.72),rim(u,b,0),rim(t,a,0))
  f.quad(M.white,rim(t,a,0,.44),rim(u,b,0,.44),rim(u,b,.32,.44),rim(t,a,.32,.44))
  if(f.level<0)return
  f.quad(M.steel,rim(t,a,-3.72),rim(u,b,-3.72),rim(u,b,-3.72,-3),rim(t,a,-3.72,-3))
  f.quad(M.flood,rim(t,a,-1,.07),rim(u,b,-1,.07),rim(u,b,-.74,.07),rim(t,a,-.74,.07))
}

function frame(f,t){
  const c=canopy(t),p=ring(t,...support,deck)
  for(const s of [-1,1]){
    const tip=louvre(canopy(t+s*.5),.49,2.9)
    f.rod(p,tip,1.75,M.concrete,4,1.07,false)
    if(f.level>=0){
      f.rod(p,ring(t+s*.25,126,139,23),.57,M.steel,4,.44,false)
      f.rod(tip,[tip[0],tip[1]-2,tip[2]],.74,M.alu,6)
    }
  }
  if(f.level<0)return
  f.rod(p,ring(t,...support,deck+.56),2,M.alu,8)
  const n=f.level>=2?12:f.level>=1?6:2
  for(let i=0;i<n;i++){
    const q=canopy(t-.5+i/n)
    const lower=louvre(q,0,.51),upper=louvre(q,1,.51)
    f.rod(lower,upper,i%3?.076:.19,M.alu,4,undefined,false)
    if(i*2%n===0)f.rod(lower,ring(t-.5+i/n,126,140,lower[1]),.18,M.steel,4,undefined,false)
  }
  if(f.level===0)return
  const link=(a,b,r,p=M.alu)=>f.rod(a,b,r,p,4,r,false)
  for(const j of [t-.5,t]){
    const profile=canopy(j)
    const bottom=(i,d=0)=>{
      const [x,y,z]=fabric(profile,i/8*.969)
      return [x+profile.z*d,y-2.45-3.9*sin(PI*i/8),z-profile.x*d]
    }
    for(let i=0;i<8;i++){
      const p=fabric(profile,i/8*.997),q=fabric(profile,(i+1)/8*.997)
      link(p,q,.26,M.white)
      link(bottom(i),bottom(i+1),.29)
      link(p,bottom(i),.15)
      if(f.level===2){
        for(const s of [-1,1]){
          link(bottom(i,s),bottom(i+1,s),.14)
          link(i%2?p:q,bottom(i%2?i+1:i,s),.129)
        }
      }else link(i%2?p:q,bottom(i%2?i+1:i),.13)
    }
    const point=ring(j,126,146,40.7-8.21*sin(j*angle)**2)
    link(bottom(8),point,.5)
    link(bottom(3),point,.37)
    link(point,ring(j,123,143,point[1]),.44)
  }
  for(let i=0;i<4;i++){
    const a=t-.5+i*.25,b=a+.25
    for(const s of [.22,.55,.83]){
      const point=t=>{
        const [x,y,z]=fabric(canopy(t),s)
        return [x,y-2.84-sin(PI*s)*3.08,z]
      }
      link(point(a),point(b),.139)
    }
    const light=t=>ring(t,76,103,canopy(t).eye-2.7)
    link(light(a),light(b),.24,M.steel)
    const q=light(a+.125)
    f.box(q[0],q[1]-.7,q[2],.89,.59,.95,M.flood)
  }
  f.rod([p[0],p[1]+3,p[2]],louvre(c,.15,1.38),.16,M.steel,5,.16,false)
}

export function flower(f){
  const n=f.level===2?14:f.level===1?12:f.level===0?8:f.level===-1?6:4
  for(let k=0;k<bays;k++){
    const t=k+.5
    frame(f,t)
    for(let i=0;i<n;i++){
      const a=k+i/n,b=k+(i+1)/n
      const p=canopy(a),q=canopy(b)
      sheet(f,a,b,p,q)
      sails(f,a,b,p,q)
    }
  }
}
