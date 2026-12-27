// Reproduce the playable bridge's terrain, road alignment and forest for Cycles.
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../../map/data.js'
import {installHenderson} from '../../places/parks/henderson-grid.js'
const flora=fileURLToPath(new URL('../../places/plants/flora.js',import.meta.url))
const {outputFiles}=await build({stdin:{
  contents:read(flora,'utf8')+'\nexport {populate}',resolveDir:dirname(flora),sourcefile:flora},
  bundle:true,platform:'node',format:'esm',target:'es2022',write:false,loader:{'.png':'empty','.jpg':'empty','.webp':'empty','.gz':'empty'}})
const {populate}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const sg=new Singapore(gunzipSync(read('cities/singapore/survey.bin.gz')))
installHenderson(sg)
const X=-7410,Z=-116,R=364,step=4,N=R*2/step+1,heights=[],trees=[],roads=[]
for(let j=0;j<N;j++)for(let i=0;i<N;i++)heights.push(sg.land(X-R+i*step,Z-R+j*step)-30)
for(let x=Math.floor((X-R)/256)*256;x<X+R;x+=256)for(let z=Math.floor((Z-R)/256)*256;z<Z+R;z+=256){
  const tile=sg.tile(x+1,z+1)
  for(const o of populate(sg,tile).trees){
    const dx=o.x-X,dz=o.z-Z,d=Math.hypot(dx,dz)
    if(d>R||d>190&&Math.sin(o.a*5)>(d>260?-.65:.14))continue
    trees.push([dx,o.y-30,dz,o.model??o.k,o.a,o.s,o.yScale])
  }
}
for(const f of sg.ways){
  if(f.left>X+R||f.top>Z+R||f.right<X-R||f.bottom<Z-R||f.type>18||f.flags&3)continue
  const pts=f.pts
  let dist=0
  for(let i=2;i<pts.length;i+=2){
    const x=pts[i-2],z=pts[i-1],dx=pts[i]-x,dz=pts[i+1]-z,l=Math.hypot(dx,dz),q=Math.ceil(l/1.43)
    if(!q)continue
    const row=(s,r,h)=>{
      const a=x+dx*s+dz/l*r,b=z+dz*s-dx/l*r
      return [a-X,Z-b,sg.land(a,b)-30+h]
    }
    for(let j=0;j<q;j++){
      if(Math.hypot(x-X+dx*j/q,z-Z+dz*j/q)>R)continue
      const draw=(a,b,h,k)=>roads.push([k,row(j/q,a,h),row(j/q,b,h),row((j+1)/q,b,h),row((j+1)/q,a,h)])
      const w=f.h*.5
      for(let lane=0;lane<6;lane++)draw(-w+w*lane/3,-w+w*(lane+1)/3,.129,0)
      for(const side of [-1,1]){
         draw(w*side-.207,w*side+.207,.214,1)
         draw((w-.543)*side-.059,(w-.543)*side+.059,.232,3)
      }
      const n=Math.max(1,Math.round(f.h/3.47))
      if((dist+l*j/q)%6<2.66)for(let a=1;a<n;a++)draw(-w+f.h*a/n-.061,-w+f.h*a/n+.061,.233,2)
    }
    dist+=l
  }
}
const dir='test/output/sg-street/'
mkdirSync(dir,{recursive:true})
write(dir+'ridge-context.json',JSON.stringify({step,N,heights,trees,roads},(_,n)=>typeof n==='number'?Math.round(n*1000)/1000:n))
console.log(N,heights.length,trees.length,roads.length,[...new Set(trees.map(t=>t[3]))])
