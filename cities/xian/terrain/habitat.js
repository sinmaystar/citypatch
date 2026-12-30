// Covers in the regional survey share the numbering in geo/biomes.py.
// The palette represents diffuse surfaces in neutral daylight.
const green=[0,0x374b36,0x455736,0x57623e,0x566035,0x646b37,0x717444,0x817648,
  0x95794f,0xa07d52,0xb28961,0xb8a080,0x736f66,0x85837b,0x9a978f,0x776f67]

export function soilClass(data,x,z,code,zone){
  if(code===5||code===6||zone===10||zone===11||zone===13)return 0
  const k=data.region.biome(x,z)
  if(code===2||zone>0&&zone<=4){
    if(zone>=2&&zone<=4||data.neighbourhoods?.paved(x,z))return 0
    if(!k||k>=12||zone===9)return zone===9&&k<12?k:0
    if(zone!==0||k===11)return k<4?k:0
    // On unclassified mixed land a single light cell can just as easily
    // be a concrete yard. Follow contiguous vegetation and stubble.
    const step=data.region.meta.biomes.step
    const green=v=>v>0&&v<10&&v!==7?1:0
    const {biome}=data.region
    const neighbours=green(biome(x-step,z))+green(biome(x+step,z))+
      green(biome(x,z-step))+green(biome(x,z+step))
    return neighbours>=(k<5?1:2)?k:0
  }
  if(zone===5||zone===6||zone===12)return k<=5?k:0
  if(code===3||zone===7)return k<4||k===15?k:2
  if(zone===8)return k>0&&k<5?k:4
  if(zone===9)return k===0||k>=11?8:k
  return k
}

export const dye=k=>green[k]

// A distant slope receives the darks of the canopy rather than the
// lighter mulch that is visible beneath the trees at ground level.
const distant=[0,0x2e4538,0x39503a,0x475e43,0x546544,0x5f6d41,0x707b4f,0x807f55,
  0x93896a,0x9e886a,0xa48b6a,0xaa9985,0x706f69,0x8b8984,0xa7a6a2,0x716a61]

export function basin({meta,blocks}){
  const start=(meta.size/meta.biomes.step)**2/2
  const side=meta.backdrop.size/meta.biomes.backdrop
  const pixels=new Uint8Array(side*side*4)
  for(let i=0;i<side*side;i++){
    const value=blocks.biomes[start+(i>>1)]>>(4*(i&1))&15
    const tint=distant[value]
    pixels[4*i]=tint>>>16
    pixels[4*i+1]=tint>>>8
    pixels[4*i+2]=tint
    pixels[4*i+3]=value?255:0
  }
  return pixels
}
