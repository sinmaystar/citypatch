import {crossings} from '../ramparts/crossings.js'

// The two road decks and the outer face of the barbican limit the cone
// of sky visible from the channel. Project on the bridge soffits first,
// then estimate the leafy skyline over the north bank. Local reflections
// of the masonry and passing traffic come from the current camera depth.
const [west,east]=crossings
const ends=crossings.flatMap(({road})=>[road[1],road[3]])
const north=Math.min(...ends),south=Math.max(...ends)
const metres=(strings,...values)=>strings.reduce((s,part,i)=>s+values[i-1].toFixed(3)+part)

export const moatLight=metres`
  float towardArch(vec2 q){
    float x=max(${west.west}-q.x,q.x-(${east.east}));
    float z=max(${north}-q.y,q.y-${south});
    return 1.-smoothstep(-.53,1.2,max(x,z));
  }
  float underArch(vec2 p,vec2 rise,vec4 edges,float skew){
    vec2 centre=.5*(edges.xz+edges.yw);
    vec2 span=.5*(edges.yw-edges.xz);
    vec2 q=p-centre;
    // In the model the crown is 2.49 m above water. Its fall is
    // quadratic in the road grade and cubic in the spandrel depth.
    float u=min(1.,abs(q.y+.9*rise.y)/span.y);
    float soffit=max(.08,2.49-u*u*(.54+3.84*u));
    q+=rise*soffit;
    q.x-=skew*clamp(.5+.5*q.y/span.y,.0,1.);
    vec2 edge=abs(q)-span;
    return 1.-smoothstep(-.42,.66,max(edge.x,edge.y));
  }
  float deckShade(vec2 p,vec3 r){
    vec2 rise=r.xz/max(.081,r.y);
    float west=underArch(p,rise,vec4(${west.west},${west.east},${west.road[1]},${west.road[3]}),${west.skew});
    float east=underArch(p,rise,vec4(${east.west},${east.east},${east.road[3]},${east.road[1]}),${east.skew});
    return max(west,east);
  }
  float rampartView(vec2 p,vec3 r){
    float soffit=deckShade(p,r);
    float t=18.2/max(.03,r.y);
    vec2 crown=p+r.xz*t;
    float shade=(1.-smoothstep(${north-11},${north+1},crown.y))*
      smoothstep(${west.west-3},${west.east+1},crown.x)*
      (1.-smoothstep(${east.west-1},${east.east+3},crown.x));
    return (1.-soffit)*(1.-shade*towardArch(p));
  }
  vec3 moatSurface(vec3 color,vec3 eye,vec2 motion,vec3 sky,float edge,float humus,float d){
    vec3 n=normalize(vec3(.21*motion.x,1.,.21*motion.y));
    vec3 r=reflect(-eye,n);
    float openSky=rampartView(wp.xz,r);
    float direct=rampartView(wp.xz,sgLightDir);
    float pool=towardArch(wp.xz);
    float canopy=mix(.97,.093,pool)*(1.-.88*pool*deckShade(wp.xz,vec3(0.,1.,0.)));
    float overhead=smoothstep(.478,.984,eye.y);
    float transmission=.016+.984*sgDay*canopy*(.65+.35*direct);
    float suspended=texture2D(xaCurrent,wp.xz*.075+motion*.216).r;
    transmission+=overhead*sgDay*direct*(.395+.49*suspended);
    vec3 silt=mix(vec3(.005,.042,.017),vec3(.067,.099,.043),max(edge*.29,overhead*(1.-smoothstep(.24,3.3,bed))*.73));
    vec3 bedLight=silt*transmission*(.76+.43*humus);
    float cosine=clamp(dot(n,eye),.0,1.);
    float specular=(.099+.875*pow(1.-cosine,2.22))*(1.-.833*overhead);
    float clear=(1.-sgOvercast)*sgDay;
    float zenith=smoothstep(.0,.42,r.y);
    vec3 blue=mix(sgAir,sgZenith,.24+.76*pow(zenith,.66));
    float aureole=smoothstep(.08,.86,dot(r,sgLightDir));
    float path=(1.-smoothstep(.12,.62,r.y))*(.012+.493*aureole);
    blue=mix(blue,sgAir*vec3(1.03,.986,.942),path*(1.-pool));
    vec3 dome=mix(sky,blue,clear*(1.-sgDusk));
    vec3 reflection=dome*mix(vec3(.971,1.162,1.232),vec3(.94,1.,1.),sgOvercast);
    float sun=max(0.,dot(n,normalize(eye+sgLightDir)));
    float glint=pow(sun,1156.)*(.46+1.9*(1.-smoothstep(30.,339.,d)));
    float penumbra=pool*smoothstep(.16,.46,-r.z)*smoothstep(.117,.446,r.y);
    openSky*=1.-penumbra*(1.-smoothstep(.54,.79,r.y));
    vec3 water=bedLight*(1.-.87*specular)+reflection*openSky*specular*(1.-.41*overhead*pool);
    water+=sgSunTint*glint*sgDirect*direct;
    return mix(color,water,clamp(moat*1.78-.39,0.,1.)*smoothstep(.0,.97,sgDay));
  }
`
