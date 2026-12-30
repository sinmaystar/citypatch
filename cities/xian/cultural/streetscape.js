import {face,position} from '../heritage/layout.js'
import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {wallStones} from './stonework.js'
import {plaster} from './xiangzi.js'
import {roadName,plaque,layers as L} from './prints.js'
import {sides,lantern,band} from './timber.js'

const {ceil}=Math
const greyFlags=paint(0x898782,.234,L.walk,.253,8)
const margin=paint(0x777570,.232,L.stone,.217,8)
const footway=paint(0xa4a198,.237,L.stone,.154,8)
const kerb=paint(0xaba89c,.229,L.mottle,.117,8)

export function paving(batch,s,data){
  const {w,d,pattern,lift}=s
  const g=batch.facade(s),f=face(s,0)
  const at=(x,z,h=0)=>{
    const [a,b]=position(f,x,z)
    return [x,data.cultural.land(a,b)+lift+h-s.y,z]
  }
  function strip(u,v,p,scaleX,h=0,scaleZ=scaleX){
    const n=ceil(2*w/6),m=ceil((v-u)/6)
    for(let i=0;i<n;i++){
      const a=(2*i/n-1)*w,b=(2*(i+1)/n-1)*w
      for(let j=0;j<m;j++){
        const z=u+(v-u)*j/m,t=u+(v-u)*(j+1)/m
        g.quad(p,at(a,t,h),at(b,t,h),at(b,z,h),at(a,z,h),[a/scaleX,-t/scaleZ,b/scaleX,-z/scaleZ])
      }
      if(v===d)g.quad(M.stone,at(a,v,-.17),at(b,v,-.17),at(b,v),at(a,v))
      if(u===-d)g.quad(M.stone,at(b,u,-.17),at(a,u,-.17),at(a,u),at(b,u))
    }
  }
  if(pattern==='alley'){
    // The survey assigns 4.50 m to the carriageway. Pavers continue to
    // the gutter, with coarser stone at the edges and no painted line.
    strip(-2.25,2.25,greyFlags,2.482,0,3.15)
    for(const a of sides){
      const u=a*(d+2.25)*.5,t=(d-2.25)*.5
      strip(u-t,u+t,margin,2.84)
      strip(a*(d-.043)-.031,a*(d-.043)+.031,kerb,1,.013)
      for(const x of s.drains){
        const v=a*(d-.278)
        g.quad(M.grate,at(x-.35,v+.178,.012),at(x+.35,v+.178,.012),
          at(x+.35,v-.178,.012),at(x-.35,v-.178,.012),[0,0,1,.49])
      }
    }
    return
  }
  if(pattern==='cafe'){
    strip(-d,d,footway,1.731)
    strip((d-.088)*s.inward-.088,(d-.088)*s.inward+.088,kerb,.977,.017)
    return
  }
  strip(-d,d,pattern==='brick'?M.courtyard:M.walk,pattern==='brick'?2.42:3.06)
  if(pattern==='verge'&&g.level>=1){
    const x=w*s.inward
    for(let j=0;j<11;j++){
      const a=d*(2*j/11-1),b=d*(2*(j+1)/11-1)
      g.quad(M.stone,at(x,a,-.112),at(x,b,-.112),at(x,b,.006),at(x,a,.006))
      g.quad(M.pale,at(x,a,.006),at(x,b,.006),at(.955*x,b,.009),at(.955*x,a,.009))
    }
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
      const u=i*1.712,z=d-.641-j*1.712
      g.quad(M.vermilion,at(u-.144,z+.144,.009),at(u+.144,z+.144,.009),
        at(u+.144,z-.144,.009),at(u-.144,z-.144,.009),[0,0,1,1],[.71,.72,.71,.69])
    }
  }
  if(pattern==='lane'&&g.level>=1)for(const a of sides){
    const z=a*3.28
    strip(z-.246,z+.246,M.dark,2.27,.013,1.81)
    strip(z-.131,z+.131,M.grate,.94,.024,1.01)
    strip(z+a*.34-.071,z+a*.34+.071,M.stone,1,.041)
    strip(z+a*1.951-1.404,z+a*1.951+1.404,M.courtyard,2.37,.053)
  }
}

