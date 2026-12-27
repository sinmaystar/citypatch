import {waterFinish} from './water-finish.js'

// Static seasonal illuminations are evoked here with original colours
// gently swept across the curtain. The emitters are fixed to the weir.
export const projectedSpectrum=`
 vec3 projectedWaterLight(vec3 p){
    float elapsed=rainTime*.173;
    float a=atan(p.z,p.x);
    float y=clamp((p.y+5.6)/39.36,0.,1.);
    // Submerged uplights, blue and lilac spotlights at the oculus, then
    // a slower sweep of rose light across the falling droplets. Keep
    // the highlights local to the arc facing each light source.
    float pool=.5+.5*cos(1.344*elapsed+.233+1.92*y);
    vec3 low=mix(vec3(.044,.126,.617),vec3(.457,.087,.654),pool);
    vec3 high=mix(vec3(.327,.094,.517),vec3(.141,.117,.574),.5+.5*cos(elapsed+.4*y));
    float wash=sin(2.63*elapsed+1.21*y+.27*cos(3.*a+2.3*y));
    float rose=smoothstep(.16,.958,wash)*smoothstep(.122,.661,y);
    vec3 tint=mix(low,high,smoothstep(.211,.915,y+.14*cos(elapsed+1.6)));
    tint=mix(tint,vec3(.608,.126,.296),.784*rose);
    float sweep=.5+.5*cos(9.41*y-.937*elapsed+.417*sin(3.*a+1.723*elapsed));
    float rays=.5+.5*cos(a*12.+.291*sin(2.*elapsed)+y*.37);
    // Some GPU approximations of cos overshoot -1 at a trough.
    // A fractional power of even a tiny negative number poisons the
    // complete highlight mip pyramid. Use products for integer powers.
    sweep=clamp(sweep,0.,1.);rays=clamp(rays,0.,1.);
    float u=sweep*sweep*sweep;
    float stripes=rays*rays*rays;
    float beam=u*u*sqrt(sweep)*(.086+.306*stripes);
    vec3 pearl=mix(vec3(.112,.212,.433),vec3(.644,.515,.622),rose);
    tint+=pearl*beam;
    tint+=vec3(.389,.277,.449)*stripes*rays*rays*(.131+.29*smoothstep(.731,.974,y));
    tint*=.811+.223*y;
    tint*=.712+.288*smoothstep(-5.62,.9,p.y);
    return tint;
 }
`
// Project onto the curved sheet. The petals dissolve with the same
// streaks that carry the ripples, so no flat display remains in a gap.
const rainProjection=`
  if(projectionGain>0.){
    float t=rainTime*.77;
    float band=smoothstep(.62,4.36,p.y)*(1.-smoothstep(32.16,33.78,p.y));
    float rain=projectionGain*band;
    // Three oblique projections around the oculus. Feather the join
    // behind each group of petals with an angular falloff.
    float wrapA=fract((a-1.570796)*.4774648293+.5)-.5;
    float strip=wrapA*2.094395;
    float shadow=1.-smoothstep(.73,1.04,abs(strip));
    float wet=.372+.726*streakField+.163*roll;
    float height=(p.y-17.316)*.158;
    float swell=.5+.5*cos(t*.413+.34*sin(t*.578));
    float burst=.5+.5*cos(t*.317+.68*sin(t*.29));
    float rollY=.738*sin(t*.56);
    float fan=sin(9.*a+1.22*t+height*2.93+.397*roll);
    float sequence=(p.y-17.4)*.141+.58*rollY;
    float stagger=floor(sequence+.5);
    vec2 mark=vec2(.982*strip+.023*fan+.196*sin(stagger*4.79+.44*t),
                   (fract(sequence+.5)-.5)*2.37+.034*roll);
    float axis=atan(mark.y,mark.x)+.091*t+.82*stagger+.081*sin(height*2.+t);
    float petal=cos(5.*axis+.235*sin(3.*axis-t*.46));
    float dist=length(mark);
    float sheath=.366+.124*cos(3.*axis+.327*t)+.147*petal;
    float blossom=dist-(sheath+.134*burst)*(.676+swell*.62);
    float vein=abs(blossom)+.127*abs(sin(5.*axis));
    float edgeLight=1.-smoothstep(.018,.325,vein);
    float petalLight=(1.-smoothstep(-.16,.056,blossom))*(.271+.327*petal);
    float seedLight=1.-smoothstep(.031,.214,dist);
    float filament=1.-smoothstep(.032,.258,abs(height+.52*fan-.771*sin(t*.467-.66*strip)));
    float ribbons=.5+.5*cos(6.37*height+1.147*t-1.316*fan+.43*roll);
    vec3 anther=vec3(1.063,.714,.367),ivory=vec3(.831,.848,.96);
    vec3 indigo=mix(vec3(.027,.059,.363),vec3(.027,.356,.515),ribbons);
    vec3 magenta=mix(vec3(.664,.073,.223),vec3(.427,.072,.798),swell);
    vec3 orchid=magenta*(.133+.263*fan+petalLight);
    orchid=shadow*(orchid+ivory*edgeLight*.462+anther*seedLight*.591);
    vec3 arcs=indigo*(.583+.713*ribbons)+ivory*(.431*filament+.073*glint);
    vec3 art=mix(arcs,arcs*.324+orchid,smoothstep(.074,.765,burst));
    // Bloom in suspended droplets outlives the focus of a projector.
    // A broad violet column remains visible under each travelling petal.
    float penumbra=.179+.542*(1.-smoothstep(3.,13.,p.y))+.144*rim;
    vec3 local=vec3(.677,.039,.879)*penumbra+vec3(.499,.038,.61)*(.16+.359*wet);
    vec3 scattered=max(art,vec3(.0))*(.364+.71*wet)*(.424+.41*wisp)+local;
    // The beams only catch the drops. Leave the darker streaks optically
    // thin so the far side of the valley can be seen through the image.
    float drops=clamp(.51+.88*(wet-.703)+.721*whitewater+.39*(beadsLit-.5),.0,1.);
    scattered+=vec3(.094,.022,.126)*smoothstep(.31,.89,drops)*smoothstep(9.6,23.,p.y);
    scattered*=.726+.777*drops+.384*whitewater;
    outgoingLight=mix(outgoingLight,scattered,.791*rain);
    diffuseColor.a=mix(diffuseColor.a,min(.792,diffuseColor.a*(.403+.786*drops+.048*burst)),rain);
  }
`


