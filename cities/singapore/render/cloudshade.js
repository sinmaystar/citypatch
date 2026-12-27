import * as T from 'three'

// Tile the column density, not the shadow edges. The lower frequency
// layer carries the weather mass, smaller patches break up its outline.
export function cloudField(){
 let seed=889
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const size=256,field=new Float32Array(size*size)
 const smooth=t=>t*t*(3-2*t)
 for(const [n,weight] of [[4,.33],[8,.29],[16,.2],[32,.114],[64,.052],[128,.014]]){
  const lattice=Float32Array.from({length:n*n},random)
  for(let j=0;j<size;j++){
   const v=j*n/size,b=v|0,y=smooth(v-b)
   for(let i=0;i<size;i++){
    const u=i*n/size,a=u|0,x=smooth(u-a)
    const right=(a+1)%n,row=b*n,top=(b+1)%n*n
    field[j*size+i]+=weight*((lattice[row+a]*(1-x)+lattice[row+right]*x)*(1-y)+(lattice[top+a]*(1-x)+lattice[top+right]*x)*y)
   }
  }
 }
 const map=new T.DataTexture(Uint8Array.from(field,t=>Math.round(t*255)),size,size,T.RedFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
