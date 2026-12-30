import {rectangle} from '../modern/plan.js'
import {frontage} from './arc.js'

export const advert={a:27.18,b:74.84,top:36.57,bottom:22.41}
export const entrances=[15,38,43,48,73]

// The narrow pieces between podium and tower are separate mapped
// footprints. Give their common edges the same roof level at the joint.
const plots=[
  ['tower',-37.375,4097.625,26],
  ['crescent',-39.75,4094,19],
  ['south',-44,4133.375,0],
  ['inside',-30.25,4102.75,0],
  ['rear',-18,4117.625,0],
  ['link',-11.125,4124,0]
]

export function claimsTrade(f){
  return f.left>=-44&&f.right<=17.125&&f.top>=4094&&f.bottom<=4159.125&&
    plots.some(([,x,z])=>x===f.left&&z===f.top)
}

function outline(f,start){
  const n=f.pts.length/2
  return Array.from({length:n},(_,i)=>{
    const j=2*((i+n-start)%n)
    return [f.pts[j],f.pts[j+1]]
  })
}

// Interpolate the eight measured chords of the curved front. Both
// the shopfront and the collision polygon use the resulting edge.
function rounding(p){
  const r=[]
  for(let k=12;k<20;k++){
    const a=p[k],b=p[k+1]
    for(let j=0;j<6;j++){
      const t=j/6
      r.push(a.map((x,i)=>{
        const m=b[i]-x
        const enter=k===12?m-(p[k+2][i]-b[i]-m)/2:(b[i]-p[k-1][i])/2
        const exit=k===19?m+(m-x+p[k-1][i])/2:(p[k+2][i]-x)/2
        return x+t*m+t*(1-t)*((1-t)*(enter-m)+t*(m-exit))
      }))
    }
  }
  return [...r,p[20]]
}

function plant(data,site){
  const tower=site.bodies.tower.h
  function unit(x,z,angle,level,w,d,h){
    const ring=rectangle(x,z,w,d,angle)
    data.obstacle(ring.flat(),site.y,level+h,level)
    return {x,z,angle,level,w,d,h}
  }
  const deck=unit(-5.9,4127.2,.759,tower,9.674,6.727,3.56)
  const banks=[]
  for(const [x,z,y,angle] of [[4,4114,tower,.53],[-22,4136,tower,1.22],
    [3,4151,site.podium,0],[-11,4151,site.podium,0],[-27,4151,site.podium,0]]){
    const unitBox=unit(x,z,angle,y,5.2,2.86,1.654)
    banks.push(unitBox)
    for(const s of [-1.3,1.3]){
      const ring=[]
      for(let j=0;j<12;j++){
        const t=j*Math.PI/6
        ring.push(x+Math.cos(angle)*s+.876*Math.cos(t),z+Math.sin(angle)*s+.876*Math.sin(t))
      }
      data.obstacle(ring,site.y,y+1.951,y+1.654)
    }
  }
  return {deck,banks}
}

function facade(data,site){
  const {at}=site.arc
  function raised(a,b,start,end,base,top){
    const count=Math.ceil((b-a)/1.27)
    const point=(i,d)=>{const [x,,z]=at(a+(b-a)*i/count,0,d);return [x,z]}
    for(let i=0;i<count;i++){
      const panel=[point(i,start),point(i+1,start),point(i+1,end),point(i,end)]
      data.obstacle(panel.flat(),site.y,top,base)
    }
  }
  const {a,b,top,bottom}=advert
  raised(a,b,-.653,.082,bottom,top)
  for(const s of entrances)raised(s-.29,s+4.71,-.04,2.106,4.31,4.56)
}

export function tradeCentre(data){
  const bodies={}
  const podium=21.83,storeys=15,pitch=3.31
  const y=data.grade(-17,4111)+.086
  const mapped=data.buildings.filter(claimsTrade)
  for(const [name,left,top,start] of plots){
    const f=mapped.find(f=>f.left===left&&f.top===top)
    if(!f)throw Error('Missing Xiaozhai footprint '+name)
    const points=outline(f,start)
    const h=name==='tower'?podium+pitch*storeys+.92:podium
    let ring=points,street
    if(name==='crescent'){
      street=rounding(points)
      ring=[...points.slice(0,12),...street,...points.slice(21)]
    }
    data.obstacle(ring.flat(),y-.7,h+.7)
    bodies[name]={points,ring,street,h}
  }
  const site={x:0,z:0,y,angle:0,bodies,podium,pitch,storeys,arc:frontage(bodies.crescent.street)}
  site.plant=plant(data,site)
  facade(data,site)
  return site
}
