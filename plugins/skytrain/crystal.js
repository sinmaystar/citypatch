// The canted information panels, longitudinal coves, saloon lino and
// moulded seats belong to the coach. Reflections stay in its local
// coordinates as the articulated train rounds the Changi guideway.
import * as T from 'three'
import {t as msg} from './messages.js'

// Only the passenger's train needs legible close-up information.
// Layout uses four strips. A change in the running phase redraws the
// shared atlas once for all six cars and both faces.
export function coachDirectory(banner,landmark){
 if(typeof document==='undefined')return {update(){}}
 const paper=document.createElement('canvas')
 paper.width=1536;paper.height=944
 const c=paper.getContext('2d'),map=new T.CanvasTexture(paper)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4;map.userData.dispose=true
 let previous
 function update(from,zone,next){
   const key=String(from)+':'+next+':'+zone
   if(previous===key)return
   previous=key
   c.textBaseline='middle'
   const ink=(msg,x,y,h,colour,bold=600)=>{
      c.fillStyle=colour
      c.font=bold+' '+h+'px "Helvetica Neue",Arial,"PingFang SC",sans-serif'
      c.fillText(msg,x,y)
   }
   c.fillStyle='#13171a';c.fillRect(0,0,1536,944)
   const grad=c.createLinearGradient(0,0,0,559)
   grad.addColorStop(0,'#064677');grad.addColorStop(1,'#155d8c')
   c.fillStyle=grad;c.fillRect(0,0,1536,559)
   for(let i=0;i<2;i++){
      const y=280*i
      c.fillStyle='#1c8ca8';c.fillRect(0,y,1536,54)
      ink(banner,64,y+30,28,'#ffffff',700)
      ink('T'+from+'     →     T'+next,983,y+30,28,'#e2f7fd')
   }
   ink('T'+next,57,167,167,'#f9f7ec',650)
   ink(msg(zone===2?'coach.arriving':'coach.next'),369,103,46,'#8bdeee',500)
   ink(msg('coach.terminal',{terminal:next}),368,197,95,'#ffffff')
   c.strokeStyle='#94c3d1';c.lineWidth=10;c.beginPath();c.moveTo(177,418);c.lineTo(1348,418);c.stroke()
   for(const [i,x] of [177,773,1348].entries()){
      c.fillStyle=i===zone?'#ffdc80':'#f4feff';c.beginPath();c.arc(x,418,i===1?15:21,0,Math.PI*2);c.fill()
      ink(i===1?landmark:'T'+(i===0?from:next),x-(i===1?143:51),494,i===1?44:63,'#fffcf0')
   }
   ink(msg('coach.clearDoors'),76,666,65,'#eedcc4')
   ink(msg(zone===2?'coach.arrival':'coach.destination',{terminal:next}),134,850,88,'#ffb755')
   ink('T'+next,1252,849,114,'#fff0bc')
   map.needsUpdate=true
 }
 return {map,update}
}

