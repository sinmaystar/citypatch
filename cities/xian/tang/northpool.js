import {beacon,fringe,grove,lotuses,willows} from './shallows.js'
import {court} from './terraces.js'
import {landing} from './landing.js'
import {walkline} from './walks.js'
import {stair,chamber} from './palace.js'

const {PI,cos,sin}=Math
const sides=[-1,1]
const height=(t,x,z)=>t.data.surface(x,z)+.084

// The unraised footpath crossing the pool follows two straight segments.
// At their meeting point the ramp flattens out and the parapet turns.
function crossing(t){
  const line=t.data.ways.find(f=>f.type===20&&f.pts.length===6&&
    f.pts[0]===3187.75&&f.pts[1]===6348&&f.pts[4]===3315.25&&f.pts[5]===6341.75)
  if(!line)return
  const points=[]
  const water=t.data.shore.level(3250.75,6355),peak=water+3.852
  for(const i of [0,2]){
    const x=line.pts[i],z=line.pts[i+1],a=line.pts[i+2],b=line.pts[i+3]
    // Stop the parapet short of the turning path at the east abutment.
    const u1=i===0?a:a-2.488,v1=i===0?b:b+.512
    const foot=i===0?height(t,x,z):height(t,u1,v1)
    for(let j=0;j<=(i===0?4:5);j++){
      const u=j/5,r=i===0?1-u:u
      points.push([x+u*(u1-x),z+u*(v1-z),peak+(foot-peak)*r*r])
    }
  }
  t.bridge=points
  const w=3.876
  walkline(t,points,w,{step:15,stone:true,postLight:true,spacing:9.628,arch:{water}})
  // Move the navigation trace onto the actual physical deck, removing
  // the old invisible ledge 75 cm above water under the open arches.
  line.civicY=(x,z)=>t.surface(x,z,Infinity,t.data.land(x,z))
  for(const [x,z,y] of points){
    const p={x,z,angle:0,y:water-2.53}
    const support=t.block(p,0,0,1.911,w+.794,y-p.y-.297)
    support.platform=true
  }
  for(const [x,z] of [[3180.31,6343.71],[3185.38,6350.823],[3309,6338.919],[3310.83,6346.212]])beacon(t,x,z)
}

function bends(t){
  const north=[3207,6497.875],south=[3212.625,6608.625]
  const first=height(t,...north),last=height(t,...south)
  walkline(t,[[3192.75,6505.75,height(t,3192.75,6505.75)],[3195.083,6504.467,first+.34],
    [...north,first]],2.277,{railing:false})
  walkline(t,[[3198.375,6608.5,height(t,3198.375,6608.5)],[...south,last]],2.277,{railing:false})
  for(const [x,z] of [[3197.29,6501.28],[3205.91,6501.11],[3210.86,6605.43],[3203.58,6611.77]])beacon(t,x,z)
}

// Seat the restaurant in its own courtyard north of the perimeter path.
// The two doorways and lateral openings line up with the dining aisles.
function changguan(t){
  const x=3452.625,z=6334.25
  const w=37.29,d=20.17,y=t.data.land(x,z)+1.236
  const cafe=court(t,3450.813,6335.463,56.318,50.218,[
    [3443.814,6351.865],[3460.716,6351.865],[3475.314,6332.277],
    [3444.219,6317.137],[3461.635,6317.115],[3427.619,6339.116]
  ])
  court(t,x,6364.11,8.71,7.068)
  for(const s of sides){
    const u=x+s*5.471,v=6358.415
    const p=t.add('courtseat',u,v,{y:t.data.land(u,v)+.097})
    t.block(p,0,0,3.053,3.053,.522)
    t.trees.push({x:u,z:v,h:5.517,kind:'pine',y:p.y+.424})
  }
  const p=t.add('changguan',x,z,{y,w,d,h:12.416,columns:[],walls:[],tables:[],
    ceiling:5.307,name:'changguan'})
  chamber(t,x,z,w,d,y,0,'',{ashlar:true,landing:true,base:y-2.99,
    guards:[[0,8.531],[1,0],[2,8.531],[3,0]]})
  t.roof(p,0,0,w,d,p.h,p.ceiling)
  stair(t,x,6350.29,z+d*.5,8.43,y,{ashlar:true})
  stair(t,x,6318.21,z-d*.5,8.43,y,{ashlar:true})
  const rx=16.277,rz=8.337
  for(let i=0;i<4;i++){
    const side={...p,angle:PI*.5*i}
    const r=i%2?6.213:14.461,v=i%2?14.461:6.213
    const gate=i%2?1.299:2.516
    p.walls.push({i,r,v,gate})
    for(const s of sides)t.block(side,s*(r+gate)*.5,v,r-gate,.29,p.ceiling)
    t.block(side,0,v,gate*2,.291,p.ceiling,3.77)
    const a=i%2?rz:rx,b=i%2?rx:rz
    const n=i%2?5:7
    for(let j=0;j<n;j++){
      const u=(2*j/n-1)*a
      t.block(side,u,b,.584,.584,p.ceiling)
      p.columns.push([cos(side.angle)*u-sin(side.angle)*b,sin(side.angle)*u+cos(side.angle)*b])
    }
  }
  p.colonnade={w:rx,d:rz}
  for(const s of sides)for(const sign of sides){
    for(const u of [4.981,10.795]){
      const a=s*u,b=sign*3.314
      p.tables.push([a,b,u<8])
      t.block(p,a,b,3.448,3.363,1.153)
    }
  }
  t.walk([x,z-8.89],[x,z+8.89],()=>y,10.346,'park')
  t.walk([x-12.819,z],[x+12.819,z],()=>y,10.67,'park')
  for(let j=0;j<4;j++){
    const a=3430.29+10.14*j,b=3436.787+9.427*j
    cafe([a,6355.328],[a+10.14,6355.328],8.671)
    cafe([b,6314.608],[b+9.427,6314.608],9.38)
  }
}

