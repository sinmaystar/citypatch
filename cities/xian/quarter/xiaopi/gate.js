import {M,paint} from '../../heritage/finishes.js'
import {roof} from '../../heritage/roof.js'
import {beam,column,bracket,wood,ochre,sage,window} from '../timber.js'
import {guangji} from '../print.js'

const {PI,cos,sin}=Math
const green=paint(0x214139,.38,0,.27)
const lattice=paint(0x889186,.592,15,.179)
const red=paint(0x733120,.43,3,.31)
const ivory=paint(0xf1e8d6,.65,3,.15)
const sign=paint(0xfffaf3,1.24,guangji.lane,.27)
const dapi=paint(0xfffaf3,1.19,guangji.dapi,.23)

// A deep gate passage runs through the north range. Keep the door
// leaves folded back, under the lintel, on both sides of the opening.
export function northDoor(batch,letters,s){
  const {outer,w,d,open,lintel:t,eave}=s
  const g=batch.facade(s)
  g.box(0,t,0,w*2,eave-t-.126,d*2,M.coping)
  for(const sign of [-1,1]){
    const x=sign*(w+open)/2
    g.box(x,-.196,0,w-open,t+.221,d*2-.271,M.brick)
  }
  roof(batch,s,s.cover)
  if(g.level<0)return
  g.floor(-open,-d,open,d,t-.019,M.soffit)
  for(const i of [1,3]){
    const f=batch.facade(s,i)
    f.wall(-d+.116,-.224,d-.116,t,open-.02,M.brick,[0,0,d*1.37,1.586])
    f.wall(-d+.104,-.216,d-.104,.54,open-.034,M.dark,[0,0,d*1.55,.315])
    if(g.level<1)continue
    const start=i===1?-d+.276:d-1.457
    f.box(start+.591,.108,open-.096,1.192,t-.173,.098,red)
    for(const y of [.173,1.273,2.291,t-.253])f.box(start+.591,y,open-.129,1.202,.089,.11,wood)
    if(g.level===2){
      for(const x of [start+.041,start+1.147])f.box(x,.148,open-.162,.079,t-.245,.094,wood)
      for(const v of [.364,.666,.968]){
        f.wall(start+v-.025,1.174,start+v+.025,1.674,open-.213,M.bronze)
      }
    }
  }
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    beam(f,w,t+.541,d)
    for(const x of [-w,-open,open,w]){
      column(f,x,d,0,t+.11,.173,red)
      bracket(f,x,eave-.521,d-.13)
    }
    for(const side of [-1,1]){
      const x=(w+open)*side*.5,r=(w-open)*.5
      f.wall(x-r,-.122,x+r,t,d-.117,M.brick,[0,0,r,1.611])
      f.wall(x-r,-.129,x+r,.517,d-.106,M.dark,[0,0,r,.327])
      if(!outer)window(f,x,.615,d-.082,r-.358,2.281)
      else if(f.level>0)f.wall(x-.184,.746,x+.184,t-.179,d-.088,M.border,[0,0,1,5])
    }
    f.wall(-w,t+.028,w,eave-.141,d+.032,green)
    f.box(0,eave-.421,d+.033,w*2,.138,.46,red)
    if(!outer||i!==0){
      f.wall(-w+.051,t+.141,w-.051,eave-.446,d+.059,M.beam,[0,0,w*.54,1])
      continue
    }
    const tablet=letters.facade(s)
    f.box(0,t+.294,d+.348,3.606,.972,.167,wood)
    tablet.wall(-1.74,t+.348,1.74,t+1.212,d+.441,s.dapi?dapi:sign,[.004,-.621,.996,-.371])
    if(f.level<1)continue
    for(const x of [-1.241,1.241]){
      f.rod([x,t+1.236,d+.339],[x,eave-.387,d+.221],.039,wood,5)
      f.box(x,t+1.192,d+.457,.373,.087,.097,M.bronze)
    }
    f.box(0,t+.271,d+.422,3.677,.055,.142,ochre)
    f.box(0,t+1.248,d+.422,3.677,.081,.184,ochre)
  }
  if(g.level<1)return
  for(const z of [-1.786,0,1.786]){
    g.box(0,t-.189,z,2*open,.172,.219,wood)
    g.box(0,t-.216,z,.731,.034,.088,M.lamp)
  }
}

