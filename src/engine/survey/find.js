import {t as msg} from '../messages.js'
// Indexed OSM labels identify a feature, often the middle of a building.
// Return an actual arrival nearby. Never drop the walker inside a block,
// underwater or on a distant roof just to make an address searchable.
export function findArrival(space,name,x,z){
  const {west,east,north,south}=space.map.bounds
  if(!Number.isFinite(x+z)||x<west||x>east||z<north||z>south)return
  for(const distance of [0,2.3,4.5,7,10,14,20,28,38,50,65,86,112,145]){
    const count=distance?Math.min(48,8+Math.ceil(distance)):1
    let best,rank=Infinity
    for(let i=0;i<count;i++){
      const a=2*Math.PI*i/count
      const u=x+distance*Math.sin(a),v=z+distance*Math.cos(a)
      if(u<west||u>east||v<north||v>south)continue
      const base=space.land(u,v)
      const y=space.ground(u,v,base+.27)
      if(y<=space.map.water(u,v)+.25||space.move({x:u,y,z:v},0,0,.48,1.8,.18))continue
      const road=space.map.data?.road(u,v,18,true)
      const score=road?(road.f.type===20?-8:1)+road.d:20
      if(score<rank){
        rank=score
        best={name,x:u,y,z:v,yaw:-a,pitch:.09,label:distance?msg('atlas.near',{distance:Math.round(distance)}):msg('atlas.exact')}
      }
    }
    if(best)return best
  }
}

// OSM text is plain data. Normalise punctuation and whitespace
// for lookup. Keep the original label for the result and the HUD.
function key(s){
  return s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'')
}

// The map reads out latitude first. Also accept a GeoJSON order pair
// when only that order projects into the playable survey.
function coordinate(data,query){
  if(!data.project||!data.bounds)return
  const pair=query.normalize('NFKC').trim().match(/^([+-]?\d{1,3}(?:\.\d+)?)(?:\s*,\s*|\s+)([+-]?\d{1,3}(?:\.\d+)?)$/)
  if(!pair)return
  const {west,east,north,south}=data.bounds
  for(const [latitude,longitude] of [[+pair[1],+pair[2]],[+pair[2],+pair[1]]]){
    if(Math.abs(latitude)>90||Math.abs(longitude)>180)continue
    const {x,z}=data.project(longitude,latitude)
    if(x>=west&&x<=east&&z>=north&&z<=south)return {name:'WGS84 · '+latitude+', '+longitude,x,z}
  }
}
export function searchSurvey(data,query,p,limit=8){
  const point=coordinate(data,query)
  if(point&&limit>0)return [{...point,d:Math.hypot(p.x-point.x,p.z-point.z),group:0}]
  const needle=key(query)
  if(!needle)return []
  const results=[]
  for(const [name,[x,z]] of Object.entries(data.dest)){
    const s=key(name)
    const i=s.indexOf(needle)
    if(i<0)continue
    const d=Math.hypot(p.x-x,p.z-z)
    results.push({name,x,z,d,group:s===needle?0:i===0?1:2})
  }
  return results.sort((a,b)=>a.group-b.group||a.d-b.d).slice(0,limit)
}
