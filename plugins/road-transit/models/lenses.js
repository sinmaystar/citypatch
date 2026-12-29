import * as T from 'three'

// A lamp narrower than one pixel disappears between raster samples.
// Keep a small, directional halo on its lens, occluded by the street.
export function lenses(stage,capacity){
  const geometry=new T.BufferGeometry()
  function stream(name){
    const attr=new T.BufferAttribute(new Float32Array(12*capacity),3).setUsage(T.DynamicDrawUsage)
    geometry.setAttribute(name,attr)
    return attr
  }
  const points=stream('position'),aim=stream('aim')
  const material=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec3 aim;
      varying vec3 colour;
      void main(){
        vec3 ray=cameraPosition-position;
        float dist=length(ray);
        float cosine=dot(aim.xy,ray.xz)/max(dist,.1);
        float power=smoothstep(.08,.75,cosine);
        power*=1.-smoothstep(430.,1040.,dist);
        vec3 tint=aim.z>0.?vec3(.9,.957,1.):vec3(1.,.065,.021);
        colour=power*abs(aim.z)*tint;
        gl_PointSize=clamp(2.9+112./max(1.,dist),3.,11.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec3 colour;
      void main(){
        vec2 v=gl_PointCoord-.5;
        float r=dot(v,v);
        gl_FragColor=vec4(colour,.84*exp(-r*35.)+.17*exp(-r*10.));
      }
    `
  })
  const mesh=new T.Points(geometry,material)
  mesh.frustumCulled=false;mesh.renderOrder=3
  mesh.name='Traffic head and tail lamps'
  stage.add(mesh)
  let i=0
  function put(v,light){
    if(i>=points.count||light<.015)return
    const {p,fx,fz,rx,rz,model:m}=v
    const slope=Math.sin(v.pitch),roll=Math.sin(v.roll)
    for(const side of [-1,1]){
      const x=m.headX*side,y=m.tailX*side,a=.115-m.headZ,b=m.tailZ+.112
      points.setXYZ(i,p.x+fx*a+rx*x,p.y+m.headY+slope*a+roll*x,p.z+fz*a+rz*x)
      aim.setXYZ(i++,fx,fz,light)
      points.setXYZ(i,p.x-fx*b+rx*y,p.y+m.tailY-slope*b+roll*y,p.z-fz*b+rz*y)
      aim.setXYZ(i++,-fx,-fz,-light*(v.brake?1:.47))
    }
  }
  function finish(){
    mesh.visible=i>0
    geometry.setDrawRange(0,i)
    for(const attr of [points,aim]){
      attr.clearUpdateRanges()
      if(i)attr.addUpdateRange(0,i*3)
      attr.needsUpdate=true
    }
    i=0
  }
  return {put,finish,dispose(){stage.remove(mesh);geometry.dispose();material.dispose()}}
}
