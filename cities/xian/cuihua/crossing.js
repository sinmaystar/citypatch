// The water polygon wraps a low island (OSM inner ring 691019470).
// The shallow span in the view past the pavilion is not surveyed.
// Keep its bearing and leave an open navigation channel underneath.
export function crossing(area,y){
  const length=16
  const points=[[6390,31192,y],[6386,31196,y,0,0]]
  for(let i=1;i<=length;i++){
    const t=i/length
    points.push([6386-56*t,31196+56*t,y+2.14*4*t*(1-t),0])
  }
  const spans=area.path(points,2.72,'span',2)
  for(let i=1;i<=length;i++){
    const run=spans[i]
    run.offset=(i-.5)*run.w
    run.spill=[]
    for(const lamp of [3,7,11,15]){
      if(lamp!==i&&Math.abs(lamp-i-.5)<2)run.spill.push((lamp-i-.5)*run.w)
    }
    if(i%2===0)continue
    run.pier=true
    run.light=i%4===3
    for(const k of [-1,1]){
      area.block({...run,y:run.y-6.82},-run.w*.5,k*.91,.48,.48,6.48)
    }
  }
  area.path([[6330,31252,y],[6328,31254,y,0,2],[6312.9,31258.4,y],[6306,31257.2,y]],2.72,'stone')
}
