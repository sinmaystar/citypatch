import {at,frame,oval,rectangle} from './plan.js'
import {entrance} from './business.js'
import {GLASS,LOBBY,METAL,PRISM,SOFFIT,WARM} from './finishes.js'

const x=-10443.72,z=4858.91
const eave=60.49
const slope=v=>23.79-(v-z+eave)*.057
const iron=0x405057,pearl=0xd3d4c9,bronze=0xa78761,glass=0x738d93

function roof(p,ring){
  const edge=(q,dy=0)=>p.p(q,slope(q[1])+dy)
  const [a,b,c,d]=ring
  p.face(edge(a),edge(b),edge(c),edge(d),METAL,0x9fa59f)
  p.face(edge(d,-1.6),edge(c,-1.6),edge(b,-1.6),edge(a,-1.6),SOFFIT,0x9b7541,11,6)
  for(let i=0;i<4;i++){
    const a=ring[i],b=ring[(i+1)%4]
    p.face(edge(a,-1.6),edge(b,-1.6),edge(b),edge(a),METAL,pearl)
    if(p.level>=0)for(const d of [-1.39,-.37]){
      p.link(a,slope(a[1])+d,b,slope(b[1])+d,.3,d< -1?0xffd89e:iron,d< -1?WARM:METAL,.14)
    }
  }
  if(p.level<1)return
  for(let i=-24;i<=24;i++){
    const u=x+i*2.31
    p.link([u,z-eave],23.79,[u,z+eave],slope(z+eave),.153,pearl)
    for(const s of [-1,1]){
      const a=z+s*45,b=z+s*eave
      p.link([u,a],slope(a)-1.61,[u,b],slope(b)-1.61,.16,bronze)
    }
  }
}

function portico(site,side){
  const face=frame(x,z+side*46.16,side>0?0:Math.PI)
  const point=(u,v)=>at(face,u,v)
  const doors=[-1,1].map(i=>entrance(site,frame(...point(i*9.36,.04),side>0?0:Math.PI),17.87,6.7,5.17,null,bronze))
  const columns=[]
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const foot=point(s*(23.44+i*8.1),5.86)
    site.block(oval(...foot,.64),0,slope(foot[1])-1.56)
    columns.push(foot)
  }
  return p=>{
    if(p.level<0)return
    doors.forEach(draw=>draw(p))
    for(const foot of columns){
      const h=slope(foot[1])-1.55
      p.skin(oval(...foot,.47),-.36,oval(...foot,.8),h,METAL,pearl)
      if(p.level>0)p.prism(oval(...foot,.64),-.37,.51,METAL,iron)
    }
    const h=side>0?10.02:13.15
    p.link(point(-21,1.01),h,point(21,1.01),h,.73,iron,METAL,4.58)
    p.sign(frame(...point(0,1.43),side>0?0:Math.PI),'forum',h-1.92,39,3.88)
    for(let i=-12;i<=12;i++){
      const a=point(i*4.1,.4)
      p.link(a,.13,a,slope(a[1])-1.48,.33,pearl)
    }
  }
}

export function forum(site){
  const hall=rectangle(x,z,105.33,92.3),projection=rectangle(x,z,114.52,eave*2)
  site.block(hall,0,21).roofY=(x,z)=>site.y+slope(z)
  site.block(projection,slope(z+eave)-1.6,23.79).roofY=(x,z)=>site.y+slope(z)
  const north=portico(site,-1),south=portico(site,1)
  site.yard(x,z-66.5,106,42)
  site.yard(x,z+55.66,108,18.9)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const u=x+s*(23+i*12.6)
      site.hedge(u,z-78.5,9,4.22,0,'ginkgo')
      site.post(u,z-72.4,4.63)
      site.hedge(u,z+61.94,9,2.42,0,'plane')
      site.post(u+5.45*s,z+62.11,4.11)
    }
  }
  site.detail=p=>{
    p.skin(hall,-.76,hall,5.89,LOBBY,glass,1,1.81)
    for(let i=0;i<4;i++){
      const a=hall[i],b=hall[(i+1)%4]
      p.face(p.p(a,5.89),p.p(b,5.89),p.p(b,slope(b[1])-1.49),p.p(a,slope(a[1])-1.49),i%2?GLASS:PRISM,glass,58,3)
    }
    roof(p,projection)
    if(p.level<0)return
    p.trim(hall,5.91,.938,pearl,METAL,.67)
    north(p)
    south(p)
    for(const s of [-1,1]){
      for(let j=0;j<=28;j++){
        const a=[x+s*53.11,z+(j-14)*3.26]
        p.link(a,5.92,a,slope(a[1])-1.46,.95,j%4===0?pearl:bronze,METAL,.252)
      }
      if(p.level>0)for(let i=0;i<6;i++){
        const h=7.14+i*1.29,u=x+s*53.23
        p.link([u,z-46.15],h,[u,z+46.15],h,1.12,pearl,METAL,.142)
      }
    }
  }
}
