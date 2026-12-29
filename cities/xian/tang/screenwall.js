import {paint} from '../heritage/finishes.js'
import {board} from './material.js'

const bronzed=paint(0x91684b,.571,0,.71)
const back=paint(0x32323b,.237,0,.261)
const mullion=paint(0x454448,.231,0,.451)
const frame=paint(0xc5aa86,.844,0,.722)
const led=paint(0x424557,0,9)
const sides=[-1,1]

// The screen wraps the front of the entrance with a short return at each
// end. All four surfaces share the same coordinates for the moving wave.
export function screenwall(g,h,p){
  const cuts=p.screen
  const mark={...board('suite',1.91,1),rgb:0xfff0d6}
  g.box(0,6.014,.317,6.121,5.211,.527,back)
  g.wall(-2.03,6.637,2.03,10.599,.587,mark)
  g.box(0,6.041,.596,6.1,.091,.073,bronzed)
  g.box(0,11.164,.596,6.1,.071,.073,frame)
  for(const s of sides){
    g.box(s*3.001,6.094,.596,.116,5.083,.073,bronzed)
    for(let i=1;i<cuts.length;i++){
      const [x,z,y]=cuts[i-1],[u,v,k]=cuts[i]
      const a=x*s,b=u*s
      const low=-.413
      h.quad(led,[a,low,z],[b,low,v],[b,k,v],[a,y,z],[a,low,b,low,b,k,a,y])
      g.quad(back,[a,y+.069,z],[b,k+.069,v],[b,k+.069,-.067],[a,y+.069,-.067])
      g.quad(bronzed,[a,y+.069,z],[b,k+.069,v],[b,k-.128,v],[a,y-.128,z])
      g.quad(mullion,[a,low,z],[b,low,v],[b,low-.179,v],[a,low-.179,z])
      if(i===1)g.quad(back,[a,low,z],[a,low,-.033],[a,y,-.033],[a,y,z])
      if(i===cuts.length-1)g.quad(back,[b,low,v],[b,low,-.033],[b,k,-.033],[b,k,v])
      if(g.level<1)continue
      const n=Math.round((u-x)/.926)
      for(let j=0;j<n;j++){
        const m=j/n,xx=a+(b-a)*m,zz=z+(v-z)*m
        g.box(xx,low,zz,.041,y+(k-y)*m-low,.073,mullion)
      }
      for(const f of [.03,.216,.916]){
        const q=k*f,r=y*f
        g.quad(mullion,[a,r,z+.013],[b,q,v+.013],[b,q+.039,v+.013],[a,r+.039,z+.013])
      }
    }
  }
}
