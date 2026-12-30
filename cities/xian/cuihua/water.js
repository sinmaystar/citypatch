import basins from './lakes.json' with {type:'json'}

// Way 292818835 shares its last node with the Tianchi outline. The
// 4 m distance raster leaves a dry row at their join. Extend a narrow
// throat one grid cell into the lake along the surveyed stream axis.
export function tianchiInlet(x,z){
  const a=x-6323.5,b=z-31329.36,dx=7.78,dz=20.36
  const t=Math.max(-.19,Math.min(1,(a*dx+b*dz)/(dx*dx+dz*dz)))
  return Math.hypot(a-t*dx,b-t*dz)-3.74
}

// The coarse DEM samples the valley walls on both sides of
// each stream. Keep a single cross-stream elevation on the 16 m grid.
// The runs end on the existing pool datum and grade into the next reach.
export function bishanChannels(lakes,levels,cell){
  // The Taiyi enters Tianchi behind the island. Its first unclassified
  // row was climbing 17 m immediately under the shore walk. Grade only
  // the channel, up to the bend where the DEM again follows its bed.
  const tianchi=lakes.find(a=>a.name===basins.tianchi.name)?.y
  if(tianchi!=null)for(let x=6272;x<=6384;x+=16)for(let z=31328;z<=31392;z+=16){
    const i=cell(x,z)
    if(i)levels[i]=tianchi+Math.max(0,z-31344)*.358
  }
  const pool=lakes.find(a=>a.name===basins.bishan.name)?.y
  if(pool==null)return
  for(let x=5376;x<=5408;x+=16)for(let z=29744;z<=29808;z+=16){
    const i=cell(x,z)
    if(i)levels[i]=pool-Math.max(0,29792-z)*.304
  }
  // The upper stream turns west under the hairpin. A single grade
  // across its width keeps the outer bank from lifting one lane.
  for(let x=5056;x<=5216;x+=16)for(let z=30048;z<=30112;z+=16){
    const i=cell(x,z)
    if(i)levels[i]=pool+Math.min(64,5216-x)*.365+Math.max(0,5152-x)*.106
  }
}
