import {northCourt} from './north.js'
import {westGarden} from './west.js'
import {court} from './terraces.js'
import {chamber,ziyun} from './palace.js'
import {walkline} from './walks.js'

const {PI}=Math

// The women's galleries wrap two sides of the little courtyard at Wangchun.
function ladiesCourt(t){
  const y=431.018
  court(t,2593,4924.25,86,43,[[2572.25,4919.77],[2607.85,4922.23]])
  const porch=court(t,2599.44,4955.98,44.89,20.37,[
    [2578.67,4948.2],[2590.44,4963.3],[2608.2,4963.3],[2620.35,4948.2]
  ])
  porch([2599.44,4946],[2599.44,4966],5.9)
  chamber(t,2615,4934,18.625,18.75,y,26.28,'wangchun',{
    reflect:true,tower:true,canopy:4.63,margin:2.34
  })
  chamber(t,2594,4908,49.75,22.75,y,13.8,'ladies',{
    reflect:true,core:[39.62,13.43,6.11],double:true
  })
  chamber(t,2586.88,4890.1,25.5,12.5,y,8.22,'',{
    core:[17.55,5.81],canopy:4.7
  })
  chamber(t,2559.36,4915,30.6,17.5,y,11.8,'',{
    angle:PI/2,core:[21.45,10.8,4.74]
  })
  chamber(t,2589,4933.25,27.5,10.4,y,8.25,'',{
    core:[19.37,4.47,4.96],canopy:4.3
  })
  chamber(t,2599.44,4949.5,16.625,3.56,430.875,5.95,'',{
    margin:.7,canopy:3.2
  })
  for(const s of [-1,1]){
    chamber(t,2599.44+s*15.47,4958.28,13.53,3.56,430.875,5.11,'',{
      angle:s*1.044,margin:.7,canopy:3.14
    })
  }
  t.walk([2572,4922],[2603.5,4922],()=>430.76,7.28,'park')
  t.walk([2615,4925.61],[2615,4942.11],()=>y,6,'park')
  court(t,2563.91,4951.25,18.24,11.21,[[2558.2,4947.35],[2571.23,4954.81]])
  const procession=t.add('mirror',2564,4950,{y:t.data.land(2564,4950)+.097})
  t.block(procession,0,0,6.38,3.53,4.16)
  court(t,2592,4975.66,14.41,11.67,[[2586.3,4972.2,true],[2597.86,4972.2,true]])
  const angle=.702,yard=430.715
  chamber(t,2592,4981,8.23,6.28,yard,0,'',{
    landing:true,angle,base:428.03,guards:[[0,0],[1,0],[3,0]]
  })
  const moon=t.add('mirror',2592,4981,{y:yard,moon:true,angle})
  for(const s of [-1,1])t.block(moon,s*2.16,0,1.85,.938,4.41)
  t.block(moon,0,0,2.48,.42,5.21,4.32)
  for(const [x,z] of [[2653,4954],[2715,4978]]){
    const column=t.add('mirror',x,z,{y:t.data.land(x,z)+.097,column:true})
    t.plot(column,2.67,2.65)
    t.block(column,0,0,1.21,1.21,3.81)
  }
}

function caixia(t){
  const flow=t.data.shore.level(2727,5125)
  const deck=flow+1.386
  const bridge={raised:true,roof:true,spacing:6.3}
  const width=2.74
  // The northern run follows the bank. At the Moon Path crossing a visitor
  // can enter between columns, and the rail only begins over open water.
  walkline(t,[
    [2622.12,4945.13],[2629.5,4945.7],[2637.5,4950],[2645,4957.8],
    [2650.76,4962.12],[2661,4967.9],[2672,4972],[2684,4978.4],[2696.3,4986.5],
    [2706,4993.7],[2714.5,5001.3],[2722.4,5009.6],[2729.1,5017.1],
    [2735.6,5027.9],[2738.86,5033.04]
  ],width,{roof:true,railing:false,spacing:6.5})
  walkline(t,[[2741.3,5035.25],[2729.625,5035.25,deck]],width,bridge)
  chamber(t,2725.625,5035.25,8,8,deck,9.34,'caixia',{
    double:true,reflect:true,base:flow-.5,margin:1.19,canopy:4.02,
    guards:[[0,3],[1,0],[2,0],[3,3]]
  })
  walkline(t,[
    [2725.625,5039.25,deck],[2725.625,5057.6,deck],[2733.6,5057.6,deck],
    [2736.5,5066,deck],[2738.6,5074,deck],[2740,5083,deck],[2740.4,5091.25,deck],
    [2740.14,5099.8,deck],[2739,5108.25,deck],[2737.2,5116,deck],
    [2734.75,5124.75,deck],[2731.25,5124.75,deck]
  ],width,bridge)
  chamber(t,2727.25,5124.75,8,8,deck,8.39,'jade',{
    reflect:true,base:flow-.5,margin:1.19,canopy:4.13,guards:[[0,3],[1,0],[2,0],[3,3]]
  })

  // Three landings share this jetty. The south branch rejoins the service
  // path around the narrow cove. The east branch leads back to the park.
  chamber(t,2727.25,5138.25,6,6,deck,.1,'',{
    base:flow-.5,guards:[[0,3],[1,0],[2,3],[3,3]],landing:true
  })
  walkline(t,[[2727.25,5128.75,deck],[2727.25,5135.25,deck]],2.88)
  walkline(t,[[2730.25,5138.25,deck],[2746.375,5136.375]],2.88,{spacing:8.5})
  walkline(t,[
    [2727.25,5141.25,deck],[2720.8,5145.88],[2712.125,5155.25],
    [2707.25,5158.875],[2693.875,5163.25],[2687.5,5167.5],
    [2683.5,5173.125],[2681.375,5182.375],[2682.5,5188.5],[2685.75,5194.625]
  ],2.88,{spacing:6.8})
}

