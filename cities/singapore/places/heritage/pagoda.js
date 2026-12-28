import * as T from 'three'
import {paintSheet} from '../../../../src/models/materials/source.js'
import {CityKit,random,tau,mesh} from '../../streets/kit.js'
import {blocks} from '../../world/pavers.js'
import {foodLane} from './market-corner.js'
import {wares} from './market-goods.js'
import {produceFittings,produceStall} from './market-produce.js'
import {weatherUniforms} from '../../render/weather.js'
import {plate} from '../../../../src/models/materials/stone.js'
const {sin,cos,abs,sqrt,PI,hypot,max,min}=Math
const angle=.52328,dx=cos(angle),dz=sin(angle)
const ox=-4218,oz=-945,deck=2.106
const toSite=(u,b)=>[ox+dx*u-dz*b,oz+dz*u+dx*b]
const washed=0xe1ded3,steel=0x929794,chrome=0xb1b7b4,paint=0x515151,ink=0x302e2e
const wicker=0xd59234,teak=0x82523a,pewter=0x71685b,ivory=0xded0b5
const bright=0xf7d09a
const colours=[0x9d3425,0x517374,0xd8b367,0x374d6b,0xe1dfd0,0x464641,0x815030,0xc35447,0xb39977,0x687769]
const rand=random(832804)
function footway(root,x,z,width,depth){
 const g=new T.PlaneGeometry(width,depth)
 g.rotateX(-PI/2)
 const m=new T.MeshStandardMaterial({color:0x99847a,roughness:.829})
 m.onBeforeCompile=s=>{
   s.uniforms.paverMap={value:plate('sand')}
   s.vertexShader='varying vec2 flagPt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflagPt=position.xz;')
   s.fragmentShader='varying vec2 flagPt;uniform sampler2D paverMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=mat2(.707,.707,-.707,.707)*flagPt*9.41;
    vec2 id=floor(p),uv=fract(p);
    float stepIn=mod(id.x+id.y,4.);
    vec2 brickId=id;
    if(stepIn<2.){uv.x=(uv.x+stepIn)*.5;brickId.x-=stepIn;}
    else{uv.y=(uv.y+stepIn-2.)*.5;brickId.y-=stepIn-2.;}
    vec2 f=abs(uv-.5);
    float edge=.5-max(f.y,f.x);
    float blur=length(fwidth(p))*.353;
    float line=(1.-smoothstep(.006,.041+blur,edge))*(1.-smoothstep(.11,.56,blur));
    float seed=fract(sin(dot(brickId,vec2(33.212,42.61)))*4132.);
    float grit=texture2D(paverMap,flagPt*.471).r;
    float rough=texture2D(paverMap,flagPt*.063).g;
    vec3 gray=vec3(.202,.194,.182);
    vec3 clay=mix(vec3(.266,.144,.082),vec3(.327,.242,.154),seed);
    vec3 fill=mix(gray,clay,smoothstep(-8.,28.,flagPt.x)*.78);
    fill*=1.-.47*line;
    fill*=1.+(grit-.47)*.47+(rough-.46)*.64+(seed-.45)*.426*(1.-smoothstep(.15,.77,blur));
    float damp=texture2D(paverMap,flagPt*vec2(.165,.27)).b;
    fill*=mix(vec3(1.),vec3(.61,.6,.57),vec3(smoothstep(.45,.85,damp)*.48));
    diffuseColor.rgb=fill;`)
   s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=.141;')
 }
 const floor=mesh(root,'Pagoda Street • herringbone brick',g,m)
 floor.position.set(x,-.001,z);return blocks(floor)
}
function printwork(root){
 const el=paintSheet(2048,2048)
 const c=el.getContext('2d'),mat=new T.MeshStandardMaterial({roughness:.57})
 const uv=[],pos=[],ix=[]
 const rect=(i,bg,fg,lines)=>{
   c.save();c.translate((i%4)*512,(i>>2)*256)
   c.fillStyle=bg;c.fillRect(0,0,512,256);c.fillStyle=fg;c.strokeStyle=fg
   c.lineWidth=2;c.strokeRect(10,10,492,236)
   for(const [text,y,size] of lines){
    c.font='700 '+size+'px "Avenir Next", "PingFang SC",sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    c.fillText(text,256,y,464)
   }
   c.restore()
 }
 rect(0,'#21475a','#f1f5df',[['MRT    Chinatown     牛车水',133,84]])
 rect(1,'#e99329','#fff6df',[['鲜 榨 橙 汁',49,52],['ORANGE • $2',125,54],['Freshly squeezed',196,41]])
 rect(2,'#491919','#ecdabc',[['南   洋   记',100,93],['KOPI   •   KAYA   •   TOAST',196,32]])
 rect(3,'#2e403f','#ffdc89',[['天天海南鸡饭',86,80],['CHICKEN   RICE',186,49]])
 rect(4,'#f3e5c4','#733d25',[['冰 咖 啡　$ 2.8',57,49],['咖 椰 吐 司　$ 4.5',130,45],['南 洋 奶 茶　$ 2.5',199,45]])
 rect(5,'#152a35','#e8e1cc',[['牛 车 水',59,54],['Chinatown',134,61],['STREET      MARKET',200,34]])
 rect(6,'#3c2723','#f0d4b3',[['南洋好物',94,80],['BAGS  &  GIFTS',186,46]])
 rect(7,'#eed7b0','#9b3019',[['三件十元',77,74],['3  FOR  $10',177,76]])
 rect(8,'#b5281d','#ffe6ae',[['SINGAPORE',86,68],['COLLECTION',175,44]])
 rect(9,'#315847','#e9cd9a',[['叻 沙',89,86],['KATONG LAKSA',178,47]])
 rect(10,'#6a4c37','#f6e4b3',[['来   杯   茶',87,82],['TEA   MERCHANT',185,43]])
 rect(11,'#1c334d','#e6ece9',[['Entrance    ↓',87,63],['地铁入口',176,58]])
 rect(12,'#3c4e46','#e0eddf',[['Pagoda St',118,96]])
 rect(13,'#3c4e46','#e0eddf',[['Trengganu St',118,93]])
 rect(14,'#26534a','#f7e1ab',[[/* on sign */'四季鮮果',80,83],['FRESH FRUIT',187,54]])
 rect(15,'#804332','#efe1c8',[['牛车水美食街',78,58],['CHINATOWN   •   FOOD',172,46]])
 // Preserve the aspect of the fascia lettering at a grazing angle.
 function fascia(i,bg,en,zh,h){
    c.save();c.translate(i%4*512,(i>>2)*256)
    c.fillStyle=bg;c.fillRect(0,0,512,256)
    c.lineWidth=1.27;c.strokeStyle='#bf8b5a';c.strokeRect(3,3,506,h-6)
    c.textBaseline='middle';c.fillStyle='#ffe1a0';c.textAlign='center'
    c.font='700 '+(h*.509)+'px "Kaiti SC","Songti SC",serif'
    c.fillText(zh,127,h*.526,204)
    c.fillRect(244,h*.2,1.14,h*.6)
    c.font='600 '+(h*.393)+'px "Avenir Next",sans-serif'
    c.fillText(en,372,h*.52,225)
    c.restore()
 }
 for(const [j,t] of [
    ['炭   烧   海   鲜','CHARCOAL    •    SEAFOOD'],['老   街   茶   水','KOPI    &    TEH'],['现   蒸   点   心','HANDMADE   DIM   SUM']
 ].entries())fascia(16+j,['#772b21','#155647','#772d24'][j],t[1],t[0],30)
 const dish=[['辣椒螃蟹','CHILLI CRAB',38],['鲜虾叻沙','PRAWN LAKSA',8],['鸳鸯冰','YUAN YANG',3.5],['拉茶','TEH TARIK',3],['虾饺','HAR GOW',5.5],['小笼包','XIAO LONG BAO',6],['海南鸡饭','CHICKEN RICE',6],['咖椰吐司','KAYA TOAST',4]]
 for(let j=0;j<dish.length;j++){
    const [zh,en,price]=dish[j]
    const i=19+j
    c.save();c.translate((i%4)*512,(i>>2)*256)
    c.fillStyle=['#742718','#21584e','#ae542d','#295d55'][j%4];c.fillRect(0,0,512,256)
    c.fillStyle='#fce4a7';c.strokeStyle='#ebbc76';c.lineWidth=3;c.strokeRect(7,7,498,242)
    c.font='700 63px "Kaiti SC","Songti SC",serif'
    c.fillText(zh,32,91,333);c.font='600 32px "Avenir Next",sans-serif'
    c.fillText(en,32,159,419)
    c.font='italic 600 40px Georgia,serif';c.fillText('$'+price.toFixed(2),346,222,124)
    c.font='400 25px "Kaiti SC",serif';c.fillText(/* on sign */'本日推荐',32,218)
    c.save();c.translate(425,82)
    function oval(x,y,w,h,col,a=0){
       c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
    }
    function pen(col,size,...pairs){
       c.lineWidth=size;c.strokeStyle=col;c.lineCap='round'
       c.beginPath();c.moveTo(pairs[0],pairs[1])
       for(let a=2;a<pairs.length;a+=2)c.lineTo(pairs[a],pairs[a+1])
       c.stroke()
    }
    const clay='#be4826',pearl='#eee2bb',wood='#b88547',shadow='#43251c'
    oval(3,20,61,37,'#371c135b')
    if(j===2||j===3){
       oval(0,21,56,33,'#edf0cb');oval(0,23,49,28,'#c07941')
       oval(32,-6,18,27,pearl);oval(34,-5,10,17,shadow)
       c.fillStyle=pearl;c.fillRect(-34,-37,69,57)
       oval(0,17,34,17,pearl)
       oval(0,-35,35,18,'#fbf1d7');oval(0,-35,31,14,j===3?'#c9824c':'#63361e')
       for(let n=-4;n<5;n++)oval(5*n,-42+sin(n*4)*2,4,2,'#edc481')
       for(let n=0;n<2;n++)pen('#306253',4,-32,4+n*6,-14,12+n*6,15,12+n*6,33,4+n*6)
       if(j===2)pen('#b32c24',5,-15,-38,-27,-66)
    }else{
       oval(0,0,61,53,pearl);oval(0,0,57,48,'#437065');oval(0,0,53,44,pearl)
       if(j===0){
          oval(0,6,46,33,'#e28942')
          for(const s of [-1,1]){
             for(let a=0;a<4;a++)pen(clay,3,s*18,a*5,s*(41+a*2),a*8-12,s*(44+a*3),a*10-27)
             oval(s*38,-15,16,8,clay,-s*1.11)
             oval(s*32,-21,6,14,clay,-s*.327)
             oval(s*12,-15,4,5,shadow)
          }
          oval(0,6,35,22,'#a4341c');oval(0,2,33,21,'#eb6734')
          oval(-8,-7,12,4,'#f69b5e',-.29)
       }else if(j===1){
          oval(0,0,51,42,'#ad3920')
          for(let l=1;l<47;l++)oval(36*cos(7.38*l),24*sin(4.904*l),14,2,l%7?'#e6b175':'#648451',l*7.351)
          for(let t=0;t<3;t++)oval(22*cos(t*2.11),19*sin(t*2.11),13,7,'#e16d2f',t*2.11)
          oval(18,-14,14,15,'#f8e9bd');oval(18,-14,9,9,'#eca547')
       }else if(j<6){
          oval(0,0,52,44,wood);oval(0,0,47,40,'#825326')
          for(let l=-3;l<=3;l++)pen('#c8904d',3,-37-7*cos(l*.51),9*l,37+7*cos(l*.51),9*l)
          for(let l=0;l<3;l++){
             const X=23*cos(2.09*l),Y=21*sin(2.09*l)
             oval(X,Y+4,18,14,'#8c502a')
             oval(X,Y,17,14,pearl)
             if(j===4)for(let n=-1;n<2;n++)pen('#cb965b',2,X+n*5,Y-7,X+n*8+4,Y+5)
             else oval(X,Y-6,8,6,'#caa16d')
          }
       }else if(j===6){
          oval(17,3,28,24,'#fff6d5')
          for(let n=-3;n<3;n++)oval(-17+sin(n)*3,n*9,21,6,n%2?'#aa502e':'#e49d64',.283)
          for(let n=0;n<3;n++)oval(3+12*n,-24,7,9,'#89a561',.533)
          oval(-4,29,13,7,clay)
       }else{
          for(let n=2;n>=0;n--){
             c.save();c.translate(-13+n*12,4*n-4);c.rotate(.375)
             c.fillStyle=shadow;c.fillRect(-28,-24,62,57)
             c.fillStyle='#f1be6a';c.fillRect(-27,-28,58,52)
             c.fillStyle=wood;c.fillRect(-25,-26,54,48);c.restore()
          }
          oval(-31,22,16,13,pearl);oval(-32,22,8,7,'#e69d36')
       }
    }
    c.restore()
    c.restore()
 }
 fascia(27,'#6c2119',/* on sign */'CHINATOWN   SEAFOOD',/* on sign */'南 洋 记  ·  海 鲜 楼',45)
 for(let i=0;i<3;i++)rect(28+i,'#284639','#ffedc5',[[String(2*i+4),141,195]])
 c.save();c.translate(1536,1792)
 c.fillStyle='#fbdfad';c.fillRect(0,0,512,256)
 c.fillStyle='#8b271b';c.fillRect(6,8,500,42);c.font='700 34px "Songti SC",serif'
 c.textAlign='center';c.fillStyle='#f7e6bc';c.fillText(/* on sign */'南洋记',256,41)
 c.font='600 17px Georgia,serif';c.fillStyle='#8b271b';c.fillText(/* on sign */'CHINATOWN   SEAFOOD',256,72)
 for(let j=0;j<6;j++){
   const [zh,en,price]=dish[j]
   c.fillStyle=j%2?'#f1d091':'#ffedbd';c.fillRect(14,81+j*27,484,26)
   c.fillStyle='#49281c';c.font='700 18px "Songti SC",serif';c.fillText(zh,117,100+j*27)
   c.font='700 15px Georgia,serif';c.fillText(en,291,100+j*27);c.fillText('$'+price.toFixed(2),441,100+j*27)
 }
 c.restore()
 function sign(i,x,y,z,w,h,yaw=0){
   const x0=x-cos(yaw)*w/2,x1=2*x-x0,z0=z-sin(yaw)*w/2,z1=2*z-z0
   const l=i%4*.25+.001,r=l+.248,t=1-(i>>2)*.125-.001,b=t-(i===27?41/2048:i>=16&&i<=18?26/2048:.123),j=pos.length/3
   pos.push(x0,y-h/2,z0,x1,y-h/2,z1,x1,y+h/2,z1,x0,y+h/2,z0)
   uv.push(l,b,r,b,r,t,l,t);ix.push(j,j+1,j+2,j,j+2,j+3)
 }
 return {sign,put(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
  const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  mat.map=mat.emissiveMap=map;mat.emissive.set(0x554938)
  mesh(root,'Pagoda Street • shop boards',g,mat)
 }}
}
export function oldMarket(root,sg){
 const lot=new T.Group(),trim=new T.Group()
 lot.name='Singapore • Chinatown street market';lot.rotation.y=-angle
 lot.position.set(ox,deck,oz);root.add(lot);lot.add(trim)
 const a=new CityKit(),b=new CityKit(),windows=new CityKit(),panels=printwork(trim)
 const sign=panels.sign,box=a.box.bind(a),rod=a.rod.bind(a),beam=b.rod.bind(b),bit=b.box.bind(b)
 const barrier=(u,v,w,d,h,bot=0)=>sg.obstacle([...toSite(u-w/2,v-d/2),...toSite(u+w/2,v-d/2),...toSite(u+w/2,v+d/2),...toSite(u-w/2,v+d/2)],deck,h,bot)
 const coords=(x,z)=>[(x-ox)*dx+(z-oz)*dz,(z-oz)*dx-(x-ox)*dz]
 for(const f of sg.buildings){
  if(f.x< -4250||f.x> -4160||f.z<-955||f.z>-888)continue
  const [u,v]=coords(f.x,f.z)
  if(f.h<2.7&&u>11&&u<40&&v>3&&v<29){
   sg.customBuildings.add(f);f.bot=f.h=3.15
  }
 }
 const paving=footway(lot,56,.22,252,11.411)
 // Match the raised brick walk so shoe contact, pedestrians and riders
 // do not follow the lower road surface through the pavers.
 barrier(56,.22,252,11.411,.007,-.079).platform=true
 function canopy(){
  // Tubular ribs, permanent railings and the elevated station entrance.
  const col=0xd3d2c9
  for(let s of [-1,1]){
   box(col,-46,6.33,.09+s*2.55,46,.255,.254)
   for(let i=0;i<7;i++){
    const x=-67+i*7,z=.09+s*1.69
    rod(col,[x,0,z],[x,6.15,z],.214,.163,12)
    box(steel,x,.15,z,.465,.301,.474)
    barrier(x,z,.472,.472,6.31)
    for(let j of [-1,1]){
     rod(col,[x,4.926,z],[x+j*1.27,6.382,z+s*.925],.091,.078,6)
     beam(steel,[x,5.113,z],[x+j*1.303,6.212,z-s*1.22],.052,.064,6)
    }
    for(const y of [1.17,3.16,4.87])bit(chrome,x,y,z,.41,.044,.418)
   }
  }
  const arch=t=>6.01+.95*cos(t*PI*.5)
  for(let i=0;i<10;i++){
    const t=-1+i*.2,t2=t+.2
    const z=.09+3.92*t,z2=.09+3.92*t2,y=arch(t),y2=arch(t2)
    windows.face(0xcddada,[-69,y,z],[-23,y,z],[-23,y2,z2],[-69,y2,z2])
    rod(col,[-69,y-.046,z],[-23,y-.046,z],.052)
    for(let j=0;j<24;j++)rod(col,[-69+j*2,y,z],[-69+j*2,y2,z2],.088,.088,6)
  }
  box(0x7a6254,-49,.312,.145,25,.635,2.79)
  barrier(-49,.145,25,2.79,1.55)
  box(0x332921,-49,.656,.145,24,.05,2.48)
  for(const s of [-1,1]){
   const z=.145+s*1.321
   box(0x9c8070,-49,.677,z,25,.157,.233)
   rod(chrome,[-61.3,1.444,z],[-36.7,1.444,z],.051,.051,9)
   windows.face(0x8badaa,[-61.25,.71,z],[-36.75,.71,z],[-36.75,1.382,z],[-61.25,1.382,z])
   for(let x=-61;x<=-37;x+=1.5)rod(chrome,[x,.674,z],[x,1.451,z],.036,.039,7)
  }
  for(let j=0;j<10;j++)box(0xa89485,-36.28-j*.42,.032+j*.03,.145,.437,.06+j*.06,2.31)
  for(const x of [-67,-32]){
   box(0x163847,x,3.721,.09,.223,.604,3.53)
   sign(0,x+.125,3.72,.09,3.477,.604,-PI/2)
   sign(0,x-.125,3.72,.09,3.477,.604,PI/2)
   for(const s of [-1,1]){
    const z=.09+s*1.66
    rod(steel,[x,4,z],[x,6.412,z],.049)
   }
  }
  sign(11,-39,2.55,1.949,1.051,.772)
  sign(11,-39,2.55,-1.769,1.051,.772,PI)
  // Orange juice dispenser beside the way.
  const x=-34.2,z=-3.992
  box(0xd37a30,x,1.048,z,1.37,2.083,.838)
  barrier(x,z,1.37,.838,2.1)
  bit(0xf1e6d9,x,.292,z+.441,1.369,.564,.07)
  bit(ink,x,1.471,z+.451,1.136,.6,.057)
  for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    const u=x-.447+j*.169
    beam(0xfa9326,[u,1.27+k*.164,z+.478],[u,1.31+k*.164,z+.478],.078,.068,7)
  }
  sign(1,x,.852,z+.478,1.294,.562)
  bit(ink,x+.437,1.43,z+.498,.22,.414,.069)
  bit(chrome,x,2.096,z,1.447,.067,.913)
 }
 canopy()
 function table(x,z,w=.863){
  const y=.774
  box(0x9c704e,x,y,z,w,.062,.801)
  for(const s of [-1,1]){
   const u=x+s*(w*.5+.228),y=.421,tint=rand()>.32?wicker:0xb47a35
   bit(tint,u,y,z,.481,.063,.481)
   for(let d of [-1,1])for(let j of [-1,1])beam(paint,[u+d*.229,.02,z+j*.211],[u+d*.171,.46,z+j*.161],.023)
   beam(tint,[u+s*.217,.529,z-.211],[u+s*.217,.529,z+.21],.047)
   bit(tint,u+s*.209,.671,z,.065,.441,.461)
   for(let j of [-1,1])beam(ink,[x+s*w*.34,0,z+j*.279],[x+s*w*.34,.749,z+j*.279],.029)
   if(!sg.pagodaHouse)beam(0xd4e2da,[x+s*.277,.809,z-.194],[x+s*.277,.838,z-.194],.097,.112,9)
   if(!sg.pagodaHouse)beam(s>0?0xbfa58b:0xdbc3ae,[x+s*.277,.831,z-.194],[x+s*.277,.945,z-.194],.04,.053,10)
  }
  bit(0xede4c9,x,.889,z+.143,.193,.169,.123)
  bit(gold,x,.892,z+.165,.196,.092,.129)
 }
 const gold=0xc29955
 function kitchen(){
   // Open corner dining room on the low annex aligned with Trengganu St.
   const x=24.8
   box(0x93816e,x,.027,9.264,19.951,.113,6.73)
   box(0x58443b,x,3.213,9.161,20.01,.369,8.04)
   box(0x8a7565,x,3.538,9.882,19.972,.551,6.57)
   box(0x49352c,x,1.507,12.343,19.736,3.03,.289)
   box(0xd5bb99,x,1.088,11.66,19.668,1.807,.907)
   barrier(x,11.78,19.71,1.546,3.42)
   for(let j=0;j<4;j++){
    const u=17.346+j*4.956
    sign([2,3,9,10][j],u,2.513,12.079,4.513,.883,PI)
    for(let d=-1;d<=1;d++){
     bit(0x69584e,u+d*1.5,1.424,11.1,1.34,.913,.22)
     sign(4,u+d*1.5,1.48,10.971,1.312,.893,PI)
    }
    bit(0xe1c99f,u,1.025,10.994,4.672,.18,.774)
    for(const z of [6.993,9.583])for(const s of [-1,1])table(u+s*1.069,z)
    for(const z of [6.093,8.891]){
     bit(0xffe0ad,u,3.002,z,3.422,.079,.107)
     bit(0xffe0ad,u,3.028,z-.13,3.422,.068,.035)
    }
   }
   for(let j=0;j<6;j++){
    const u=14.912+j*3.949
    box(0x523d35,u,1.618,5.808,.154,3.241,.17)
    barrier(u,5.807,.185,.181,3.241)
    if(j!==2&&j<5){
     bit(teak,u+1.95,.878,5.836,3.93,.116,.18)
     for(let n=0;n<17;n++)bit(teak,u+.144+n*.224,.471,5.826,.084,.801,.102)
     barrier(u+1.94,5.844,3.912,.148,.94)
    }
   }
   for(let n=0;n<8;n++){
    const u=14.86+n*2.493,c=n%2?0x723c38:0x804743
    a.face(c,[u,3.357,5.778],[u+2.498,3.357,5.778],[u+2.498,2.678,3.425],[u,2.678,3.425])
    box(c,u+1.245,2.558,3.442,2.494,.268,.049)
    beam(steel,[u,2.178,5.785],[u,2.652,3.448],.032)
   }
   sign(2,x,3.233,5.035,6.348,.644,PI)
   if(!foodLane(lot,trim,sg,barrier,sign)){
     for(let j=0;j<3;j++)box(0x967769,24.728,1.282,15.56+j*5.19,19.678,2.58,5.206)
     barrier(24.728,20.671,19.678,15.86,2.58)
   }
 }
 kitchen()
 const goods=wares(b,sign)
 function stall(x,z,side,i,w=4.84){
   const edge=z+side*(.815+rand()*.218)
   const produce=x===produceStall.u&&z===produceStall.v
   const c=produce?0x557572:i%3===0?0x78423a:i%3===1?0x9b8563:0x44554d
   
   const xL=x-w/2,xR=x+w/2
   const back=z-side*.978,front=z+side*.747
   box(produce?0x314848:0x574c43,x,.437,z,w-.145,.783,1.13)
   box(produce?0xa59c82:0xc2ae8d,x,.869,z,w-.065,.11,1.296)
   barrier(x,z,w-.171,1.149,2.004)
   for(let s of [-1,1]){
    box(ink,x+s*(w*.5-.07),1.29,front,.064,2.592,.071)
    rod(chrome,[x+s*(w*.5-.07),2.392,front],[x+s*(w*.5-.07),2.953,back],.034)
   }
   box(paint,x,2.103,front,w,.049,.056)
   for(let j=0;j<8;j++){
    const v=xL+w*j/8,d=w/8
    a.face(c,[v,3.02,back],[v+d,3.02,back],[v+d,2.479,edge],[v,2.479,edge])
    box(c,v+d/2,2.377,edge,d-.002,.207+rand()*.015,.04)
    bit(0xc5a477,v+d/2,2.279,edge+side*.023,d,.025,.008)
    if(!(j%2))beam(ink,[v,3.,back],[v,2.448,edge],.022,.022,5)
   }
   for(let k=0;k<9;k++){
    const v=xL+w*(k+.5)/9
    const tint=produce?k%2?0x54716a:0x4c6763:k%2?0x876650:0x855f43
    bit(tint,v,.452,z+side*.551,w/9-.014,.743,.049)
    if(produce){
      for(const y of [.145,.75])beam(0x74847c,[v-w*.041,y,z+.579],[v-w*.039,y,z+.601],.011,.009,5)
      bit(k%2?0x697d71:0x4b5e55,v,.172,z+.578,w*.09,.021,.014)
    }
   }
   bit(0x694936,x,.134,z+side*.581,w-.152,.078,.046)
   bit(0x83674d,x,.811,z+side*.584,w-.136,.065,.036)
   bit(0xe8deb6,x,2.58,z,w*.92,.056,.13)
   if(i%3===0){
    for(let j=0;j<7;j++)goods.shirts(xL+.473+j*(w-.96)/6,front+.017*side,side,i*3+j)
    for(let j=-3;j<=3;j++){
      for(let k=0;k<4;k++)bit(colours[(k+j*2+i+20)%10],x+j*.547+.022*rand(),.944+.057*k,z+.222*side,.479+.03*rand(),.058,.388+.06*rand(),.041*rand())
    }
   }else if(i%3===1)goods.merch(x,z,side,w,i)
   else if(i%6===2){
    box(0x624839,x,1.331,back+.214*side,w-.16,2.14,.223)
    for(let j=0;j<15;j++)bit(0x795843,x,.931+j*.092,back+.356*side,w-.21,.058,.054)
    goods.gifts(x,z,side,w,i)
   }else goods.fruit(x,z,side,w,i,produce)
   if(produce){
     produceFittings(b,sign)
     bit(0xc2af88,x,.89,z+.65,w-.166,.031,.019)
     bit(0x3d5049,x,2.235,edge+.029,2.14,.411,.074)
     for(const s of [-1,1])beam(steel,[x+s*.99,2.42,edge+.064],[x+s*.99,2.5,edge+.028],.021,.017,6)
   }
   sign(produce?14:[8,6,7,5,6,1][i%6],x,2.243,edge+side*(produce?.07:.047),produce?2.06:1.873,produce?.36:.438,side<0?PI:0)
 }
 for(const [i,u] of [7.61,13.1,19.57,25.058,31.477,produceStall.u,47,52.47,60.47,65.79,74.67,81.731,87.09,93.97,99.47].entries())stall(u,-3.06,1,i)
 for(const [i,u] of [48.3,53.077,64.112,80.35,87.24,96.3].entries()){
   if(!i&&sg.pagodaHouse)continue
   stall(u,2.753,-1,i+4,i<3?3.772:4.174)
 }
 // White and red temple compound and the row of shuttered stalls opposite.
 for(let j=0;j<12;j++){
   const x=111+j*5.835
   box(0xe0d7c2,x,1.654,4.39,5.847,3.309,.374)
   box(0xa85343,x,3.35,4.39,5.863,.218,.594)
   box(0x9e5147,x,3.531,4.39,5.851,.183,.384)
   box(0xa14c3c,x-2.917,1.041,4.122,.311,2.071,.302)
   if(j<11&&j!==4){
    box(0xbdb4a6,x,1.36,-3.942,5.849,2.73,1.714)
    box(0x7a7060,x,2.716,-3.78,5.855,.208,2.432)
    for(const s of [-1,1])bit(steel,x+s*2.846,1.343,-3.076,.145,2.723,.19)
    for(let k=0;k<27;k++)bit(0xa8a294,x,.043+.091*k,-3.062,5.692,.05,.113)
    barrier(x,-3.949,5.821,1.712,2.84)
   }
 }
 barrier(143,4.366,69.8,.56,3.41)
 // Cables carry lamps along the longitudinal direction of the old street.
 const lamps=sg.pagodalampposts=[]
 for(let s of [-1,1]){
   let prev
   for(let j=0;j<=135;j++){
    const x=-68+1.84*j
    const z=s*3.29+.147*sin(j*.071)
    const crown=cos(tau*j/15)
    const y=6.296+.422*crown+(1-crown)*.168*cos(j*.253+s)+.114*sin(j*.477)
    const pt=[x,y,z]
    if(prev)beam(0x363434,prev,pt,.017,.017,4)
    if(j%15===0){
     rod(ink,[x,0,z],[x,6.893,z],.091,.052,8)
     for(let k of [-1,1]){
      rod(ink,[x,6.853,z],[x+k*.74,6.731,z],.041)
      const [east,south]=toSite(x+k*.704,z)
      lamps.push([east,deck+6.417,south,1.65])
      rod(0xe0d3ae,[x+k*.704,6.223,z],[x+k*.704,6.582,z],.116,.196,6)
      rod(0x403b36,[x+k*.704,6.585,z],[x+k*.704,6.728,z],.235,.043,6)
     }
    }
    if(j<96&&j%3===2){
     const swing=.058*sin(j*5.399+s*.671)
     const height=.091*cos(j*4.791+s*1.89)
     const H=y-height
     const [east,south]=toSite(x,z)
     lamps.push([east,deck+y-.433,south,.62,1])
     const v=[x,H-.141,z+swing]
     beam(0x6d3025,pt,v,.015)
     beam(0xc88536,[x,H-.191,z+swing],[x,H-.15,z+swing],.103,.111,8)
     for(let k=0;k<6;k++){
      const r=t=>.086+(.174+.049*sin(j*2.925+s))*sin(PI*t/6)
      const pt=(u,t)=>[x+r(t)*cos(u),H-.19-t*.084,z+swing+r(t)*sin(u)]
      for(let q=0;q<18;q++){
        const u=q*PI/9,w=(q+1)*PI/9
        b.face(q%3?0xc53122:0xbd382a,pt(u,k),pt(w,k),pt(w,k+1),pt(u,k+1))
        if(q%2===0)beam(0x8f2718,pt(u,k),pt(u,k+1),.004,.004,4)
      }
     }
     beam(0xd4974b,[x,H-.747,z+swing],[x,H-.681,z+swing],.071,.089)
     for(let q=0;q<6;q++){
        const p=[x+.037*sin(q),H-.942-.02*sin(q*4.99),z+swing+.041*cos(q)]
        beam(q%2?0xbb2f1d:0xda9b37,[x,H-.744,z+swing],p,.006,.011,4)
     }
    }
    prev=pt
   }
 }
 for(const [u,v] of [[-1.74,3.76],[40.634,3.675],[74.45,-3.646],[107.59,3.31]]){
   rod(0x515047,[u,0,v],[u,3.65,v],.053)
   sign(12,u,3.377,v+.067,1.567,.343)
   sign(12,u,3.377,v-.067,1.567,.343,PI)
   box(0x414e44,u,3.377,v,1.58,.357,.112)
   box(0x414e44,u,3.021,v,.114,.35,1.60)
   sign(13,u+.073,3.021,v,1.587,.342,-PI/2)
   sign(13,u-.073,3.021,v,1.587,.342,PI/2)
 }
 panels.put()
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.77,vertexColors:true})
 m.onBeforeCompile=s=>{
  s.uniforms.sgNight=weatherUniforms(sg).sgNight
  s.vertexShader='varying vec3 localStall;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalStall=position;')
  s.fragmentShader='varying vec3 localStall; uniform float sgNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    // Fluorescent strips on the three juice carts. Apply the falloff
    // only below their own awnings, accounting for the stepped trays.
    if(localStall.y>.827 && localStall.y<2.627){
      float sgCartX=localStall.z>0.?abs(localStall.x-53.077):min(abs(localStall.x-37.006),abs(localStall.x-81.731));
      float sgCartZ=abs(localStall.z>0.?localStall.z-2.753:localStall.z+3.06);
      float sgCartW=localStall.z>0.?1.886:2.42;
      if(sgCartX<sgCartW && sgCartZ<.706){
        vec3 awningN=inverseTransformDirection(normal,viewMatrix);
        float edge=1.-.388*smoothstep(sgCartW-.433,sgCartW,sgCartX);
        float strip=1.-smoothstep(.055,.684,sgCartZ);
        if(localStall.y<1.69){
          float upLight=max(0.,awningN.y);
          vec3 glow=vec3(1.,.863,.68)*(.361+.541*sgNight)*(.331+.689*upLight)*edge;
          outgoingLight+=diffuseColor.rgb*glow*(.61+.39*strip);
          if(localStall.y>1.003&&upLight>.08){
            vec3 halfWay=normalize(normalize(vViewPosition)+mat3(viewMatrix)*vec3(0.,1.,0.));
            float shiny=pow(max(0.,dot(halfWay,normal)),44.);
            outgoingLight+=vec3(1.,.937,.831)*shiny*.153*strip;
          }
        }
        if(sgCartZ<.068&&sgCartX<sgCartW*.921&&localStall.y>2.551)outgoingLight+=vec3(1.,.88,.69)*(.511+sgNight*1.968);
      }
    }
    if(localStall.y>4.74&&abs(localStall.z)<3.92&&sgNight>.001){
      vec3 base=diffuseColor.rgb;
      if(base.r>.31&&base.g<.117&&base.b<.062)
        outgoingLight+=sgNight*vec3(2.48,.16,.034)*(.588+.612*max(.0,1.-abs(normal.y)));
      if(base.r>.58&&base.g>.45&&base.b>.32)
        outgoingLight+=sgNight*vec3(2.99,2.13,.817);
    }
    #include <opaque_fragment>`)
 }
 a.put(lot,'Pagoda Street • MRT, temple and covered market',true,m)
 b.put(trim,'Stalls • shirts, tableware, fixtures, wires',true,m)
 windows.put(lot,'MRT • glazing',false,new T.MeshStandardMaterial({vertexColors:true,roughness:.245,metalness:.19,transparent:true,opacity:.47,side:T.DoubleSide,depthWrite:false}))
 const update=p=>{
  const d=hypot(p.x-ox,p.z-oz,p.y-6)
  lot.visible=d<836;trim.visible=d<237;paving(p)
 }
 return update
}