export const saloon=`
 vec3 globalRay=reflect(-eye,n);
 float into=1.-smoothstep(3.6,12.708,distanceEye);
 float ciel=smoothstep(-.173,.461,globalRay.y);
 float strip=pow(.5+.5*cos(globalRay.x*14.-globalRay.z*9.),11.);
 vec3 cold=mix(vec3(.116,.171,.163),vec3(.684,.771,.817),ciel)*(.784+.274*strip)*(1.-sgNight*.672);
 float interior=(1.-smoothstep(1.091,1.311,abs(p.z)))*(1.-smoothstep(3.05,3.212,p.y))*smoothstep(.91,1.04,p.y);
 vec3 light=vec3(.437,.397,.365)+.396*cold+.286*sgDay;
 vec3 lamp=vec3(1.,.863,.667);
 float rim=pow(1.-incidence,3.3);
 vec3 cloud=mix(vec3(.379,.411,.425),vec3(.153,.192,.237),smoothstep(.46,1.0,globalRay.y));
 vec3 satin=lamp*pow(max(0.,cos(globalRay.x*6.19+globalRay.z*3.7)),21.)*smoothstep(-.082,.537,globalRay.y);
 float seam=pow(.5+.5*sin(globalRay.y*22.36+globalRay.x*3.73),5.);
 vec3 outside=outgoingLight;
 float coat=cladding==2.?.381:.074;
 outgoingLight=mix(outgoingLight,cold*raw,coat);
 outgoingLight+=raw*vec3(.512,.463,.437)*(.354+.392*into);
 outgoingLight+=interior*lamp*(.183+.294*sgNight)*raw;
 if(cladding==41.){
   // Broken bands of the windows and the two 3 m high light boxes,
   // sharply reflected across the radius of a 37 mm steel stanchion.
   vec3 steelRay=reflect(-normalize(localEye),normalize(coachNormal));
   float softness=clamp(length(fwidth(steelRay))*.74,.012,.53);
   vec3 ceiling=p+steelRay*(2.973-p.y)/max(.035,steelRay.y);
   float strip=abs(abs(ceiling.z)-.913);
   float coves=(1.-smoothstep(.022,.248+softness*1.36,strip))*smoothstep(.043,.252,steelRay.y);
   coves*=1.-smoothstep(4.417,5.332,abs(ceiling.x));
   vec3 view=p+steelRay*(1.205-sign(steelRay.z)*p.z)/max(.051,abs(steelRay.z));
   float window=smoothstep(1.69,1.934+softness,view.y)*(1.-smoothstep(2.717,2.942+softness,view.y));
   float reflection=.164+.241*smoothstep(-.231,.581,steelRay.y)+.36*window*(.12+.88*sgDay);
   vec3 steel=vec3(.681,.643,.586)*reflection+lamp*coves*.691*(1.-.728*softness);
   float bright=pow(max(0.,dot(steelRay,vec3(.144,.676,.721))),4.);
   float glint=pow(max(0.,-steelRay.z),5.);
   vec3 grain=texture2D(sgGrain,p.xz*.84+p.yy*vec2(.135,6.6)).rgb;
   outgoingLight=steel+raw*(bright*.17+glint*.129)+cold*.127+vec3(.096,.084,.046)*seam;
   outgoingLight*=.933+.15*grain.x;
 }else if(cladding==42.){
   float end=smoothstep(3.849,4.976,abs(p.x));
   float foot=smoothstep(.961,1.471,p.y);
   float cove=pow(max(0.,1.-abs(p.y-2.977)),4.);
   float casing=1.-.358*(1.-foot)-.134*end;
   outgoingLight=mix(raw*light,outside,.175)*casing+lamp*cove*(.14+.409*raw);
   outgoingLight+=satin*.136+cold*(.09*rim+.047);
 }else if(cladding==43.){
   vec2 m=p.xz;
   vec2 chip=texture2D(sgGrain,m*3.22).rg;
   float close=1.-smoothstep(.002,.02,max(fwidth(m.x),fwidth(m.y)));
   float fleck=.066*chip.y+.112*chip.x;
   float quartz=smoothstep(.629,.78,chip.r+.03*chip.y);
   float rail=1.-smoothstep(.742,1.142,abs(m.y));
   float cabinet=1.-smoothstep(3.86,4.899,abs(m.x));
   float base=.464+.393*rail+.078*cabinet;
   float stripe=exp(-4.7*abs(abs(m.x)-2.1)-5.6*abs(m.y));
   outgoingLight=raw*light*(.721+fleck)*base*(1.-.491*stripe)+(.012*cold+.034*quartz*close)*base;
 }else if(cladding==44.){
   outgoingLight=raw*light*(.90+.33*n.y)+.25*outside+(.079*rim+.024)*cold+.063*satin;
   outgoingLight+=.010*lamp*seam;
 }else if(cladding==45.){
   outgoingLight=raw*light*.721+.0047*rim;
 }else if(cladding==46.){
   outgoingLight=vec3(1.273,1.169,.989)*1.577;
 }else if(cladding==47.){
   float front=step(4.57,abs(p.x));
   // The front display is seen in opposite directions on the two ends.
   float x=fract(p.x/.872+.5);
   if(p.z>0.)x=1.-x;
   float h=clamp((p.y-2.849)/.147,.0,1.);
   float k=mod(floor((p.x+5.4)/.872+.32),3.);
   float row=k==2.?560.:280.*k;
   vec2 coord=vec2(x,1.-((k==2.?181.:256.)*(1.-h)+row+8.)/944.);
   if(front>.5)coord=vec2(.5+sign(p.x)*p.z*.868,1.-(850.-(p.y-2.913)*1132.)/944.);
   vec3 lcd=texture2D(coachMap,clamp(coord,vec2(.004),vec2(.996))).rgb;
   outgoingLight=lcd*1.172+cold*.068+satin*.092;
 }else if(cladding==49.){
   // Wide, soft roof reflections remain stable while the car moves.
   float roofReflection=smoothstep(-.23,.79,globalRay.y);
   vec3 reflection=mix(vec3(.17,.22,.24),vec3(.70,.77,.81),roofReflection);
   float band=exp(-12.*pow(globalRay.y-.31,2.));
   vec2 brush=vec2(p.x*.92+p.z*.6,p.y*21.2);
   float close=1.-smoothstep(.069,.31,length(fwidth(brush)));
   float grain=texture2D(sgGrain,brush).g-.5;
   vec3 metal=raw*(.63+.12*roofReflection+.068*grain*close);
   vec3 gloss=reflection*(.145+.26*rim+.078*band)*(1.-sgNight*.61);
   outgoingLight=mix(outside,metal,.58)+gloss*mix(.30,1.,smoothstep(.075,.44,dot(raw,vec3(.333))));
 }else if(cladding==50.){
   outgoingLight=raw*light*.87+outside*.29+cold*(.025+.047*rim);
 }
`