// The north range has high, screened windows to the public
// lane. Its doors and columned verandas face into the court.
export function streetWall(batch,letters,s){
  if(batch.level<1)return
  const {w,d,n}=s
  const g=batch.facade(s,2),v=d+.043
  g.wall(-w,.678,w,4.11,v,M.brick,[0,-1.655,w*.725,0])
  g.box(0,.591,v,w*2,.116,.139,M.coping)
  g.box(0,3.888,v,w*2,.118,.295,M.dark)
  for(let j=0;j<n;j++){
    const x=w*((2*j+1)/n-1)
    const r=w/n-.418
    g.wall(x-r,2.013,x+r,3.318,v+.021,green)
    g.wall(x-r+.089,2.116,x+r-.089,3.227,v+.038,lattice,[0,-1.341,r*1.893,0])
    g.box(x,1.971,v+.068,2*r+.287,.091,.216,M.coping)
    g.box(x,3.295,v+.068,2*r+.287,.088,.241,M.coping)
    if(g.level<2)continue
    for(const u of [x-r,x,x+r])g.box(u,2.031,v+.047,.068,1.27,.062,green)
    g.box(x,2.914,v+.053,r*2,.066,.065,green)
  }
  if(!s.dapi&&s.x< -550){
    const t=letters.facade(s,2),u=w-.897
    g.box(u,1.313,v+.039,1.244,.482,.079,ivory)
    t.wall(u-.587,1.34,u+.587,1.768,v+.087,sign,[.004,-.362,.996,-.007])
  }
}

// A single entrance bay in the long east elevation of the north court.
export function northEntry(batch,letters,s){
  if(batch.level<0)return
  const g=batch.facade(s),x=s.northEntry,d=s.d
  g.box(x,.071,d-.244,2.546,3.018,.556,green)
  for(const u of [x-1.274,x,x+1.274])g.box(u,.109,d+.057,.122,2.727,.125,wood)
  for(const side of [-1,1]){
    const a=x+side*.634
    g.wall(a-.47,.467,a+.47,2.239,d+.064,red)
    g.wall(a-.472,2.318,a+.472,2.728,d+.064,lattice,[0,0,1.639,.692])
    if(g.level===2)g.rod([x+side*.209,1.097,d+.065],[x+side*.209,1.497,d+.127],.034,M.bronze,5)
  }
  g.box(x,2.821,d+.165,2.972,.811,.187,wood)
  letters.facade(s).wall(x-1.436,2.869,x+1.436,3.582,d+.272,dapi,[.004,-.876,.996,-.634])
}

function tip(g,y){
  g.rod([0,y-.27,0],[0,y+.08,0],.316,M.bronze,8,.21)
  for(let i=0;i<3;i++){
    const low=y+.021+i*.193,r=.245-i*.044
    g.rod([0,low,0],[0,low+.124,0],r*.676,ochre,8,r)
    g.rod([0,low+.124,0],[0,low+.193,0],r,M.bronze,8,r*.557)
  }
  g.rod([0,y+.583,0],[0,y+1.049,0],.081,M.bronze,7,.009)
}

// The square footprint between the two gateways carries an open
// lookout with a timber gallery and four rising hips.
export function lookout(batch,s){
  const g=batch.facade(s)
  for(const [x,z] of s.posts)column(g,x,z,0,3.735,.196,red)
  g.box(0,3.275,0,6.07,.554,5.681,wood)
  roof(batch,s,{w:3.907,d:3.721,eave:3.994,rise:1.191,run:1.772,kick:.469})
  g.box(0,4.981,0,4.286,1.636,3.929,green)
  roof(batch,s,{w:2.965,d:2.965,eave:6.843,rise:1.667,run:2.962,kick:.48})
  tip(g,8.521)
  if(g.level<0)return
  g.floor(-3,-2.812,3,2.812,3.256,M.brocade,[0,0,2,2])
  for(let i=0;i<4;i++){
    const f=batch.facade(s,i),{w,d}=f.frame
    beam(f,w,3.583,d)
    if(f.level<1)continue
    for(const x of [-w,w])bracket(f,x,3.672,d)
    const v=i%2?2.168:1.987
    window(f,0,5.237,v,1.655,1.241)
    for(const x of [-1.766,0,1.766]){
      f.box(x,5.136,v+.138,.165,1.512,.132,red)
      bracket(f,x,6.486,v+.011,sage)
    }
    f.box(0,6.476,v+.114,4.239,.247,.216,wood)
    if(f.level<2||i)continue
    f.rod([0,3.271,0],[0,3.208,0],.493,wood,12)
    f.rod([0,3.218,0],[0,3.092,0],.421,M.lamp,12,.34)
    f.rod([0,3.117,0],[0,3.067,0],.424,wood,12,.313)
    for(let j=0;j<12;j++){
      const a=j*PI/6
      const x=cos(a),z=sin(a)
      f.rod([x*.437,3.236,z*.437],[x*.392,3.104,z*.392],.014,ochre,3,.014,false)
    }
  }
}
