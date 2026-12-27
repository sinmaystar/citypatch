import * as T from 'three'
import {unzlibSync} from 'three/addons/libs/fflate.module.js'
import {shading} from '../../art/sg-durians/halls.js'
import {blockVertex,blockFragment,blockUniforms,blockWorld} from '../buildings/glass.js'
import {landmarkTime} from '../landmarks/model.js'

// The quadrilateral glass cassettes keep the order of the Blender shell.
// Writing unit coordinates here saves two long strips on every pane. The
// narrow dark perimeter and inner triangular web are filtered in screen space.
export function traceMullions(g){
 if(g.attributes.uv||!g.name.endsWith('structural envelope'))return
 const a=g.attributes.surface.array,n=g.index.array
 const uv=new Uint8Array(a.length*2)
 for(let j=0;j<n.length;j+=6){
   const l=n[j],t=n[j+1],r=n[j+2],b=n[j+5]
   if(a[l]!==41)break
   uv[2*l]=0;uv[2*l+1]=0
   uv[2*t]=0;uv[2*t+1]=255
   uv[2*r]=255;uv[2*r+1]=255
   uv[2*b]=255;uv[2*b+1]=0
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2,true))
}
// Short-range contact is traced in Blender around five floor datums.
// Only one texture and one shader lookup are needed by a visible surface.
let contacts
function fields(){
 if(contacts)return contacts
 const frames=[],bounds=[]
 const W=Math.max(8,...shading.map(r=>r[1]+4))
 const H=Math.max(8,shading.reduce((n,r)=>n+r[2]+4,0))
 const bytes=new Uint8Array(W*H).fill(255)
 let row=2
 for(const [,w,h,x,z,u,v,text] of shading){
   const raw=Uint8Array.fromBase64?Uint8Array.fromBase64(text):Uint8Array.from(atob(text),c=>c.charCodeAt(0))
   const data=unzlibSync(raw)
   for(let j=0;j<h;j++)bytes.set(data.subarray(j*w,j*w+w),(j+row)*W+2)
   frames.push(new T.Vector4(x,z,1/u,1/v))
   bounds.push(new T.Vector4(2/W,row/H,w/W,h/H))
   row+=h+4
 }
 while(bounds.length<5){
   bounds.push(new T.Vector4(.5,.5,.0,.0))
   frames.push(new T.Vector4())
 }
 const map=new T.DataTexture(bytes,W,H,T.RedFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return contacts={bounds,frames,map}
}
const tools=glass=>`
 uniform float theatreClock;
 uniform sampler2D groundLut;
 uniform vec4 groundUV[5],groundRect[5];
 float groundContrast(vec3 local){
    bool terrace=local.y>9.;
    bool apron=local.z>77.&&local.x>13.&&local.x<44.;
    bool counter=local.x< -40.&&local.z< -16.;
    bool cafe=local.x>5.&&local.x<54.&&local.z>1.&&local.z<26.;
    int i=terrace?2:apron?3:cafe?1:counter&&local.x> -64.&&local.z> -35.?4:0;
    vec4 localFrame=groundRect[i],atlas=groundUV[i];
    vec2 p=(local.xz-localFrame.xy)*localFrame.zw;
    vec2 uv=atlas.xy+atlas.zw*clamp(p,0.,1.);
    vec2 bounds=min(p,1.-p);
    float soft=smoothstep(.0,.012,min(bounds.x,bounds.y));
    float d=abs(local.y-(terrace?13.085:apron?.939:.119));
    float contact=texture2D(groundLut,uv).r;
    float fade=1.-smoothstep(.016,.571,d);
    return 1.-fade*soft*(1.-contact)*1.057;
 }

 varying float esType;
 varying vec2 fieldUV;
 vec3 ambientWash(vec3 p){
   float x=p.x-28.56;
   float wave=.25*cos(.179*x+theatreClock*.395)+.25*cos(.683*p.z-.201*theatreClock);
   vec3 side=mix(vec3(.114,.095,.783),vec3(.628,.159,.477),.5+.47*sin(.249*x+theatreClock*.506));
   return mix(side,vec3(.346,.446,.912),.5+wave);
 }
 ${glass?.fragment??`
 float cueGain(){return 0.;}
 vec3 stageWash(vec3 p){return ambientWash(p);}
 vec3 floorWash(vec3 p, vec3 raw,float night){return vec3(.0);}
 `}
 float bead(float f,float r){
   float w=clamp(fwidth(f)*.46,.003,.49);
   return (1.-smoothstep(r-w,r+w,f))*(1.-smoothstep(.11,.47,w));
 }
 vec3 innerBays(vec3 d,vec3 eye,vec3 n,vec3 raw,float f,float dist,bool mall){
   vec2 T2=normalize(vec2(n.z,-n.x)+.000001);
   vec2 pos=vec2(dot(d.xz,T2),d.y);
   vec2 travel=vec2(dot(eye.xz,T2),eye.y)/max(.19,f);
   float floorH=mall?4.262:3.47;
   vec2 metric=vec2(mall?1.838:2.016,floorH);
   vec2 uv0=pos/metric;
   vec2 room=(pos-1.269*travel)/metric;
   vec2 q=abs(fract(room)-.5);
   float owner=lot(floor(room*.81));
   float open=1.-smoothstep(.35,.486,q.y);
   float glow=.31+.69*lot(floor(room*vec2(.143,1.)));
   vec3 shop=mix(vec3(.317,.176,.074),vec3(.84,.621,.423),owner)*(.074+.385*sgNight);
   float under=smoothstep(.312,.365,.5-q.y);
   float lights=1.-smoothstep(.048,.126,length((fract(room)-vec2(.437,.818))*vec2(1.,2.81)));
   float shelf=1.-smoothstep(.006,.021,abs(fract(room.y*7.)-.487));
   float stacked=(.024+.321*sgNight)*shelf*(.24+.716*lot(floor(room*vec2(32.,7.))));
   float blinds=(.53+.47*smoothstep(.18,.46,abs(fract(room.x*19.)-.5)));
   vec3 inner=shop*(.125+.746*open+.197*under+stacked)*mix(1.,blinds,.543*step(.81,owner));
   inner+=vec3(1.24,.724,.279)*lights*(.24+.92*sgNight);
   float side=bead(.5-q.x,.026)+bead(.5-q.y,.014);
   float mullion=bead(abs(fract(uv0.x)-.5),.029)+bead(abs(fract(uv0.y)-.5),.017);
   inner*=1.-.674*min(side,1.);
   vec3 ray=reflect(-eye,n);
   ray.y+=.018*(lot(floor(uv0))-.5);
   vec3 reflected=reflectedGlazing(ray,worldBlock,dist,.35);
   vec3 steel=vec3(.074,.089,.105)*(.79+.21*sgDay);
   float glare=pow(1.-f,3.3);
   float mixGlass=mall?.289:.437;
   vec3 icy=reflected*vec3(.552,.747,.828);
   vec3 layer=mix(inner,icy,(mixGlass+.467*glare)*(.92-.346*sgNight));
   float occlusion=.66+.34*smoothstep(.03,.308,fract(uv0.y));
   layer*=occlusion;
   layer=mix(layer,steel,clamp(mullion*.84,0.,1.));
   vec3 far=mix(raw*.59+icy*.422,vec3(.389,.188,.066)*(.096+.771*glow*glow),sgNight);
   return mix(layer,far,smoothstep(63.,210.,dist));
 }
 vec3 pressedGlass(vec3 n,vec3 eye,float f,float dist,vec3 raw,vec3 d){
   vec3 ray=reflect(-eye,n);
   vec3 sky=reflectedGlazing(ray,worldBlock,dist,raw.g);
   float fresnel=pow(1.-f,3.57);
   float height=smoothstep(12.,25.,d.y);
   float rift=bead(abs(fieldUV.x-fieldUV.y),.012);
   vec2 edge=.5-abs(fieldUV-.5);
   float seal=bead(min(edge.x,edge.y),.026);
   float glow=.417+.537*lot(floor(29.*raw.xz+.03*d.xz));
   vec3 teal=mix(vec3(.379,.753,.767),vec3(.593,.762,.839),height);
   vec3 haze=sky*teal;
   vec3 mirror=mix(raw*(.796-.538*height),haze,.183+.344*fresnel);
   float purlin=bead(abs(fieldUV.x+fieldUV.y-1.),.021);
   float flange=bead(abs(fieldUV.x+fieldUV.y-1.),.067);
   vec3 web=mix(vec3(.101,.198,.206),vec3(.068,.116,.166),.78*height);
   mirror=mix(mirror,web*(.44+.46*purlin),flange*.482);
   mirror*=1.-.52*rift;
   vec3 bulb=vec3(1.106,.532,.159)*(.94+.051*sin(d.x*1.36+d.z*1.144));
   float floorLight=.35+.427*height+.214*max(.0,cos(d.y*1.83));
   mirror+=sgNight*bulb*glow*floorLight*.729*(1.-.61*flange);
   mirror=mix(mirror,vec3(.014,.026,.037)+sky*.056,seal*.963);
   // High-altitude coverage converges on the weighted value of aluminium
   // and shaded glass as several physical blades share one screen pixel.
   vec3 aerial=mix(vec3(.256,.265,.248)*(.631+.532*height),vec3(.237,.128,.057),sgNight);
   return mix(mirror,aerial,smoothstep(361.,1370.,dist));
 }
 vec3 turf(vec3 p,vec3 lit,float d){
   vec2 q=p.xz;
   vec3 wash=texture2D(sgGrain,q*.116).rgb-.5;
   vec3 fine=texture2D(sgGrain,q*vec2(2.246,1.385)).rgb-.5;
   vec2 blade=texture2D(sgGrain,q*vec2(3.287,.472)+.247*wash.rg).gb-.5;
   float line=sin(dot(q,vec2(1.874,1.319))+.245*wash.g);
   float patchy=clamp(.394+wash.g*1.426+.545*wash.r,0.,1.);
   vec3 value=mix(vec3(.723,.872,.611),vec3(1.443,1.136,1.),patchy);
   float wet=1.-sgWet*.118;
   float closeUp=1.-smoothstep(21.,72.,d);
   float scatter=.296*wash.r+.186*wash.g+.087*line;
   float tips=dot(fine,vec3(.864,.193,.667))+.714*blade.x-.364*blade.y;
   return lit*value*wet*max(.42,1.+scatter+tips*closeUp);
 }
 vec3 pavers(vec3 p,vec3 n,vec3 lit,float d){
   vec2 uv=abs(n.y)>.798?p.xz:vec2(dot(p.xz,vec2(n.z,-n.x)),p.y);
   vec2 cell=uv*vec2(.823,1.424);
   vec2 edge=.5-abs(fract(cell)-.5);
   float gap=bead(min(edge.x,edge.y),.013);
   float mottled=lot(floor(cell))-.5;
   vec2 aggregate=texture2D(sgGrain,uv*.802).bg-.5;
   vec2 gravel=texture2D(sgGrain,uv*.093).bg-.5;
   return lit*(1.-gap*.267+.11*mottled+dot(aggregate,vec2(.391,.271))+dot(gravel,vec2(.198,.171)));
 }
`
const light=`
 vec3 es=worldBlock-vec3(-2921.,2.,-1610.);
 vec3 esNormal=inverseTransformDirection(normal,viewMatrix);
 vec3 eyeWS=normalize(cameraPosition-worldBlock);
 float incidence=clamp(abs(dot(eyeWS,esNormal)),0.,1.);
 float radius=length(vViewPosition);
 float fleck=surfaceFleck(worldBlock,esNormal);
 float classID=floor(esType+.5);
 vec3 raw=diffuseColor.rgb;
 vec3 lit=outgoingLight*(.574+.426*exposureAbove(worldBlock));
 vec3 ember=vec3(1.19,.53,.186);
 float night=sgNight;
 if(classID==40.){
   vec3 ray=reflect(-eyeWS,esNormal);
   float upward=smoothstep(-.774,.93,esNormal.y);
   float sheen=pow(1.-incidence,2.54);
   float glow=pow(max(dot(ray,sgLightDir),0.),68.);
   vec3 sky=mix(vec3(.083,.084,.072),vec3(.612,.681,.729),smoothstep(-.32,.73,ray.y));
   lit=mix(lit,sky*sqrt(raw),.117+.179*sheen)+sgDirect*glow*.182;
   lit*=mix(.247,.854,upward)*(.946+.054*fleck);
   lit=mix(lit,lit*.32+ember*(.089-.063*upward),night);
 }else if(classID==41.){
   lit=pressedGlass(esNormal,eyeWS,incidence,radius,raw,es);
 }else if(classID==42.||classID==49.){
   lit=innerBays(es,eyeWS,esNormal,raw,incidence,radius,classID==49.);
 }else if(classID==43.||classID==45.){
   vec3 wash=stageWash(es);
   vec3 warm=vec3(.784,.719,.664);
   float castWeight=.12+.67*(1.-smoothstep(.15,.91,esNormal.y));
   float panel=bead(abs(fract((es.z-75.138)*.367)-.5),.009);
   vec3 film=lit*(1.-.142*panel)*(.984+.096*(fleck-1.));
   float intensity=max(night,cueGain());
   lit=classID==43.?film+night*mix(warm,wash,castWeight)*(.18+castWeight*.244)+wash*cueGain()*(.11+.31*castWeight):raw*.237+intensity*wash*3.178;
 }else if(classID==50.||classID==51.){
    lit=raw*(classID==50.?.477:1.316+.581*sin(es.x*21.1+theatreClock*3.671));
 }else if(classID==44.||classID==7.){
   lit=raw*(.843+night*1.519);
 }else if(classID==46.){
   lit=turf(es,lit,radius);
 }else if(classID==47.){
   float seam=bead(abs(fract(dot(es.xz,vec2(.711,-.778))*1.749)-.5),.037);
   lit=lit*(.929+.16*(fleck-1.)-.153*seam);
 }else if(classID>=53.&&classID<=56.){
   vec2 p=es.xz-vec2(159.5938,48.25);
   vec2 q=vec2(dot(p,vec2(.997522,.070354)),dot(p,vec2(-.070354,.997522)));
   float edge=abs(dot(esNormal.xz,vec2(.997522,.070354)));
   float lengthwise=edge>.7?q.y:q.x;
   float high=1.-smoothstep(.47,4.13,abs(q.y-3.69));
   float portal=1.-smoothstep(3.45,10.1,abs(q.y-3.642));
   float flood=1.-smoothstep(3.3,13.42,abs(es.y-13.1));
   float wash=portal*flood*(1.-smoothstep(1.3,6.62,abs(q.x+24.449)));
   if(classID==53.){
     float pigment=texture2D(sgGrain,vec2(lengthwise,es.y)*.116).b;
     lit*=.728+.389*pigment+.154*fleck;
     lit+=raw*vec3(1.,.709,.429)*night*(.068+wash*.613);
   }else if(classID==54.){
     float groove=fract(lengthwise*4.55);
     lit*=.646+.277*smoothstep(.075,.539,groove);
     lit*=.825+.147*fleck;
     lit+=vec3(.103,.092,.081)*night*(1.+1.486*wash);
   }else if(classID==55.){
     float pitch=sin(73.*lengthwise)*sin(85.7*es.y);
     float smoothness=1.-smoothstep(.027,.164,fwidth(lengthwise));
     float openness=.285+.276*pitch*smoothness;
     float warmPanel=.114+.493*lot(floor(vec2(.492*lengthwise,.973*es.y)));
     lit=mix(lit,vec3(1.,.726,.47)*warmPanel*(.103+night*1.327),openness);
   }else {
     lit=innerBays(es,eyeWS,esNormal,raw,incidence,radius,true);
     lit+=raw*night*.611;
   }
 }else if(classID==59.){
   vec2 q=es.xz-vec2(-97.216,-51.419);
   vec2 basin=vec2(dot(q,vec2(-.448618,.893724)),dot(q,vec2(-.893724,-.448618)));
   float r=length(basin+vec2(.0,1.09));
   float splash=(1.-smoothstep(2.28,3.619,r));
   vec2 wave=texture2D(sgGrain,es.xz*vec2(.521,.816)+theatreClock*vec2(.092,-.056)).gr-.5;
   vec2 finer=texture2D(sgGrain,es.zx*vec2(1.724,2.915)-theatreClock*vec2(.062,.165)).gr-.5;
   float crest=sin(14.339*r-5.74*theatreClock+wave.x*2.);
   float run=sin(basin.x*15.39+wave.x*.539);
   vec2 n=wave*.163+finer*.119+splash*(q/(.45+r))*.031*crest;
   vec3 normalPool=normalize(vec3(n.x,.989,n.y));
   vec3 eyeRay=reflect(-eyeWS,normalPool);
   vec3 sky=reflectedGlazing(eyeRay,worldBlock,radius,.651);
   vec3 bright=vec3(.067,.193,.222);
   float glassWeight=pow(1.-incidence,3.);
   float glare=pow(max(dot(eyeRay,sgLightDir),.0),82.);
   float line=bead(abs(fract(basin.x*2.357)-.5),.051)*(1.-splash);
   vec3 pool=raw*(.513+.187*run)+sky*vec3(.209,.337,.397)*(.474+.482*glassWeight)+glare*sgDirect*.327;
   vec2 lens=basin+vec2(0.,1.092);
   float a=atan(lens.y,lens.x);
   float rank=r<1.261?12.:r<2.059?20.:29.;
   float center=r<1.261?.844:r<2.059?1.678:2.46;
   float start=rank<13.?.0:rank<21.?.073:.146;
   float d0=floor(((a-start)*.1591549)*rank+.5)*6.2831853/rank+start;
   vec2 nozzle=(center+.137*sin(d0*3.))*vec2(cos(d0),sin(d0));
   float hole=length(nozzle-lens+.051*wave);
   float rings=(.52+.48*sin(79.*hole-8.9*theatreClock+wave.r));
   float foot=exp(-hole*9.67);
   pool+=vec3(.518,.951,.883)*foot*(.143+night*.341)*(.438+.284*rings);
   pool+=vec3(.141,.151,.173)*glare*(.39+.74*wave.x);
   if(es.x< -81.&&es.z< -18.){
      float reflectLamp=smoothstep(.004,.179,foot);
      float stretch=length(vec2(.37,1.)*(nozzle-lens));
      pool+=vec3(.519,.876,.796)*(.111+.439*night)*exp(-stretch*13.)*reflectLamp*(.31+.86*finer.x);
   }
   float pattern=exp(-pow(1.467*abs(r-1.754),2.));
   lit=pool*(1.-.238*line)+bright*splash*night*(.114+pattern*(.117+.101*crest));
 }else if(classID==60.){
   float sparkle=.5+.5*sin(theatreClock*16.121+es.y*31.732+es.x*26.37+es.z*11.393);
   float fade=1.-smoothstep(.1,.991,es.y);
   float k=.853;
   lit=raw*(.316+.563*sparkle+night*(.526+1.761*fade))*k+night*vec3(.057,.257,.201)*fade;
 }else if(classID==63.){
   lit*=.821+.236*fleck;
   lit+=raw*(.166+.118*night);
 }else if(classID==57.){
   vec2 pp=es.xz*vec2(4.154,7.793);
   pp.x+=.5*mod(floor(pp.y),2.);
   vec2 edge=.5-abs(fract(pp)-.5);
   float sep=bead(min(edge.x,edge.y*.5),.017);
   float fade=lot(floor(pp));
   lit=mix(lit*(.861+.22*fade+.063*fleck),vec3(.053,.053,.051),sep*.636);
 }else if(classID==52.){
   vec2 tile=abs(esNormal.y)>.59?es.xz:vec2(dot(es.xz,vec2(esNormal.z,-esNormal.x)),es.y);
   vec2 unit=tile*vec2(4.873,9.795);
   unit.x+=mod(floor(unit.y),2.)*.5;
   vec2 seam=.5-abs(fract(unit)-.5);
   float w=bead(min(seam.x,seam.y*.5),.013);
   float brush=lot(floor(unit));
   vec3 skim=mix(vec3(.192,.167,.126),lit,.315);
   float shine=pow(max(0.,dot(eyeWS,reflect(normalize(vec3(.274,-1.,.411)),esNormal))),22.);
   lit=mix(lit*(.816+.291*brush+.06*fleck)+.178*shine,skim,w);
 }else if(classID==13.||classID==26.||classID==12.){
   if(classID==13.)lit=pavers(es,esNormal,lit,radius);
   else lit*=mix(1.,fleck,.419+.231*step(11.4,classID));
   lit+=night*raw*vec3(.131,.081,.043);
 }else if(classID==3.){
   vec2 coord=es.xz+vec2(.351,.147)*es.y;
   vec3 fibre=texture2D(sgGrain,coord*vec2(.069,1.86)).rgb-.5;
   float board=dot(fibre,vec3(.367,.166,.209));
   lit*=1.+board+(fleck-1.)*.546;
 }else if(classID==2.){
   vec3 ray=reflect(-eyeWS,esNormal);
   vec3 sky=mix(vec3(.131,.121,.114),vec3(.68,.721,.735),smoothstep(-.13,.344,ray.y));
   lit=mix(lit,sky*raw,(.163+.378*pow(1.-incidence,2.724))*(1.-.77*sgNight));
 }else{
   lit*=mix(1.,fleck,classID==0.?.236:.528);
   if(classID==6.)lit*=.776;
 }
 if(es.y<13.21&&classID!=42.&&classID!=49.&&classID!=41.&&classID!=43.&&classID!=45.){
    float spot=1.-smoothstep(1.77,4.07,length((fract(es.xz*vec2(.131,.134))-.5)*7.39));
    float roof=1.-smoothstep(1.,1.22,length((es.xz-vec2(1.,-18.))*vec2(.014,.018)));
    float court=smoothstep(8.91,14.23,length(es.xz-vec2(30.,14.)));
    float inside=roof*court;
    lit+=raw*vec3(.239,.156,.076)*inside*(.863+.851*spot)*(.216+.884*sgNight);
    if(es.x>8.&&es.x<52.&&es.y<4.1&&es.z>6.5&&es.z<21.6){
      bool west=es.x<30.;
      vec2 local=west?vec2(14.131-es.z,es.x-13.49):vec2(es.z-14.515,46.88-es.x);
      float halo=1.-smoothstep(4.1,5.63,abs(local.x));
      float coverage=halo*smoothstep(-3.,-1.99,local.y)*(1.-smoothstep(2.61,5.1,local.y));
      // Amber shelf LED strips, pendant downlights, slightly reflected
      // silhouettes of the counter and the stone plinth beneath it.
      vec3 view=normalize(cameraPosition-worldBlock);
      float drop=2.441-es.y;
      vec2 lamp=vec2(local.x-1.614*clamp(floor(local.x/1.614)+.5,-1.5,1.5),local.y-.29);
      float ell=dot(lamp,lamp);
      float lightFalloff=pow(clamp(1.-ell/max(.107,drop*drop*1.19),0.,1.),2.)/(.89+.439*drop*drop);
      float down=lightFalloff*step(.01,drop)*(1.-smoothstep(3.35,3.739,abs(local.x)));
      float strip=exp(-abs(local.y+1.86)*1.48)*(1.-smoothstep(.94,1.53,abs(es.y-1.667)));
      float edge=exp(-abs(local.y-.269)*4.55)*(1.-smoothstep(3.17,3.556,abs(local.x)));
      float ground=1.-smoothstep(.14,.746,es.y);
      float shelf=fract((1.319-es.y)/.482);
      float accent=.401+.775*(1.-smoothstep(.003,.736,shelf));
      float space=1.-smoothstep(.151,1.01,abs(es.y-1.882));
      float back=1.-smoothstep(.215,.639,abs(local.y+1.998));
      lit*=1.-coverage*(.411+.134*back*space);
      lit+=sqrt(raw)*vec3(1.,.639,.318)*(.401+.163*night)*coverage*(down+strip*mix(.625,accent,space)+edge*(1.-ground)*.411);
      float paper=1.-smoothstep(.15,.432,abs(es.y-1.09));
      lit+=raw*vec3(.172,.139,.082)*edge*paper;
      lit*=1.-.383*ground*edge;
    }
    if(es.x< -7.&&es.x> -39.&&es.z>46.&&es.z<64.){
       vec2 local=es.xz-vec2(-23.161,52.473);
       float spill=1.-smoothstep(1.54,5.19,abs(local.y+.074*local.x));
       float glow=exp(-abs(fract(local.x/1.454)-.5)*1.345);
       lit+=raw*vec3(.977,.607,.283)*(.116+.671*night)*spill*(.63+.436*glow);
    }
    if(es.x< -65.&&es.x> -125.&&es.z< -17.&&es.z> -85.){
       float soft=1.-smoothstep(3.194,25.449,length(es.xz-vec2(-83.647,-39.)));
       float guided=1.-smoothstep(.91,6.211,abs(dot(es.xz+vec2(81.515,41.143),vec2(.899,.43))));
       lit+=raw*vec3(.513,.336,.191)*(.121+night)*max(guided,.451*soft);
    }
    if(es.x>111.&&es.x<123.&&es.z>-.136&&es.z<35.19){
       float x=es.x-118.082+.073*(es.z-17.011);
       float spill=1.-smoothstep(.47,5.877,abs(x+2.53));
       lit+=raw*vec3(1.12,.611,.284)*(.113+.513*night)*spill;
    }
    if(es.x>116.&&es.x<145.&&es.z>32.&&es.z<66.){
       float spill=1.-smoothstep(2.97,13.547,length((es.xz-vec2(133.,49.))*vec2(.82,1.)));
       lit+=vec3(.729,.528,.318)*raw*spill*(.082+.449*night);
    }
    if(es.z>58.&&abs(es.x-28.56)<25.){
       float lightPool=1.-smoothstep(3.,14.,length((es.xz-vec2(28.56,84.3))*vec2(.77,1.367)));
       lit+=night*raw*stageWash(es)*(.173+.511*lightPool);
       lit+=floorWash(es,raw,night);
    }
 }
 if(es.x>120.&&es.x<144.&&es.z>36.&&es.z<67.){
   float intensity=exp(-.0087*dot(es.xz-vec2(129.,49.),es.xz-vec2(129.,49.)));
   if(es.y>15.716&&esNormal.y<-.667){
      lit+=vec3(.471,.328,.186)*night*intensity;
   }
   if(es.y<4.351&&es.y>.153&&es.x>133.&&es.x<144.)
      lit+=vec3(.384,.241,.136)*night*intensity;
 }
 if((es.y<1.39||(es.y>12.49&&es.y<13.67))&&abs(esNormal.y)>.472&&classID!=44.){
    lit*=groundContrast(es);
 }
 outgoingLight=max(vec3(.0),lit);
`
const cached=new WeakMap()
export function envelope(sg){
 if(cached.has(sg))return cached.get(sg)
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:41,specular:0x0c0c0c})
 m.customProgramCacheKey=()=>'Singapore.Esplanade.lantern/'+(sg.durians.lighting?.glass?'stage':'ambient')
 m.onBeforeCompile=s=>{
   blockUniforms(s,sg)
   s.uniforms.theatreClock=landmarkTime
   const {map,bounds,frames}=fields()
   s.uniforms.groundLut={value:map}
   s.uniforms.groundUV={value:bounds}
   s.uniforms.groundRect={value:frames}
   const glass=sg.durians.lighting?.glass
   Object.assign(s.uniforms,glass?.uniforms)
   s.vertexShader=blockVertex+'uniform float theatreClock;\nattribute float surface;\nvarying float esType;\nvarying vec2 fieldUV;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+blockWorld+'\nesType=surface;fieldUV=uv;\n')
   s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     if(surface==63.){
         float height=max(.0,position.y-.613);
         transformed.x+=height*height*.112*sin(dot(position.xz,vec2(.946,.781))+theatreClock*1.776);
         transformed.z+=height*height*.064*sin(dot(position.xz,vec2(.572,1.334))+theatreClock*1.144);
     }`)
   s.fragmentShader=blockFragment+tools(glass)+s.fragmentShader.replace('#include <opaque_fragment>',light+'\n#include <opaque_fragment>')
   s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=esType==13.?.261:esType==46.?.156:.978;')
 }
 cached.set(sg,m)
 return m
}
