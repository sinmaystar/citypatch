const {abs}=Math

export function overCrossing(f,part,a,b){
  const t=.5*(a+b),x=part.x+part.ux*t,z=part.z+part.uz*t
  return f.planks.some(q=>abs((x-q.x)*q.a+(z-q.z)*q.b)<=q.r&&
    abs((x-q.x)*q.b-(z-q.z)*q.a)<1.03)
}

// At a level crossing the rail heads sit nearly flush with the road.
// Leave two narrow black flangeways inside the 1435 mm running gauge.
export function levelDeck(k,at,part,f,a,b,level){
  if(!overCrossing(f,part,a,b))return false
  const deck=k.deck
  const strip=(r,s,h,colour)=>{
    deck.face(colour,at(a,r,h),at(b,r,h),at(b,s,h),at(a,s,h))
  }
  const lift=f.profile?.ramp?.04:.054
  strip(-1.55,1.55,lift,0x575552)
  if(level>0){
    strip(-.532,.532,lift+.009,0x6e6a61)
    for(const s of [-1,1]){
      strip(s*.568,s*.703,lift+.013,0x262523)
      strip(s*.683,s*.758,lift+.027,0x989996)
      strip(s*.81,s*1.503,lift+.009,0x696862)
    }
    if(level===2)for(let i=Math.ceil((part.offset+a)/.84)*.84-part.offset;i<b;i+=.84){
      deck.face(0x343331,at(i,-1.49,lift+.014),at(i+.021,-1.49,lift+.014),
        at(i+.021,1.49,lift+.014),at(i,1.49,lift+.014))
    }
  }
  return true
}
