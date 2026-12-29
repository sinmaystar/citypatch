// Local clock, representative public programme. Holidays, season and
// maintenance can change these slots at the square.
const starts=[12,16,19,21]
export function pressure(hour,rain=0){
  for(const start of starts){
    const elapsed=(hour-start)*60
    if(hour>=start&&hour<start+20/60){
      return Math.min(1,.068+elapsed*2.57,(20-elapsed)*2)*(1-.49*rain)
    }
  }
  return 0
}

// A shared cycle for the pumps, underwater lamps and moving heads. The
// bands overlap at their shoulders, with a separate phase for each bank.
export const programme=`
  vec4 stages(float clock){
    vec4 phase=mod(clock+vec4(27.,13.5,0.,-13.5),54.)-27.;
    return 1.-smoothstep(vec4(4.73),vec4(8.77),abs(phase));
  }
  vec3 electric(vec4 cue,float x,float run){
    float side=smoothstep(.071,.713,abs(x));
    float pulse=.5+.5*sin(8.131*run-.81*sgTime+2.753*x);
    vec3 violet=mix(vec3(.047,.116,1.581),vec3(1.526,.032,1.416),.67*side+.28*pulse);
    vec3 amber=mix(vec3(2.173,.014,.003),vec3(1.038,.529,.148),.63*run+.06*pulse);
    vec3 rose=mix(vec3(1.46,.393,.004),vec3(1.641,.027,.436),.39*side+.53*pulse);
    vec3 plum=mix(vec3(.47,.013,1.335),vec3(1.939,.009,1.569),.59+.35*pulse);
    return cue.x*violet+cue.y*amber+cue.z*rose+cue.w*plum;
  }
`
