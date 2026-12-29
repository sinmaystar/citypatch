import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {paint} from '../heritage/finishes.js'
import signs from './signs.json' with {type:'json'}

export {paint}
const campaign=new Set(['spring','blossom','season','perfume','fashionWeek'])
const letters=Object.keys(signs).filter(id=>!campaign.has(id))
const first=21
export function sign(id,rgb=0xffedc9,light=2.7){
 return paint(rgb,light,first+letters.indexOf(id),.2)
}

export const P={
 ivory:paint(0xddd0b9,.28,1),stone:paint(0xd2bea4,.21,1),
 sandstone:paint(0xebd3c1,.185,1),ash:paint(0xb3a99c,.12,1),
 granite:paint(0x9c968b,.14,1),dark:paint(0x564c42,.1,1),
 grout:paint(0x655d52,.14),brass:paint(0xd49e56,.66,0,.94),
 gold:paint(0xe8b358,1.28,0,.76),cream:paint(0xf2d9ac,.36),
 aluminum:paint(0x85837e,.21,0,.57),steel:paint(0x333739,.07,0,.47),
 shadow:paint(0x211d1a),void:paint(0x150e0b),lacquer:paint(0x9c2419,.62,0,.55),
 vermilion:paint(0xc1271a,.83,0,.4),wood:paint(0x65412e,.22,0,.22),
 inside:paint(0xb59b7f,.61,0,.29,3),counter:paint(0xe7cfa7,.61,0,.28,3),
 lamp:paint(0xffdc95,5.8,0,0,2),strip:paint(0xffbf6e,3.8,0,0,2),
 white:paint(0xfff5d9,3.9,0,0,2),red:paint(0xff3522,3,0,0,2),
 paving:paint(0xafa89d,.13,4),tile:paint(0x7c7873,.1,5),
 slate:paint(0x444340,.12,5),marble:paint(0xe4cfb2,.69,6,.42,3),
 brick:paint(0x817974,.14,7),walnut:paint(0x562b1b,.25,7),
 enamel:paint(0x255553,.26,0,.7),roof:paint(0x7d7971,.12,4),
 mirrored:paint(0x2a8385,.1,2,.58),glass:paint(0x203639,.06,2,.59),
 fixture:paint(0xe1e6d8,.36,2,.67),window:paint(0x2b363d,.44,3,.34),
 frieze:paint(0xe0a98a,.37,8),lattice:paint(0xab6228,.53,9),
 ad:paint(0xffffff,.91,10,0,2),
 blossom:paint(0xffffff,.89,11,0,2),bottle:paint(0xffffff,.93,12,0,2),
 cloth:paint(0xffffff,.81,13,0,2),knot:paint(0xffffff,1.84,14,.41),
 belt:paint(0xe5a936,1.02,15,.28,2),
 vase:paint(0xffffff,1.03,16,0,2),ring:paint(0xffffff,.92,17,0,2),
 cup:paint(0xffffff,.9,18,0,2),stamp:paint(0xffffff,.86,19,0,2),
 silk:paint(0xffffff,.85,20,0,2)
}

