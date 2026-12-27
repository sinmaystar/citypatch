import * as T from 'three'
// Intersect four moving joint markers with the local plane. Emit once per
// crossing, with the velocity of the hand or foot at that instant. The
// particle positions are local to the basin, not longitude-sized floats.
const size=512
const {cos,sin}=Math
export function spray(stage,{id,origin:[cx,,cz],water},lighting){
 const geometry=new T.BufferGeometry()
 const put=(name,dim)=>{
    const a=new T.Float32BufferAttribute(new Float32Array(size*dim),dim)
    geometry.setAttribute(name,a.setUsage(T.DynamicDrawUsage))
    return a
 }
 const from=put('position',3),velocity=put('impulse',3),drop=put('spray',2)
 const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{sgDay:{value:1},sgDirect:{value:1},now:{value:0},pixels:{value:600}},
    vertexShader:`
       uniform float now,pixels;
       attribute vec2 spray;
       attribute vec3 impulse;
       varying float fade,dark;
       void main(){
          float age=now-spray.x;
          vec3 p=position+impulse*age;
          p.y-=4.905*age*age;
          vec4 camera=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*camera;
          float diam=spray.y*pixels*projectionMatrix[1][1]/max(.05,-camera.z);
          gl_PointSize=clamp(diam,1.,12.);
          dark=clamp(p.y*4.7,0.,1.);
          fade=min(1.,diam*diam)*(.517+.28*dark)*smoothstep(-.034,.073,p.y)*(1.-smoothstep(.24,.49,age));
          if(age<0.||age>.52||spray.y<=0.)gl_Position=vec4(2.,2.,2.,1.);
       }`,
    fragmentShader:`
       varying float fade,dark;
       uniform float sgDay,sgDirect;
       void main(){
          vec2 p=gl_PointCoord-.5;
          float r=dot(p,p);
          vec3 c=vec3(.739,.903,.989)*(.303+.597*sgDay+sgDirect*.688*dark);
          gl_FragColor=vec4(c,fade*(1.-smoothstep(.023,.25,r)));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 })
 const cloud=new T.Points(geometry,material)
 cloud.name=id+' • spray';cloud.frustumCulled=false;cloud.visible=false;cloud.renderOrder=4
 cloud.position.set(cx,water,cz);stage.add(cloud)
 let seed=11347,index=0,active=-10
 const next=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
 function burst({x,z,time,velocity:vel,strength:gain,drops}){
    const dx=x-cx,dz=z-cz
    for(let i=0;i<drops;i++){
       const j=index++%size
       const a=6.283185*next(),r=next()*.088
       const k=next()**1.4
       const u=.136+.153*next()
       const w=.245+.627*next()
       from.setXYZ(j,dx+r*cos(a),.012,dz+r*sin(a))
       velocity.setXYZ(j,vel.x*u+w*cos(a),(.267+1.66*k)*gain,vel.z*u+w*sin(a))
       drop.setXY(j,time+next()*.046, .0048+.021*(1.-k)*next())
    }
    active=time+.493
    from.needsUpdate=velocity.needsUpdate=drop.needsUpdate=true
 }
 function update(time){
    cloud.visible=active>time
    if(!cloud.visible)return
    const {day,direct}=lighting()
    material.uniforms.pixels.value=stage.resolution.height
    material.uniforms.now.value=time
    material.uniforms.sgDay.value=day
    material.uniforms.sgDirect.value=direct
 }
 return {burst,update,dispose(){stage.remove(cloud);geometry.dispose();material.dispose()}}
}
