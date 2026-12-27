// Merlion cub • a short aerated arc and a separate sheet of impact spray.
// Particle paths are deterministic functions of time, so late tile loads
// and a paused camera do not restart or randomise the fountain.
import * as T from 'three'
import {plate} from '../../../../src/models/materials/stone.js'
import {random} from '../../streets/kit.js'
import {weatherUniforms} from '../../render/weather.js'
const paints=new WeakMap()
function waterPaint(sg){
 if(paints.has(sg))return paints.get(sg)
 const {sgTime,sgNight}=weatherUniforms(sg)
 const uniforms={sgTime,sgNight,grain:{value:plate('sand')}}
 const spray=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,
   vertexShader:`
     uniform float sgTime;
     varying float light,alpha,weight;
     varying vec2 axis;
     void main(){
       float a=position.y*6.28318;
       float u=position.z,d=position.x;
       float life=fract(d+(1.768+.112*u)*sgTime);
       float roll=a+.314*sin(11.36*life+d*14.);
       float split=smoothstep(.11,.93,life);
       vec2 dir=vec2(cos(roll),sin(roll));
       vec2 w=dir*(.008+.028*u+(.073+.14*u)*split*split);
       vec3 pos=vec3(1.566*(1.-life),1.381+.412*life-1.793*life*life,.102*(1.-life));
       pos.yz+=w;
       vec3 velocity=vec3(-1.566,.412-3.586*life,-.102);
       float size=.016+.021*u+.026*split;
       alpha=(.237+.43*u)*smoothstep(.0,.136,life);
       weight=.43+.18*u;
       if(d>.689){
         float t=fract(position.y+sgTime*(1.766+.523*d));
         vec2 dir=vec2(cos(43.9*d),sin(43.9*d));
         float spread=.422*u+.274;
         pos=vec3(dir.x*(spread*t+.037),(.339+.744*u)*t*(1.-t),dir.y*(spread*t+.031));
         velocity=vec3(dir.x*spread,(.339+.744*u)*(1.-2.*t),dir.y*spread);
         size=.015+.041*u+.057*t;
         alpha=(1.-t)*(.227+.563*u);
         weight=.683;
         if(d>.89){
           size=.103+.161*t;
           alpha*=.28;
           weight=1.;
         }
       }
       vec4 view=modelViewMatrix*vec4(pos,1.);
       vec2 delta=(modelViewMatrix*vec4(velocity,0.)).xy;
       axis=normalize(vec2(delta.x,-delta.y)+.0001);
       gl_Position=projectionMatrix*view;
       float px=size*448.*projectionMatrix[1][1]/max(.3,-view.z);
       gl_PointSize=clamp(px,1.,41.);
       light=.536+.394*u;
       alpha*=clamp(px,.051,1.)*(1.-smoothstep(39.,91.,-view.z));
     }
   `,
   fragmentShader:`
     uniform float sgNight;
     varying float alpha,weight,light;
     varying vec2 axis;
     void main(){
       vec2 d=gl_PointCoord*2.-1.;
       float f=dot(d,axis);
       float g=dot(d,vec2(-axis.y,axis.x))/weight;
       float r=length(vec2(f,g));
       float visible=1.-smoothstep(.0,.949,r);
       vec3 color=mix(vec3(.74,.914,.983),vec3(.357,.590,.621),sgNight)*light;
       gl_FragColor=vec4(color,visible*alpha);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }
   `
 })
 const body=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:`
     uniform float sgTime;
     varying vec2 sheet;
     varying float facing;
     void main(){
        float t=uv.y;
        float k=t-1.764*sgTime;
        float d=uv.x*6.28318;
        float n=sin(99.2*k+3.*d)+.462*cos(209.41*k+2.*d)+.216*sin(373.8*k+5.*d);
        float r=.0268+.019*t+n*(.0023+.019*t*t);
        vec2 dir=vec2(cos(d),sin(d));
        vec3 v=vec3(1.566*(1.-t),1.381+.412*t-1.793*t*t,.102*(1.-t));
        v.yz+=dir*r;
        vec4 p=modelViewMatrix*vec4(v,1.);
        gl_Position=projectionMatrix*p;
        vec3 normal=normalize(vec3(dir.x*(.412-3.586*t)-dir.y*.102,dir*1.566));
        facing=abs(dot(normalize(-p.xyz),normalize(normalMatrix*normal)));
        sheet=vec2(uv.x,k);
     }
   `,
   fragmentShader:`
     uniform float sgTime,sgNight;
     uniform sampler2D grain;
     varying vec2 sheet;
     varying float facing;
     void main(){
        float noise=(texture2D(grain,sheet*vec2(1.13,1.607)).g-.5)*3.388;
        float streak=(texture2D(grain,sheet*vec2(.681,.813)+vec2(.133*sgTime,0.)).b-.5)*3.278;
        vec3 color=mix(vec3(.317,.535,.567),vec3(.936,.963,.998),clamp(.609+noise+.361*streak,0.,1.));
        float density=clamp(.489+.309*facing+.568*noise+.314*streak,.113,.833);
        gl_FragColor=vec4(color*(1.-.474*sgNight),density);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
     }
   `
 })
 const value={spray,body}
 paints.set(sg,value)
 return value
}
export function fountainJet(root,sg,x,y,z,near){
 const {spray,body}=waterPaint(sg)
 const n=near?900:180,seed=random(163672)
 const pts=new Float32Array(3*n)
 for(let i=0;i<pts.length;i++)pts[i]=seed()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pts,3))
 const dots=new T.Points(geo,spray)
 const core=new T.Mesh(new T.PlaneGeometry(1,1,near?14:6,near?64:26),body)
 for(const obj of [core,dots]){
    obj.geometry.boundingSphere=new T.Sphere(new T.Vector3(.633,.621,0),1.752)
    obj.position.set(x,y,z)
    obj.renderOrder=obj===core?2:3
    obj.name='Merlion Cub • '+(obj===core?'aerated stream':'droplet curtain')
    root.add(obj)
 }
}
