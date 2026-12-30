// At Bishan the coarse DEM samples the valley walls on both sides of
// each stream. Keep a single cross-stream elevation on the 16 m grid.
// The runs end on the existing pool datum and grade into the next reach.
export function bishanChannels(lakes,levels,cell){
  const pool=lakes.find(a=>a.name==='碧山湖')?.y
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
