import {beacon,fringe,grove,lotuses,willows} from './shallows.js'
import {walkline} from './walks.js'
import {chamber} from './palace.js'

const {PI,cos,sin,abs,tan}=Math
const corner=tan(PI/8)
const faceWidth=r=>2*corner*r
const height=(t,x,z,lift=.094)=>t.data.surface(x,z)+lift

// The lakeside path crosses the eight trapezoids of the gallery once.
// Each bay carries a separate floor and a matching overhead shelter.
// Keeping the inner water open lets the lake continue under its piling.
function octagon(t){
  const x=3414.9375,z=6608.375,outer=16.375,inner=9.47
  const y=t.data.shore.level(x,z)+1.663
  const p=t.add('helang',x,z,{y,outer,inner,corner,h:10.83,w:outer*2,d:outer*2,
    name:'helang',reflect:true,canopy:4.41})
  t.plot(p,35.4,35.4)
  for(let i=0;i<8;i++){
    const angle=PI*i/4,c=cos(angle),s=sin(angle)
    const mid=(inner+outer)*.5
    const side={x:x-s*mid,y,z:z+c*mid,angle}
    const point=(w,d)=>[x+c*w-s*d,z+s*w+c*d]
    const edge=(r,sign)=>point(sign*r*corner,r)
    const ring=[...edge(inner,-1),...edge(inner,1),...edge(outer,1),...edge(outer,-1)]
    const floor=t.data.obstacle(ring,y,0)
    floor.platform=true
    t.shelter(t.data.obstacle(ring,y,10.83,p.canopy))
    t.plot(side,faceWidth(outer),outer-inner,(a,b)=>{
      const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
      return abs(u)<=v*corner+.00001?y:-Infinity
    })
    for(const r of [inner+.994,outer-.257]){
      const w=faceWidth(r)
      for(let j=0;j<3;j++){
        t.block(side,w*(j/3-.5),r-mid,.419,.419,p.canopy)
      }
    }
    const axis=(inner+outer)*.5
    t.walk(edge(axis,-1),edge(axis,1),()=>y,8.13,'park')
    for(const r of [outer-.14,inner+.14]){
      const w=faceWidth(r)
      if(i===6&&r>mid){
        const gap=4.16
        for(const sign of [-1,1])t.block(side,sign*(w+gap)*.25,r-mid,(w-gap)*.5,.23,1.168)
      }else t.block(side,0,r-mid,w,.237,1.168)
    }
  }
  return [x+outer,z,y]
}

// The east bridge is already built by the city's survey renderer. Its two
// landings have to meet the actual deck elevations rather than the ground
// below it. At the west end the island trail forks around the knoll.
function approach(t){
  const east=[3570,6619.875],west=[3533.875,6622]
  const up=height(t,...east,.046),down=height(t,...west,.046)
  walkline(t,[[3596.375,6625.875,height(t,3596.375,6625.875,.089)],
    [3583.75,6625,up+.296],[3573,6620.988,up],[...east,up]],2.486,{postLight:true})
  chamber(t,3532.25,6622,3.25,4.4,down,0,'',{landing:true,base:down-4.31})
  walkline(t,[[3532.25,6619.8,down],[3523.625,6612.5,down-1.014],
    [3513.75,6603.625,height(t,3513.75,6603.625)]],2.71,{postLight:true})
  walkline(t,[[3532.25,6624.2,down],[3529.436,6640.44,down-1.736],
    [3526.21,6653.75,height(t,3526.21,6653.75)]],2.71,{postLight:true})
}

function quay(t){
  const x=3506.6875,z=6719.875,y=t.data.shore.level(x,z)+1.778
  chamber(t,x,z,28.5,20.75,y,9.419,'',{
    reflect:true,base:y-3.17,margin:2.06,canopy:4.36,guards:[[0,0],[1,0],[2,3.9],[3,0]]
  })
  const start=height(t,3506.6875,6679.25)
  walkline(t,[[x,6679.25,start],[x,6680.54,start-.036]],3.615,{railing:false})
  walkline(t,[[x,6680.54,start-.036],[x,6691.5,start-.349],[x,z-10.375,y]],3.615,{spacing:9,postLight:true})
  t.walk([x,z-8.78],[x,z+8.78],()=>y,11,'park')
}

export function island(t){
  approach(t)
  const entry=octagon(t)
  const [x,z,y]=entry
  walkline(t,[entry,[x+2.5,z,y],[3439.625,6615.375,y+.053],
    [3446.125,6616.25,y+.107],[3452.625,6617.75,height(t,3452.625,6617.75,.11)]],
    3.699,{spacing:9,postLight:true})
  quay(t)
  fringe(t,[
    [3441,6632],[3442,6624,.81],[3444,6619,.76],[3445,6610,.89],
    [3441,6601],[3440,6597,.74],[3486,6689],[3501,6687,.72],
    [3511,6689,.94],[3519,6689],[3542,6636],[3542,6618,.93],
    [3538,6605],[3559,6606,.81],[3553,6626],[3559,6634,.96]
  ])
  lotuses(t,[
    [3410,6606,3.63,38,true],[3418,6604,4.53,41,true],[3417,6614,3.1,21,true],
    [3411,6613,2.81,19,true],[3432,6622],[3437,6605],[3438,6626],[3440,6612],
    [3497,6695],[3513,6692],[3547,6641],[3557,6610]
  ])
  willows(t,[[3447,6609,10.13],[3446,6630.96,9.37],[3446,6641],
    [3497,6686],[3513,6685,10.17],[3539,6632],[3536,6613,9.83],
    [3560,6611,9.59],[3559,6628,11.28]])
  grove(t,3470,6584,31,25,55)
  grove(t,3498,6629,41,36,121)
  grove(t,3505,6666,31,14,43)
  for(const [x,z] of [[3451,6614.1],[3450,6620.7],[3503,6681.2],[3510,6682.3],
    [3519,6605.5],[3526,6646.8],[3585,6622.4]])beacon(t,x,z)
}
