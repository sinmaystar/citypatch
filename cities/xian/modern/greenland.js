import {frame,front,rectangle} from './plan.js'
import {entrance,beacons,coolers} from './business.js'
import {METAL,PRISM,LOBBY,SCALLOP,LOUVRE,WARM,COOL} from './finishes.js'

const {PI,hypot,round,min,max}=Math
const aluminium=0xc3cdc9,shade=0x53646d
const east=[[-6182.6,7214],[-6175.6,7222.1],[-6112.6,7222.3],[-6113.9,7141.1],[-6121.8,7132.4],
  [-6144.5,7132.4],[-6144.5,7175.2],[-6167.4,7175.2],[-6167.1,7194],[-6182.4,7193.4]]
const west=[[-6353.3,7215.9],[-6282.9,7216.1],[-6282.6,7205],[-6316.3,7205],[-6316.3,7166.8],[-6353.1,7165.9]]

function retail(site,a){
  const mall=a?east:west
  site.solid(mall,0,21.6,LOBBY,0x90a2a9,5,2.33,0x9c9c93)
  const x=a?-6143:-6329,z=a?7222.27:7215.94
  const door=entrance(site,frame(x,z),18,7,4.46,a?'mall':null)
  const roof=rectangle(a?-6129:-6336,a?7188:7195,16,21)
  site.solid(roof,21.6,23.3,PRISM,0xb2c0c7,1,2.5,0xb1bbbe)
  return p=>{
    if(p.level<0)return
    door(p)
    for(let i=1;i<=5;i++)p.trim(mall,i*4.32,.48,aluminium,METAL,.82)
    for(const y of [9,21.9])p.trim(mall,y,.53,0xffd48f,WARM,.14)
    p.trim(roof,23.3,.21,shade)
    if(p.level<1)return
    for(let i=0;i<mall.length;i++){
      const [x,z]=mall[i],[u,v]=mall[(i+1)%mall.length]
      const n=round(hypot(u-x,v-z)/5)
      for(let k=0;k<n;k++){
        const pos=[x+(u-x)*k/n,z+(v-z)*k/n]
        p.link(pos,-.21,pos,21.6,.286,aluminium)
      }
    }
    const [[u,v]]=roof
    for(let i=2;i<16;i+=2)p.link([u+i,v],23.35,[u+i,v-21],23.35,.11,shade)
    coolers(p,a?-6129:-6336,a?7150:7174,21.6,5)
  }
}

function forecourt(site,a){
  if(a){
    site.yard(-6159,7185,99,108)
    for(const z of [7140,7154,7190,7203,7216]){
      site.hedge(-6202,z,9.42,3.5,PI/2,'plane')
      site.post(-6205,z+4)
    }
    for(const x of [-6193,-6177,-6123])site.hedge(x,7232,10,3.4)
    for(const x of [-6187,-6177]){
      site.hedge(x,7184,7.35,2.91)
      site.post(x+3.6,7187)
    }
  }else{
    site.yard(-6308,7198,108,79)
    for(const z of [7169,7183,7194,7222]){
      site.hedge(-6260,z,8,3.6,PI/2,'plane')
      site.post(-6256,z+4)
    }
    for(const x of [-6349,-6336,-6314,-6299,-6284]){
      site.hedge(x,7232,9.2,3.4)
      site.post(x+4.2,7229)
    }
  }
}

