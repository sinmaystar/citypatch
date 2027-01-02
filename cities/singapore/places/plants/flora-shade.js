// Soft contact where the 78 m travelling shadow frustum ends. A small
// terrain-space texture is redrawn only on integer origin changes. Both
// paving and terrain receive the same canopy projection across a kerb.
import * as T from 'three'
const {abs,max,min,round,floor,cos,sin,hypot}=Math
const half=256,side=2*half
const center={value:new T.Vector2(1e5,1e5)},field={value:null}
// A low-resolution canopy transmittance map extends the detailed projection
// past street level. Build it from trees the street stream already created.
// Sub-pixel kernels are cached so a banked turn never loops over the city.
const skySide=768,skyWidth=skySide*4
const skyField={value:null},skyOrigin={value:new T.Vector2(1e6,1e6)}
function aerialShade(sg,bounds,inventory){
 const data=new Uint8Array(skySide*skySide)
 const page=new T.DataTexture(data,skySide,skySide,T.RedFormat)
 page.minFilter=page.magFilter=T.LinearFilter;page.generateMipmaps=false
 page.needsUpdate=true;skyField.value=page
 const kernels=Array.from({length:9},(_,n)=>{
   const q=[],radius=n*.79+.94
   for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){
     const t=1.-(i*i+j*j)/(radius*radius)
     if(t>0)q.push(i+skySide*j,round(t*(.42+.58*t)*212))
   }
   return Int32Array.from(q)
 })
 let cx=1e5,cz=1e5,ax=1e3,az=1e3,treeVersion=0,lastTreePaint=-Infinity
 return (p,dx,dz,skipTreeSync=false)=>{
   const ver=sg.destruction?.trees?.version??0
   const moved=abs(cx-p.x)>=183||abs(cz-p.z)>=183||hypot(dx-ax,dz-az)>=.211
   if(!moved){
     if(ver===treeVersion||skipTreeSync)return
     const now=performance.now()
     if(now-lastTreePaint<500)return
     lastTreePaint=now
   }
   treeVersion=ver
   cx=round(p.x/256)*256;cz=round(p.z/256)*256;ax=dx;az=dz
   skyOrigin.value.set(cx,cz);data.fill(0)
   const downed=sg.destruction?.trees
   for(const b of inventory(sg).values()){
     if(abs(b.x+128-cx)>1816||abs(b.z+128-cz)>1816)continue
     for(const o of b.trees){
       if(downed?.isDown(o.x,o.z))continue
       const depth=o.yScale*bounds[o.plate][1]*.713
       const x=round((o.x+dx*depth-cx)*.25+skySide*.5-.5)
       const z=round((o.z+dz*depth-cz)*.25+skySide*.5-.5)
       if(x<8||z<8||x>=skySide-8||z>=skySide-8)continue
       const idx=x+z*skySide
       const kernel=kernels[min(8,round(bounds[o.plate][0]*o.s*.299))]
       for(let t=0;t<kernel.length;t+=2){
         const i=idx+kernel[t]
         data[i]=max(data[i],kernel[t+1])
       }
       const stem=idx-round(dx*depth*.25)-round(dz*depth*.25)*skySide
       data[stem]=max(164,data[stem])
     }
   }
   page.needsUpdate=true
 }
}