// Each name has independent mip levels. The only inputs to the panels
// and shop artwork are text, paths and gradients.
function lettering(){
 const w=512,h=160
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const g=canvas.getContext('2d',{willReadFrequently:true})
 const n=first+letters.length,bytes=new Uint8Array(n*w*h*4)
 function store(i){
  bytes.set(g.getImageData(0,0,w,h).data,i*w*h*4)
  g.clearRect(0,0,w,h)
 }
 function rect(c,x=0,y=0,a=w,b=h){
  g.fillStyle=c;g.fillRect(x,y,a,b)
 }
 function line(c,t,...points){
  g.beginPath()
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.strokeStyle=c;g.lineWidth=t;g.stroke()
 }
 function disc(c,x,y,r){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2)
  g.fillStyle=c;g.fill()
 }
 function text(c,x,y,size,id,serif,width,weight=700){
  g.save()
  g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
  g.font=weight+' '+size+'px '+(serif?'"Noto Serif CJK SC",SimSun,serif':'"Noto Sans CJK SC","Microsoft YaHei",sans-serif')
  const str=signs[id]
  if(['hotel','kaiyuan'].includes(id))g.letterSpacing='36px'
  g.translate(x,y)
  if(width)g.scale(width/g.measureText(str).width,1)
  g.fillText(str,0,0)
  g.restore()
 }
 function fade(l,r){
  const ramp=g.createLinearGradient(0,0,w,h)
  ramp.addColorStop(0,l);ramp.addColorStop(1,r)
  rect(ramp)
 }
 function bloom(x,y,r){
  g.save();g.translate(x,y)
  for(let i=0;i<6;i++){
   g.rotate(Math.PI/3);disc('#fa7474a6',0,r*.48,r*.48)
   disc('#ffc7af9e',0,r*.49,r*.3)
   line('#c03733a8',1,0,0,0,r*.65)
  }
  disc('#fff3ae',0,0,r*.18)
  g.restore()
 }
 rect('#fff');store(0)
 rect('#ffe4cb')
 for(let i=0;i<4;i++){
  const x=i*128
  line('#b75433',8,x,86,x+64,18,x+128,86)
  line('#c16040',7,x+20,70,x+64,119,x+108,70)
  for(let j=0;j<5;j++)disc('#c97657',x+32+16*j,76,5.5)
 }
 for(const y of [7,144])rect('#99503a',0,y,512,5)
 store(8)
 rect('#1e1616')
 for(let x=0;x<=512;x+=32){
  rect('#edbd71',x-2,0,4,160)
  for(let y=0;y<160;y+=32)line('#e79947',2,x,y+16,x+16,y,x+32,y+16,x+16,y+32,x,y+16)
 }
 store(9)
 for(let i=0;i<4;i++){
  fade(...[['#1b3044','#2c6168'],['#f7b7a0','#ffe6c9'],['#462016','#9f563e'],['#693535','#ba8056']][i])
  if(i<2){
   for(let j=0;j<10;j++){
    g.beginPath()
    g.moveTo(-5,118+j*4)
    g.bezierCurveTo(131,66+j*5,320,185+j,519,40+j*6)
    g.strokeStyle='#f6b76c82';g.lineWidth=1.5;g.stroke()
   }
   disc('#f2d993',422,75,43)
   for(let j=0;j<14;j++)bloom(29+Math.sin(j*7)*63,12*j,9+14*Math.cos(j*13)**2)
   for(let j=0;j<6;j++)bloom(422+j*16,162-j*7,18+j)
   text(i?'#923830':'#ffe3a9',233,63,58,i?'blossom':'spring',true,226)
   text(i?'#731811':'#ffe6be',238,115,19,'season',false,168)
  }else if(i===2){
   for(let j=0;j<13;j++)disc('#ffd39814',381+Math.sin(41*j)*68,102+65*Math.cos(j*21),14+j)
   for(const x of [335,411]){
    rect('#e0ae6e',x,56,58,91);rect('#b96c3c',x+5,61,48,80)
    rect('#fad999',x+4,12,50,34);rect('#eec68c',x+13,45,32,14)
    rect('#fff1d8',x+8,80,42,45)
    text('#5f402d',x+29,100,14,'paris',true,36)
   }
   text('#f0ad7b',146,66,62,'perfume',true,152)
   text('#ffd79c',145,118,19,'beauty',false,136)
  }else{
   for(let j=0;j<23;j++){
    g.beginPath()
    g.moveTo(260+j*8,-5)
    g.bezierCurveTo(131+j*18,90,420+j*6,89,262+j*11,165)
    g.strokeStyle=j%3?'#e8a46b':'#ffe4be';g.lineWidth=3;g.stroke()
   }
   text('#ffe4d0',125,70,42,'fashionWeek',true,208)
   text('#fff3c6',124,115,16,'mall',false,109)
  }
  store(10+i)
 }
 g.save()
 g.scale(3.2,1)
 g.translate(80,80)
 g.rotate(Math.PI/4)
 for(const color of ['#6b0e0e','#e72b17','#ff7656']){
  const size=color==='#6b0e0e'?8:color==='#e72b17'?5:1
  for(let k=0;k<2;k++){
   for(const i of [-24,0,24]){
    g.beginPath();g.roundRect(i-7,-50,14,100,6)
    g.strokeStyle=color;g.lineWidth=size;g.stroke()
   }
   g.rotate(Math.PI/2)
  }
 }
 disc('#d95320',0,0,21);disc('#ffde63',0,0,16);disc('#d34d12',0,0,7)
 g.restore()
 store(14)
 // Slim backlit posters for the windows. Draw in portrait proportions.
 g.save();g.scale(5,1)
 function ellipse(c,x,y,w,h){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI)
  g.fillStyle=c;g.fill()
 }
 function tint(x,w,...colors){
  const ramp=g.createLinearGradient(x,0,x+w,0)
  colors.forEach((c,i)=>ramp.addColorStop(i/(colors.length-1),c))
  return ramp
 }
 rect('#134041')
 disc('#275251',50,82,68)
 disc('#e1ae63',50,72,36)
 ellipse('#0d2c36',51,136,44,6)
 const glaze=tint(18,66,'#7a887f','#e0e6d5','#fffbe4','#c5ddcf','#6c938f')
 g.beginPath()
 g.moveTo(41,37);g.bezierCurveTo(52,80,4,61,24,125)
 g.lineTo(29,136);g.lineTo(74,136)
 g.bezierCurveTo(102,67,58,76,62,37)
 g.closePath();g.fillStyle=glaze;g.fill()
 ellipse('#1d4847',51,37,12,2.7)
 ellipse('#d49553',50.5,37,9,.9)
 for(let i=0;i<18;i++){
  const x=45+20*Math.sin(i*11)
  const y=93+14*Math.cos(i*9)
  line('#4f827c',.68,69,124,x,y)
  ellipse('#366260ad',x,y,1.66,3.4)
 }
 text('#f5d5a5',52,17,12,'porcelain',true,31)
 store(16)
 rect(tint(0,105,'#152731','#274454','#152630'))
 for(let j=0;j<33;j++)disc('#ffeac612',55+48*Math.cos(4*j),73+56*Math.sin(j*11),1+j%9)
 const ore=tint(22,56,'#ea9743','#f3b676','#fff6dc','#c58234','#fde4ac','#f8bb58')
 for(const r of [31,24,18]){
  g.beginPath();g.arc(51,87,r,0,2*Math.PI)
  g.strokeStyle=ore;g.lineWidth=r/8;g.stroke()
 }
 for(let i=0;i<18;i++){
  const a=i*.349
  disc(ore,51+36*Math.sin(a),87+36*Math.cos(a),i%2===0?1.5:2.8)
 }
 disc('#f5d984',51,52,8);disc('#faefd9',50,51,6);disc('#fff',48,49,3)
 text('#f4c196',52,23,12,'goods',true,34)
 text('#e7ddbf',52,138,6,'mall',false,41)
 store(17)
 rect('#a9683f');disc('#c9936d',61,24,64)
 for(let i=0;i<12;i++)bloom(3+12*Math.cos(7*i),15+16*i,7)
 ellipse('#7d492e',52,121,39,9)
 ellipse('#ffddaf',52,119,38,8)
 ellipse('#a76848',52,118,29,4)
 ellipse('#ffeac6',51,79,27,42)
 ellipse('#d09770',51,79,25,9)
 ellipse('#5d331d',51,80,22,7)
 for(let i=1;i<4;i++)ellipse('#c4966e',50,81-i*2,i*4,1.2)
 ellipse('#e2b988',78,96,12,14);ellipse('#af754e',78,96,7,10)
 text('#f9e4c4',53,24,12,'flavor',true,30)
 store(18)
 rect('#164b42')
 for(let i=0;i<12;i++){
  rect('#ebdec3',10,36+i*7,82,4.2)
  rect('#ebdec3',10+i*7,35,3.4,86)
 }
 rect('#f3e3c2',13,39,76,77)
 rect('#ce7562',16,42,70,70)
 disc('#fbd884',59,66,19)
 rect('#874d39',19,90,64,17);rect('#b87a61',33,77,36,12)
 for(let i=0;i<3;i++){
  for(const x of [36,44,52,60,68])rect('#7b3a29',x,60+i*10,2,10)
  line('#633525',3,23,56+i*10,30,60+i*10,73,60+i*10,79,56+i*10)
  line('#5b3c31',1.8,51,47,28,60,75,60,51,47)
 }
 ellipse('#633429',51,105,6,11)
 text('#e7cc98',51,18,11,'post',true,55)
 text('#efdebd',51,139,7,'china',false,51)
 store(19)
 rect('#5c2330')
 for(let j=-13;j<33;j++){
  g.beginPath();g.moveTo(j*4,0)
  g.bezierCurveTo(j*3+75,38,j*4-25,104,j*4+43,160)
  g.strokeStyle=['#792739','#b0444a','#e69370','#f3c492','#ca7567','#932738'][((j+18)%6)]
  g.lineWidth=4.6;g.stroke()
 }
 rect('#411f29c0',28,0,47,53)
 text('#ffebc8',51,19,13,'silk',true,39)
 text('#ffdaa2',51,35,5,'mall',false,28)
 store(20)
 g.restore()
 for(const [index,id] of letters.entries()){
  const serif=['kaiyuan','hotel','bell','dumplings','antique','mutton','craft','goods','silk','milk','art','gem'].includes(id)
  text('#fff',256,73,137,id,serif,489)
  store(first+index)
 }
 const tex=new T.DataArrayTexture(bytes,w,h,n)
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter
 tex.magFilter=T.LinearFilter;tex.anisotropy=4;tex.needsUpdate=true
 return tex
}

