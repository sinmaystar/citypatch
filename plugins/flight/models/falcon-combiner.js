import * as T from 'three'

// The green linework is projected onto the curved sight pane, leaving the
// centre open for the existing HUD. Angles come from the displayed horizon.
// Speeds, tracking and firing decisions remain with the flight controller.
export function combiner(root,pulse){
 const pose={value:new T.Vector4()},haze={value:new T.Vector3()}
 const layer=new T.ShaderMaterial({
   uniforms:{pulse,pose,haze},transparent:true,depthWrite:false,
   vertexShader:`varying vec2 p;varying vec3 eye;
     void main(){
       p=uv*2.-1.;
       eye=(modelViewMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*vec4(eye,1.);
     }`,
   fragmentShader:`
     uniform vec4 pulse,pose;
     uniform vec3 haze;
     varying vec2 p;varying vec3 eye;
     float aa(float d,float f){
       float dx=max(.00025,fwidth(d)*.68);
       return 1.-smoothstep(f-dx,f+dx,d);
     }
     float segment(vec2 q,vec2 a,vec2 b){
       vec2 d=b-a;
       return length(q-a-d*clamp(dot(q-a,d)/dot(d,d),0.,1.));
     }
     void main(){
       vec3 ray=normalize(eye);
       vec2 q=4.55*ray.xy;
       // Cut glass with filed upper corners and a visible polished edge.
       float rim=min(1.-max(abs(p.x),p.y),1.903-abs(p.x)-p.y);
       if(rim<0.)discard;
       float edge=aa(rim,.005);
       float safety=smoothstep(.023,.089,rim);
       vec2 side=vec2(abs(q.x),q.y);
       // Intersect camera rays with the local horizon. This remains
       // aligned when the pilot looks up, the camera rolls or the pane
       // moves relative to the pilot during a touchdown.
       vec2 vertical=normalize(pose.xy);
       vec2 sky=vec2(dot(q,vertical.yx*vec2(1.,-1.)),dot(q,vertical));
       vec2 k=vec2(abs(sky.x),asin(clamp(dot(ray,pose.xyz),-1.,1.))*4.55);
       float rung=clamp(floor(k.y/.3971+.5),-5.,5.);
       float signTick=sign(rung);
       float row=k.y-.3971*rung;
       float thick=abs(rung)<.5?1.:.46;
       float stop=.414+.19*thick;
       float start=.224+.04*(1.-thick);
       float d=segment(vec2(k.x,row),vec2(start,0.),vec2(stop,0.));
       float stepLine=segment(vec2(k.x,row),vec2(stop,0.),vec2(stop,-.032*signTick));
       float broken=signTick<-.5?1.-smoothstep(.48,.56,abs(fract(k.x*13.)-.5)*1.4):1.;
       float ladder=max(aa(d,.0069)*broken,aa(stepLine,.006))*(.65+.34*thick);
       float cut=max(aa(d,.0129)*broken,aa(stepLine,.012))*(.64+.36*thick);
       float reference=aa(segment(side,vec2(.163,.0),vec2(.24,0.)),.007);
       // Marks outside the horizon denote bank. A fixed arrow is separate
       // from the existing aiming reticle drawn in the gameplay canvas.
       float angle=atan(abs(sky.x),sky.y);
       float r=length(sky);
       float graduations=clamp(floor(angle/.174533+.5),0.,5.);
       float l=mod(graduations,3.)<.5?.041:.021;
       float tick=aa(abs(angle-graduations*.174533),.011)*aa(abs(r-(.551+l*.5)),l*.5);
       float index=aa(segment(side,vec2(.003,.536),vec2(.031,.5)),.007);
       float sym=max(max(ladder,reference),max(tick*.81,index));
       sym*=safety*smoothstep(.116,.174,length(q));
       float fire=clamp(pulse.w*.48,0.,1.);
       float gleam=smoothstep(.67,.966,p.y)*(1.-smoothstep(.12,1.,abs(p.x-haze.x*.376)));
       float halo=.095+.086*gleam+.042*clamp(haze.y,0.,1.);
       vec3 tint=mix(vec3(.052,.29,.303),vec3(1.,.368,.093),fire);
       vec3 lines=mix(vec3(.014,.98,.453),vec3(.994,.69,.20),pose.w);
       float shadow=cut*safety*(1.-sym);
       vec3 color=mix(tint,vec3(.002,.036,.031),shadow);
       color=mix(color,lines,clamp(sym*1.23,0.,1.));
       float alpha=max(halo+.366*edge+.108*fire,max(sym*.99,shadow*.63));
       gl_FragColor=vec4(color,alpha);
       #include <colorspace_fragment>
     }`
 })
 const pane=new T.PlaneGeometry(.452,.436,16,12),p=pane.attributes.position
 for(let i=0;i<p.count;i++){
    const t=p.getY(i)/.436+.5
    p.setX(i,p.getX(i)*(1.052-.093*t))
    p.setZ(i,.016*(p.getX(i)/.226)**2)
 }
 const o=new T.Mesh(pane,layer)
 o.name='Sight • bank and horizon'
 o.position.set(0,-.052,-.968)
 o.rotation.x=-.229
 root.add(o)
 const up=new T.Vector3(),sun=new T.Vector3(-49,75,39).normalize()
 return (v,camera)=>{
   up.set(0,1,0).transformDirection(camera.matrixWorldInverse)
   haze.value.copy(sun).transformDirection(camera.matrixWorldInverse)
   pose.value.set(up.x,up.y,up.z,v.variant===1?1:0)
 }
}
