// Open bays beneath the roof beam on the two northern Xiejiacun towers.
// The long screens bridge the stair recess. Their middle panels straddle the lift shafts.
export function installScreen(data,f,mid,crest){
  const pieces=f.roofScreen=[]
  const y=data.base(f)
  function panel(a,b,c,d,lo,hi){
    pieces.push(data.obstacle([a,c,b,c,b,d,a,d],y,hi,lo))
  }
  const west=f.left+.86,east=f.right-.86,north=f.top+.9,south=f.bottom-.9
  const depth=.58,sill=f.h+1.06,soffit=crest-1.79
  for(const x of [west,east-depth]){
    const face=(a,b,lo,hi)=>panel(x,x+depth,a,b,lo,hi)
    face(north,south,soffit,crest)
    face(mid-4.95,mid+4.95,f.h,soffit)
    for(const [a,b] of [[north,mid-4.95],[mid+4.95,south]]){
      face(a,b,f.h,sill)
      for(let j=1;j<3;j++){
        const t=a+j*(b-a)/3
        face(t-.66,t+.66,sill,soffit)
      }
    }
  }
  for(const z of [north,south-depth]){
    panel(west+depth,east-depth,z,z+depth,f.h,crest)
    for(const x of [west,east-depth])panel(x,x+depth,z,z+depth,sill,soffit)
  }
}
