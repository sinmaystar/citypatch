import * as T from 'three'

// One quarter-metre texel. R is sky occlusion, G the distant shadow of
// fixed objects, B a distance field along the road and A ground elevation.
// All four channels use the same world-space UVs and trilinear filtering.
const width=1792,half=width/2,scale=4
const {min,max,abs,floor,ceil,sqrt}=Math
export const terrainShade={value:null}
let bake
export function prepareLighting(scene,groups,shapes,land){
 if(typeof document==='undefined'||!scene.getObjectByName('Tarmac and shoulders'))return
 if(terrainShade.value)return
 const pixels=new Uint8Array(width*width*4)
 const field=new T.DataTexture(pixels,width,width)
 field.name='Island • Static lighting'
 field.generateMipmaps=true
 field.minFilter=T.LinearMipmapLinearFilter
 field.magFilter=T.LinearFilter
 terrainShade.value=field
 for(let j=0,k=3;j<width;j++){
  const z=(j+.5-half)/scale
  for(let i=0;i<width;i++,k+=4){
   const y=land((i+.5-half)/scale,z)
   pixels[k]=max(0,min(255,Math.round(12+y*6)))
  }
 }
 function shade(x,z,rx,rz,c,s,density,hardness=0){
  const cx=half+x*scale-.5,cz=half+z*scale-.5
  const r=max(rx,rz)*scale,u=1/(scale*rx),v=1/(scale*rz)
  for(let j=max(0,ceil(cz-r));j<=min(width-1,cz+r);j++){
   for(let i=max(0,ceil(cx-r));i<=min(width-1,cx+r);i++){
    const a=((i-cx)*c-(j-cz)*s)*u,b=((i-cx)*s+(j-cz)*c)*v
    const edge=min(1,(1-a*a-b*b)/(1-hardness))
    if(edge<=0)continue
    const k=(j*width+i)*4
    pixels[k]+=density*(255-pixels[k])*edge*edge*(2.-edge)
   }
  }
 }
 // Integrate the occlusion of each stone, the trunk and the surrounding
 // planting separately. Compact roots hold firmer edges than leaf cover.
 for(const [type,items] of groups){
  for(const {x,z,matrix} of items){
   const e=matrix.elements,w=Math.hypot(e[0],e[2]),d=Math.hypot(e[8],e[10]),c=e[0]/w,s=e[8]/d
   if(type==='rock'){
    const slope=abs(land(x+.52,z)-land(x-.52,z))+abs(land(x,z+.52)-land(x,z-.52))
    const spread=1.-.46*min(1,slope*.67)
    shade(x,z,w*1.44+.12,d*1.4+.15,c,s,.84*spread,.22)
    shade(x,z,w*1.9+.44,d*1.81+.35,c,s,.25*spread)
   }else if(['pine','coconut','palm'].includes(type)){
    shade(x,z,1.33*w,.99*w,c,s,.71)
    shade(x+.32*w*c,z-.32*w*s,3.42*w,2.38*w,c,s,.25)
   }else if(type==='shrub'||type==='agave'){
    const span=w*(type==='shrub'?1.45:.86)
    shade(x,z,span,span*.91,c,s,.51)
   }else shade(x,z,.53*w,.45*w,c,s,.24)
  }
 }
 // Reuse the real road centre vertices. Preserve shoulder width on curves.
 const pavement=scene.getObjectByName('Tarmac and shoulders').geometry.attributes.position
 const segments=[]
 for(let i=0;i<pavement.count;i+=6){
   const x=pavement.getX(i),z=pavement.getZ(i)
   const dx=pavement.getX(i+5)-x,dz=pavement.getZ(i+5)-z
   if(dx*dx+dz*dz<62)continue
   const u=x+dx*.5,v=z+dz*.5
   const a=(pavement.getX(i+1)+pavement.getX(i+2))*.5,b=(pavement.getZ(i+1)+pavement.getZ(i+2))*.5
   if(pavement.getY(i)-land(u,v)>1.1)continue
   segments.push([u,v,a-u,b-v])
 }
 for(const [x,z,dx,dz] of segments){
  const cx=half+x*scale-.5,cz=half+z*scale-.5,K=1/(dx*dx+dz*dz)
  for(let j=ceil(cz-36);j<=cz+36;j++){
   const v=(j-cz)/scale
   for(let i=ceil(cx-36);i<=cx+36;i++){
    const u=(i-cx)/scale,t=min(1,max(0,(u*dx+v*dz)*K)),a=u-dx*t,b=v-dz*t
    const k=(j*width+i)*4+2
    const f=255-32*sqrt(a*a+b*b)
    if(f>pixels[k])pixels[k]=f
   }
  }
 }
 // Orthographic rasterisation from the direction of the sun. The far
 // shadow map never follows the camera and never gets drawn a second time.
 const depth=new Uint8Array(width*width)
 let tmp=new Float32Array(8192)
 function project(geo,matrix){
   const pos=geo.attributes.position.array,idx=geo.index?.array,m=matrix.elements
   if(pos.length>tmp.length)tmp=new Float32Array(pos.length)
   for(let i=0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2]
    const h=m[1]*x+m[5]*y+m[9]*z+m[13]
    tmp[i]=half+scale*(m[0]*x+m[4]*y+m[8]*z+m[12]+h*49/75)-.5
    tmp[i+1]=half+scale*(m[2]*x+m[6]*y+m[10]*z+m[14]-h*39/75)-.5
    tmp[i+2]=12+h*6
   }
   const count=idx?idx.length:pos.length/3
   for(let j=0;j<count;j+=3){
     const a=3*(idx?idx[j]:j),b=3*(idx?idx[j+1]:j+1),c=3*(idx?idx[j+2]:j+2)
     const x=tmp[a],y=tmp[a+1],h=tmp[a+2]
     const x0=max(0,ceil(min(x,tmp[b],tmp[c]))),x1=min(width-1,floor(max(x,tmp[b],tmp[c])))
     if(x1<x0)continue
     const y0=max(0,ceil(min(y,tmp[b+1],tmp[c+1]))),y1=min(width-1,floor(max(y,tmp[b+1],tmp[c+1])))
     if(y1<y0)continue
     const u=tmp[b]-x,v=tmp[b+1]-y,s=tmp[c]-x,t=tmp[c+1]-y
     const det=u*t-v*s
     if(abs(det)<.001)continue
     for(let l=y0;l<=y1;l++)for(let k=x0;k<=x1;k++){
      const p=((k-x)*t-(l-y)*s)/det
      if(p<0||p>1)continue
      const q=((l-y)*u-(k-x)*v)/det
      if(q<0||p+q>1)continue
      const f=l*width+k
      const d=h+p*(tmp[b+2]-h)+q*(tmp[c+2]-h)
      if(d>depth[f])depth[f]=min(255,d)
     }
   }
 }
 for(const [type,geo] of shapes)for(const {matrix} of groups.get(type))project(geo,matrix)
 bake=()=>{
  shadeShelf(scene)
  for(const o of scene.children){
    if(o.isMesh&&o.castShadow&&/^(Port |Landing ramps|West cape |Wind |Station |Freight |Narrows )/.test(o.name)){
      o.updateMatrix()
      project(o.geometry,o.matrix)
    }
  }
  for(let j=0;j<width;j++)for(let i=0;i<width;i++){
    const k=(j*width+i)*4,h=pixels[k+3]
    if(h<9)continue
    const x=i+(h-12)*scale*49/450,y=j-(h-12)*scale*39/450
    const u=floor(x),v=floor(y),m=v*width+u
    const z=h+1
    const a=(depth[m]>z?u+1-x:0)+(depth[m+1]>z?x-u:0)
    const b=(depth[m+width]>z?u+1-x:0)+(depth[m+width+1]>z?x-u:0)
    pixels[k+1]=255*(a*(v+1-y)+b*(y-v))
  }
  field.needsUpdate=true
  bake=null
 }
}
// Limestone beds locally replace the soil. They must receive the same
// occlusion, including close to the seam where grass meets a ridge.
function shadeShelf(scene){
 const m=scene.getObjectByName('Limestone • bedding')?.material
 if(!m)return
 const original=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+' contact'
 m.onBeforeCompile=(shader,renderer)=>{
   original.call(m,shader,renderer)
   shader.uniforms.staticLight=terrainShade
   shader.fragmentShader='uniform sampler2D staticLight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 shade=texture2D(staticLight,cliffPoint.xz/448.+.5).rg;
     float fade=smoothstep(27.,46.,length(cameraPosition-cliffPoint));
     float cover=smoothstep(.35,.81,facing.y);
     float vegetation=(1.-smoothstep(.32,.86,bed.x+.67*(micro.r-.5)+.42*(tile.r-.5)))*cover;
     float fringe=vegetation*smoothstep(1.4,4.2,cliffPoint.y)*(1.-smoothstep(83.,112.,-cliffPoint.z));
     outgoingLight=mix(outgoingLight,outgoingLight*vec3(.51,.91,.28),fringe*.76);
     outgoingLight*=1.-shade.r*vec3(.64,.6,.49);
     outgoingLight*=1.-shade.g*fade*vec3(.52,.47,.35);
     #include <opaque_fragment>`)
 }
}
export function bakeLighting(scene){if(bake)bake();else if(terrainShade.value)shadeShelf(scene)}
