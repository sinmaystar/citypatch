import {M,room} from '../mall/material.js'
import {frame} from '../zhonglou/architecture.js'
import {levels,street} from './decks.js'
import {ink,wood} from './surfaces.js'
import words from './lettering.json' with {type:'json'}

const {sin,cos,PI}=Math
const leaf=[room(0x476638),room(0x6c8747),room(0x829a61),room(0x274522)]
const timber=room(0xba8958,.15,8)
const base=room(0xe7dfd2,.17,2)

function planting(m,x,y,z,w){
  const h=y+.419
  m.box(x,y,z,w,.419,.91,base)
  m.box(x,h-.042,z,w+.032,.048,.941,M.champagne)
  m.floor(x-w/2+.041,z-.414,x+w/2-.041,z+.414,h+.012,M.board)
  for(let j=0;j<28;j++){
    const a=(j+x)*2.4,s=sin(a),c=cos(a)
    const t=.36-.061*(j%4)
    const u=x+s*t*.65,v=z+c*t*.74
    const rise=h+.237+.059*(j%6)
    const end=[u+s*.261,rise,v+c*.23]
    m.quad(leaf[j%4],[u,h,v],[u+s*.112-c*.063,rise-.094,v+c*.112+s*.063],
      end,[u+s*.113+c*.064,rise-.123,v+c*.111-s*.072])
  }
}

function seats(m,{x,y,z,w,d,pot}){
  m.box(x,y-.719,z,w,.647,d,base)
  m.box(x,y-.093,z,w+.008,.092,d+.021,timber)
  for(let i=0;i<4;i++){
    const u=x-w*.5+w*.25*i
    m.floor(u+.005,z-d*.5,u+w*.25-.005,z+d*.5,y+.004,wood)
  }
  const front=x+w*.5+.009
  m.quad(M.cove,[front,y-.132,z-d*.488],[front,y-.132,z+d*.488],
    [front,y-.106,z+d*.488],[front,y-.106,z-d*.488])
  if(pot)planting(m,x,y,pot,w-.143)
}

export function amphitheatre(batch,site){
  const m=frame(batch,0,0,0)
  for(const f of site.seating)seats(m,f)
  for(const {x,y,z,top} of site.supports){
    m.box(x,y,z,.794,top-y,.794,base)
    for(const [i,f] of levels.entries()){
      if(f<y||f>=top)continue
      const high=levels[i+1]-.483
      m.box(x,f,z,.837,.178,.837,M.steel)
      m.box(x,high-.219,z,1.072,.227,1.072,M.fascia)
      m.box(x,high-.258,z,.89,.041,.89,M.cove)
      if(f!==street||z>4768||x<1295||x>1380)continue
      m.box(x,f+1.187,z,.814,1.38,.816,M.board)
      ink(m,words.level[i],x,f+2.025,z+.413,.54,.328)
      ink(m,'exit',x,f+1.563,z+.413,.638,.114)
    }
  }
  const b=frame(batch,1264.241,street,4753.875,-PI/2)
  b.box(0,3.216,0,8.131,.739,.127,M.board)
  ink(b,'atrium',0,3.403,.071,3.519,.391)
  for(const u of [-3.4,3.4])b.box(u,3.934,0,.037,.841,.041,M.steel)
}
