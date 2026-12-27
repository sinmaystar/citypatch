import * as T from 'three'
// A deterministic directional spectrum on a torus. The two independent
// pairs store derivatives, not normal-map colours. Filtering each band
// by its projected footprint keeps the glints from dancing at a distance.
let tile
export function windSpectrum(){
 if(tile)return tile
 const n=256,a=new Float32Array(n*n*4),pi=Math.PI
 let l=242794
 const rng=()=>((l=Math.imul(l,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<192;j++){
  const band=j%2,theta=(band?.952:1.755)+(rng()+rng()-1)*1.43
  const k=Math.exp((1.-rng()**1.438)*2.844+1.573)
  const sx=Math.round(k*Math.cos(theta)),sz=Math.round(k*Math.sin(theta))
  const w=Math.sqrt(sx*sx+sz*sz),phase=rng()*6.283185307
  const strength=(.7+.6*rng())*(.82+.25*Math.sin(j*7.289))/Math.sqrt(w)
  const dx=strength*sx/w,dz=strength*sz/w
  const s=Array.from({length:n},(_,i)=>Math.sin(i*pi*2/n+phase))
  for(let z=0;z<n;z++){
   let k=z*n*4+band*2,r=z*sz
   for(let x=0;x<n;x++,k+=4,r+=sx){
    const v=s[r&255]
    a[k]+=dx*v;a[k+1]+=dz*v
   }
  }
 }
 const texels=new Uint8Array(a.length)
 for(let b=0;b<4;b++){
  let v=0
  for(let i=b;i<a.length;i+=4)v+=a[i]*a[i]
  const gain=38*n/Math.sqrt(v)
  for(let i=b;i<a.length;i+=4)texels[i]=Math.max(0,Math.min(255,Math.round(128+a[i]*gain)))
 }
 const data=tile=new T.DataTexture(texels,n,n,T.RGBAFormat)
 data.wrapS=data.wrapT=T.RepeatWrapping
 data.generateMipmaps=true;data.magFilter=T.LinearFilter;data.minFilter=T.LinearMipmapLinearFilter
 data.anisotropy=4;data.needsUpdate=true
 return data
}

export const slopes=`
   vec2 slopes(vec2 p,float t,out float crest){
    vec4 big=texture2D(windField,p*.034+vec2(.031,-.018)*t)-.50196;
    vec2 warp=(big.xw+.43*big.yz)*.048;
    vec4 small=texture2D(windField,mat2(.167,.052,-.052,.167)*p+vec2(.027,-.055)*t+warp)-.50196;
    vec4 mid=texture2D(windField,mat2(-.086,.042,.042,.086)*p+vec2(-.014,-.062)*t+warp*.47)-.50196;
    vec4 cap=texture2D(windField,mat2(.618,-.454,.454,.618)*p+vec2(.075,.12)*t+warp)-.50196;
    crest=1.39*big.y+.62*mid.x+.73*big.w+.44*small.x-.18*cap.y;
    return ((big.xy*.58+big.zw*.32)+mat2(-.917,.41,.41,.917)*(mid.xy*.388+mid.zw*.251)
      +mat2(.952,.306,-.306,.952)*(small.xy*.381+small.zw*.269)
      +mat2(.806,-.592,.592,.806)*(cap.xy*.152+cap.zw*.137));
   }
`
