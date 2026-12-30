import {contains,closest} from '../../../src/engine/survey/data.js'
import {gatePlans} from './gate-plans.js'
import {western,upperStoreys} from './west-plans.js'
import {equipment} from './decks.js'

// North-west bounds identify the survey ring, even on lots without names.
// Each frontage names an outward-facing edge and its tenancies, left to
// right from the pavement. Tall volume heights exclude the roof features.
const lots=[
  {west:-37.75,north:106.375,id:'annex',h:3.72,reverse:true,
    shops:{1:['bakery'],3:['drinks'],5:['tour']}},
  {west:-127.625,north:159.625,id:'exchange',h:25.64,
    shops:{9:['goods','gem'],14:['gold'],18:['crystal','jade','silk']},
    roofs:[['plant',-113,168,14,6,2.73]]},
  {west:-113.75,north:232.375,id:'express',h:22.95,
    shops:{19:['pastry','souvenir','tea'],21:['art','cotton'],23:['craft','drinks'],
      25:['gifts','porcelain'],27:['express','bakery'],28:['coffee']},
    roofs:[['pavilion',-98.04,238.55,9.03,9.03,11.5],['hip',-95.53,299,4.49,50,2.16]]},
  {west:-116.625,north:319.875,id:'arcade',h:19.8,
    shops:{4:['jade','camera','clothing','beauty']},
    roofs:[['hip',-107.84,338.04,16.43,35.74,3.96]]},
  {west:-171.375,north:379.875,id:'bank',h:23.47,
    shops:{21:['icbc']},roofs:[['hip',-118.8,404.2,30.1,46.38,4.88]]},
  {west:-36.25,north:387.125,id:'store',h:26.84,
    shops:{6:['gem','goods','silk','crystal','beauty'],17:['pastry'],
      18:['clothing','cotton','baihuo','beauty','gold','gifts','boc','drinks']},
    roofs:[['hip',-23.24,407.83,25.47,26.2,5.16],['plant',6,440,17,9,4.27]]},
  {west:-146.125,north:451.125,id:'fukang',h:24.5,
    shops:{6:['studio','art','souvenir','flavor','camera','cotton','crystal','coffee'],
      8:['silk','jade','gold','herb'],9:['clothing','beauty','drinks','bakery','tea']},
    roofs:[['hip',-111.64,466.92,30.44,31.1,5.17],['plant',-120,554,21,9,3.46]]},
  {west:-32.5,north:487.125,id:'securities',h:21.14,
    shops:{6:['postsec','gifts','drinks','salon','cotton']},
    roofs:[['plant',-21.2,517,9.76,16,3.69]]},
  {west:-39.5,north:552.125,id:'house',h:8.2,reverse:true,
    shops:{2:['soup','pastry']},roofs:[['hip',-33.37,558.55,12,11.54,2.68]]},
  {west:-23.625,north:538.625,id:'ccb',h:21.7,shops:{21:['ccb']},
    roofs:[['plant',5,583,18,9.32,2.71]]},
  {west:-39,north:576.125,id:'silk',h:12.32,reverse:true,
    shops:{4:['porcelain','silk','art'],5:['craft']},roofs:[['hip',-33,594,10.25,23,2.74]]},
  {west:-174.375,north:577.875,id:'zhongda',h:24.6,
    shops:{2:['beauty','zhongda','cafe']},roofs:[['plant',-135,598,29,14,3.13]]},
  {west:-161,north:628,id:'orange',h:21.35,
    shops:{1:['cotton','pastry','art','porcelain','clothing','jade','tea'],
      2:['camera','gifts','orange','bakery','crystal']},
    roofs:[['hip',-100.66,669.4,16.01,28.78,4.37],['plant',-131,668,16,8,3.27]]},
  {west:-32.75,north:622.625,id:'boshu',h:20.1,
    shops:{0:['crystalInn'],4:['salon','studio','drinks','herb'],
      14:['xianBank','art','cotton','tea','liangpi','crystalInn']},
    roofs:[['hip',-12.61,674.12,39.38,20.37,3.76],['plant',-10,641,12,9,2.67]]}
]
// At 1/8 m resolution adjacent northings are 8192 keys apart.
const key=(x,z)=>z*65536+x
const plans=new Map()
for(const lot of lots)plans.set(key(lot.west,lot.north),lot)
for(const lot of [...gatePlans,...western])plans.set(key(lot.west,lot.north),{...lot,outside:true})

export function claimsAvenue(f){
  return f.left>=-330&&f.left<250&&plans.has(key(f.left,f.top))
}

function installFace(data,site,i,shops){
  const p=site.f.pts,a=2*i,b=(a+2)%p.length
  const [l,r]=site.reverse?[b,a]:[a,b]
  const x=p[l],z=p[l+1],u=p[r],v=p[r+1]
  const w=Math.hypot(u-x,v-z)
  const dx=(z-v)/w,dz=(u-x)/w
  const lip=.536
  data.obstacle([x,z,u,v,u+dx*lip,v+dz*lip,x+dx*lip,z+dz*lip],site.y,Math.min(site.h,4.12))
  return shops.map((name,j)=>{
    const t=(j+.5)/shops.length
    const bottom=data.grade(x+(u-x)*t+dx,z+(v-z)*t+dz)+.08-site.y
    return {name,bottom}
  })
}

export function installAvenue(data){
  const tiles=new Map(),buildings=[]
  for(const f of data.buildings){
    if(!claimsAvenue(f))continue
    const lot=plans.get(key(f.left,f.top))
    const site={...lot,f,y:data.land(f.x,f.z)+.089,fronts:new Map()}
    const id=data.tile(f.x,f.z).id
    if(!tiles.has(id))tiles.set(id,[])
    tiles.get(id).push(site)
    buildings.push(f)
    data.obstacle(f.pts,site.y,site.h,site.base??0)
    upperStoreys(data,site)
    equipment(data,site)
    for(const [i,names] of Object.entries(lot.shops??{})){
      site.fronts.set(+i,installFace(data,site,+i,names))
    }
    for(const [kind,x,z,w,d,rise] of lot.roofs??[]){
      const a=w/2,b=d/2
      const roof=data.obstacle([x-a,z-b,x+a,z-b,x+a,z+b,x-a,z+b],site.y,site.h+rise,site.h)
      if(kind==='hip'){
        roof.roofY=(u,v)=>{
          const slope=Math.max(0,Math.min(a-Math.abs(u-x),b-Math.abs(v-z))/Math.min(a,b))
          return site.y+site.h+.25+rise*(.37*slope+.63*slope*slope)
        }
      }
    }
  }
  const west=Math.min(...buildings.map(f=>f.left)),east=Math.max(...buildings.map(f=>f.right))
  const north=Math.min(...buildings.map(f=>f.top)),south=Math.max(...buildings.map(f=>f.bottom))
  function reserve(x,z,r=0){
    const pad=r+1.3
    if(x<west-pad||x>east+pad||z<north-pad||z>south+pad)return false
    for(const f of buildings){
      if(x<f.left-pad||x>f.right+pad||z<f.top-pad||z>f.bottom+pad)continue
      if(contains(f,x,z)||closest(f,x,z,pad*pad,true))return true
    }
    return false
  }
  return {tiles,reserve}
}
