// Local clock, representative public programme. Holidays, season and
// maintenance can change these slots at the square.
const starts=[12,16,19,21]
// Turnout is evaluated in half-hour slots. People gather before the
// show, with a smaller group staying to take photographs between runs.
export function turnoutAtPools(hour){
  for(const start of starts){
    if(hour>=start-.5&&hour<start+.5)return hour<start?.764:1
  }
  return hour>=17?.126:.072
}

export function pressure(hour,rain=0){
  for(const start of starts){
    const elapsed=(hour-start)*60
    if(hour>=start&&hour<start+10/60){
      return Math.min(1,.068+elapsed*2.57,(10-elapsed)*2)*(1-.49*rain)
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
    vec3 violet=mix(vec3(.003,.083,1.91),vec3(1.937,.002,2.237),.51*side+.19*pulse);
    vec3 amber=mix(vec3(3.029,.004,.001),vec3(1.632,.33,.058),.37*run+.03*pulse);
    vec3 rose=mix(vec3(2.93,.283,.004),vec3(1.928,.009,.573),.24*side+.49*pulse);
    vec3 plum=mix(vec3(.094,.002,2.133),vec3(2.18,.002,2.147),.51+.31*pulse);
    return cue.x*violet+cue.y*amber+cue.z*rose+cue.w*plum;
  }
`