export function canopyShade(material,slot){
 if(!material||typeof document==='undefined')return
 const before=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+' | canopy '+slot
 material.onBeforeCompile=(s,r)=>{
   before.call(material,s,r)
   s.uniforms.canopyTexture=field;s.uniforms.groveCenter=center;s.uniforms.districtField=skyField;s.uniforms.districtCenter=skyOrigin
   s.fragmentShader='uniform vec2 groveCenter,districtCenter; uniform sampler2D canopyTexture,districtField;\n'+s.fragmentShader
     .replace('#include <opaque_fragment>',`
       {
       vec2 uvGrove=(${slot}.xz-groveCenter)/512.;
       float groveDist=length(cameraPosition-${slot});
       float aperture=1.-smoothstep(.312,.392,length(uvGrove));
       vec4 treeShadow=texture2D(canopyTexture,.5+uvGrove);
       float drip=treeShadow.r*treeShadow.a;
       float contact=treeShadow.g*treeShadow.a;
       float shade=drip*(.091+.376*smoothstep(24.,49.,groveDist))+contact*.54;
       vec2 districtUV=(${slot}.xz-districtCenter)/3072.;
       float districtShade=texture2D(districtField,.5+districtUV).r;
       float fade=1.-smoothstep(.404,.489,max(abs(districtUV.x),abs(districtUV.y)));
       float roll=aperture*(1.-smoothstep(128.,188.,groveDist));
       outgoingLight*=1.-mix(districtShade*.477*fade,shade,roll)*vec3(1.08,.991,.79);
       }
       #include <opaque_fragment>
     `)
 }
}
function card(n){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=n;return canvas
}
export function shadeField(sg,scene,material,bounds,populate,map,inventory){
 const aerial=aerialShade(sg,bounds,inventory)
 canopyShade(material,'groundPt')
 const page=card(side),ctx=page.getContext('2d'),tex=new T.CanvasTexture(page)
 tex.flipY=false;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false
 field.value=tex
 const discs=[]
 const ambient=card(64),fog=ambient.getContext('2d'),g=fog.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'rgba(0,255,0,.97)');g.addColorStop(.24,'rgba(0,255,0,.79)');g.addColorStop(1,'rgba(0,255,0,0)')
 fog.fillStyle=g;fog.fillRect(0,0,64,64)
 const sun=scene.children.find(m=>m.isDirectionalLight)
 let px=.65333,pz=-.52,treeVersion=0,lastTreePaint=-Infinity
 return p=>{
   if(!map.image)return
   if(!discs.length){
     for(let k=0;k<bounds.length;k++){
       const tree=card(48),c=tree.getContext('2d')
       c.imageSmoothingQuality='high'
       c.drawImage(map.image,k*288,576,288,288,0,0,48,48)
       c.globalCompositeOperation='source-in';c.fillStyle='#ff0000';c.fillRect(0,0,48,48)
       discs.push(tree)
     }
   }
   const sy=sun?sun.position.y-sun.target.position.y:0
   const sx=sy>2?max(-1.17,min(1.17,(sun.target.position.x-sun.position.x)/sy)):px
   const sz=sy>2?max(-1.17,min(1.17,(sun.target.position.z-sun.position.z)/sy)):pz
   if(p.y>280){aerial(p,sx,sz);return}
   const ver=sg.destruction?.trees?.version??0
   const moved=abs(center.value.x-p.x)>=51||abs(center.value.y-p.z)>=51||hypot(sx-px,sz-pz)>=.14
   const now=performance.now()
   const treeDue=!moved&&ver!==treeVersion&&now-lastTreePaint>=180
   if(!moved&&!treeDue){
     aerial(p,sx,sz)
     return
   }
   if(treeDue)lastTreePaint=now
   // Avoid running both local 512x512 and 3 km aerial shadow texture rebuilds on the same frame.
   aerial(p,sx,sz,treeDue)
   treeVersion=ver
   px=sx;pz=sz
   const x=round(p.x/64)*64,z=round(p.z/64)*64
   center.value.set(x,z)
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,side,side)
   const tx=floor(x/256)*256,tz=floor(z/256)*256,instances=[],beds=[]
   const downed=sg.destruction?.trees
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
     const block=sg.tile(tx+256*i+1,tz+256*j+1)
     const {trees,beds:shrubs}=populate(sg,block)
     for(const o of trees){
       if(downed?.isDown(o.x,o.z))continue
       const X=o.x+half-x,Z=o.z+half-z
       if(X<-32||X>side+32||Z<-32||Z>side+32)continue
       instances.push(o)
       const r=o.s*bounds[o.plate][0],h=bounds[o.plate][1]*o.yScale*.756
       const c=cos(o.a),s=sin(o.a)
       ctx.setTransform(c,-s,s,c,X+px*h,Z+pz*h)
       ctx.drawImage(discs[o.plate],-r,-r,2*r,2*r)
     }
     beds.push(...shrubs)
   }
   ctx.setTransform(1,0,0,1,0,0)
   for(const o of instances){
     const r=(o.k===3?2.47:3.75)*o.s
     ctx.drawImage(ambient,o.x+half-x-r,o.z+half-z-r,2*r,2*r)
   }
   ctx.globalAlpha=.58
   for(const o of beds){
      const u=o.x+half-x,v=o.z+half-z
      for(let j=-o.width;j<=o.width;j+=1.73)
        ctx.drawImage(ambient,u+o.uz*j-1.38,v-o.ux*j-1.38,2.76,2.76)
   }
   ctx.globalAlpha=1;tex.needsUpdate=true
 }
}
