// A route survives reordering and adding stops. Use landmark IDs rather than
// ordinals so reordering an itinerary cannot change a stamp's owner.
export function create(ctx){
  const {stops,save,t}=ctx
  let stamps=save.read()
  const seen=id=>stamps[id]===true
  const count=()=>stops.filter(stop=>seen(stop.id)).length
  const close=point=>Math.hypot(ctx.player.x-point.x,ctx.player.z-point.z)<2.25
  const total=()=>t('total',{count:count(),total:stops.length})
  function near(){
    if(!ctx.available)return
    const stop=stops.find(close)
    if(!stop||seen(stop.id))return
    return {text:t('stamp',{place:stop.name}),fn:()=>{
      if(!ctx.available||seen(stop.id)||!close(stop))return
      const next={...stamps,[stop.id]:true}
      const complete=count()+1===stops.length
      if(!save.award(complete?50:10,next)){
        ctx.notify(t('retry'))
        return
      }
      stamps=next
      ctx.sound('coin')
      ctx.notify(t(complete?'complete':'added',{count:count(),total:stops.length}))
    }}
  }
  function describe(entry){
    if(!entry.stop)return
    const stamped=seen(entry.stop)
    return {label:t(stamped?'stamped':'unstamped',{place:entry.label}),complete:stamped}
  }
  return {near,describe,summary:total,ambientStatus:total}
}
