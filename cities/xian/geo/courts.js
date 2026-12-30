import courts from './courts.json' with {type:'json'}

// Offsets share the first vertex of the unmodified v1 footprint. The same
// signed rings feed the roof triangulation, the inner walls and movement.
export function ringAt(origin,p,scale,owner){
  const pts=new Float32Array(p.length)
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  for(let i=0;i<p.length;i+=2){
    const x=pts[i]=origin[0]+p[i]*scale,z=pts[i+1]=origin[1]+p[i+1]*scale
    left=Math.min(x,left);right=Math.max(x,right)
    top=Math.min(z,top);bottom=Math.max(z,bottom)
  }
  return {pts,left,right,top,bottom,type:owner.type,bot:owner.bot}
}

export function innerCourts(data,reserved){
  for(const [i,,...holes] of courts){
    const building=data.buildings[i]
    if(reserved(building))continue
    building.innerRings=holes.map(p=>ringAt(building.pts,p,.125,building))
  }
}
