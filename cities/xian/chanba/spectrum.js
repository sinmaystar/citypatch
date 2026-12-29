export const spectrum=`
  vec3 towerLamp(float y){
    float a=smoothstep(6.,85.,y);
    float t=.5+.5*cos(.083*sgTime);
    vec3 pool=mix(vec3(.056,.58,1.),vec3(.133,.149,1.),smoothstep(.02,.36,a));
    vec3 mid=mix(vec3(.132,.149,1.),vec3(.971,.156,.52),smoothstep(.38,.67,a));
    vec3 top=mix(vec3(.97,.387,.16),vec3(.977,.911,.55),smoothstep(.77,1.,a));
    vec3 band=mix(mix(pool,mid,smoothstep(.26,.43,a)),top,smoothstep(.65,.78,a));
    return mix(vec3(.284,.203,1.),band,t);
  }
`
