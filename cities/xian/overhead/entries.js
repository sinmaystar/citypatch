import {closest} from '../../../src/engine/survey/data.js'
import {vestibule} from './vestibule.js'
import {legend} from './signs.js'
import {position,approachRoads} from './survey.js'
import {PAVING,EDGE,CAST,LIGHT,VENT} from './finish.js'


function marker(m,{u,v,y},line,ref){
  m.slab(u,v,.591,.592,y-.237,y+.456,0x636966,CAST)
  m.slab(u,v,.51,.514,y+.456,y+3.86,0x465359)
  m.slab(u,v,.558,.558,y+3.72,y+4.647,line?0xb63036:0x205e91,EDGE)
  m.slab(u,v,.588,.588,y+4.644,y+4.691,0xadad9e)
  for(const s of [-1,1]){
    const x=u+s*.264,z=v+s*.264
    m.facing(x,v,.516,y+3.11,y+3.687,2*s,0xf2cf60,EDGE)
    m.facing(u,z,.516,y+3.11,y+3.687,s,0xf2cf60,EDGE)
    legend(m,ref,x+s*.013,v,y+3.405,.401,2*s,0x202925,.432)
    legend(m,ref,u,z+s*.013,y+3.405,.401,s,0x202925,.432)
    if(!m.detail)continue
    m.facing(x,v,.486,y+2.477,y+3.037,2*s,line===3?0xb96b93:0x466579,EDGE)
    legend(m,line?String(line):'shuttle',x+s*.018,v,y+2.762,.422,2*s,0xf4f6ef,.363)
    m.facing(x+s*.027,v,.379,y+4.103,y+4.316,2*s,0xfdfbf1,LIGHT)
    m.facing(x+s*.028,v,.153,y+4.094,y+4.214,2*s,0xb12c32,EDGE)
    for(let i=-2;i<=2;i++)m.facing(x+s*.027,v+i*.081,.047,y+4.289,y+4.366,2*s,0xfdfbf1,LIGHT)
    legend(m,line?'metro':'shuttle',x+s*.03,v,y+3.891,.137,2*s,0xfff7e8,.457)
    m.facing(x,v,.445,y+.568,y+.958,2*s,0x374440,VENT)
  }
}

function square(m,s,data,roads){
  function tile(x,z){
    const [a,b]=position(s,x,z)
    return [x,data.land(a,b)+.043-s.y,z]
  }
  function road(x,z){
    const [a,b]=position(s,x,z)
    return roads.some(f=>closest(f,a,b,(f.h*.5+.37)**2))
  }
  for(let i=-7;i<5;i++)for(let j=-4;j<4;j++){
    const x=i*1.63,z=j*1.368
    if(i===-7&&(j===-4||j===3))continue
    if(road(x+.815,z+.684))continue
    const a=x+1.63,b=z+1.368
    m.face(tile(x,z),tile(x,b),tile(a,b),tile(a,z),PAVING,
      i===-7||j===-4||j===3?0x888980:0xb7b2a3)
  }
  if(!m.detail)return
  for(let j=-8;j<0;j++){
    const x=j*.837,z=1.126
    if(road(x+.421,z))continue
    const points=[tile(x,z),tile(x,z+.354),tile(x+.836,z+.354),tile(x+.836,z)]
    for(const p of points)p[1]+=.019
    m.face(...points,PAVING,0xd8ac50)
    if(!m.close)continue
    for(let k=0;k<3;k++){
      const y=points[0][1]+.006
      m.slab(x+.417,z+.054+.109*k,.776,.032,y,y+.019,0xdab458)
    }
  }
}

export function entries(m,q,data){
  const roads=approachRoads(data,q.f,118).filter(f=>f.type<20)
  for(const s of q.links){
    if(!s.ramp)continue
    m.site=s
    square(m,s,data,roads)
    if(q.shuttle)vestibule(m,q,s)
    if(s.pylon)marker(m,s.pylon,q.line,s.ramp.ref)
    const {h}=s.ramp
    if(m.detail){
      for(const z of [-2.318,2.318]){
        m.slab(.02,z,.388,.354,h-.083,h+3.55,0xc3c2ba)
        m.slab(.12,z,.536,.415,h-.12,h+.34,0x828783,CAST)
        if(m.close)for(let i=0;i<4;i++){
          const v=z+Math.sign(z)*.187
          m.facing(.02,v,.352,h+.422+i*.326,h+.438+i*.326,Math.sign(z),0x818683)
        }
      }
      m.slab(.02,0,.47,5.21,h+3.55,h+3.752,0xc8c7c2)
    }
  }
  m.site=q
}
