import * as T from 'three'
import {blockVertex,blockWorld,blockFragment,blockUniforms} from '../buildings/glass.js'

// Local batches keep narrow muntins precise, even a few kilometres from
// the island origin. Vertex colours separate glazing from painted steel.
export const tau=2*Math.PI
export const {sin,cos,sqrt,abs,max,min,pow}=Math
export const mix=(a,b,t)=>a+(b-a)*t
export const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
export const polar=(r,y,t,x=0,z=0)=>[x+r*cos(t),y,z+r*sin(t)]
export const circle=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i))
export const signs=[-1,1]
export const noise=n=>{const x=sin(n*213.7569)*7255.366;return x-Math.floor(x)}
export const ceramic=0xf2efdf,pearl=0xeee8d8,steel=0xbbcad0,shadow=0x435461,iron=0x253d4a
export const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:33,specular:0x151513})
// All site batches share the same daylight and skyline as ordinary buildings.
// The glass/steel distinction is encoded in the palette, with one opaque pass.
export const landmarkTime={value:0}
export function lightIcons(sg){
  if(typeof document==='undefined')return
  finish.customProgramCacheKey=()=> 'singapore.landmarks.3'
  finish.onBeforeCompile=s=>{
    blockUniforms(s,sg)
    s.uniforms.landmarkTime=landmarkTime
    s.vertexShader=blockVertex+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      ${blockWorld}
    `)
    s.fragmentShader=blockFragment+'uniform float landmarkTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      vec3 normalWS=inverseTransformDirection(normal,viewMatrix);
      float pane=smoothstep(.043,.119,diffuseColor.b-diffuseColor.r)*(1.-smoothstep(.215,.365,diffuseColor.r));
      float edge=1.-abs(dot(normal,eye));
      float d=length(vViewPosition);
      float flecks=surfaceFleck(worldBlock,normalWS);
      outgoingLight*=mix(flecks,1.,.39+.58*pane);
      outgoingLight*=mix(exposureAbove(worldBlock),1.,.46);
      if(pane>.035){
        vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        float bias=clamp((diffuseColor.g-.08)*3.6,0.,1.);
        ray.y+=.009*(bias-.5);
        vec3 sky=reflectedGlazing(ray,worldBlock,d,bias);
        outgoingLight=mix(outgoingLight,sky*vec3(.71,.885,.93),pane*(.305+.388*edge*edge*edge));
      }
      // The SkyPark pool and its teak surround are the only materials in
      // this palette with these high-altitude colours.
      if(worldBlock.y>207.5&&worldBlock.y<209.8&&normalWS.y>.72){
        vec2 q=worldBlock.xz+vec2(2376.,954.);
        vec2 local=vec2(dot(q,vec2(.410322,-.911941)),dot(q,vec2(.911941,.410322)));
        if(diffuseColor.g>.39&&diffuseColor.r<.026&&diffuseColor.b>.42){
          vec2 a=texture2D(sgGrain,local*vec2(.46,.178)+landmarkTime*vec2(-.024,.066)).rg-.502;
          vec2 b=texture2D(sgGrain,local.yx*.17+landmarkTime*vec2(.039,-.087)).rg-.502;
          vec3 ripple=normalize(vec3((a.x+b.x)*.36,1.,(a.y-b.y)*.46));
          vec3 wr=reflect(normalize(worldBlock-cameraPosition),ripple);
          vec3 sky=reflectedGlazing(wr,worldBlock,d,.5);
          float gloss=pow(1.-clamp(dot(normalize(cameraPosition-worldBlock),ripple),0.,1.),4.);
          float glint=pow(max(dot(wr,sgLightDir),0.),192.);
          outgoingLight=mix(vec3(.013,.285,.316),sky,.24+.76*gloss);
          outgoingLight+=glint*sgDirect*sgSunTint+.123*(a.y+b.y);
        }else if(diffuseColor.r>.59&&diffuseColor.r<.72&&diffuseColor.b<.355){
          vec2 scale=vec2(.62,4.4);
          vec2 cut=local*scale;cut.x+=floor(cut.y)*.55;
          vec2 lines=abs(fract(cut)-.5);
          float seam=smoothstep(.444,.5,max(lines.x,lines.y))*(1.-smoothstep(.04,.56,length(fwidth(cut))));
          float salt=lot(floor(cut));
          outgoingLight*=vec3(.82,.81,.795)*(.95+.1*salt-.32*seam);
        }
      }
      #include <opaque_fragment>
    `)
  }
}
const rgb=new T.Color()
export class Batch{
  xyz=[];colors=[];indices=[]
  face(c,a,b,d,e){
    const k=this.xyz.length/3
    rgb.setHex(c)
    this.xyz.push(...a,...b,...d)
    this.indices.push(k,k+1,k+2)
    if(e){this.xyz.push(...e);this.indices.push(k,k+2,k+3)}
    for(let i=0;i<(e?4:3);i++)this.colors.push(Math.round(255*rgb.r),Math.round(255*rgb.g),Math.round(255*rgb.b))
  }
  // Shared vertices for the continuous normals of shell roofs and domes.
  patch(c,n,m,fn){
    let k=this.xyz.length/3
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++,k++){
      this.xyz.push(...fn(i/n,j/m))
      rgb.setHex(typeof c==='function'?c(i/n,j/m):c)
      this.colors.push(Math.round(255*rgb.r),Math.round(255*rgb.g),Math.round(255*rgb.b))
      if(j&&i)this.indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
  }
  link(c,lo,hi,cap=false){
    for(let i=0;i<lo.length;i++){
      const j=(i+1)%lo.length
      this.face(c,lo[i],lo[j],hi[j],hi[i])
      if(cap&&i&&j)this.face(c,hi[0],hi[i],hi[j])
    }
  }
  block(c,x,y,z,w,h,d){
    const corners=t=>[[x-w/2,t,z-d/2],[x+w/2,t,z-d/2],[x+w/2,t,z+d/2],[x-w/2,t,z+d/2]]
    const base=corners(y-h/2)
    this.link(c,base,corners(y+h/2),true)
    this.face(c,...base)
  }
  rod(c,a,b,r,end=r,n=4){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z)
    if(l<1e-6)return
    const d=Math.hypot(x,z),u=d?z/d:1,v=d?-x/d:0
    const loop=(p,w)=>circle(n,t=>{
      const s=sin(t)*w,q=cos(t)*w
      return [p[0]+u*q+v*y/l*s,p[1]+d/l*s,p[2]+v*q-u*y/l*s]
    })
    this.link(c,loop(a,r),loop(b,end))
  }
  line(c,r,n,fn,sides=4){
    let prev=fn(0)
    for(let i=1;i<=n;i++){
      const next=fn(i/n)
      this.rod(c,prev,next,r,r,sides)
      prev=next
    }
  }
  drum(c,x,y,z,r,h,top=r,n=24){
    this.link(c,circle(n,a=>polar(r,y,a,x,z)),circle(n,a=>polar(top,y+h,a,x,z)),true)
  }
  orb(c,x,y,z,w,h,d,n=10){
    this.patch(c,n,Math.ceil(n*.56),(u,v)=>{
      const a=(v-.5)*Math.PI
      return [x+w*cos(a)*cos(tau*u),y+h*sin(a),z+d*cos(a)*sin(tau*u)]
    })
  }
  geometry(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
    g.setAttribute('color',new T.Uint8BufferAttribute(this.colors,3,true))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    const full=g.attributes.normal.array,normal=new Int8Array(full.length)
    for(let i=0;i<full.length;i++)normal[i]=Math.round(full[i]*127)
    g.setAttribute('normal',new T.BufferAttribute(normal,3,true))
    g.computeBoundingSphere()
    this.xyz=[];this.colors=[];this.indices=[]
    return g
  }
  put(root,name,cast=true){
    const m=new T.Mesh(this.geometry(),finish)
    m.castShadow=cast;m.receiveShadow=true
    m.name=name;root.add(m)
    return m
  }
}
