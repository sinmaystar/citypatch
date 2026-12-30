// The top rows hold a little-endian slot number for each 256 m square.
// A slot has a one-cell border copied from its neighbours for filtering.
export function alluvium({meta,blocks}){
  const map=meta.alluvium
  if(!map)return null
  const {west,north,size}=meta
  const {step,tile,count,width,height}=map
  const span=tile+2,columns=width/span,tiles=size/(tile*step)
  const bytes=blocks.alluvium
  if(step!==16||tile!==16||!Number.isInteger(columns)||!Number.isInteger(tiles)||
    width<tiles||tiles+Math.ceil(count/columns)*span!==height||bytes?.length!==width*height*4){
    throw Error('Invalid alluvial grid')
  }
  const {floor,sin,cos}=Math
  function at(x,z){
    const i=floor((x-west)/step),j=floor((z-north)/step)
    const a=floor(i/tile),b=floor(j/tile)
    if(a<0||a>=tiles||b<0||b>=tiles)return -1
    const start=4*(a+b*width)
    const id=bytes[start]+256*bytes[start+1]-1
    if(id<0)return -1
    const u=id%columns*span+1+i%tile
    const v=tiles+floor(id/columns)*span+1+j%tile
    return 4*(u+v*width)
  }
  // Cell-centred bilinear sample, including the duplicated border between
  // two slots. Use the same footprint for the ground and the tree line.
  function sand(x,z){
    const k=at(x-step*.5,z-step*.5)
    if(k<0)return 0
    const a=(x-west)/step-.5,b=(z-north)/step-.5
    const u=a-floor(a),v=b-floor(b)
    const q=k+4*width
    const near=bytes[k+1]+(bytes[k+5]-bytes[k+1])*u
    const far=bytes[q+1]+(bytes[q+5]-bytes[q+1])*u
    return (near+(far-near)*v)/255
  }
  function hollow(x,z,distance){
    const strength=sand(x,z)
    if(strength<.01)return 0
    // Small swales within a bar. Let the existing waterline and its
    // collision slope meet the original surveyed elevation unchanged.
    const t=Math.min(1,Math.max(0,(distance-3)/16))
    const ridge=sin(.042*x+.078*z+.84*cos(.128*x))
    const fold=cos(.154*x-.067*z+.611*ridge)
    return strength*t*t*(3-2*t)*(.384+.248*ridge+.124*fold)
  }
  return {at,sand,hollow,width,height,bytes}
}