export function greenland(site){
  const a=site.x> -6220
  const x=a?-6168.5:-6292.75,z=a?7155.55:7183.5
  const w=a?55.1:49.48,d=a?42.6:43.66,s=a?1:-1
  function plan(cut){
    const u=w/2,v=d/2
    const ring=[[-u+cut,v],[u,v],[u,-v],[-u,-v],[-u,v-cut]].map(([i,j])=>[x+i*s,z+j])
    return a?ring:ring.reverse()
  }
  const cut=23.1,rise=40.6
  const foot=plan(10.6),rim=plan(cut),roof=plan(rise)
  // The chamfer grows above level 16. Its two inclined planes have an
  // analytic height, shared by the collision surface and the roof panels.
  function elevation(u,v){
    const depth=(u-x)*s+(w+d)*.5+z-v
    if(depth<cut-.001)return 72+(depth-10.6)*184/(cut-10.6)
    return min(270,260.4+(depth-cut)*9.6/(rise-cut))
  }
  site.block(foot,0,72)
  // Camera tracing uses prism extents. Split the vertical sweep so its
  // clearance stays close to the inclined plane used by the player.
  const steps=12
  for(let i=0;i<steps;i++){
    const ring=plan(10.6+(cut-10.6)*i/steps),top=72+184*(i+1)/steps
    site.block(ring,72+184*i/steps,top).roofY=(x,z)=>site.y+min(top,elevation(x,z))
  }
  site.block(rim,256,270).roofY=(x,z)=>site.y+elevation(x,z)
  for(const v of [-10,-3])for(const i of [-1.5,-.5,.5,1.5]){
    site.block(rectangle(x+8*s+3.24*i,z+v,2.91,4.8),270,271.64)
  }
  site.reflect(x,z,w,d,270)
  forecourt(site,a)
  const mall=retail(site,a)
  const entry=entrance(site,front(foot[4],foot[0],0),12.8,7,5.63,'green',0xe1d3b6)
  site.detail=p=>{
    p.skin(foot,-.71,foot,10.3,LOBBY,0x536876,1,2.28)
    p.skin(foot,10.3,foot,72,SCALLOP,0x86a1af,14,1.91)
    p.skin(foot,72,rim,256,SCALLOP,0x86a1af,41,1.91)
    const crest=[rim[0],roof[0],rim[1],rim[2],rim[3],roof[4],rim[4]]
    for(let i=0,j=crest.length-1;i<crest.length;j=i++){
      const u=crest[j],v=crest[i],b=elevation(...u),c=elevation(...v)
      const bays=round(hypot(v[0]-u[0],v[1]-u[1])/1.83)
      p.face(p.p(u,256),p.p(v,256),p.p(v,c),p.p(u,b),PRISM,0x8096a2,bays,2)
      p.link(u,b,v,c,.42,aluminium)
      if(p.level>=0){
        for(let k=0;k<bays;k++){
          const t=k/bays,pos=[u[0]*(1-t)+v[0]*t,u[1]*(1-t)+v[1]*t]
          p.link(pos,256,pos,b*(1-t)+c*t,.178,shade)
        }
      }
    }
    p.cap(roof,270,0x848c8d)
    p.face(p.p(rim[4],260.4),p.p(rim[0],260.4),p.p(roof[0],270),p.p(roof[4],270),METAL,0x91a2aa)
    for(const i of [0,4]){
      p.link(foot[i],72,rim[i],256,.36,aluminium)
      if(p.level>=0)p.link(foot[i],72,rim[i],256,.397,0xfbc971,COOL,.13)
    }
    for(const h of [71.3,134.2,201.7]){
      const ring=plan(10.6+(cut-10.6)*max(0,h-72)/184)
      for(let i=0;i<4;i++){
        const [u,v]=ring[i],[b,c]=ring[i+1]
        const pt=t=>[u+(b-u)*t,v+(c-v)*t]
        p.link(pt(.266),h,pt(.734),h,.34,0x273741,LOUVRE,3.31)
      }
    }
    beacons(p,roof,270)
    if(p.level<0)return
    p.trim(foot,10.25,.45,aluminium,METAL,.75)
    p.trim(rim,255.79,.367,shade)
    const side=a?0:3
    p.sign(front(rim[side],rim[side+1],.32),'green',241.19,14.55,3.18,0xffbf5d)
    if(p.level>0){
      for(const i of [1,2,3])p.link(foot[i],10,foot[i],270,.24,aluminium)
      const base=rectangle(x+8*s,z-6,15,16)
      p.trim(base,270,.46,aluminium,METAL,.32)
      coolers(p,x+8*s,z-10,270,4)
      coolers(p,x+8*s,z-3,270,4)
    }
    mall(p)
    entry(p)
  }
}
