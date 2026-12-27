// All consumers, from the waiting prompt to the scenery, use the same slot.
export function phase(hour,{slots,duration}){
  for(const {hour:start} of slots){
    const elapsed=(hour-start)*3600
    if(hour>=start&&hour<start+duration/3600)return elapsed
  }
  return -1
}

function ease(value){
  const t=Math.max(0,Math.min(1,value))
  return t*t*(3-2*t)
}

export function sample(hour,show){
  const {duration,fadeIn=0,fadeOut=0,photoWindow}=show
  const elapsed=phase(hour,show),active=elapsed>=0
  const strength=active?(fadeIn?ease(elapsed/fadeIn):1)*(fadeOut?ease((duration-elapsed)/fadeOut):1):0
  const exposure=photoWindow?+(elapsed>=photoWindow[0]&&elapsed<=duration-photoWindow[1]):strength
  const next=show.slots.find(slot=>slot.hour>hour)
  const arrival=show.audienceLead&&next?ease((hour-next.hour)*3600/show.audienceLead+1):0
  return {active,elapsed,strength,exposure,duration,arrival}
}

export function preset({showtime,waits}){
  if(!showtime)return
  const {site,slot,offset}=showtime
  return waits.find(show=>show.site===site).slots[slot].hour+offset/3600
}
