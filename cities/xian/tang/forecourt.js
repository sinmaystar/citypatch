import {inletsite} from './inletsite.js'
import {chamber,stair} from './palace.js'
import {beacon,fringe,grove,lotuses,willows} from './shallows.js'
import {court} from './terraces.js'

const sides=[-1,1]

function apron(t,x){
  const toe=7020.813,crown=7042.76
  const y=t.data.shore.level(x,7014)+1.665
  const top=t.data.land(x,7047)+.198
  const d=10.88,w=47.61
  const p=chamber(t,x,toe-d*.5,w,d,y,0,'',{
    ashlar:true,landing:true,base:y-4.83,guards:[[0,14.28],[1,0],[2,0],[3,0]]
  })
  stair(t,x,toe,crown,14.19,top,{base:y,ashlar:true})
  chamber(t,x,(crown+7047.875)*.5,22.44,7047.875-crown,top,0,'',{
    ashlar:true,landing:true,base:top-1.94,guards:[[2,14.28]]
  })
  for(const s of sides){
    for(const u of [8.365,21.934]){
      const z=u>16?p.z-d*.5+1.688:toe-1.233
      const lamp=t.add('gardenLamp',x+u*s,z,{y})
      t.block(lamp,0,0,.472,.472,1.724)
    }
    beacon(t,x+s*10.23,7034.704)
    beacon(t,x+s*10.763,7027.117)
  }
  t.walk([x-19.517,p.z-1.122],[x+19.517,p.z-1.122],()=>y,7.96,'park')
  return p
}

function arcades(t){
  const sites=[
    [3385.531,7058.969,13.071,16.213,7.52],
    [3411.969,7072.219,29.979,18.342,10.91],
    [3491.563,7078.75,13.01,13.156,7.169],
    [3506.313,7077.813,13.01,13.156,6.918],
    [3522.813,7071.844,13.01,13.156,7.291],
    [3538.313,7070.75,13.01,13.156,6.973],
    [3555.188,7064.688,13.01,13.156,7.242]
  ]
  for(const [x,z,w,d,h] of sites){
    const west=w>18
    const front=z-d*.5,rear=z+d*.5
    const y=t.data.land(x,rear)+.233
    chamber(t,x,z,w,d,y,h,'',{
      ashlar:true,canopy:west?4.787:3.69,core:west?[21.28,10.031,6.071]:[6.66,6.588,3.178],
      margin:west?1.943:1.316,double:west,base:y-1.99
    })
    stair(t,x,front-(west?6.307:4.81),front,west?7.33:4.18,y,{ashlar:true})
    if(west||x>3516)t.walk([x,z-d*.42],[x,z+d*.42],()=>y,8.38,'park')
  }
}

function shade(t){
  const beds=[
    [3396.819,7074.21,6.861],[3404.441,7052.381,8.09],
    [3423.268,7058.683,7.422],[3425.768,7088.534,6.915],
    [3445.613,7051.631,5.743],[3480.81,7051.631,6.081],
    [3446.653,7103.038,6.218],[3479.77,7103.038,6.438],
    [3499.441,7066.761,6.261],[3513.639,7061.238,7.471],
    [3531.276,7060.726,6.273],[3546.061,7057.233,6.618],
    [3495.883,7090.23,7.634],[3544.419,7086.177,7.908]
  ]
  for(const [x,z,h] of beds){
    const y=t.data.land(x,z)+.097
    const p=t.add('courtseat',x,z,{y})
    t.block(p,0,0,3.053,3.053,.522)
    t.trees.push({x,z,y:y+.419,h,kind:h<6.5?'pine':'scholar'})
    for(const s of sides){
      t.trees.push({x:x+s*.531,z:z-.424,y:y+.42,h:.831,kind:'shrub'})
      t.trees.push({x:x+s*.521,z:z+.495,y:y+.42,h:.949,kind:'shrub'})
    }
  }
}

export function forecourt(t,x){
  apron(t,x)
  inletsite(t)
  const left=court(t,3394.921,7069.17,30.53,42.27,[
    [3396.6,7057.17],[3384.59,7077.63],[3401.61,7087.34]
  ])
  const right=court(t,3536.48,7071.563,52.332,39.42,[
    [3516.13,7086.234],[3528.84,7058.84],[3543.42,7083.34],[3559.45,7055.246]
  ])
  arcades(t)
  shade(t)
  left([3383.98,7084.211],[3406.47,7084.211],12.82)
  right([3512.21,7081.38],[3533.33,7081.38],10.34)
  right([3539.11,7055.371],[3512.22,7055.371],10.34)
  willows(t,[[3437.44,7019.617,8.721],[3418.65,7024.14,11.235],
    [3489.57,7024.95,10.41],[3501.09,7027.12,9.67],
    [3451.23,7030.72,8.164],[3478.13,7034.45,8.39]])
  fringe(t,[[3436,7018],[3427,7021],[3419,7022],[3407,7023],
    [3489,7023],[3497,7024],[3502,7026],[3511,7014]])
  lotuses(t,[[3434.21,7011.73,5.61,29],[3426.69,7016.51],[3493.91,7016.77,5.43,39]])
  grove(t,3417.73,7034.88,37.48,12.66,57)
  grove(t,3507.25,7042.89,29.81,19.66,49)
  grove(t,3540.12,7022.41,19.113,56.61,92)
}
