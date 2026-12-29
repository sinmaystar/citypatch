// Shadows, fins and scales belong to the water shading pass. All these
// details are below the opaque surface and inherit its moving refraction.
export const pond=`
  vec3 gardenPond(vec3 color,vec2 p,vec2 motion,vec3 eye){
    vec2 origin=p-vec2(2241.,5171.47);
    if(dot(origin,origin)>28.||eye.y<.092)return color;
    float glint=clamp(dot(motion,vec2(.62,.34)),.0,.192);
    for(int i=0;i<15;i++){
      float k=float(i),phase=k*9.71;
      float radius=.92+.327*mod(k,6.);
      float ang=.24*sgTime/(.72+radius*.32)+phase+.26*sin(sgTime*.54+phase);
      vec2 at=vec2(1.36*cos(ang),sin(ang));
      float drift=.11+.08*cos(phase+.63*sgTime);
      vec2 q=origin-radius*at+motion*.146+eye.xz*drift;
      if(dot(q,q)>.32)continue;
      vec2 f=normalize(vec2(-1.36*sin(ang),cos(ang)));
      float bend=sin(6.4*sgTime+phase);
      float size=.78+.19*sin(k*32.);
      vec2 b=vec2(dot(q,f),dot(q,vec2(f.y,-f.x)))/size;
      b.y+=.112*bend*smoothstep(-.09,.53,-b.x);
      float edge=abs(b.y);
      float tail=step(-.60,b.x)*(1.-smoothstep(-.42,-.31,b.x))*
        step((-.47-b.x)*.69,edge)*step(edge,.037-.45*(b.x+.368));
      float head=length((b-vec2(.108,0.))*vec2(2.97,8.13));
      float core=length((b-vec2(-.103,0.))*vec2(3.14,11.16));
      float fin=length(vec2((b.x+.35*edge)*11.,(edge-.097)*12.));
      float body=1.-smoothstep(.84,1.,min(head,core));
      float alpha=max(body,max(tail*.57,.47*(1.-smoothstep(.78,1.,fin))));
      vec3 orange=vec3(.79,.102,.006),ivory=vec3(.93,.82,.64);
      float spot=sin(b.x*22.+phase)+.8*sin(b.y*29.-b.x*13.+phase);
      vec3 skin=mix(orange,ivory,smoothstep(-.221,.227,spot+.71*cos(phase)));
      skin=mix(skin,vec3(.021,.017,.008),step(1.42,spot));
      float pupil=length(vec2(b.x-.269,edge-.072));
      skin*=.28+.72*smoothstep(.015,.03,pupil);
      float mask=clamp(alpha*(.96-drift*1.58)*smoothstep(.061,.324,eye.y),0.,.92);
      color=mix(color,skin*mix(.16,.73,sgDay)+glint*.21,mask);
    }
    return color;
  }
`
