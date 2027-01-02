import * as T from 'three'

const {sin,cos,floor,ceil,abs,min,max}=Math
const size=256,half=size*.5

export function litDistrict(){
  const group=new T.Group()
  group.userData.litDistrict=true
  return group
}

// A complete tile is immutable until the stream replaces it. Some
// long buildings light a street beyond the tile owning their footprint.
function reach(items){
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  for(const {x,z,r} of items){
    left=min(left,x-r)
    right=max(right,x+r)
    top=min(top,z-r)
    bottom=max(bottom,z+r)
  }
  return {left:left-half,right:right+half,top:top-half,bottom:bottom+half}
}

export function lantern(root,d){
  const warm=d.kind==='lantern',reach=d.mast?0:warm?2.66:d.height>10?3.41:2.07
  const x=d.x-cos(d.yaw)*reach,z=d.z-sin(d.yaw)*reach
  const lights=root.userData.emitters??=[]
  lights.push({x,z,y:d.y,r:d.height*1.53,k:warm?0:1,gain:warm?.84:1})
}

export function shopfront(lights,edge,y,old){
  const {x,z,c,s,w}=edge,n=max(1,ceil(w/5.33))
  for(let i=0;i<n;i++){
    const a=(i+.5)*w/n
    lights.push({x:x+a*c-s*.83,z:z+a*s+c*.83,y,r:old?6.4:8.1,k:2,gain:old?.86:.76})
  }
}

// A metre grid in world space keeps pools stationary through camera turns.
// Store three colour families and the brightness-weighted street datum.
export function spill(renderer,u){
  const cells=new Float32Array(size*size*4)
  const tex=new T.DataTexture(cells,size,size,T.RGBAFormat,T.FloatType)
  if(renderer.extensions.has('OES_texture_float_linear'))tex.minFilter=tex.magFilter=T.LinearFilter
  tex.name='Street and storefront illumination'
  const anchor=new T.Vector3(Infinity,0,Infinity)
  u.irradiance={value:tex}
  u.irradianceOrigin={value:anchor}
  const bounds=new WeakMap()
  const hours=new Map()
  let previous=[]
  function source({x,y,z,r,k,gain}){
    x-=anchor.x;z-=anchor.z
    if(abs(x)>half+r||abs(z)>half+r)return
    x+=half-.5;z+=half-.5
    const left=max(0,ceil(x-r)),right=min(size-1,floor(x+r))
    const top=max(0,ceil(z-r)),end=min(size-1,floor(z+r))
    for(let j=top;j<=end;j++){
      const d=(j-z)**2
      for(let i=left;i<=right;i++){
        const a=(d+(i-x)**2)/(r*r)
        if(a>=1)continue
        const value=gain*(1-a)**2/(1+a*(k===2?3:4.7))
        const t=(j*size+i)*4
        cells[t+k]+=value
        cells[t+3]+=value*(y-anchor.y)
      }
    }
  }
  return function update(scene,camera){
    const p=camera.position
    const x=16*Math.round(p.x/16),z=16*Math.round(p.z/16)
    const sets=[]
    function collect(node){
      const items=node.userData.emitters
      if(!node.visible||!items?.length)return
      if(!bounds.has(items))bounds.set(items,reach(items))
      const b=bounds.get(items)
      if(x>=b.left&&x<=b.right&&z>=b.top&&z<=b.bottom)sets.push(items)
    }
    for(const node of scene.children){
      if(!node.visible)continue
      if(node.userData.litDistrict)for(const tile of node.children){
        collect(tile)
        if(tile.userData.buildings)collect(tile.userData.buildings)
      }
      else collect(node)
    }
    const open=s=>u.sgHour.value>=s.opening&&u.sgHour.value<s.closing
    if(x===anchor.x&&z===anchor.z&&sets.length===previous.length&&sets.every((q,i)=>q===previous[i])){
      let changed=false
      for(const [s,lit] of hours)if(lit!==open(s)){changed=true;break}
      if(!changed)return
    }
    anchor.set(x,Math.floor(p.y),z)
    cells.fill(0)
    hours.clear()
    for(const sources of sets)for(const light of sources){
      const s=light.hours
      if(s){
        if(!hours.has(s))hours.set(s,open(s))
        if(!hours.get(s))continue
      }
      source(light)
    }
    tex.needsUpdate=true
    previous=sets
  }
}

export const lampFields=`
 uniform sampler2D irradiance;
 uniform vec3 irradianceOrigin;
 vec3 lampLight(vec3 p,vec3 n){
   vec2 dx=p.xz-irradianceOrigin.xz;
   float fade=1.-smoothstep(84.,115.,length(p.xz-world[3].xz));
   if(fade<.002)return vec3(0.);
   vec4 pool=texture2D(irradiance,.5+dx/256.);
   float sum=dot(pool.rgb,vec3(1.));
   if(sum<.0001)return vec3(0.);
   float h=p.y-irradianceOrigin.y-pool.w/sum;
   float nearStreet=smoothstep(-1.48,-.35,h);
   float lamp=1.-smoothstep(2.5,11.5,h);
   vec3 lampColour=pool.r*vec3(1.,.55,.216)+pool.g*vec3(.975,.837,.658);
   vec3 shopColour=pool.b*vec3(1.,.52,.211);
   vec3 pavement=lampColour*lamp*max(.0,.327+.673*n.y);
   vec3 shop=shopColour*(1.-smoothstep(1.28,5.63,h))*(.89+.11*n.y);
   return (pavement+shop)*nearStreet*fade;
 }
`