export function boundary(batch,s){
  const {w,d,h,tint}=s
  const g=batch.facade(s)
  const p=tint==='ochre'?plaster:tint==='red'||tint==='screen'?M.vermilion:M.brick
  g.box(0,-.71,0,2*w,h+.71,2*d,p)
  g.box(0,h-.04,0,2*w+.07,.168,2*d+.188,M.dark)
  if(s.pier){
    g.box(-w,-.21,0,.506,h+.21,.506,p)
    g.box(-w,-.32,0,.535,.969,.535,M.brick)
    g.box(-w,h-.047,0,.58,.171,.58,M.dark)
  }
  for(const i of [0,2]){
    const v=batch.facade(s,i)
    if(g.level>=0){
      v.wall(-w,-.49,w,h,d+.006,p,tint==='ochre'?[0,-.22,w*.709,1]:[0,-.24,w*.88,h*.49],[.57,.57,.81,.81])
      v.wall(-w,-.54,w,.632,d+.022,M.brick,[0,0,w*.91,.49])
      v.wall(-w,h+.013,w,h+.152,d+.217,M.drip,[0,0,w*2.26,1])
    }
    v.quad(M.roof,[-w,h+.151,d+.215],[w,h+.151,d+.215],[w,h+.37,0],[-w,h+.37,0],[0,0,w*1.41,.34])
    if(s.rowOfStones&&i===(s.rowOfStones==='standing'?2:0)&&g.level>0)wallStones(v,s)
    if(tint==='screen'&&g.level>=0){
      const width=2.21
      v.box(0,.93,d+.046,2*width,2.91,.21,M.stone)
      plaque(v,'screen',0,1.074,d+.159,2*width-.28,2.61,.61)
      for(const side of sides)for(let j=0;j<3;j++){
        const x=side*(width+1.58+j*1.77)
        v.box(x,-.53,0,.45,h+.71,.701,M.brick)
      }
    }
  }
}

export function lanternPost(batch,s){
  const g=batch.facade(s)
  const labelled=s.kind==='sign'
  const top=labelled?2.69:4.61
  g.rod([0,-.24,0],[0,top,0],.064,M.bronze,6,.047,false)
  g.box(0,-.091,0,.244,.34,.244,M.stone)
  band(g,0,0,.187,[.133,.133,.142,.154,.113,.43,.094,.131,.109,.07,.056],M.bronze,6)
  if(labelled){
    g.box(0,top-.46,0,1.671,.648,.117,M.wood)
    for(const a of sides)g.beam(0,top-.71,a*.35,top-.43,0,.062,.091,M.deep)
    for(const i of [0,2])roadName(batch.facade(s,i),s.streetKey,1.58,.57,.068,top-.418)
  }else{
    for(const a of sides){
      g.beam(0,top-.39,a*.76,top-.137,0,.101,.096,M.bronze)
      g.box(a*.587,top-.096,0,.451,.057,.431,M.deep)
      lantern(g,a*.534,top-.49,0,.231,M.lamp)
    }
    g.rod([0,top-.04,0],[0,top+.291,0],.117,M.latch,6,.02,false)
  }
}

export function planter(batch,s){
  const g=batch.facade(s)
  const {w,d}=s,bed=s.kind==='bed'
  const y=bed?.24:.081
  g.floor(-w,-d,w,d,y,bed?M.grass:M.grate,[0,0,bed?1:1.7,bed?1:.97])
  for(const a of sides){
    g.box(0,-.19,a*d,w*2+.14,.232+y,.173,M.stone)
    g.box(a*w,-.19,0,.173,.232+y,d*2-.131,M.stone)
  }
}
