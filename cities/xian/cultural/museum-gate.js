import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {layers as L,plaque} from './prints.js'
import {sides,roof} from './timber.js'

const ash=paint(0xc9c8c4,.47,L.brick,.081)
const lintel=paint(0xcec6b6,.4,L.mottle,.121)
const red=paint(0xc63b2f,.76,L.lacquer,.171)

function studdedDoor(g,x,w,z,n){
  g.box(x,.019,z,w,4.237,.203,M.deep)
  for(const a of sides){
    const u=x+a*(w*.25+.006)
    g.box(u,.064,z+.106,w*.5-.019,4.129,.109,M.vermilion)
    g.wall(u-w*.25+.014,.18,u+w*.25-.014,4.16,z+.169,red,[0,0,0,w*.242,1.492,w*.242,1.492,0])
    g.box(u,.146,z+.172,w*.5-.03,.076,.043,M.cedar)
    g.box(u,3.953,z+.179,w*.5-.03,.173,.051,M.vermilion)
  }
  if(g.level<1)return
  for(let i=0;i<n;i++){
    const u=x+((i+.5)/n-.5)*w*.846
    for(let j=0;j<7;j++){
      const y=.417+j*.514
      g.rod([u,y,z+.158],[u,y,z+.232],.059,M.bronze,6,.028)
    }
  }
}

export function museumGate(batch,s){
  const {w,d}=s
  const g=batch.facade(s)
  g.box(0,-.49,0,2*w,7.643,d*2-.759,ash)
  for(const a of sides)g.box(a*(w+5.015)*.5,-.42,0,w-5.024,6.81,2*d-.016,ash)
  g.box(0,4.785,0,10.073,1.713,2*d-.02,ash)
  g.box(0,6.876,0,2*w+.441,.534,d*2+.465,lintel)
  roof(batch,s,w+1.469,d+1.391,7.549,1.814,.934)
  if(batch.level<0)return
  for(const i of [0,1,2,3]){
    const f=batch.facade(s,i)
    const x=i%2?d:w,z=i%2?w:d
    if(i%2){
      f.wall(-x,-.229,x,6.471,z+.003,ash,[0,0,.952*x,3.042],[.743,.763,.953,.963])
      f.box(0,.021,z+.017,2*x,.417,.131,M.stone)
    }else{
      for(const a of sides){
        const l=a>0?4.983:-w,r=a>0?w:-4.983
        f.wall(l,-.229,r,4.836,z+.003,ash,[l*.472,0,r*.472,2.323],[.743,.763,.953,.963])
        f.box((l+r)/2,.021,z+.017,r-l,.417,.131,M.stone)
      }
      f.wall(-w,4.826,w,6.469,z+.003,ash,[-w*.472,2.323,w*.472,3.084])
    }
    f.box(0,6.373,z+.033,2*x+.074,.579,.231,lintel)
    f.box(0,6.918,z+.187,2*x+.277,.134,.261,M.stone)
    const n=Math.round(x*1.627)
    for(let j=0;j<n;j++){
      const u=x*(2*(j+.5)/n-1)
      f.box(u,7.011,z+.246,.367,.284,.619,M.stone)
      f.box(u,7.068,z+.487,.712,.147,.317,lintel)
    }
  }
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    const lip=d-.541
    studdedDoor(f,0,4.246,lip+.094,14)
    for(const a of sides)studdedDoor(f,a*3.541,1.744,lip+.094,6)
    for(const a of sides)for(const u of [2.394,4.714]){
      const x=a*u
      f.box(x,.014,lip+.219,.591,4.771,.777,lintel)
      f.box(x,4.348,lip+.655,.244,.331,.142,M.stone)
      f.wall(x-.108,4.365,x+.108,4.632,lip+.733,M.relief)
    }
    f.box(0,4.232,lip+.223,10.124,.561,.686,lintel)
    f.box(0,4.711,lip+.237,10.249,.123,.846,M.pale)
    if(!i){
      f.box(0,5.192,d+.026,4.714,.838,.236,M.carbon)
      plaque(f,'museumGate',0,5.218,d+.153,4.653,.786,1.011)
    }
  }
}
