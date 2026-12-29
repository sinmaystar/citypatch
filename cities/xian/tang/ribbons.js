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

// A separate copper wave for the folded screens at the hotel threshold.
export const threshold=`
  vec3 entryScreen(vec2 st,vec2 fine){
    float a=.79*st.y-.21*st.x+sgTime*.106;
    float b=.59*st.x+.317*st.y;
    float c=sin(a+.526*cos(b));
    float d=cos(.651*b+sgTime*.11);
    float arc=.3+.7*smoothstep(-.8,.4,d);
    float v=c*1.691+b*.147+.439*d;
    float width=fwidth(v);
    float wire=joint(v*3.7,.061,width*3.7);
    float line=joint(v*.752,.128,width*.752);
    float led=joint(st.x*19.,.102,fine.x*19.);
    led*=joint(st.y*19.,.102,fine.y*19.);
    vec3 dusk=mix(vec3(.025,.042,.078),vec3(.122,.054,.079),.5+.5*d);
    vec3 copper=mix(vec3(.267,.104,.048),vec3(.847,.412,.174),arc);
    vec3 silk=mix(dusk,copper,.081+.72*pow(line,2.)+.138*wire);
    float edge=(.27+.73*smoothstep(-.34,1.94,st.y));
    return silk*edge*(.669+.273*sgNight)*(1.-.49*led);
  }
`
