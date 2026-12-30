import {MathUtils,Vector3} from 'three'
import {tau} from '../../../src/engine/sampling.js'
import {fabricDepth} from '../../../src/models/people/tailoring.js'

const {sin,cos,abs}=Math
const {smoothstep:S}=MathUtils

function webbing({middle,surface},track,material,width){
  const path=track.map(point=>new Vector3(...point))
  const up=new Vector3(),side=new Vector3(),dir=new Vector3()
  surface(material,middle?4:8,path.length,(u,t,i,j)=>{
    if(i===0){
      dir.subVectors(path[j+1]??path[j],path[j-1]??path[j]).normalize()
      up.copy(path[j])
      up.y=Math.max(0,up.y-.397)
      side.crossVectors(up,dir).normalize()
      up.crossVectors(dir,side)
    }
    const a=tau*u,thick=.0029*cos(a)
    return [...path[j].clone().addScaledVector(up,thick).addScaledVector(side,width*sin(a)).toArray(),
      .659+.304*abs(cos(a))]
  })
}

export function satchel(b){
  const {set,loft,box,middle}=b
  set(0)
  const path=[[.025,.309,.149],[.074,.399,.129],[.094,.469,.103],[.113,.512,.061],
    [.111,.526,.013],[.104,.517,-.056],[.083,.484,-.103],[.053,.435,-.132],[.019,.39,-.151],
    [-.016,.348,-.147],[-.074,.274,-.127],[-.121,.225,-.102],[-.158,.191,-.059],
    [-.173,.17,-.018],[-.174,.141,.039],[-.159,.126,.092],[-.123,.129,.143]]
  webbing(b,path,10,.014)
  loft(10,[[.338,0],[.331,.068,.041],[.317,.113,.05],[.29,.121,.061],
    [.149,.123,.063],[.091,.119,.061],[.075,.104,.052],[.062,.088,.04],[.057,0]],-.059,0,.163,middle?11:21,.613)
  loft([10,.743,0xffffff],[[.201,0],[.194,.077,.027],[.175,.091,.032],[.128,.093,.033],
    [.107,.084,.029],[.092,0]],-.058,0,.218,middle?8:16,.611)
  box([10,1.33,0xffffff],-.054,.177,.251,.141,.005,.008,.008,0,.024)
}

export function camera(b,season,start){
  const {set,box,surface,ell,middle}=b
  set(0)
  const path=[[.062,.268,-.155],[.079,.293,-.135],[.099,.339,-.12],[.102,.361,-.12],
    [.105,.386,-.119],[.104,.404,-.118],[.101,.431,-.117],[.092,.46,-.111],
    [.081,.504,-.085],[.073,.527,-.057],[.068,.538,-.022],[.066,.536,.029],
    [.051,.54,.059],[.023,.535,.071]]
  const depth=season?fabricDepth(b,start):b.front
  const pad=season?.035:0
  const half=path.map(([x,y,z])=>{
    x+=pad*.28
    y+=pad*S(y,.416,.54)
    z+=pad*Math.tanh(27*z)
    if(z<0&&y>.283&&y<.5)z=Math.min(z,depth(x,y)-.014)
    return [x,y,z]
  })
  const loop=half.concat(half.slice().reverse().map(([x,y,z])=>[-x,y,z]))
  webbing(b,loop,[22,1,0x28282a],.0095)
  const housing=[22,1,0x303234],edge=[22,1,0x7d7d78],glass=[22,1,0x162a3b]
  const z=season?-.186:-.157
  box(housing,0,.235,z,.145,.085,.056)
  box(edge,0,.274,z,.143,.008,.057)
  box(housing,.046,.28,z,.029,.009,.024)
  const rows=[[.026,.04],[.058,.037],[.061,.037],[.065,.028],[.071,.027],[.071,0]]
  surface(housing,middle?8:18,rows.length,(u,t,i,j)=>{
    const [d,r]=rows[j]
    return [-r*sin(u*tau),.233+r*cos(u*tau),z-d,j===2?2.741:.581]
  })
  ell(glass,0,.233,z-.071,.024,.024,.004,12)
  if(middle)return
  ell([22,1,0x829fb3],.007,.239,z-.075,.006,.004,.001,8)
  box([22,1,0x111213],-.056,.231,z-.033,.037,.072,.017)
  box(edge,-.053,.28,z-.011,.021,.009,.019)
  box([22,1,0xb8b8b3],.056,.259,z-.029,.023,.009,.004)
}
