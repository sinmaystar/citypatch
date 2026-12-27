import * as T from 'three'

// A single 128 mm repeat. Each pair of offset yarns passes over the next
// two threads, then under two. The alpha channel holds the slower, uneven
// dye variation shared with the leather, gloves and painted hardware.
let tile
export function twill(){
 if(tile)return tile
 const n=256,buf=new Uint8ClampedArray(n*n*4),height=new Float32Array(n*n)
 let seed=16254
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
 const index=(x,y)=>(x&255)+(y&255)*n
 const layers=[4,8,16,32,64].map(size=>{
   const field=Float32Array.from({length:size*size},rand)
   const f=(i,j)=>field[(i%size)+size*(j%size)]
   return (x,y)=>{
      x*=size/n;y*=size/n
      const i=x|0,j=y|0,u=x-i,v=y-j
      return (1-v)*(f(i,j)*(1-u)+f(i+1,j)*u)+v*(f(i,j+1)*(1-u)+f(i+1,j+1)*u)
   }
 })
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=index(x,y),warp=(x+layers[1](x,y)*.78)/4,weft=(y+layers[2](x,y)*.88)/4
    const thread=(Math.floor(warp)-Math.floor(weft))&2 ? warp:weft
    const nap=Math.abs(Math.sin(thread*Math.PI))
    const slub=layers[3](x,y)*.49+layers[4](x,y)*.57+rand()*.62
    height[i]=nap+slub*.65+layers[2](x,y)*.6
    buf[i*4+2]=128+100*(nap-.6)+slub*84
    buf[i*4+3]=128+layers[0](x,y)*64+layers[1](x,y)*59+layers[2](x,y)*57+slub*121
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=index(x,y)
    buf[4*i]=128+110*(height[index(x-1,y)]-height[index(x+1,y)])
    buf[4*i+1]=128+110*(height[index(x,y-1)]-height[index(x,y+1)])
 }
 tile=new T.DataTexture(new Uint8Array(buf.buffer),n,n)
 tile.wrapS=tile.wrapT=T.RepeatWrapping
 tile.minFilter=T.LinearMipmapLinearFilter
 tile.magFilter=T.LinearFilter
 tile.generateMipmaps=true
 tile.needsUpdate=true
 tile.name='Pilot • twill, nap and dye'
 return tile
}