const varyings=`
varying vec3 shopPos;
varying vec2 shopUV;
varying vec4 shopPaint,shopProps;
`
const fragments=`
uniform highp sampler2DArray shopLetters;
uniform sampler2D shopRock,shopSky;
float randCell(vec2 q){
 vec3 p=fract(q.xyx*vec3(.1471,.1237,.1537));
 p+=dot(p,p.zyx+37.53);
 return fract((p.x+p.z)*p.y);
}
float joinery(vec2 uv,float size){
 vec2 border=.5-abs(fract(uv)-.5);
 float seam=min(border.x,border.y);
 float filterWidth=max(.001,length(fwidth(uv))*.4);
 return (1.-smoothstep(size-filterWidth,size+filterWidth,seam))
  *(1.-smoothstep(.034,.16,filterWidth));
}
`
const pigment=`
 float kind=shopProps.x,power=shopProps.y,metal=shopProps.z;
 bool lit=shopProps.w>1.5,room=shopProps.w>2.5;
 bool glazing=kind>1.5&&kind<3.5;
 bool rock=abs(kind-1.)<.5||abs(kind-4.)<.5||abs(kind-6.)<.5||abs(kind-7.)<.5;
 vec2 uv=shopUV;
 vec3 dye=shopPaint.rgb;
 float occlusion=shopPaint.a;
 float night=sgNight;
 vec3 lamp=vec3(1.,.614,.327);
 vec3 geoNormal=normalize(cross(dFdx(shopPos),dFdy(shopPos)));
 vec2 edge=normalize(round(vec2(geoNormal.z,-geoNormal.x)*16.)+vec2(.0001,0.));
 vec2 wallCoord=vec2(dot(shopPos.xz,edge),shopPos.y);
 vec2 texel=abs(geoNormal.y)>.7?shopPos.xz:wallCoord;
 vec3 grain=texture2D(shopRock,texel*.367).rgb-.5;
 if(rock){
  vec2 tiles=texel*vec2(.84,1.18);
  if(kind>3.5)tiles=texel*vec2(.84,1.68);
  if(kind>6.5)tiles=texel*vec2(2.72,7.8);
  if(kind>3.5&&abs(kind-6.)>.5)tiles.x+=floor(tiles.y)*.5;
  float slab=randCell(floor(tiles));
  float stain=texture2D(shopRock,texel*vec2(.115,.031)).b-.5;
  float rainMark=texture2D(shopRock,texel*vec2(.824,.062)).b-.5;
  float seam=joinery(tiles,kind>6.5?.038:.006);
  float lip=joinery(tiles,kind>6.5?.06:.013);
  dye*=vec3(.911,.912,.928)+vec3(.191,.169,.128)*slab;
  dye*=clamp(1.+grain.b*.99+stain*.92+rainMark*.39+.184*lip-.592*seam,.34,1.42);
  if(kind<1.5){
   float pool=pow(.5+.5*cos(texel.x*1.48),4.);
   float dist=min(abs(shopPos.y-420.),abs(shopPos.y-436.));
   power*=.77+1.18*pool*exp(-dist*.62);
   dye*=.83+.17*smoothstep(413.9,415.14,shopPos.y);
  }
  if(kind>5.5&&kind<6.5){
   float cloud=texture2D(shopRock,texel*.089).b;
   dye*=.87+cloud*.37;
  }
  if(!room)dye*=1.-.137*sgWet;
 }else if(abs(kind-5.)<.5){
  float line=fract(uv.x);
  float fade=1.-smoothstep(.08,.68,fwidth(uv.x));
  dye*=1.+(.38*cos(line*6.283)-.34*joinery(uv,.036))*fade+.88*grain.b;
 }else if(glazing){
  if(kind>2.5){
   vec2 bay=fract(uv);
   float pane=randCell(floor(uv));
   float net=.5+.5*cos(uv.x*48.);
   float blind=smoothstep(.81-pane*.76,.84-pane*.76,bay.y);
   dye*=1.-.74*joinery(uv,.019);
   float dark=smoothstep(.08,.12,bay.x)*(1.-smoothstep(.93,.96,bay.x));
   dye+=vec3(.128,.118,.104)*blind*(.26+.16*net)*dark;
   power*=.16+4.6*smoothstep(.684,.965,pane);
   lamp=vec3(1.,.65+.15*pane,.36+.19*pane);
   dye+=night*.45*(.7+.27*net)*(.88-.6*blind)*dark;
  }
 }else if(kind>7.5&&abs(kind-15.)>.5){
  float layer=kind;
  if(abs(layer-10.)<.5)layer+=step(0.,sin(sgTime*.33));
  vec4 label=texture(shopLetters,vec3(uv.x,1.-uv.y,layer));
  if(label.a<.32)discard;
  dye*=label.rgb;
  if(kind>=9.5){
   lamp=vec3(1.,.865,.68);
   if(kind<13.5){
    dye*=.97+.033*cos(uv.y*83.+sgTime*2.);
    float glint=1.-smoothstep(.0,.17,abs(fract(.76*uv.x+.11*uv.y-sgTime*.032)-.5));
    dye+=glint*.047;
   }
  }
 }else if(abs(kind-15.)<.5){
  dye*=.55+.45*smoothstep(.35,.68,fract(uv.x*3.-sgTime*.51));
 }
 if(lit)lamp=room?vec3(1.,.894,.738):vec3(1.,.936,.854);
 diffuseColor.rgb=dye*occlusion;
 totalEmissiveRadiance=power*lamp*dye*occlusion*(lit?.41+.46*night:.035+.96*night);
 if(abs(kind-1.)<.5)totalEmissiveRadiance+=dye*sgDay*.137*occlusion;
`
const reflections=`
 vec3 eye=normalize(vViewPosition);
 vec3 sun=mat3(viewMatrix)*sgLightDir;
 float shine=pow(max(0.,dot(normal,normalize(sun+eye))),18.+metal*66.);
 float rim=pow(max(0.,1.-abs(dot(eye,normal))),3.4);
 float gloss=metal+(rock&&!room?.18*sgWet:0.);
 outgoingLight+=gloss*(.7*sgDirect*shine*sgSunTint+.17*rim*sgAir);
 if(glazing){
  vec3 ray=reflect(normalize(shopPos-cameraPosition),geoNormal);
  float u=atan(ray.x,-ray.z)*.159154943+1.033;
  float v=asin(clamp(ray.y,0.,1.))*.63661977;
  vec3 photo=texture2D(shopSky,vec2(u+sgTime*.000047,v)).rgb;
  vec3 sky=mix(sgAir,photo*sgDay+sgZenith*sgNight,smoothstep(.02,.45,v));
  float mass=randCell(vec2(floor(u*112.),0.));
  float distant=.08+.117*mass;
  vec3 street=mix(vec3(.026,.032,.036),vec3(.128,.109,.087),mass)*(.2+.8*sgDay);
  vec2 image=vec2(u*570.,ray.y*42.);
  vec2 pane=.5-abs(fract(image)-.5);
  street+=night*vec3(.245,.135,.061)*step(.82,randCell(floor(image)))*
   smoothstep(.17,.45,pane.x)*smoothstep(.19,.42,pane.y)*(1.-smoothstep(.28,.59,abs(ray.y)));
  vec3 mirror=mix(street,sky,smoothstep(distant-.016,distant+.016,ray.y));
  // The opposite glass picks up a soft, view-dependent silhouette of the
  // Bell Tower's brick platform, wooden galleries and three courses of tile.
  vec2 tower=vec2(-60.625,-1.3125)-shopPos.xz;
  float travel=dot(tower,ray.xz)/max(.001,dot(ray.xz,ray.xz));
  float offset=length(tower-travel*ray.xz);
  float height=shopPos.y-414.+ray.y*travel;
  float ledge=min(abs(height-16.),min(abs(height-22.),abs(height-28.)));
  float radius=height<8.6?20.:max(.1,(34.-height)*.66)+5.-min(4.,ledge*1.5);
  float silhouette=(1.-smoothstep(radius-1.,radius+1.,offset))*smoothstep(0.,2.,height)*
   (1.-smoothstep(30.,34.,height))*step(.1,travel);
  vec3 masonry=mix(vec3(.194,.158,.133),vec3(.111,.054,.037),smoothstep(8.,9.,height));
  masonry+=night*(.21+.66*exp(-ledge*2.))*vec3(1.,.539,.126);
  mirror=mix(mirror,masonry,.86*silhouette);
  outgoingLight+=mirror*(rim*.4+metal*.46)*occlusion;
 }
 if(room&&abs(kind-6.)<.5){
  vec2 d=shopPos.xz-vec2(12.,68.);
  vec2 hall=vec2(d.y-d.x,d.x+d.y)*.707107;
  vec2 gap=abs(vec2(abs(hall.x)-9.,mod(hall.y-8.5,6.6)-3.3))-vec2(1.71,.872);
  float lampShade=length(max(gap,0.));
  float darkness=exp(-lampShade*2.4);
  darkness+=.59*(1.-smoothstep(3.81,4.78,abs(hall.x)))*smoothstep(16.35,18.37,hall.y)*(1.-smoothstep(29.,30.,hall.y));
  vec3 delta=shopPos-cameraPosition;
  vec2 bounce=delta.xz*(425.8-shopPos.y)/max(.31,-delta.y);
  vec2 mirror=hall+.707107*vec2(bounce.y-bounce.x,bounce.x+bounce.y);
  vec2 strip=abs(fract((mirror-vec2(0.,4.28))/vec2(5.62,4.89))-.5);
  float glare=smoothstep(.41,.5,max(strip.x,strip.y))*(1.-smoothstep(.33,2.34,length(fwidth(mirror))));
  outgoingLight*=.771-.373*darkness;
  outgoingLight+=vec3(.22,.17,.12)*glare*(.28+rim)*(1.-smoothstep(17.,25.,length(mirror-vec2(0.,19.))));
 }
 #include <opaque_fragment>
`
const materials=new WeakMap()
let atlas
export function finish(uniforms,clear=false){
 let set=materials.get(uniforms)
 if(!set)materials.set(uniforms,set=new Map())
 if(set.has(clear))return set.get(clear)
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true,transparent:clear,
  depthWrite:!clear,opacity:clear?.255:1})
 m.forceSinglePass=true
 m.customProgramCacheKey=()=>clear?'kaiyuan-glazing':'zhonglou-masonry'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms,{shopSky:{value:plate('sky')},shopRock:{value:plate('rock')},
   shopLetters:{value:atlas??=lettering()}})
  s.vertexShader=varyings+'attribute vec4 pigment,inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   shopPos=position;
   shopUV=uv;
   shopPaint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
   shopProps=inlay*vec4(1.,.05,.00392157,1.);
  `)
  s.fragmentShader=atmosphereFields+varyings+fragments+s.fragmentShader
   .replace('#include <color_fragment>',pigment)
   .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    if(rock)normal=normalize(normal+mat3(viewMatrix)*vec3(grain.x,0.,grain.y)*.463);
   `)
   .replace('#include <opaque_fragment>',reflections)
 }
 set.set(clear,m)
 return m
}
