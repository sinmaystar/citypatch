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
  const seam=[10,.521,0xffffff],pull=[10,3.42,0xffe3a1]
  box(seam,-.057,.171,.249,.146,.008,.005)
  box(pull,-.006,.169,.252,.014,.013,.008)
  box([10,1.337,0xffffff],-.003,.153,.255,.012,.037,.005,.095)
  box([10,1.457,0xffffff],-.067,.262,.227,.061,.023,.007)
  if(!middle){
    box(seam,-.067,.261,.231,.052,.014,.003)
    box(pull,-.067,.261,.233,.027,.004,.003)
    box([10,1.621,0xffffff],-.057,.17,.252,.133,.002,.004)
    for(const side of [-1,1]){
      box(pull,-.067+.022*side,.262,.233,.003,.004,.003)
      box(seam,-.057+.078*side,.14,.239,.003,.048,.007)
    }
  }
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

const bronze=[22,1,0xab8156]

// Each loop passes through the curl of the palm, then opens back out
// to the two holes on one panel. Keep its anchor on the bag joint.
function handles({rod,middle},office){
  for(const side of office?[0]:[-1,1]){
    const x=office?.016:.011+side*.004
    const r=office?.008:.004
    rod(6,[x,-.012,-.044],[x,-.012,.044],r,r,6)
    for(const end of [-1,1]){
      const a=[x,-.012,.044*end]
      const b=[office?.013:.028*side,-.034,(office?.068:.058)*end]
      const c=[.048*side,office?-.151:-.138,.071*end]
      rod(6,a,b,r,r,5)
      rod(6,b,c,r,r,5)
      if(!middle&&!office){
        rod([22,1,0x866039],[.046*side,-.138,c[2]],[.053*side,-.138,c[2]],.007,.007,8)
      }
    }
  }
}

function briefcase({middle,box,loft}){
  const welt=[6,.527,0xffffff]
  loft(6,[[-.143,0],[-.147,.034,.117],[-.165,.047,.137],[-.339,.061,.142],
    [-.367,.061,.14],[-.378,.057,.137],[-.38,0]],0,0,0,middle?21:24,.246)
  box(welt,0,-.148,0,.012,.009,.227)
  box([6,1.18,0xffffff],-.056,-.235,0,.022,.139,.264)
  box(welt,-.068,-.297,0,.004,.006,.258)
  box(bronze,-.071,-.299,0,.006,.024,.044)
  if(middle)return
  box(6,-.074,-.3,0,.006,.012,.032)
  for(const side of [-1,1]){
    for(const end of [-1,1])box(bronze,side*.014,-.159,.071*end,.007,.012,.024)
    box(welt,-.068,-.235,.123*side,.002,.128,.003)
    box(6,-.069,-.193,.064*side,.006,.066,.019)
    box(bronze,-.072,-.181,.064*side,.003,.012,.023)
  }
}

function giftBag({surface,middle}){
  // The end gussets open towards the flat base. A turned rim connects
  // to the dark interior so the pavement cannot show through the mouth.
  const rows=[[-.212,0,0,0,.15],[-.21,.044,.107,.026,.193],[-.124,.039,.115,.044,.521],
    [-.116,.043,.122,.047,1.21],[-.127,.047,.124,.046,1],
    ...(middle?[]:[[-.143,.049,.124,.042,.923],[-.306,.063,.131,.013,1]]),
    [-.352,.064,.13,.003,.913],[-.373,.062,.128,0,.815],[-.374,0,0,0,.515]]
  const stations=middle?[[0,1],[.921,1],[1,.918],[1,-.918],[.921,-1]]:
    [[0,1],[.944,1],[.997,.976],[1,.527],[1,-.527],[.997,-.976],[.944,-1]]
  surface(7,stations.length*2,rows.length,(u,t,i,j)=>{
    const [y,w,d,p,light]=rows[j]
    const [a,b]=stations[i%stations.length]
    const side=i<stations.length?1:-1
    const gather=w*(.951+.049*abs(b))*a
    const gusset=d*b-p*(1-a)
    const rise=p*(1-a)*.207
    return [side*gather,y+rise,side*gusset,light*(a?.984:.553)]
  })
}

export function carry(b,style){
  b.set(12)
  handles(b,style===3)
  if(style===3)briefcase(b)
  else giftBag(b)
}
