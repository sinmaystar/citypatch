import * as T from 'three'

// Three rows under each pair of lamps let the light follow changes of grade.
// The two smaller quads face out of the lenses, above the road.
export function lowBeams(stage,map,capacity){
  const geometry=new T.BufferGeometry(),indices=[]
  const n=17*capacity
  const position=new T.BufferAttribute(new Float32Array(3*n),3).setUsage(T.DynamicDrawUsage)
  const lamp=new T.BufferAttribute(new Float32Array(3*n),3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',position)
  geometry.setAttribute('lamp',lamp)
  function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
  for(let j=0;j<n;j+=17){
    for(const i of [j,j+1,j+3,j+4])quad(i,i+1,i+4,i+3)
    for(const i of [j+9,j+13])quad(i,i+1,i+2,i+3)
  }
  geometry.setIndex(indices)
  const strength={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{strength},transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-.6,polygonOffsetUnits:-1,
    vertexShader:`
      attribute vec3 lamp;
      varying vec3 beam;
      varying float reach;
      void main(){
        beam=lamp;
        reach=1.-smoothstep(111.,288.,distance(cameraPosition,position));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      uniform float strength;
      varying vec3 beam;
      varying float reach;
      void main(){
        float s;
        if(beam.z<0.){
          float d=dot(beam.xy,beam.xy);
          s=.45*exp(-d*28.)+.13*exp(-d*5.);
        }else{
          float depth=beam.y;
          float width=.337+.139*depth;
          float r=(abs(beam.x)-beam.z)/width;
          float focus=exp(-r*r)*smoothstep(.08,2.6,depth);
          // Widening cones share the same light. Let a stopped queue
          // retain the darker asphalt between adjacent pairs of lamps.
          float spread=.91/(.51+width);
          s=focus*spread*.107*(1.-smoothstep(3.3,12.,depth));
        }
        gl_FragColor=vec4(vec3(.83,.938,1.),s*strength*reach);
      }
    `
  })
  material.forceSinglePass=true
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false;mesh.renderOrder=2
  mesh.name='Dipped lamp pools'
  stage.add(mesh)
  let cursor=0
  function put(v,d){
    if(d>316**2||cursor>=n)return
    const {p,rx,rz,fx,fz,pitch,roll,model:{headX,headY,headZ}}=v
    const slope=Math.sin(pitch),cross=Math.sin(roll)
    for(const t of [0,4,12]){
      const ahead=t-headZ
      for(const side of [-1,0,1]){
        const u=side*(headX+.83+.294*t)
        const x=p.x+fx*ahead+rx*u,z=p.z+fz*ahead+rz*u
        const y=p.y+slope*ahead+cross*u
        const ground=map.roadY(v.frontWay,x,z)
        position.setXYZ(cursor,x,(Math.abs(ground-y)<.45?ground:y)+.02,z)
        lamp.setXYZ(cursor++,u,t,headX)
      }
    }
    for(const side of [-1,1]){
      const u=side*headX,a=.108-headZ
      const y=p.y+headY+slope*a+cross*u
      for(const j of [0,1,2,3]){
        const dx=j===1||j===2?1:-1,dy=j>1?1:-1
        const x=p.x+fx*a+rx*(u+dx*.48)
        const z=p.z+fz*a+rz*(u+dx*.48)
        position.setXYZ(cursor,x,y+dy*.418,z)
        lamp.setXYZ(cursor++,dx,dy,-1)
      }
    }
  }
  function finish(night,wet){
    strength.value=night*(1+.45*wet)
    mesh.visible=!!cursor
    geometry.setDrawRange(0,cursor/17*36)
    for(const attr of [position,lamp]){
      attr.clearUpdateRanges()
      if(cursor)attr.addUpdateRange(0,cursor*3)
      attr.needsUpdate=true
    }
    cursor=0
  }
  return {put,finish,dispose(){stage.remove(mesh);geometry.dispose();material.dispose()}}
}
