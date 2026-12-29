import {chamber} from './palace.js'
import {court} from './terraces.js'
import {walkline} from './walks.js'

const {PI,sin}=Math

export function tieBoats(t,x,z,angle,scale=1){
  const p=t.add('skiff',x,z,{y:t.data.shore.level(x,z),w:8*scale,d:2.56*scale,angle,scale})
  t.block(p,0,0,p.w,p.d,2.36*scale)
  t.plot(p,p.w,p.d)
}

function moor(t,x,z,w){
  const y=430.39
  chamber(t,x,z,w,6.2,y,7.71,'dock',{
    margin:.752,canopy:3.86,base:426.3,guards:[[0,4.31],[1,0],[3,0]]
  })
  const pier=429.471
  walkline(t,[[x,z+3.1,y],[x,z+13.1,pier]],4.31,{step:3.4})
  chamber(t,x,z+15.1,12.51,4,pier,0,'',{
    landing:true,base:427.7,guards:[[0,0],[1,0],[2,4.31],[3,0]]
  })
}

export function northJetty(t){
  const x=2279.75,z=4866.81,y=430.57
  chamber(t,x,z,17.03,10.63,y,9.07,'',{
    angle:-.061,margin:1.08,core:[12.41,6.23,3.87],canopy:4.17
  })
  chamber(t,2279.18,4857.95,8.13,6.65,y,6.79,'',{
    angle:-.061,margin:.72,canopy:3.88
  })
  court(t,2279.47,4879.51,25.81,14.61,[
    [2268.62,4875.77],[2274.67,4884.85],[2285.98,4884.63],[2289.41,4878.35]
  ])
  moor(t,2254.06,4886.32,16.25)
  moor(t,2308.32,4882.94,13.91)
  tieBoats(t,2253.91,4905.34,.063)
  tieBoats(t,2248.27,4896.79,-1.61,.81)
  tieBoats(t,2308.08,4901.91,-.048)
  tieBoats(t,2314.34,4893.21,1.62,.76)

  const stands=[
    [2216.88,4872.16,.438],[2227.69,4872.66,.346],[2235.97,4875.69,.089],
    [2244.5,4875.78,-.048],[2252.25,4875.28,-.058],[2259.53,4872.62,-.062],
    [2267.53,4871.41,-.064],[2223.31,4882.31,PI+.434],[2232.19,4884.44,PI+.294],
    [2240.81,4885.31,PI-.035],[2302.25,4872.56,-.05],[2311.06,4871.44,-.314],
    [2318.06,4868.16,-.33],[2327.62,4863.59,-.457],[2334.53,4859.28,-.39],
    [2342.12,4852,.281],[2354.25,4852.69,.275],[2344.91,4862.81,PI-.471],
    [2321.81,4859.44,-.064],[2320.66,4880.75,PI-.061],[2326.94,4880.34,PI-.068]
  ]
  let idx=0
  const names=['silk','fan','seal','wine','craft','porcelain','jewels']
  for(const [u,v,a] of stands){
    const name=names[idx++%names.length]
    const stall=t.add('stall',u,v,{angle:a,name,garden:true,y:t.data.land(u,v)+.088})
    t.block(stall,0,0,5.71,3.24,4.03)
    t.plot(stall,7.28,4.93)
  }
  walkline(t,[[2208.63,4873.88],[2225,4878.1],[2236.57,4880.31],[2254.06,4880.15],
    [2264.71,4878.39],[2266.59,4878.39]],3.19,{raised:false,spacing:5.919})
  walkline(t,[[2254.06,4880.15],[2254.06,4883.22,430.39]],4.26,{raised:false})
  walkline(t,[[2292.4,4877.4],[2308.32,4877.36],[2322.14,4873.42],
    [2337.56,4865.85],[2344.36,4857.43]],3.33,{raised:false,spacing:5.747})
  walkline(t,[[2308.32,4877.36],[2308.32,4879.84,430.39]],4.21,{raised:false})
  t.walk([2273,4880],[2285,4880],(x,z)=>t.data.land(x,z)+.097,5.68,'park')
}

export function bamboo(t){
  chamber(t,2282.5,4785.94,9.75,7.37,431.373,8.11,'bamboo',{
    margin:.89,canopy:3.82
  })
  for(let i=0;i<3;i++){
    const z=4773.57+i*5.736
    const x=2293.29+1.33*sin(i*2.41)
    const p=t.add('bamboo',x,z,{angle:.76*i,y:t.data.land(x,z)})
    t.plot(p,4,3.61)
    t.block(p,0,0,2.69,2.53,4.8)
  }
}