// The room receives the light of the whole vertical curtain. Reconstruct
// the foot, crown and nearest point on the arc in metres, in linear light.
const room=`
  if(projectionGain>.001&&abs(world[3].x-11986.86)<106.&&z<139.){
    vec3 local=p-vec3(11986.86,0.,-9412.2);
    float r=length(local.xz);
    if(r<70.&&local.y<42.7&&local.y> -6.56){
      float h=local.y;
      float height=clamp((h+6.22)/40.,0.,1.);
      float lower=1.-smoothstep(2.94,6.6,h);
      float crown=smoothstep(22.,37.,h);
      vec3 facing=vec3(-local.x,clamp(h,5.,31.5)-h,-local.z);
      float incidence=max(.0,dot(n,facing/max(.002,length(facing))));
      float reach=1.-smoothstep(29.,69.,r);
      float shaft=10./sqrt(100.+r*r);
      float sill=1./(1.+.025*(r-6.)*(r-6.)+.019*(h-4.18)*(h-4.18));
      float gate=projectionGain*reach*(1.-smoothstep(96.,139.,z));
      float time=clock*.173;
      float pulse=.5+.5*cos(1.344*time+.233+1.92*height);
      vec3 floorLamp=mix(vec3(.063,.181,.767),vec3(.615,.087,.744),pulse);
      vec3 violet=mix(vec3(.577,.119,.721),vec3(.106,.122,.776),.5+.5*cos(time+.4*height));
      vec3 light=mix(floorLamp,violet,smoothstep(.176,.739,height));
      float pattern=.74+.26*cos(7.*height-1.347*time+.35*sin(local.z*.11+time));
      float tone=dot(color,vec3(.22,.71,.07));
      float receiver=gate*(1.-smoothstep(.34,.97,tone))*mix(.42,1.,transmitted);
      float fill=(.264+.736*incidence)*shaft*shaft*(.481+.566*crown)+.25*sill;
      float shadowMix=mix(.87,.21,lower)*receiver;
      float a=atan(local.z,local.x+.00001);
      float beam=max(.0,cos(11.*a-.041*h+time*.076));
      float arc=beam*beam*beam;
      float foliage=smoothstep(11.,18.,r)*(1.-smoothstep(24.,48.,r))
                   *smoothstep(3.,13.,h)*(1.-smoothstep(28.,39.,h));
      float uprights=max(.0,cos(7.*a+.049*h+1.33));
      float back=(.115+.66*arc+.24*uprights)*(1.-smoothstep(12.,37.,r));
      vec3 accent=vec3(.053,.128,.578)*foliage*back*(.46+.69*incidence);
      accent+=vec3(.097,.148,.361)*crown*(.23+.77*arc)*shaft;
      float wall=1.-smoothstep(9.,18.,r);
      float flare=wall*(.23+.864*arc)*smoothstep(3.75,6.1,h)*(1.-smoothstep(7.,9.1,h));
      color*=mix(vec3(1.),vec3(.114,.146,.263),shadowMix);
      vec3 reflectance=clamp(.014+sqrt(max(color,vec3(0.)))*1.18,vec3(0.),vec3(.85));
      color+=receiver*reflectance*(light*(fill*pattern+.24*flare)+accent)*exp(-1.33*ao);
    }
  }
`

export function mountProjection(scene,onDispose){
  const gain={value:0}
  const detach=waterFinish(scene).mount({
    id:'rain-projection',
    uniforms:{projectionGain:gain},
    declarations:'uniform float projectionGain;'+projectedSpectrum,
    tint:'mix(ambientWaterLight(p),projectedWaterLight(p),projectionGain)',
    room:{declarations:'uniform float projectionGain;',bounce:room},sheet:rainProjection
  })
  onDispose(detach)
  return strength=>{gain.value=strength}
}