export function furong(t){
  ziyun(t)
  ladiesCourt(t)
  islands(t)
  eastWing(t)
  caixia(t)
  westGarden(t)
  northCourt(t)
  paperLights(t)
}

function islands(t){
  const basin=t.data.shore.level(2471,5056)
  chamber(t,2471.375,5056.4375,11.69,6.28,basin+1.24,5.42,'',{
    angle:.314,canopy:3.23,margin:1.22,base:basin-.94,
    guards:[[0,2.4],[1,0],[2,0],[3,0]]
  })
  chamber(t,2328.65,5047.75,12.54,7.376,429.74,6.27,'',{
    angle:-.342,canopy:3.88,margin:1.21,base:basin-.84,
    guards:[[0,0],[2,0],[3,0]]
  })
  chamber(t,2286.81,5048.44,12.125,7.875,429.6,7.11,'',{
    core:[6.86,3.6,3.39],canopy:3.87,margin:1.29
  })
}

function eastWing(t){
  chamber(t,2316.58,5156.44,12.91,7.21,430.29,7.39,'',{
    angle:PI/2,margin:1.17,canopy:4.13,core:[7.24,2.85]
  })
  chamber(t,2493.12,5163.59,15.29,5.75,431.27,6.42,'',{
    angle:.161,margin:1.08,canopy:3.62
  })
  chamber(t,2470.63,5170.19,21.375,16.42,431.14,11.31,'',{
    angle:PI/2,core:[14.5,8.72,4.73],double:true,canopy:4.67
  })
  chamber(t,2496.62,5184.5,30.44,18.55,431.59,11.6,'',{
    angle:.139,core:[22.47,11.52],double:true,canopy:4.68
  })
  chamber(t,2503.81,5216.34,20.3,10.67,432.15,8.81,'',{
    angle:.655,core:[13.38,4.73],canopy:4.38
  })
  walkline(t,[[2475.14,5192.06],[2474.63,5198.71],[2508.25,5203.27]],3.65,
    {raised:false,roof:true,spacing:6.43})
}

function paperLights(t){
  const {shore}=t.data
  function lamp(x,z,r,hue,angle,options){
    if(shore.signed(x,z)>-r*1.44||t.reserve(x,z,r*1.3))return
    t.add('floating',x,z,{r,hue,angle,y:shore.level(x,z),...options})
  }
  for(const [u,v,count] of [[2737,5130,11],[2725,5102,14],[2707,5032,11],[2600,5009,9],[2346,5098,11],
    [2425,5107,13],[2482,4975,10],[2206,5008,11]]){
    for(let i=0;i<count;i++){
      const a=i*2.39,r=2.9*Math.sqrt(i+.68)
      const x=u+r*Math.cos(a),z=v+r*Math.sin(a)
      if(i%3)lamp(x,z,.568+.163*(i%4),i%6,a+.9)
      else lamp(x,z,.726+.188*(i%5),i%2?2:3,a,{lotus:true})
      for(let k=0;k<3;k++){
        lamp(x+1.7*Math.cos(a+k),z+1.7*Math.sin(a+k),.187+k*.054,k===0?1:5,0,{globe:true})
      }
    }
  }
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const x=2400.125+(i+.94)*12.4*s,z=5021.25+1.43*i*i
    t.add('fan',x,z,{angle:-.173*s*i,y:shore.level(x,z),phase:i})
  }
}
