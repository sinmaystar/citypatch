import {walkline} from './walks.js'
import {chamber} from './palace.js'
import {court} from './terraces.js'

// The survey marks the bend at 2200.625, 5173.5. Infer the other turns
// from the shore and low islands. Leave an opening on the first island.
export function nineBends(t){
  const x=2200.625,z=5173.5
  const start=[2097.12,5143.55],width=3.47
  const turn=[2177,5157.15]
  const first=[
    [...start,t.data.land(...start)+.105],[2108.1,5143.55],[2115.8,5135.85],
    [2130.1,5135.85],[2140.6,5146.35],[2155.4,5146.35],[2166.2,5157.15],
    [...turn,t.data.land(...turn)+.105]
  ]
  walkline(t,first,width,{lift:1.678,spacing:6.68})
  walkline(t,[[2091.48,5143.55],start],width,{raised:false})
  walkline(t,[turn,[2187.75,5167.91],[2195.03,5167.91],[x,z]],
    width,{raised:false,spacing:7.67})
  court(t,2189.21,5166.55,22,11.6,[[2180.46,5170.29],[2198.47,5162.9]])
  const s=[2239.62,5194]
  walkline(t,[[x,z,t.data.land(x,z)+.116],[2211.13,5184.01],[2226.53,5184.01],
    [2236.52,5194],[...s,t.data.land(...s)+.113]],width,{lift:1.851,spacing:7.83})
  const visit=court(t,2240.62,5193,12.22,17.16,[
    [2245.6,5193,true],[2235.57,5199]
  ],1.21)
  chamber(t,2241,5187,9.53,8.27,430.643,7.51,'fish',{
    canopy:3.59,margin:.94,base:428.21
  })
  chamber(t,2241,5179.8125,7.38,6.11,430.643,0,'',{
    landing:true,base:427.71,guards:[[1,0],[2,0],[3,0]]
  })
  for(const x of [2237.87,2244.13]){
    const lamp=t.add('gardenLamp',x,5177.31,{y:430.643})
    t.block(lamp,0,0,.52,.52,1.7)
  }
  visit([2241,5191.21],[2241,5199.32],7.29)
  const bank=[2241,5229]
  walkline(t,[[2241,5199.32,t.data.land(2241,5199.32)+.092],[2241,5210.2,430.913],
    [2241,5217.51,431.13],[...bank,t.data.land(...bank)+.106]],3.21,
  {spacing:7.32,stone:true})
  walkline(t,[bank,[2236.37,5242.39],[2240.5,5256.7],[2247.06,5275.42],
    [2247.3,5295.08],[2250.85,5297.25]],3.07,{raised:false,spacing:7.45})
  for(const [x,z] of [[2126,5148],[2148,5138],[2160,5132],[2163,5167],
    [2235,5173],[2247,5172],[2219,5176],[2224,5180],[2231,5183],[2248,5199],[2233,5211]]){
    for(let i=0;i<9;i++){
      const a=i*2.741+z,r=1.9*Math.sqrt(i+.64)
      const u=x+r*Math.sin(a),v=z+r*Math.cos(a)
      if(t.data.shore.signed(u,v)>-.98||t.reserve(u,v,.98))continue
      const y=t.data.shore.level(u,v)
      if(i===6||i===3)t.add('floating',u,v,{angle:a,r:.47+.06*i,y,hue:i===6?0:2,lotus:true})
      else t.add('pad',u,v,{angle:a,r:.41+.112*(i%4),y,blossom:i%3===1})
    }
  }
}
