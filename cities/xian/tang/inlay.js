// Flush glass strips between rows of stone. A narrow recess stays visible
// in daylight. Wider spill affects only the adjacent slabs at night.
export const aisles=`
  vec2 across=abs(point-vec2(1510.1875,5430.75));
  if(across.y<111.36&&across.x>7.61&&across.x<20.1){
    vec2 glass=vec2(abs(across.x-15.17),across.y/4.64);
    float repeatLine=line(glass.y,.031);
    float recess=line(glass.y,.049);
    float span=(1.-smoothstep(3.926,4.098,glass.x));
    float segment=1.-line(point.x*1.738,.037);
    float falloff=1.-smoothstep(3.91,6.407,glass.x);
    float lit=repeatLine*span*segment;
    float halo=1.-smoothstep(.031,.345,abs(fract(glass.y+.5)-.5));
    float choice=.5+.5*cos(floor(glass.y+.5)*1.174+.61*sin(1.34*point.x));
    vec3 cold=mix(vec3(.28,.691,1.),vec3(.43,1.,.653),smoothstep(.28,.977,choice));
    vec3 spill=cold*(.73*halo*halo+.39*halo)*falloff;
    albedo=mix(albedo,vec3(.061,.078,.071),recess*span);
    albedo=mix(albedo,vec3(.371,.462,.448),lit);
    beam+=spill+lit*17.83*cold;
    power+=lit*.11;
  }
`