export const sideWindow=`
 vec3 ray=reflect(-eye,n);
 float fresnel=pow(1.-incidence,3.7);
 vec3 viewer=p+localEye;
 bool cabin=abs(viewer.x)<5.06&&abs(viewer.z)<1.19&&viewer.y>.94&&viewer.y<3.07;
 vec3 insideRay=reflect(-normalize(localEye),normalize(coachNormal));
 vec3 ceiling=p+insideRay*(3.004-p.y)/max(.002,insideRay.y);
 float lightbar=1.-smoothstep(.038,.125,abs(abs(ceiling.z)-.913));
 lightbar*=smoothstep(.024,.20,insideRay.y)*(1.-smoothstep(4.51,4.98,abs(ceiling.x)));
 vec3 glass=mix(vec3(.025,.041,.045),vec3(.193,.270,.307),smoothstep(.09,.73,ray.y));
 vec2 dust=texture2D(sgGrain,vec2(p.x+p.z,p.y)*.719).rg;
 float tint=smoothstep(1.7,6.4,distanceEye);
 // Low transmission loss beside a rider's head keeps the view usable;
 // the exterior sees deeper smoked glass at glancing angles.
 outgoingLight=glass*(1.-sgNight*.49)+vec3(1.,.89,.74)*lightbar*(cabin?.28:.61);
 diffuseColor.a=cabin?.049+.024*dust.g+.103*fresnel+.054*lightbar:
                         .123+.352*tint+.234*fresnel+.098*lightbar;
`

export const reflectingTrain=`
  for(int i=0;i<2;i++){
     float trip=reflectionCenters[i];
     float d=(-14.03-4.047*float(i)-p.z)/(abs(aim.y)>.0001?aim.y:.0001);
     float head=ray.y*d+p.y;
     float side=st.x+d*aim.x-trip;
     float edge=abs(mod(side+6.162,12.324)-6.162);
     float body=(1.-smoothstep(17.21,18.697,abs(side)))*(1.-smoothstep(5.37,6.251,edge));
     body*=smoothstep(16.49,17.224,head)*(1.-smoothstep(19.326,20.014,head));
     float visor=1.-smoothstep(.466,.792,abs(head-18.571));
     vec3 coach=mix(vec3(.47,.504,.512),vec3(.042,.089,.107),visor);
     hull=mix(hull,coach,body);
  }
`
