const sides=[-1,1]

// Main paths run down the street. Secondary paths link stalls with shops,
// carry people across the plaza and open up at the sides of the stage.
export function promenades(t){
  const height=(x,z)=>t.data.grade(x,z)+.135
  t.walk([1473.42,4915],[1473.13,4971],height,3.642)
  t.walk([1473.13,4971],[1474.12,5019],height,3.89)
  t.walk([1474.12,5019],[1475.66,5116],height,4.21)
  t.walk([1547.14,5120],[1547.77,4989],height,3.94)
  t.walk([1547.77,4989],[1547.29,4918],height,3.463)
  for(const z of [4946.35,4966.24,5003.4,5044,5085]){
    t.walk([1475.25,z],[1491.36,z-.913],height,3.51)
    t.walk([1546.83,z+.66],[1528.25,z-.482],height,3.717)
  }
}

export function audience(t,p){
  const {w,d}=p
  const ground=(x,z)=>t.data.grade(x,z)+.135
  const front=-d/2-(p.kind==='stage'?1.5:0)
  function line(a,b,spacing,open){
    const from=t.point(p,...a),to=t.point(p,...b)
    const y=ground((from[0]+to[0])/2,(from[1]+to[1])/2)
    t.paths.push({from,to,y,height:ground,spacing,kind:'qujiang',open,close:23})
  }
  for(const s of sides){
    const x=(w/2+1.536)*s
    line([x,front+.569],[x+s*.373,front+8.853],2.231,10)
    line([s*1.671,front-2.316],[x,front-1.212],1.718,16)
    line([x+s*.992,front-3.561],[s*2.236,front-4.332],2.071,17)
  }
  line([-8.112,front-6.793],[8.83,front-6.11],2.459,9)
}

// Two public paths, one on each bank of the service lane. Connecting the
// two through the vehicle lanes would send the audience across moving cars.
export function theatreVisitors(t,hall,height){
  const z=hall.d/2,w=hall.w/2
  const at=(u,v)=>t.point(hall,u,z+v)
  t.walk(at(-w-2,.961),at(w+2,1.083),height,2.92)
  t.walk(at(w-1,2.72),at(-w+.91,2.93),height,3.47)
  const near=hall.angle<0?1491.459:1528.74
  t.walk([near,hall.z-w-5.57],[near,hall.z+w+5.22],height,2.753)
  for(const s of sides){
    const from=at(s*.916,-7.769),to=at(s*.752,1.486)
    t.paths.push({from,to,y:height(...at(s*.868,-3.11)),height,
      kind:'qujiang',open:10,close:22,indoor:true,spacing:3.71})
  }
}
