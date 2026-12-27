// Display rendering for the Singapore daylight plate, in linear Rec.709.
// The shadowed sky contributes to a broad, cool fill. Its spectrum should
// not tint all stone, palm bark and asphalt a uniform blue. Keep distinctly
// coloured surfaces (HDB panels, buses, temple tiles) and the sunset.
export const aerialLight=`
  vec3 daylightLens(vec3 rgb,vec3 ray,vec3 p,float z,float shade){
    float midday=sgDay*(1.-sgDusk)*(1.-.68*sgRain);
    float l=dot(rgb,vec3(.2126,.7152,.0722));
    float glass=1.-smoothstep(.05,.45,l);
    float minC=min(rgb.x,min(rgb.y,rgb.z));
    float maxC=max(rgb.x,max(rgb.y,rgb.z));
    float sat=(maxC-minC)/max(.0000001,maxC);
    float cool=smoothstep(-.019,.048,rgb.z-rgb.x);
    float under=1.-smoothstep(.041,.43,l);
    float faint=1.-smoothstep(.382,.815,sat);
    float grey=clamp(.052+.19*faint+.148*cool*glass,.0,.47);
    vec3 neutral=mix(rgb,vec3(l),grey);
    neutral*=vec3(1.008,.995,.975)+vec3(.066,.057,.049)*under;
    neutral+=under*shade*vec3(.0069,.0068,.0061);
    rgb=mix(rgb,neutral,midday);
    if(z<clip.y*.992&&z>9.){
      float range=max(.0,length(ray)*z-9.);
      // Sub-kilometre aerosol scattering. The long-range density already
      // applied by the scene rises quadratically. Blend out beyond it.
      float height=clamp(.5*(p.y+world[3].y),0.,2000.);
      float low=exp(-height*.00251);
      float thickness=range*sgHaze*(1.-.487*sgRain);
      float air=exp(-thickness*thickness)*(1.-exp(-.994*thickness));
      float towards=smoothstep(.28,.94,dot(normalize(ray),sgSolar));
      vec3 haze=sgAir*vec3(.765,.806,.887)+sgSunTint*(.161*towards)*sgDirect;
      float factor=low*air*smoothstep(.0,97.,range);
      rgb=mix(rgb,haze,factor*(.381+.619*sgDay));
    }
    return rgb;
  }
`
