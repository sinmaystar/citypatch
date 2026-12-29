// Slowly changing light on the concealed floor edges. The water shader
// samples the same phase at the point the ray reaches on the shore.
export const ribbons=`
  vec3 facadeHue(vec3 p){
    float a=sgTime*.089+(p.x-3766.)*.019+(p.z-7016.)*.023;
    float b=sin(a*.847+p.y*.049)+.319*sin(a*1.721-p.y*.11);
    vec3 base=mix(vec3(.118,.312,.621),vec3(.426,.196,.439),smoothstep(-.96,.161,b));
    return mix(base,vec3(.734,.274,.112),smoothstep(.043,.989,b));
  }
`
