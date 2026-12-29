import {bamboo,northJetty} from './jetty.js'
import {starCourt} from './starscourt.js'
import {chamber} from './palace.js'
import {walkline} from './walks.js'
import {court} from './terraces.js'

const {PI,sin,cos}=Math
const sides=[-1,1]

function northGate(t){
  const x=2165.1875,z=4778.125,y=t.data.grade(x,z)+.094
  const angle=PI/2+.433
  const gate=chamber(t,x,z,17.82,11.57,y,15.28,'chunming',{
    storey:true,canopy:5.35,angle,margin:1.05,core:[14.56,6.217,6.33]
  })
  const pt=(a,v)=>t.point(gate,a,v)
  const walk=[pt(0,35.17),[...pt(0,5.785),y]]
  walkline(t,walk,6.39,{raised:false,spacing:5.43})
  walkline(t,[[...pt(0,-5.785),y],pt(0,-21.25),[2193,4805.89]],6.41,
    {raised:false,spacing:5.67})
  t.walk(pt(0,-5.57),pt(0,5.57),()=>y,5.57,'park')
  for(const s of sides){
    for(const k of [11.73,24.21]){
      const [u,v]=pt(s*4.32,k)
      const pole=t.add('standard',u,v,{angle,y:t.data.land(u,v)+.106})
      t.block(pole,0,0,.74,.81,6.48)
    }
    walkline(t,[pt(s*8.96,0),pt(s*17.18,0)],2.61,{raised:false,roof:true})
  }
  chamber(t,2174.875,4749.06,18.89,10.42,431.736,10.03,'',{
    angle,canopy:4.29,margin:.96,core:[15.16,6.58]
  })
  chamber(t,2181.87,4734.11,9.96,9.91,431.897,7.41,'',{
    angle,canopy:3.67,margin:.96,core:[6.44,6.42]
  })
  walkline(t,[[2151.83,4791.24],[2146.21,4803.28],[2122.22,4792.29],
    [2111.68,4811.52],[2134.31,4822.21]],5.19,{roof:true,raised:false,spacing:6.37})
  chamber(t,2146.13,4819.52,6.86,6.86,430.938,7.3,'',{
    angle,canopy:3.56,margin:.68
  })
  walkline(t,[[2169.07,4812.25],[2175.32,4796.87],[2179.54,4786.76],[2181.5,4773]],
    3.37,{raised:false,spacing:7.1})
}

function orchard(t){
  const plaza=court(t,2183.16,4856.17,29.25,27.45,
    [[2172.45,4844.75],[2172.45,4867.25],[2195.17,4844.75],[2195.17,4867.25]])
  court(t,2173.71,4873.69,17.54,7.65)
  const x=2184,z=4857,y=t.data.land(x,z)+.097
  const statue=t.add('sancai',x,z,{angle:1.344,y})
  t.block(statue,0,0,3.77,7.34,5.94)
  plaza([2186.17,4846.31],[2192.27,4866.17],5.87)
  plaza([2176.95,4866.13],[2177.13,4845.1],7.31)
  walkline(t,[[2193,4805.89],[2181.29,4824.88],[2180.59,4842.45]],4.07,
    {spacing:7.71,raised:false})
  walkline(t,[[2197.78,4858.71],[2209.26,4852.76],[2223.8,4847.15]],3.18,
    {raised:false,spacing:7.72})

  walkline(t,[[2187.03,4869.78],[2190.66,4880.61],[2197.91,4893.52]],3.34,
    {raised:false,spacing:7.2})
  walkline(t,[[2173.14,4842.45],[2160.1,4832.51],[2121.81,4832.51],[2121.81,4838.91]],
    3.17,{raised:false,spacing:7.18})
  let id=0
  for(const [x,z,n,step,rise] of [[2105,4841,6,0,6.57],[2111,4855,4,4.98,2.52],
    [2154,4838,3,5.65,3.51],[2141.1,4829,5,5.97,-.89],[2176.8,4812,4,-2.37,6.99],
    [2191,4836,4,5.55,-3.5],[2207,4846,3,6.7,-2.91],[2172.9,4878.61,3,5.16,1.72]]){
    for(let k=0;k<n;k++){
      const u=x+k*step+.376*sin(31*id),v=z+k*rise+.341*cos(74*id)
      const h=4.63+.52*sin(id*3.72)
      if(t.reserve(u,v,1.43))continue
      const tree=t.add('apricot',u,v,{y:t.data.land(u,v),h,angle:id*2.39})
      t.block(tree,0,0,.339,.31,2.49)
      t.plot(tree,3.86,3.86)
      id++
    }
  }
}

function wishingPool(t){
  const pool=430.263,b=427.17
  const level=430.361
  chamber(t,2149.94,4873.75,40.97,30.22,level,17.74,'apricot',{
    angle:-PI/2,core:[32.54,20.9,7.41],margin:2.03,storey:true,canopy:5.76
  })
  chamber(t,2121.69,4844.81,16.625,12.13,430.636,10.31,'',{
    canopy:4.69,core:[11.43,7.74,4.77],margin:1.03
  })
  walkline(t,[[2130,4845.81],[2135.63,4845.81],[2135.63,4853.25,level]],4.38,
    {raised:false,roof:true})
  chamber(t,2121.69,4873.75,16.625,11.76,level,10.84,'wish',{
    margin:1.61,canopy:4.34,base:b,guards:[[0,0],[2,0]]
  })
  chamber(t,2132.415,4873.75,4.83,8.88,level,0,'',{base:b,landing:true,guards:[[0,4.19],[2,0]]})
  walkline(t,[[2132.415,4878.19,level],[2132.415,4894.855,pool]],4.19,
    {roof:true,spacing:8.29})
  chamber(t,2109.18,4886.5025,8.49,16.705,pool,0,'',{
    base:b,landing:true,guards:[[1,0],[3,0],[2,4.19]]
  })
  const landing=chamber(t,2120,4897.11,30.13,4.51,pool,0,'',{
    base:b,landing:true,guards:[[1,0],[3,0],[0,20.56]]
  })
  landing.rails.push([2,-10.32,6.58,2.09])
  t.block(landing,1.87,-2.09,16.9,.171,1.12)
  chamber(t,2121.69,4903.95,16.625,10.2,pool,8.76,'',{
    margin:1.31,canopy:4.11,core:[12.43,5.67,4.46],base:b
  })
  walkline(t,[[2121.71,4909.05,pool],[2121.71,4918.19],[2115.73,4927.76]],4.18,
    {raised:false,spacing:6.97})
  walkline(t,[[2109.18,4878.15,pool],[2109.18,4873.75,level],[2113.377,4873.75,level]],
    4.19,{stone:true})
  t.walk([2137.7,4873.75],[2162.11,4873.75],()=>level,7.63,'park')
  t.walk([2128.12,4873.75],[2115.31,4873.75],()=>level,7.36,'park')
  t.walk([2109.32,4880.34],[2109.32,4893.33],()=>pool,7.49,'park')
  for(let i=0;i<14;i++){
    const x=2123.07+4.8*sin(i*2.386),z=4887.64+6.27*cos(i*1.815)
    t.add('floating',x,z,{angle:2.32*i,y:t.data.shore.level(x,z),r:.55+.25*cos(i*2.135),
      hue:i%3?2:0,lotus:true})
  }
}

export function northCourt(t){
  northGate(t)
  orchard(t)
  wishingPool(t)
  starCourt(t)
  bamboo(t)
  northJetty(t)
}
