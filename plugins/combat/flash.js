import * as T from 'three'

// A bounded volume drawn in the bore frame. Integrating only the projected
// muzzle area avoids intersecting cards turning edge-on in side views. The
// brighter core moves forward while the scalloped outer plume decays.
export function muzzleVolume(scene){
 const phase={value:0},seed={value:0},brake={value:0}
 const material=new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   uniforms:{phase,seed,brake},
   vertexShader:`
     varying vec3 point,origin;
     void main(){
       point=position;
       origin=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec3 point,origin;
     uniform float phase,seed,brake;
     float knot(vec3 p){
       return sin(dot(p,vec3(3.,13.,5.))+seed) *
              cos(dot(p,vec3(-7.,5.,19.))-.47*seed);
     }
     void main(){
       vec3 rd=normalize(point-origin);
       vec3 exitPt=(sign(rd)*vec3(1.,1.,.5)+vec3(0.,0.,.5)-point)/
                   (rd+mix(vec3(-.00001),vec3(.00001),step(vec3(0.),rd)));
       float len=min(exitPt.x,min(exitPt.y,exitPt.z));
       vec3 amount=vec3(0.);
       for(int i=0;i<12;i++){
         vec3 p=point+((float(i)+.5)/12.*len)*rd;
         float z=clamp(p.z,0.,1.);
         float wave=knot(p+vec3(0.,0.,-phase*.354))+.36*knot(p*2.46);
         float cone=.062+.563*pow(max(0.,sin(pow(z,.826)*3.14159)),1.51);
         cone*=.794+.233*wave+.19*phase;
         vec2 shift=vec2(.057*sin(seed+z*7.36),.061*cos(z*11.6-seed)+.256*phase)*z;
         float radius=length(p.xy-shift);
         float beam=1.-smoothstep(0.,cone,radius);
         float jet=1.-smoothstep(0.,.164+.114*sin(z*6.),radius);
         // Short lateral tongues of gas either side of the brake.
         float u=abs(p.x),b=z-.11-.108*u;
         float vent=brake*(1.-smoothstep(.026,.24+.057*wave,length(vec2(b*2.,p.y))))*
                    (1.-smoothstep(.26,.97,u));
         float bright=max(0.,(jet*.91+beam*.47+vent*.31)*(1.-z)*(1.-phase*1.17));
         float flame=(beam+.52*vent)*(.88+.28*wave)*(1.-phase);
         float red=flame*(1.-smoothstep(.639,1.,z));
         amount+=vec3(1.21,.24,.019)*red+vec3(2.03,1.69,1.12)*bright;
       }
       gl_FragColor=vec4(amount*len*(1.-phase)*.274,1.);
       #include <colorspace_fragment>
     }`
 })
 const mesh=new T.Mesh(new T.BoxGeometry(2,2,1).translate(0,0,.5),material)
 mesh.name='Transient muzzle gases';mesh.visible=false;mesh.renderOrder=6
 scene.add(mesh)
 const axis=new T.Vector3(0,0,1)
 let age=100,duration=.057,radius=.15,length=.65,power=1
 const reset=()=>{mesh.visible=false;age=100}
 const fire=(p,d,kind)=>{
   age=0;seed.value=(seed.value+2.537)%29
   brake.value=kind===2?1:0
   duration=kind===2?.118:kind===1?.071:.052
   radius=kind===2?1.159:kind===1?.127:.119
   length=kind===2?3.313:kind===1?.511:.407
   power=kind===2?7.716:kind===1?1.74:1
   mesh.position.copy(p)
   mesh.quaternion.setFromUnitVectors(axis,d)
 }
 const step=(hidden,dt,light)=>{
   if(age>=duration){mesh.visible=false;return}
   const a=phase.value=age/duration
   mesh.visible=!hidden
   const w=radius*(.70+Math.sin(a*2.54)*.57)
   mesh.scale.set(w,w,length*(.46+.54*Math.sin(Math.min(1,a*1.84)*Math.PI*.5)))
   const p=mesh.position
   light.set(p.x,p.y,p.z,power*(1-a)**1.61)
   age+=dt
 }
 const dispose=()=>{scene.remove(mesh);mesh.geometry.dispose();material.dispose()}
 return {fire,step,reset,dispose}
}
