import {contains} from '../../../src/engine/survey/data.js'
import {edgeOf} from './bays.js'
import {BAY} from './atlas.js'
import {LAMP,PAINT} from './glass.js'

const {min,max,round}=Math

// The edge faces the public side of the ground-floor wall. Under a
// spanning floor, a shop's cornice would run straight into the soffit.
function returnWall(shell,edge,levels,detail,m,trim){
  const {w}=edge,{base,bottom,top}=levels
  const warm=m.old||m.south
  const wall=warm?0x968f88:0xaaa6a0,plinth=warm?0x696864:0x797a78
  const breadth=warm?2.12:2.85
  shell.panel(edge,0,w,bottom,top,0,warm?BAY.brick:BAY.plaster,wall,w/breadth,
    (top-base)/breadth,0,(bottom-base)/breadth)
  if(detail.level<0)return
  shell.panel(edge,0,w,bottom,base+.65,.024,BAY.stone,plinth,w/1.63,1,0,(bottom-base)/1.02)
  shell.band(edge,0,w,top-.284,top,-.012,.148,trim,true)
  if(!detail.close||w<1.14)return
  shell.band(edge,0,w,base+.596,base+.674,-.012,.072,0x575755,true)
  const n=max(1,round(w/5.7)),pitch=w/n
  for(let i=0;i<n;i++){
    const a=(i+.5)*pitch
    const span=min(.493,pitch*.23)
    shell.box(edge,a-span-.071,a+span+.071,top-.508,top-.326,.004,.162,0x434442)
    shell.panel(edge,a-span,a+span,top-.47,top-.365,.168,LAMP,warm?0xffd19a:0xf0f3f2)
    if(i&&pitch>3.3){
      const x=i*pitch
      shell.band(edge,x-.144,x+.144,bottom,top-.284,.0,.131,trim,true)
      shell.panel(edge,x-.15,x+.15,bottom,base+.717,.14,PAINT,plinth)
    }
  }
}

export function arcade(shell,data,f,m,base,detail,letters,color,trim,drawWall){
  const top=base+f.bot
  const levels={bottom:base-7,base,first:top,top,count:1,measured:true}
  for(const section of f.arcade){
    for(const ring of [section,...section.innerRings??[]]){
      const p=ring.pts
      let arc=0
      for(let j=0,i=p.length-2;j<p.length;i=j,j+=2){
        const edge=edgeOf(p,false,i,j)
        if(!edge)continue
        const {x,z,w,c,s}=edge
        edge.arc=arc
        arc+=w
        if(contains(f,x+c*w*.5-s*.36,z+s*w*.5+c*.36)){
          returnWall(shell,edge,levels,detail,m,trim)
        }else{
          drawWall(shell,data,edge,ring,m,levels,detail,letters,color,trim)
        }
      }
    }
  }
}
