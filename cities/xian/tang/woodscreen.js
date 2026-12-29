import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {inscription,lantern,spill,turned} from './carpentry.js'
import {bearingRow} from './roofcraft.js'

const {round,max}=Math
const sides=[-1,1]
const base=paint(0xb2a493,.147,9,.247)
const bevel=paint(0x868884,.139,9,.269)
const gold=paint(0xb78841,1.174,0,.466)
const iron=paint(0x45332a,.241,0,.693)
const red=paint(0x8d3526,.815,10,.269)
const cedar=paint(0x663324,.463,10,.171)
const dark=paint(0x441f18,.278,10,.216)
const paper=paint(0xf1d8ad,1.278,6,.07)
const silk=paint(0xc4aca4,.469,6,.107)
const jade=paint(0x366458,.44,10,.379)
const light=paint(0xf9ce96,1.781,0,.087)

function post(g,x,z,h){
  const n=g.level===2?12:g.level===1?8:5
  g.rod([x,.019,z],[x,h,z],.292,red,n,.243,false)
  if(g.level<0)return
  if(g.level===0){
    g.rod([x,0,z],[x,.447,z],.396,base,5,.296,false)
    return
  }
  turned(g,x,0,z,[[0,.422],[.179,.416],[.293,.329],[.361,.374],[.491,.296]],base,n)
  g.box(x,h-1.483,z,.593,.369,.599,jade)
  if(g.level<2)return
  turned(g,x,.027,z,[[0,.446],[.09,.446],[.127,.414]],bevel,n)
  turned(g,x,.482,z,[[0,.322],[.127,.309],[.157,.294]],iron,n)
  for(const y of [.569,.733,h-1.654])g.rod([x,y,z],[x,y+.037,z],.31,gold,n,.311,false)
}

// Each screen has an exterior face, an interior face and a solid timber
// reveal around the return. The flanking screen bays sit behind the post row.
function screens(g,r,v,gate,h){
  const n=max(2,round((r-gate)/2.117))
  const pitch=(r-gate)/n
  for(const s of sides){
    const center=s*(r+gate)*.5
    g.box(center,0,v,r-gate,h,.278,dark)
    if(g.level<0)continue
    g.box(center,0,v,r-gate,.379,.399,base)
    g.box(center,.921,v,r-gate,.176,.376,red)
    g.box(center,3.694,v,r-gate,.156,.38,red)
    for(let j=0;j<n;j++){
      const x=gate+j*pitch
      const a=s*x,b=s*(x+pitch)
      g.box(a,.281,v,.174,h-.28,.381,cedar)
      const low=s<0?b:a,high=s<0?a:b
      for(const face of sides){
        const z=v+face*.158
        g.wall(low+.117,1.111,high-.117,3.676,z,j%3?paper:silk,[0,0,2,1.5])
        if(g.level===0)continue
        g.wall(low+.154,.459,high-.154,.873,z,P.bloom,[0,0,3,1])
        g.wall(low+.111,3.914,high-.111,4.327,z,jade)
        g.wall(low+.124,4.332,high-.124,h-.349,z,paper,[0,0,2,.389])
        if(g.level<2)continue
        const front=v+face*.2
        g.box((low+high)*.5,1.103,front,.08,2.592,.083,cedar)
        g.box((low+high)*.5,1.927,front,.181,.352,.091,gold)
        g.rod([(low+high)*.5,2.121,front],[(low+high)*.5,2.121,front+face*.104],
          .066,iron,7,.049)
        g.wall(low+.14,3.953,high-.14,4.285,front,P.bloom,[0,0,4,1])
      }
    }
  }
  g.box(0,3.77,v,gate*2,h-3.77,.391,red)
  if(g.level<0)return
  g.wall(-gate+.09,3.943,gate-.09,4.291,v+.202,P.bloom,[0,0,8,1])
  for(const s of sides){
    g.box(gate*s,0,v,.29,4.143,.521,red)
    g.box(gate*s,.163,v,.367,.487,.582,base)
    if(g.level<1)continue
    g.box((gate-.214)*s,0,v,.201,3.841,.749,cedar)
    g.box((gate-.214)*s,1.408,v,.244,.281,.796,gold)
    g.box((gate-.214)*s,3.191,v,.244,.167,.796,gold)
  }
}

function lintel(g,width,z,ceiling,upper,royal){
  const n=7
  bearingRow(g,width,z,ceiling,n)
  const height=ceiling-1.38
  if(g.level<0)return
  const long=g.frame.i%2===0
  const main=long&&!upper
  const short=!long&&!upper
  const name=main?g.frame.site.name??'yuejiang':short?'qujiang':''
  if(name){
    // A forward lintel and two tie pieces hold the tablet off the beam.
    const w=main?4.33:3.129
    for(const s of sides)g.box(s*.96,height+.253,z+.421,.163,.227,1.164,cedar)
    inscription(g,name,0,height-.306,z+.996,w,1.181,2.413)
  }
  const y=ceiling-1.922
  for(let j=0;j<n;j++){
    if(j===3&&name)continue
    const x=width*((j+.5)/n-.5)
    const r=long&&royal?.516:.416
    const u=z+.879
    g.rod([x,ceiling-1.041,z+.187],[x,ceiling-1.041,u],.057,iron,4,.057,false)
    g.rod([x,y+r*.71,u],[x,ceiling-1.041,u],.032,gold,4,.03,false)
    if(g.level===0){
      turned(g,x,y,u,[[-.76*r,.38*r],[0,r],[.73*r,.41*r]],upper?P.pearl:P.lantern,5)
    }else lantern(g,x,y,u,r,upper)
    if(g.level===2){
      g.rod([x,y-r*1.91,u],[x,y-r*.81,u],.031,red,4,.039,false)
      const {site,c,s}=g.frame
      g.batch.crowns.halo(upper?0xffaf55:0xa73113,[site.x+c*x-s*u,site.y+y,site.z+s*x+c*u],1.782)
    }
  }
  if(g.level>0)for(const u of [-.31,0,.31])spill(g,u*width,z-.321,9.71,.697)
}

export function colonnade(batch,tier){
  const g=batch.facade(tier)
  const {columns,walls,w,d,ceiling,upper}=tier
  for(const [x,z] of columns)post(g,x,z,ceiling)
  for(const {i,r,v,gate} of walls){
    const face=batch.facade(tier,i)
    const width=i%2?d:w,front=i%2?w:d
    screens(face,r,v,gate,ceiling)
    lintel(face,width*2,front,ceiling,upper,true)
    face.box(0,ceiling-.143,(front+v)*.5,(width+.412)*2,.371,front-v+.264,cedar)
    if(g.level<1)continue
    for(let j=0;j<=7;j++){
      const x=(2*j/7-1)*width
      face.box(x,ceiling-.377,(front+v)*.5,.213,.413,front-v+.52,dark)
      if(j<7&&g.level===2){
        const u=x+width/7
        const z=.5*(front+v)
        face.box(u,ceiling-.24,z,.794,.134,.795,jade)
        face.rod([u,ceiling-.363,z],[u,ceiling-.225,z],.217,light,8,.298)
      }
    }
  }
}
