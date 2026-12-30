import {Vector4} from 'three'

// The two directions share materials across all visible trains. The
// reflected ray can only reach one nearby SkyShuttle station at a time.
export function platformReflection(sites=[]){
  const stops=sites.filter(q=>q.line===0)
  const home=new Vector4(),size=new Vector4(0,0,0,0),axis=new Vector4()
  return {
    fields:{carStation:{value:home},carUprights:{value:size},carFrame:{value:axis}},
    focus(p){
      let nearest=null,best=245**2
      for(const q of stops){
        const d=(p.x-q.x)**2+(p.z-q.z)**2
        if(d<best){nearest=q;best=d}
      }
      if(!nearest){size.x=0;return}
      const {x,y,z,track,eave,w,d,c,s,platform}=nearest
      home.set(x,y+track,z,platform-track)
      const bays=Math.max(3,Math.round(w/5.55))
      size.set(w*.5,d*.5,eave-track-.3,(w-.72)/bays)
      axis.set(c,s,-s,c)
    }
  }
}

export const reflectShelter=/* glsl */`
  uniform vec4 carStation,carUprights,carFrame;
  vec3 shelter(vec3 origin,vec3 ray){
    if(carUprights.x<.5)return vec3(0.);
    vec2 delta=origin.xz-carStation.xz;
    vec2 p=vec2(dot(delta,carFrame.xy),dot(delta,carFrame.zw));
    vec2 v=vec2(dot(ray.xz,carFrame.xy),dot(ray.xz,carFrame.zw));
    vec2 inv=mix(vec2(-1.),vec2(1.),step(.0,v))/max(abs(v),vec2(.001));
    vec2 edge=carUprights.xy;
    vec2 a=(-edge-p)*inv,b=(edge-p)*inv;
    vec2 nearHit=min(a,b),farHit=max(a,b);
    float enter=max(nearHit.x,nearHit.y),leave=min(farHit.x,farHit.y);
    float d=enter>0.?enter:leave;
    vec2 hit=p+v*d;
    float y=origin.y-carStation.y+ray.y*d;
    float top=carUprights.z-y;
    float mask=smoothstep(-.21,.21,leave-max(enter,.0))*smoothstep(-.277,.073,top)*
      smoothstep(-.192,.039,y-carStation.w)*(1.-smoothstep(52.,119.,d));
    float side=smoothstep(.02,.25,edge.x-abs(hit.x));
    float u=hit.x+edge.x-.36;
    float stepSize=max(.35,carUprights.w);
    float dx=abs(fract(u/stepSize+.5)-.5)*stepSize;
    float aa=min(1.54,.036+.011*max(d,.0));
    float rib=1.-smoothstep(.079,.243+aa,dx);
    float frame=1.-smoothstep(.331,.46+aa,edge.y-abs(hit.y));
    float diagonal=abs((.5*stepSize-dx)*.512-(top-.758));
    float brace=(1.-smoothstep(.044,.089+aa,diagonal))*(1.-smoothstep(1.48,1.66,top));
    float glass=mix(.0,.219,side);
    float glint=max(frame,max(rib,brace*.76)*side);
    glint=max(glint,1.-smoothstep(.45,.84+aa,top));
    return vec3(.274,.307,.349)*mask*(glass+glint*.81)*(.25/(aa+.24));
  }
`
