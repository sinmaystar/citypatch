// The post office is lit upwards from the first cornice. On the
// department store the strips follow the two curved wings, meeting
// below the red knots. Work in bays so all three elevations keep the
// same fixture spacing when the smaller fittings leave the scene.
export const squareLight=/* glsl */`
 if(shopProps.w<9.5){
  float dx=abs(uv.x-round(uv.x));
  float h=max(0.,uv.y-6.1);
  float width=.102+.047*min(h,6.);
  float pool=exp(-dx*dx/(width*width));
  float lower=exp(-abs(uv.y-6.28)*.423);
  float upper=exp(-abs(uv.y-16.39)*.842);
  float beams=(2.41*lower+.83*upper)*pool;
  power=.376+.198*lower+.101*upper+beams;
  lamp=mix(vec3(.917,.669,.566),vec3(1.,.462,.123),min(1.,beams));
 }else if(shopProps.w<10.5){
  float fromLamp=abs(uv.y-.077);
  float crown=abs(uv.y-.931);
  float axis=1.-smoothstep(.19,.51,abs(uv.x-.5));
  float spread=.76+.24*axis;
  float flood=spread*(4.84*exp(-fromLamp*6.87)+2.53*exp(-crown*13.52));
  power=.61+flood;
  lamp=mix(vec3(1.,.633,.412),vec3(1.,.52,.128),min(1.,flood));
 }else{
  float h=uv.y*18.48;
  float upper=exp(-abs(h-18.26)*.79);
  float lower=exp(-abs(h-.43)*.63);
  float dx=abs(fract(uv.x)-.5);
  float scallop=exp(-dx*dx*14.);
  float stripe=.35+.65*scallop;
  float knot=exp(-abs(uv.x-4.)*1.78-abs(h-9.82)*.37);
  float bounce=exp(-abs(uv.x-4.)*.81-abs(h-12.)*.18);
  float down=exp(-abs(h-13.86)*1.1);
  float beams=stripe*(1.947*upper+1.42*lower+.64*down)+.683*knot;
  power=.227+.13*bounce+beams;
  lamp=mix(vec3(.847,.696,.736),vec3(1.,.437,.129),min(1.,1.29*beams));
  lamp.gb*=1.-.37*knot;
 }
`