function wharf(t){
  const x=3354.063,z=6398.219,w=60.453,d=23.656
  const y=t.data.land(x,6392.25)+1.147
  chamber(t,x,z,w,d,y,0,'',{ashlar:true,landing:true,base:y-5.468,
    guards:[[0,0],[1,0],[2,7.038],[3,0]]})
  stair(t,x,6380.71,z-d*.5,6.961,y,{ashlar:true})
  for(const s of sides){
    chamber(t,x+s*16.028,z-.973,23.832,15.291,y+.019,8.669,'',{
      ashlar:true,base:y-.38,reflect:true,core:[14.31,7.645,4.218],canopy:4.409,margin:1.382
    })
    t.walk([x+s*16.028,z-7.886],[x+s*16.028,z+6.142],()=>y+.019,9,'park')
  }
  t.walk([x-27.221,z+8.935],[x+27.221,z+8.935],()=>y,9.576,'park')
  t.walk([x,z-9.826],[x,z+9.881],()=>y,10.412,'park')
}

export function northPool(t){
  crossing(t)
  bends(t)
  changguan(t)
  wharf(t)
  landing(t,3494.317,6435.176,30.782,6.431,[3537,6417.875],
    [[-12.505,.971,0],[-9.376,1.034,1],[-6.215,1.051,2],[-2.922,.974,1],
      [3.514,.971,1],[6.619,.991,0],[9.826,1.012,2],[12.931,1.016,1]])
  landscape(t)
}

function landscape(t){
  // The shore behind the angling spot is shaded. Leave the entire casting
  // lane including its waterline clear, with rushes only at the sides.
  fringe(t,[[3336,6139],[3345,6138],[3373,6147],[3382,6155],[3393,6166],[3402,6176],
    [3398,6260],[3381,6270],[3364,6277],[3337,6293],[3321,6305],[3304,6321],
    [3303,6336],[3308,6358],[3316,6380],[3326,6403],[3342,6415],[3354,6416],[3377,6423],
    [3394,6414],[3396,6399],[3424,6388],[3442,6388],[3460,6392],[3492,6392],
    [3186,6324],[3189,6338],[3197,6363],[3198,6376],[3198,6391],
    [3201,6469],[3204,6483],[3214,6511],[3222,6538],[3222,6567],[3228,6596]])
  lotuses(t,[[3336,6144],[3383,6162],[3351,6272,7.317,37],[3302,6356],
    [3431,6394,6.97,39],[3439,6393],[3454,6399],[3191,6329],[3208,6372],
    [3209,6476],[3224,6516],[3230,6547],[3230,6594]])
  willows(t,[[3344.116,6134.384,9.218],[3372.753,6140.594,8.497],[3380.065,6149.896,9.876],
    [3335.861,6299.971,8.906],[3309.673,6332.557,9.043],[3317.578,6365.815,10.155],
    [3399.52,6394.731,8.411],[3414.519,6385.917,8.123],
    [3187.067,6337.119,9.138],[3191.416,6358.221,10.148],[3195.439,6377.913,9.977],
    [3196.187,6453.23,9.7],[3201.513,6479.164,8.637],[3213.31,6522.462,8.384],
    [3215.617,6555.744,10.061],[3220.468,6601.319,10.228]])
  for(const [x,z] of [[3349.141,6131.129],[3370.475,6136.224],[3410.315,6375.492],
    [3425.433,6366.174],[3479.35,6365.127],[3538.116,6412.336]])beacon(t,x,z)
  for(const [x,z,a,b,n] of [[3374,6122,31,11,29],[3396,6161,18,31,24],
    [3362,6284,45,12,39],[3179,6364,14,49,32],[3417,6332,23,37,26],
    [3464,6301,24,9,19],[3487,6352,24,23,21],[3197,6482,10,53,29],
    [3211,6544,11,46,23],[3207,6617,9,36,21]])grove(t,x,z,a,b,n)
}
