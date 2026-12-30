import {PAVING,EDGE,CAST,LIGHT,VENT,DECK,METAL} from './finish.js'
import {legend} from './signs.js'

const {ceil}=Math
const pearl=0xd8d8ce,trim=0x3d4b51,blue=0x20659a

function escalator(m,{ramp:{start,end,h},underside}){
  const rise=underside-h,run=end-start
  const count=ceil(rise/.172),step=run/count
  if(!m.close){
    m.beam([start,h,0],[end,underside,0],3.88,trim,DECK,.22)
    return
  }
  for(let i=0;i<count;i++){
    const x=start+step*i,y=h+rise*(i+1)/count
    m.slab(x+step/2,0,step+.008,3.91,y-.218,y,0x7b8181,DECK)
    m.slab(x+.019,0,.044,3.91,y-.025,y+.004,i%6===0?0xd2ab42:pearl,EDGE)
  }
  for(const z of [-1.92,0,1.92]){
    m.beam([start,h+.49,z],[end,underside+.49,z],.132,0x576d74,METAL,.91)
    m.beam([start,h+1,z],[end,underside+1,z],.18,trim,METAL,.091)
    m.beam([start,h+2.97,z],[end,underside+2.97,z],.105,0xffebcc,LIGHT,.044)
  }
}

function lintel(m,q,s){
  const {h,ref}=s.ramp
  m.slab(3.15,0,6.65,4.92,h+3.07,h+3.64,pearl,CAST)
  m.slab(-.21,0,.268,4.96,h+2.78,h+3.65,trim)
  m.slab(-.352,0,.132,4.98,h+2.733,h+2.84,blue,EDGE)
  m.slab(-.211,0,.286,4.98,h+3.646,h+3.726,0xa8acaa)
  if(!m.detail)return
  m.facing(-.349,-1.67,1.49,h+2.833,h+3.648,-2,blue,EDGE)
  legend(m,'shuttle',-.369,-1.67,h+3.244,.319,-2,0xfaf9ee,1.31)
  legend(m,q.name,-.363,.338,h+3.258,.428,-2,0xfffbee,Math.min(2.42,q.name.length*.414))
  m.facing(-.349,2.044,.744,h+2.832,h+3.645,-2,0xf9c943,EDGE)
  legend(m,ref,-.371,2.044,h+3.227,.63,-2,0x172833,.49)
  for(const i of [.72,2.8,5.15]){
    m.slab(i,0,.25,3.82,h+2.998,h+3.088,trim,VENT)
    m.slab(i,0,.124,3.53,h+2.976,h+3.026,0xfff1d3,LIGHT)
  }
}

export function vestibule(m,q,s){
  const {h}=s.ramp
  lintel(m,q,s)
  m.flat(3.146,0,6.42,4.16,h+.091,0xb9b9af,PAVING)
  for(const sign of [-1,1]){
    const z=2.192*sign
    m.slab(3.18,z,6.44,.324,h-.59,h+.72,0x858a8b,CAST)
    m.slab(3.18,z,6.44,.348,h+2.78,h+3.56,0xbfc0b7)
    m.pane(3.18,z,6.34,h+.72,h+2.78,sign)
    m.slab(3.18,z,6.46,.136,h+1.153,h+1.242,blue,EDGE)
    m.slab(3.62,sign*1.54,5.3,.172,h+.026,h+.56,0x546574)
    m.slab(3.62,sign*1.54,5.3,.19,h+.89,h+.991,trim)
    if(!m.detail)continue
    for(const u of [.13,2.12,4.15,6.27]){
      m.slab(u,z,.103,.174,h+.62,h+2.87,trim)
      m.slab(u,z,.241,.37,h+.67,h+.743,pearl)
    }
    for(const v of [.96,2.26]){
      m.slab(5.962,sign*v,.63,.22,h+.078,h+1.183,trim)
      m.facing(5.626,sign*v,.148,h+.78,h+.944,-2,0x8dedb1,LIGHT)
    }
    m.slab(5.918,sign*.529,.118,.766,h+.299,h+.869,0x879797)
    m.slab(5.873,sign*.525,.091,.773,h+.729,h+.77,0x8be5be,LIGHT)
  }
  m.beam([1.63,h+.92,0],[6.31,h+.92,0],.127,trim,METAL,.12)
  for(const u of [1.66,3.82,5.99])m.slab(u,0,.108,.119,h,h+.93,0x656e72)
  escalator(m,s)
}
