// A woven mark every centimetre, measured along the hoop's long diameter.
// The pocket sags below the opening so these are useful size cues. Length
// in the log is measured on the animal in free water, not from its pose.
import * as T from 'three'
const geometry=new Map()
const marks=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717']
let scale
function weave(){
 if(scale)return scale
 const W=2440,H=68,data=new Uint8Array(4*W*H)
 const linen=[177,172,139],slate=[24,48,51],wax=[152,63,37]
 const pixel=(x,y,c)=>{
   const offset=(x+W*(H-1-y))*4
   const l=.974+.024*Math.sin(x*.39+Math.floor(y/3)*2.9)+.099*Math.sin(1.7*(x+y))
   for(let k=0;k<3;k++)data[offset+k]=Math.round(c[k]*l)
   data[offset+3]=255
 }
 for(let x=0;x<W;x++)for(let y=0;y<H;y++){
    const i=Math.round((x-20)/20),n=Math.abs(x-20-20*i)
    const ink=i%10===0?wax:slate
    const tick=i%10===0?31:i%5===0?22:13
    const black=y<4||y>=63||y>=57&&y<60&&x%16<10
    pixel(x,y,black?slate:y<tick&&n<(i%10===0?4:2)?ink:linen)
 }
 for(let v=0;v<=110;v+=10){
    const txt=String(v)
    for(let i=0;i<txt.length;i++){
       const bytes=marks[+txt[i]]
       for(let y=0;y<5;y++)for(let j=0;j<3;j++)if((+bytes[y]>>(2-j))&1){
          for(let u=0;u<4;u++)for(let k=0;k<4;k++)pixel(v*20+26+16*i+j*4+u,32+y*4+k,slate)
       }
    }
 }
 scale=new T.DataTexture(data,W,H)
 scale.colorSpace=T.SRGBColorSpace
 scale.generateMipmaps=true;scale.anisotropy=4
 scale.magFilter=T.LinearFilter;scale.minFilter=T.LinearMipmapLinearFilter
 scale.needsUpdate=true
 return scale
}
function strip(R){
 if(geometry.has(R))return geometry.get(R)
 const p=[],uv=[],indices=[]
 const steps=240,width=.031/R
 const span=R<.5?.60:1.10
 for(let i=0;i<=steps;i++)for(let j=0;j<=4;j++){
    const s=(span+.045)*i/steps,u=(s-span*.5-.020)/R,v=-.373+width*(j*.25-.5)
    const r=(u*u+v*v)/.988**2
    const h=.126*r+.055*r*r+.191*r*r*r
    // A doubled hem and a small amount of slack between stitches.
    const seam=.00168*Math.cos(70.7*u)*Math.cos(8.08*v)+.003*Math.sin(Math.PI*j/4)
    p.push(.977*u-.213*v,h+.0104+seam,.213*u+.977*v)
    uv.push(s/1.22,1-j*.25)
    if(i&&j){
       const k=i*5+j
       indices.push(k-6,k-5,k,k-6,k,k-1)
    }
 }
 // Short dark bindings double back from each end to the alloy ring.
 // Use the selvedge of the same UV strip for the lacing.
 for(const side of [-1,1]){
    const b=p.length/3
    for(let i=0;i<=36;i++)for(let j=0;j<=4;j++){
       const end=(span*.5+.015)/R
       const t=i/36
       const u=side*(end+(.928-end)*t),v=-.373+width*(j*.25-.5)*(.982-.248*t)
       const r=(u*u+v*v)/.988**2
       const y=.126*r+.055*r*r+.191*r*r*r+.014-.013*t*t+.002*Math.sin(t*32)+.006*Math.sin(j*Math.PI*.25)
       p.push(.977*u-.213*v,y,.213*u+.977*v)
       uv.push(.19+.055*t,.993)
       if(i&&j){
          const k=b+i*5+j
          if(side>0)indices.push(k-6,k-5,k,k-6,k,k-1)
          else indices.push(k-6,k,k-5,k-6,k-1,k)
       }
    }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(indices);geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals();geometry.set(R,geo)
 return geo
}
export function sewTape(net,radii,below){
 const mat=new T.MeshStandardMaterial({map:weave(),roughness:.757,metalness:.019,side:T.DoubleSide,color:below?0x92b8c4:0xffffff})
 const tape=new T.Mesh(strip(radii[0]),mat)
 tape.name='Drop net • centimetre tape'
 tape.userData.sharedGeometry=true
 net.add(tape)
 net.userData.measure=R=>{tape.geometry=strip(R)}
}
