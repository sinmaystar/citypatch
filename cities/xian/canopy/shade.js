import * as T from 'three'

const shadows=new WeakMap()
function shadowSheet(u){
  const material=new T.ShaderMaterial({
    uniforms:u,depthWrite:false,transparent:true,premultipliedAlpha:true,blending:T.MultiplyBlending,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`
      uniform vec3 sgLightDir;
      uniform float sgDay,sgDirect,xaTreeLimit;
      uniform vec3 xaSeason;
      attribute vec4 tint;
      attribute vec4 location,shape;
      attribute vec3 ground;
      varying vec2 weight;
      varying vec4 area;
      void main(){
        vec3 eye=cameraPosition-location.xyz;
        float d=max(1.,length(eye));
        float power=smoothstep(61.,168.,d)*(1.-smoothstep(387.,853.,d));
        power*=smoothstep(.091,.28,eye.y/d)*smoothstep(.92,.99,ground.y);
        power*=1.-smoothstep(.51,.88,length(eye.xz)/xaTreeLimit);
        if(tint.w!=4.)power*=1.-.67*xaSeason.y;
        if(power<.014){
          gl_Position=vec4(0.,0.,2.,1.);
          return;
        }

        vec3 sun=sgLightDir;
        vec2 u=-sun.xz/max(.01,length(sun.xz)),v=vec2(-u.y,u.x);
        float radius=shape.z*.98;
        float shift=location.w*.485*min(1.78,length(sun.xz)/max(.24,sun.y));
        vec2 center=vec2(shift*.5,0.);
        vec2 pt=center+position.xy*vec2(shift*.5+radius,radius);
        vec2 offset=pt.x*u+pt.y*v;
        float up=-dot(ground.xz,offset)/ground.y;
        vec3 p=location.xyz+vec3(offset.x,up+min(.52,.0027*d),offset.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        area.xy=pt/radius;
        area.zw=(pt-vec2(shift*.85,0.))/vec2(radius+.34*shift,radius);
        weight=power*vec2(.337*sgDay,.57*sgDirect);
      }
    `,
    fragmentShader:`
      varying vec2 weight;
      varying vec4 area;
      void main(){
        float core=exp(-2.6*dot(area.xy,area.xy));
        float dapp=.115*sin(7.*area.z)*cos(6.*area.w)+.057*cos(dot(area.zw,vec2(11.,-5.)));
        float shadow=1.-smoothstep(.15,1.,dot(area.zw,area.zw)+dapp);
        float shade=1.-(1.-weight.x*core)*(1.-weight.y*shadow);
        gl_FragColor=vec4(1.-shade*vec3(1.,.96,.83),1.);
      }
    `
  })
  shadows.set(u,material)
  return material
}

// In an oblique view, keep a soft footprint behind the crowns that
// have passed the range of the close shadow map.
export function canopyShade(root,g,box,u){
  const geometry=new T.InstancedBufferGeometry()
  for(const name of ['location','shape','ground','tint'])geometry.setAttribute(name,g.attributes[name])
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  geometry.setIndex([0,2,1,0,3,2])
  geometry.instanceCount=g.instanceCount
  geometry.boundingSphere=g.boundingSphere.clone()
  geometry.boundingSphere.radius+=32
  const mesh=new T.Mesh(geometry,shadows.get(u)??shadowSheet(u))
  mesh.name='Xi’an • soft grove shade'
  const view=new T.LOD()
  const eye=new T.Vector3()
  view.update=camera=>{
    eye.setFromMatrixPosition(camera.matrixWorld)
    mesh.visible=eye.y>box.min.y+12&&box.distanceToPoint(eye)<861
  }
  view.add(mesh)
  root.add(view)
}
