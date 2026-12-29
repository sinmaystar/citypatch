import {frame,oval,rectangle,footprint} from './plan.js'
import {beacons,coolers,entrance} from './business.js'
import {METAL,GLASS,FIN,LOBBY,LOUVRE,PRISM,WARM,COOL} from './finishes.js'

const {min,PI,sin,cos}=Math
const x=-5229.4,z=5950.21,west=34.12,depth=25.93
const silver=0xbfc9c9,titanium=0x708088,bronze=0xae885d
const profile=n=>oval(x,z,west,n,depth,0)
const crest=u=>min(217.6,217.6-(u-x+west)*.267)

function cascade(site){
  const levels=[36,87.42,143.71,195.45]
  const ribs=[]
  for(let i=0;i<3;i++){
    const end=x+44.7-i*1.57,w=18.8-i*1.37
    const ring=[[x+16,z+w],[end-4.5,z+w],[end,z+12],[end,z-12],[end-4.5,z-w],[x+16,z-w]]
    ribs.push(ring)
    site.block(ring,levels[i],levels[i+1])
  }
  return p=>{
    for(const [i,ring] of ribs.entries()){
      const lo=levels[i],hi=levels[i+1]
      p.prism(ring,lo,hi,PRISM,0x7da6b4,11,1.76,0x687984)
      p.trim(ring,hi-.32,.879,titanium,METAL,1.36)
      p.trim(ring,lo+.43,.74,silver)
      const u=ring[2][0]
      const n=p.level<0?3:12
      for(let j=-n;j<=n;j++){
        const q=j/n,point=[u+.31,z+11.94*q]
        const mid=[u+.857+.41*cos(q*PI),point[1]+.48*sin(q*PI)]
        p.link(point,lo,mid,(lo+hi)*.5,.254,silver,METAL,.47)
        p.link(mid,(lo+hi)*.5,point,hi,.254,silver,METAL,.47)
        if(p.level>0&&j%3===0){
          const a=[point[0]+.257,point[1]],b=[mid[0]+.258,mid[1]]
          p.link(a,lo,b,(lo+hi)*.5,.18,0x8fc6e1,COOL)
          p.link(b,(lo+hi)*.5,a,hi,.18,0x8fc6e1,COOL)
        }
      }
      if(p.level>0){
        p.trim(ring,lo+1.22,.65,0xffcf88,WARM,.14)
        for(const k of [1,2,3])p.trim(ring,lo+(hi-lo)*k/4,.22,titanium)
      }
    }
  }
}

function court(site){
  const x=-5121,z=5950
  const side=rectangle(x,z,92,20)
  site.solid(side,21,24.5,LOUVRE,titanium,1,1.2,0x849578)
  const basin=oval(x,z,21,24,5.4)
  site.solid(basin,24.5,24.76,METAL,0xa89986,1,1,0x5b8989)
  for(let i=-5;i<=5;i++)for(const j of [-1,1]){
    site.trees.push({x:x+7.79*i,z:z+7.34*j,y:site.y+24.48,kind:'ginkgo',h:5.68+sin(i*3.2)})
  }
  return p=>{
    p.trim(basin,24.78,.346,silver)
    if(p.level<0)return
    for(const i of [-1,1]){
      p.link([x-44,z+i*6.15],24.56,[x+44,z+i*6.15],24.56,1.29,0xc2bcb0,METAL,.12)
      p.link([x+32*i,z+6.75],24.56,[x+32*i,z-6.75],24.56,1.29,0xc2bcb0,METAL,.12)
    }
  }
}

// The survey assigns 217 m to both the tower and the entire block. The
// tower occupies the west end. The remaining lower wings wrap a roof court.
export function petroleum(site,f){
  const podium=footprint(f)
  const wings=[
    [[-5226,5978.29],[-5031.64,5980.89],[-5031.96,5958.71],[-5226,5958.7]],
    [[-5226,5941.2],[-5031.96,5941.24],[-5032.61,5919.59],[-5226,5922.14]],
    rectangle(-5054,5950,43,26),
    rectangle(-5186,5950,41.56,26)
  ]
  site.solid(podium,0,21,LOBBY,0x697e7c,4,2.61)
  for(const wing of wings)site.solid(wing,21,36,GLASS,0x81969a,4,1.61)
  const ring=profile(52)
  site.block(ring,21,217.6).roofY=x=>site.y+crest(x)
  const garden=court(site),falls=cascade(site)
  const main=entrance(site,frame(-5267.86,5950.4,PI/2),19.62,10.63,5.8,'oil',bronze)
  const south=entrance(site,frame(-5104,5980,.013),17.28,5.96,4.9,null,silver)
  site.yard(-5273,5949,34.74,23.1)
  site.yard(-5102,5981,128,12.38)
  for(const i of [-1,1]){
    site.post(-5278,5950+i*9.16)
    for(let j=0;j<3;j++){
      const x=-5104+i*(18+j*16)
      site.hedge(x,5984,10.71,2.12)
      site.post(x+i*6,5984)
    }
  }
  site.detail=p=>{
    const edge=p.level<0?profile(32):ring
    p.skin(edge,21,edge,195.45,FIN,0x7497a7,42,1.61)
    for(let i=0;i<edge.length;i++){
      const a=edge[i],b=edge[(i+1)%edge.length],lo=crest(a[0]),hi=crest(b[0])
      p.face(p.p(a,195.45),p.p(b,195.45),p.p(b,hi),p.p(a,lo),PRISM,0x6a8189,2,2)
      p.face(p.p(a,lo),p.p(b,hi),p.p([x,z],crest(x)),null,METAL,0x707e81)
      p.link(a,lo,b,hi,.39,silver)
      if(p.level>=0)p.link(a,lo-.57,b,hi-.57,.48,0xb2d2e0,COOL,.23)
      if(p.level>=0||i%4===0){
        p.link(a,21,a,lo,.239,silver)
        if(i%7===0)beacons(p,[a],lo)
      }
    }
    falls(p)
    if(p.level<0)return
    p.trim(edge,195.45,.51,titanium)
    for(const h of [87.42,143.71])p.trim(edge,h,.44,0x455660,METAL,1.13)
    for(const h of [5.25,10.5,15.75,21])p.trim(podium,h,.53,silver,METAL,.85)
    for(const r of wings)p.trim(r,35.78,.41,silver,METAL,.62)
    garden(p)
    main(p)
    south(p)
    if(p.level===2){
      for(const u of [-5145,-5111,-5055])coolers(p,u,5929,36,6)
      for(let i=0;i<26;i++){
        const a=[-5222+i*7.33,5978.63+i*.094]
        p.link(a,-.48,a,21.43,.396,silver)
      }
    }
  }
}
