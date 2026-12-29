const first=-274,last=-112
export function onPromenade(x,z){
  return z>=first&&z<=last&&x>=-105&&x<=-82
}
export function walkLevel(data,x,z){
  return data.land(x,z)+.079
}

// Keep the surveyed walkway and its spur to exit B open. Recess all
// seats, trees and wayfinding into the strip nearest the service road.
export function northPromenade(data,trees){
  const plan={id:'promenade',x:-94,z:-198,y:0,angle:0,first,last,plots:[],signs:[],benches:[],level:(x,z)=>walkLevel(data,x,z)}
  function solid(x,z,w,d,h,base=0){
    const y=walkLevel(data,x,z),a=w/2,b=d/2
    data.obstacle([x-a,z-b,x+a,z-b,x+a,z+b,x-a,z+b],y-.03,h+.03,base)
    return {x,y,z}
  }
  for(let i=0;i<14;i++){
    const z=-267+i*11.24
    const x=-85.13+.16*Math.sin(i*3.34)
    const planter=i%4===1||i%4===2
    const p=planter?solid(x,z,2.26,4.94,.457):{x,y:walkLevel(data,x,z),z}
    plan.plots.push({...p,planter})
    trees.push({x,z,y:p.y+(planter?.34:0),kind:i<10?'scholar':'plane',h:10.17+1.45*Math.cos(i*3.72)+.52*Math.sin(i)})
    if(planter)for(const d of [-1.8,-1.1,1.02,1.76]){
      trees.push({x:x-.1,z:z+d,y:p.y+.374,kind:'shrub',h:.67+.18*Math.sin(i+d)})
    }
    if(i%4===2)plan.benches.push(solid(x-1.42,z,.55,2.39,.83))
  }
  for(const z of [-261.12,-211.6,-139.3]){
    const x=-87.37
    plan.signs.push(solid(x,z,.173,.173,3.96))
    solid(x,z,2.27,.224,3.94,2.68)
  }
  return plan
}
