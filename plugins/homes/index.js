import {t as msg} from './messages.js'
// Switches belong to individual placements. Streaming a GLB back into view
// reads its current lamp state without mounting this plugin a second time.
export function create(ctx){
  const {places,save}=ctx
  const data=save.read()
  const state=(id,key)=>data[id]?.lights?.[key]===true
  function toggle(place,lamp){
    if(!ctx.available||places.inside()!==place||Math.hypot(lamp.x-ctx.player.x,lamp.z-ctx.player.z)>2.35)return
    const on=!state(place.id,lamp.id)
    const lights={...data[place.id]?.lights,[lamp.id]:on}
    data[place.id]={lights}
    places.light(place.id,lamp.id,on)
    ctx.sound('click')
    ctx.notify(save.write(data)?msg(on?'lamp.lit':'lamp.dark',{name:place.name}):msg('save.unavailable'))
  }
  function near(){
    if(!ctx.available)return
    const place=places.inside()
    if(!place)return
    const p=ctx.player
    let best=2.35,lamp
    for(const point of place.lamps){
      const d=Math.hypot(point.x-p.x,point.z-p.z)
      if(d<=best&&Math.abs(point.y-p.y-1.3)<1.9){lamp=point;best=d}
    }
    if(lamp)return {focus:lamp,text:msg(state(place.id,lamp.id)?'lamp.off':'lamp.on'),fn:()=>toggle(place,lamp)}
  }
  function restore(){
    for(const place of places.list)for(const lamp of place.lamps)places.light(place.id,lamp.id,state(place.id,lamp.id))
  }
  function describe(row){
    if(row.place&&places.list.find(p=>p.id===row.place)?.lamps.length)return {label:msg('map.lamp')}
  }
  restore()
  return {near,describe}
}
