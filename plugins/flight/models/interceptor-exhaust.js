import * as T from 'three'

// The proxy encloses a finite plume in nozzle space. Integrating emissive
// density along the line of sight works from dead astern as well as abeam,
// without a bright silhouette along the cylinder or stacked billboards.
const bounds=new T.BoxGeometry(1.36,1.36,1).translate(0,0,.5)
export function exhaust(root,foe,lift=false) {
  const uniforms={time:{value:0},heat:{value:0},fire:{value:0},red:{value:foe}}
  const plume=new T.Mesh(bounds,new T.ShaderMaterial({
    uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 eye,point;
      void main(){
        eye=inverse(modelViewMatrix)[3].xyz;
        point=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 eye,point;
      uniform float time,heat,fire,red;
      void main(){
        vec3 ray=normalize(point-eye);
        vec3 exitCorner=mix(vec3(-.68,-.68,0.),vec3(.68,.68,1.),step(vec3(0.),ray));
        vec3 steps=abs(exitCorner-point)/max(abs(ray),vec3(.00001));
        float ds=min(steps.z,min(steps.x,steps.y))*.083333;
        vec3 rgb=vec3(0.);
        vec3 blue=vec3(.065,.242,1.12);
        vec3 redhot=vec3(1.44,.236,.039);
        float temp=mix(red*.88,1.,fire);
        vec3 color=mix(blue,redhot,temp);
        // Recessed burner face and hot filaments inside the nozzle lip.
        if(ray.z<0.){
          vec2 q=point.xy-ray.xy*(point.z/ray.z);
          float r=length(q);
          float slot=cos(atan(q.y,q.x)*24.+.5*sin(11.*time));
          float band=1.-smoothstep(.001,.018,abs(r-.291));
          float ring=1.-smoothstep(.006,.072,abs(r-.361));
          float hot=.18+band*.6+ring*.964+.064*slot;
          rgb+=color*hot*(1.-smoothstep(.394,.421,r))*heat;
        }
        vec3 p=point+ray*(.5*ds);
        for(int i=0;i<12;i++){
          float z=p.z;
          vec2 v=p.xy+.031*z*z*vec2(cos(time*13.-z*24.),sin(time*9.-z*16.));
          float wave=cos(z*27.+.32*sin(20.*time-z*13.));
          float k=1.-smoothstep(.018,.999,z);
          float radius=.377*(1.-.44*z+.096*wave);
          float r2=dot(v,v)/(radius*radius);
          float soft=exp(-2.11*r2);
          float flame=.475+.112*sin(16.*(p.x-p.y)-z*41.+time*15.);
          float diamonds=pow(.5-.5*wave,3.)*k;
          rgb+=ds*k*heat*(1.22+1.66*fire)*(color*soft*flame+
             mix(vec3(.41,.643,1.25),vec3(1.74,1.2,.58),temp)*
             exp(-3.76*r2)*(.282+diamonds*1.184));
          p+=ray*ds;
        }
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }`
  }))
  if(!lift)plume.position.set(0,1.697,5.468)
  root.add(plume)
  return (t,throttle,boost)=>{
    const power=throttle*.52+.48*boost
    uniforms.time.value=t;uniforms.heat.value=power;uniforms.fire.value=boost
    plume.scale.z=(.46+1.83*power+2.58*boost)*(1+.025*Math.sin(31*t))
    plume.visible=power>.023
  }
}
