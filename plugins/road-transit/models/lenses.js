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
  const screenHeight={value:720}
  const material=new T.ShaderMaterial({
    uniforms:{screenHeight},
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec3 aim;
      uniform float screenHeight;
      varying vec3 colour;
      void main(){
        vec3 ray=cameraPosition-position;
        float dist=length(ray);
        float cosine=dot(aim.xy,ray.xz)/max(dist,.1);
        float power=smoothstep(-.035,.69,cosine);
        power*=1.-smoothstep(325.,995.,dist);
        vec3 tint=aim.z>0.?vec3(.84,.946,1.):vec3(1.,.043,.012);
        colour=power*abs(aim.z)*tint;
        float pxPerMetre=.5*screenHeight*projectionMatrix[1][1]/max(1.,dist);
        float blur=clamp(4.9+screenHeight*.00185,5.1,9.);
        gl_PointSize=min(blur+.46*pxPerMetre,3.25*blur);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec3 colour;
      void main(){
        vec2 v=gl_PointCoord-.5;
        float r=dot(v,v);
        float glare=1.63*exp(-r*55.)+.129*exp(-r*13.);
        gl_FragColor=vec4(colour*1.8,glare/1.8);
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
      const x=m.headX*side,y=m.tailX*side
      const a=Math.max(.115-m.headZ,v.length*.5+.051)
      const b=Math.max(m.tailZ+.112,v.length*.5+.051)
      points.setXYZ(i,p.x+fx*a+rx*x,p.y+m.headY+slope*a+roll*x,p.z+fz*a+rz*x)
      aim.setXYZ(i++,fx,fz,light)
      points.setXYZ(i,p.x-fx*b+rx*y,p.y+m.tailY-slope*b+roll*y,p.z-fz*b+rz*y)
      aim.setXYZ(i++,-fx,-fz,-light*(v.brake?1:.47))
    }
  }
  function finish(){
    if(i)screenHeight.value=stage.resolution.height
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
