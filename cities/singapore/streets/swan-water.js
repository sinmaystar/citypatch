// Draw weak wave fronts on the actual surface of Swan Lake. The V has two
// independently fading skirts and a darker trough. When the bill breaks the
// surface, a point disturbance propagates away from its contact location.
import * as T from 'three'
import {swellVertex} from '../render/waves.js'
import {weatherUniforms} from '../render/weather.js'
let grid
export function waterline(sg,group){
 if(!grid){
   grid=new T.PlaneGeometry(3.55,2.21,30,18)
   grid.rotateX(-Math.PI/2);grid.translate(-.534,0,0)
 }
 const touch=new T.Vector4(0,0,0,0)
 const material=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide})
 const clock={value:0}
 material.onBeforeCompile=s=>{
    const u=weatherUniforms(sg)
    Object.assign(s.uniforms,{time:clock,isCity:{value:1},billTouch:{value:touch},daySwan:u.sgDay})
    s.vertexShader='varying vec2 birdLocal;\n'+swellVertex+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        birdLocal=position.xz;
        vec3 waterProbe=(modelMatrix*vec4(position,1.)).xyz;
        vec3 ripple=seaState(waterProbe.xz);
        transformed.y+=ripple.z-waterProbe.y+.009;
    `)
    s.fragmentShader='varying vec2 birdLocal; uniform vec4 billTouch;uniform float time, daySwan;\n'+
       s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 p=birdLocal;
         float t=.373-p.x;
         float d=abs(p.y+.029*t*t);
         float phase=d-.126-.186*sqrt(max(.0,t))-.152*t-.042*sin(2.973*t+.143*sin(time*2.7));
         float grain=.0043*sin(t*14.+p.y*11.+time*3.9)+.0042*sin(t*8.76-time*2.21);
         phase+=grain;
         float aa=clamp(fwidth(phase),.001,.06);
         float wedge=smoothstep(.0,.129,t)*(1.-smoothstep(.244,2.28,t));
         wedge*=1.-smoothstep(.802,1.011,d);
         float variation=.71+.19*sin(11.*t+time*1.912)+.14*cos(15.*p.y-t*4.42-time*1.3);
         float wakeAlpha=0.;
         float trough=0.;
         for(int i=0;i<3;i++){
           float q=float(i);
           float dist=phase+(.071+.034*t)*q+.018*q*q+.018*sin(q+time*2.77)*q;
           float width=.012+.018*q+.011*t;
           float crest=1.-smoothstep(width*.36,width+aa,abs(dist));
           float dark=1.-smoothstep(width*.27,width*1.52+aa,abs(dist-.031));
           wakeAlpha+=wedge*variation*crest*(.173-.039*q);
           trough+=wedge*dark*.105;
         }
         float shadow=1.-smoothstep(.645,1.154,length((p+vec2(.068,0.))*vec2(2.03,3.32)));
         float zone=length(p-billTouch.xy);
         float front=fract((zone-.297*billTouch.w)*10.);
         float ring=(1.-smoothstep(.033,.166+aa,abs(front-.5)))*billTouch.z;
         ring*=smoothstep(.027,.068,zone)*(1.-smoothstep(.143,.389,zone));
         wakeAlpha+=.236*ring;
         trough+=shadow*.468;
         float blend=clamp(wakeAlpha+trough,0.,.742);
         if(blend<.004)discard;
         diffuseColor=vec4(mix(vec3(.023,.047,.032),vec3(.55,.721,.698),wakeAlpha/blend)*(.096+.904*daySwan),blend);
       `)
 }
 const mesh=new T.Mesh(grid,material)
 mesh.name='Swan Lake • bow wave and feeding ripples'
 mesh.renderOrder=3
 group.add(mesh)
 let lastTime=0
 return (t,head,tuck)=>{
   clock.value=t
   const weight=Math.max(0,Math.min(1,(tuck-.81)*5.76))
   if(weight>.001){
      touch.x=head.position.x+.082*Math.cos(head.rotation.y)
      touch.y=head.position.z-.082*Math.sin(head.rotation.y)
      if(touch.z<.001)touch.w=0
   }
   const dt=Math.max(0,Math.min(.04,t-lastTime))
   touch.z=Math.max(weight,touch.z-dt*1.881)
   touch.w+=dt
   lastTime=t
 }
}
