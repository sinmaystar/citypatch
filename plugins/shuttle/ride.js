const {min,max}=Math
export const rates=[1,3,6]

export function ease(t){
  const s=min(1,max(0,t))
  return s*s*(3-2*s)
}

function route(r,code,forward){
  let calls=forward?r.line.outward:r.line.inward
  if(calls.at(-1).code===code){
    forward=!forward
    calls=forward?r.line.outward:r.line.inward
  }
  const i=calls.findIndex(p=>p.code===code)
  if(i<0)throw new RangeError('Unknown platform')
  const current=calls[i]
  Object.assign(r,{calls,i,current,forward,next:calls[i+1],phase:'platform',
    second:current.at-11.2,queued:false,lens:false,pose:null,transfer:0,
    selected:i+1,seated:false,look:0,reset:true,passive:false,leave:false,jump:null,fade:0})
}

export function start(line,code,gate){
  const r={line,gate,rate:0,hidden:false,fade:0,metres:0,ride:0,cut:true}
  route(r,code,gate==='a')
  return r
}

export function direction(r){
  if(r.phase!=='platform'||r.queued)return false
  const before=r.forward
  if(r.line.outward[0].code===r.current.code||r.line.inward[0].code===r.current.code)return false
  route(r,r.current.code,!before)
  return true
}

export function viewpoint(r){
  if(r.phase!=='platform'||r.queued||!r.current.view)return false
  r.lens=!r.lens
  r.reset=true
  if(r.lens)r.second=r.current.view.second-1.26
  return true
}

export function board(r){
  if(r.phase!=='platform'||r.queued)return false
  const stop=r.current
  r.queued=true
  r.lens=false
  r.reset=true
  if(r.second<stop.at-2||r.second>stop.depart-4)r.second=stop.at-1.94
  return true
}

export function callAt(r){
  return r.second>=r.current.at&&r.second<=r.current.depart?r.current:null
}

export function cycle(r){
  if(r.phase==='platform'){
    r.gate=r.gate==='a'?'b':'a'
  }else if(r.phase==='riding'){
    r.rate=(r.rate+1)%rates.length
  }
}

export function select(r){
  if(r.phase!=='riding'||!r.next||r.jump)return
  r.selected=r.selected===r.calls.length-1?r.i+1:r.selected+1
}

export function advance(r,alight){
  if(r.phase!=='riding'||r.jump||r.leave)return
  const here=callAt(r)
  if(alight&&here&&r.second<here.depart-1.8){
    r.leave=true
    r.second=max(r.second,here.at+1.72)
    return
  }
  if(!r.next)return
  const target=r.calls[r.selected]
  const at=target.at-.81
  if(at<=r.second){
    r.leave=alight
    return
  }
  r.jump={at,alight,t:0,applied:false}
}

function crossing(r,phase){
  r.phase=phase
  r.transfer=0
  r.reset=true
  r.queued=r.lens=r.leave=r.seated=false
}

function travel(r,state,elapsed){
  if(r.phase==='platform'){
    const {current:q}=r
    const slow=r.lens&&r.second<q.view.second+1.01
    r.second+=elapsed*(slow?.286:1)
    if(r.queued&&r.second>=q.at+1.82)crossing(r,'boarding')
    if(!r.queued&&r.second>q.depart+19)r.passive=true
    return
  }
  if(r.phase!=='riding'){
    r.transfer=min(1,r.transfer+elapsed/1.74)
    if(r.transfer===1){
      if(r.phase==='boarding'){
        r.phase='riding'
        r.ride=0
        r.second=max(r.second,r.current.depart-3.39)
        r.reset=true
        state.start=true
      }else{
        state.alighted=r.current.code
        state.trip=r.ride
        const stamp=r.second
        const before=r.forward
        route(r,r.current.code,r.forward)
        if(r.forward===before)r.second=stamp
      }
    }
    return
  }
  const before=r.second
  const station=!!callAt(r)
  const speed=station?1:rates[r.rate]
  if(!r.jump)r.second+=elapsed*speed
  else{
    const j=r.jump
    j.t+=elapsed
    r.fade=ease((.42-Math.abs(j.t-.42))/.31)
    if(j.t>.38&&!j.applied){
      j.applied=true
      r.second=j.at
      r.leave=j.alight
      r.cut=true
    }
    if(j.t>=.84){r.fade=0;r.jump=null}
  }
  while(r.next&&r.second>=r.next.at){
    r.i++
    r.current=r.next
    r.next=r.calls[r.i+1]
    r.selected=max(r.selected,r.i+1)
    state.arrived=r.current.code
  }
  if(!r.next)r.leave=true
  if(r.leave&&r.second>=r.current.at+1.81&&r.second<r.current.depart-1.6){
    crossing(r,'alighting')
  }
  if(!r.jump&&before<r.current.depart-2.51&&r.second>=r.current.depart-2.51)state.warning=true
}

// The passenger advances a leg in seconds, the guideway supplies the
// actual distance and pose. An express jump cannot award the ride twice.
export function tick(r,dt){
  const event={}
  const previous=r.pose
  travel(r,event,dt)
  if(r.phase==='platform'&&r.passive&&!r.lens&&!r.queued){
    r.line.release()
    r.pose=null
    return event
  }
  r.passive=false
  const aboard=r.phase!=='platform'
  const open=r.queued&&r.second>=r.current.at-.14
  r.pose=r.line.follow(r.forward,r.second,aboard||open)
  if(aboard&&previous&&!event.start){
    const metres=max(0,r.pose.distance-previous.distance)
    r.ride+=metres
    r.metres+=metres
    event.metres=metres
  }
  return event
}
