// Mixed office floors and dwellings light in groups. Sub-pixel openings
// converge to their energy average instead of blinking while driving.
export const occupation=`
 float businessHours(){
  return smoothstep(5.6,8.75,sgHour)*(1.-smoothstep(20.26,23.64,sgHour));
 }
 vec3 occupied(vec2 bay,vec2 key,float daylight,float office,float density,float d){
   vec2 cell=floor(bay+.001);
   float blockStyle=lot(key+43.);
   float lease=lot(floor(cell*vec2(.22,1.))+key);
   float light=lot(cell+key);
   float warm=lot(cell.yx+key.yx*.618);
   float occupancy=businessHours();
   float bedtime=smoothstep(.43,2.2,sgHour)*(1.-smoothstep(5.4,6.6,sgHour));
   float business=.078+(.153+.198*blockStyle)*occupancy;
   float ratio=mix(.353-.246*bedtime,business,office);
   float building=lot(key-51.24);
   float floorTenant=lot(key+vec2(.02*floor(building+.54),cell.y));
   float lobby=lot(key+vec2(cell.x,27.));
   float leaseOffice=smoothstep(.928-ratio,1.047-ratio,floorTenant*.69+lease*.31);
   float leased=mix(smoothstep(.934-ratio,1.034-ratio,light),leaseOffice,office);
   float screen=.13+.87*smoothstep(.097,.457,light);
   screen*=mix(1.,.074+.923*smoothstep(.14,.503,lobby),office);
   float w=(.013+leased*(.037+.944*warm*warm))*.633*screen;
   vec3 tone=mix(vec3(1.028,.386,.114),vec3(.944,.748,.561),smoothstep(.03,.756,blockStyle)*.75+.235*warm);
   vec3 clean=mix(vec3(.407,.711,.952),vec3(1.138,.788,.521),.867*blockStyle+.13*lease);
   vec3 source=mix(tone,clean,office*(.8+.2*warm));
   vec2 sub=fract(bay);
   float glass=smoothstep(.112,.168,sub.y)*(1.-smoothstep(.863,.907,sub.y));
   float gap=.27+.73*(1.-smoothstep(.378,.479,abs(fract(sub.x*3.)-.5)));
   float vertical=exp(-13.*abs(sub.y-.692));
   float thin=1.-smoothstep(.079,.181,d);
   float strips=mix(.775,gap,thin);
   float frame=.032+glass*strips*(.59+.821*sub.y+1.376*vertical);
   float filtered=smoothstep(.27,1.128,d);
   float distant=mix(ratio*.16,.071*building+.026,office);
   vec3 lamps=source*mix(w*frame,distant,filtered);
   return density*lamps*(.013+.987*daylight);
 }
`
export const nightResort=`
 if(sgNight>.001){
  float night=sgNight;
  vec3 nocturne=lit;
  vec3 honey=vec3(1.22,.606,.226),pearl=vec3(1.,.854,.625),neutral=vec3(.734,.852,.981);
  vec2 flyer=worldBlock.xz+vec2(2100.59375,1593.40625);
  vec2 beneath=worldBlock.xz+vec2(2540.76,1226.89);
  float air=1.-smoothstep(860.,2154.,radius);
  // A separate room and curtain line per bay, using the same structural
  // axes as the hotel model. The three towers do not share one UV grid.
  if((abs(local.x)<168.||local.y>192.&&local.x<178.&&local.x> -163.)&&local.z> -78.&&local.z<82.&&local.y>=.0){
    float x=local.x;
    vec4 setup=x< -54.?vec4(-112.7,-25.6,.187,58.26):
              x<51.?vec4(1.7,-9.03,.012,59.67):vec4(95.25,-17.82,-.151,44.86);
    vec2 q=local.xz-setup.xy;
    vec2 T=vec2(cos(setup.z),sin(setup.z));
    float west=dot(q,vec2(-T.y,T.x));
    float along=dot(q,T);
    float u=(along+setup.w*.5+(west>6.?(x< -54.?7.72:x<51.?7.91:6.32):0.))*(x>51.?11.:15.)/setup.w;
    float v=(local.y-14.05)*.284804;
    vec2 uv=vec2(u,v);
    vec2 footprint=fwidth(uv);
    float fading=smoothstep(.144,.982,length(footprint));
    // Outside lighting lives on the actual laminated fin and its metal
    // lip. A broader grazing reflection survives at subpixel footprints.
    float hg=smoothstep(18.,191.,local.y);
    float pool=exp(-abs(local.y-190.)*.078)+.49*exp(-abs(local.y-21.)*.066);
    float row=abs(fract(u+.5)-.5);
    float amberLight=.325+.57*hg+.97*pool;
    vec3 bronze=vec3(1.34,.591,.194);
    float pin=1.-smoothstep(.011,.106,row);
    pin=mix(pin,.115,smoothstep(.087,.322,footprint.x));
    float westFace=(1.-smoothstep(.64,1.06,abs(west)))*step(abs(along),setup.w*.501);
    if((classID==1.||classID==10.)&&local.y>14.05&&local.y<193.12){
      vec2 key=vec2(15.87,71.43)+floor(setup.xy);
      float light=lot(floor(uv)+key);
      float opening=smoothstep(.462,.604,light);
      float part=1.-.531*smoothstep(.375,.466,abs(fract(u*.999)-.5));
      float band=1.-smoothstep(.3,.494,abs(fract(v)-.5));
      float hotel=lot(floor(uv.yx)+key+vec2(.04,36.4));
      float interior=opening*(.054+.891*hotel*hotel)*(.212+.788*part)*(.265+.735*band);
      vec3 colour=mix(honey,vec3(.89,.971,1.16),pow(lot(floor(uv)+vec2(33.,68.)),2.2));
      float sheen=pin*1.056+.028+.128*exp(-9.13*row);
      nocturne=lit*.092+colour*mix(interior,.142,fading)+bronze*sheen*amberLight*westFace;
    }else if(local.y>=14.05&&local.y<193.12&&westFace>.54&&(classID==2.||classID==8.||classID==11.)){
      float main=1.-smoothstep(.064,.14,row);
      float lens=classID==11.?2.183:classID==8.?.911:.11;
      float spine=main*(classID==2.&&raw.r>.08?1.357:lens)+.152*lens;
      nocturne=lit*.193+bronze*(.019+amberLight*spine);
    }else if(local.y>=14.05&&local.y<192.7&&west<.24&&abs(abs(along)-.5*setup.w)<1.046){
      nocturne=lit*.219+bronze*(.312+.622*hg+.488*pool)*sqrt(raw);
    }else if(local.y>=14.05&&local.y<192.7&&classID==0.&&west>.2&&abs(west)<52.){
      // Separate ranks of angled floodlights on the returning walls.
      // Recesses between the two wings receive far less of this light.
      float edgeDist=abs(west-6.1);
      float axial=abs(dot(wNormal.xz,vec2(.410322*T.x+.911941*T.y,-.911941*T.x+.410322*T.y)));
      float lobe=pow(max(0.,cos(.335*west-.771)),2.);
      float cove=1.-.71*smoothstep(3.47,6.52,edgeDist);
      float joint=smoothstep(.013,.066,abs(fract(local.y*.284804)-.5));
      float flux=hg*.153+pool*.378+.164+lobe*(.082+.168*hg);
      nocturne=lit*.3+sqrt(raw)*bronze*(.049+flux*cove*axial)*(.891+.109*joint);
    }else if(local.y>=192.7){
      // Rolled baffle panels below the deck. The linear luminaire is set
      // into the narrow ivory return, not the transparent pool rail.
      float returnEdge=1.-smoothstep(.36,.635,abs(local.y-205.891));
      float wall=1.-smoothstep(.067,.37,abs(wNormal.y));
      float reflected=exp(-.53*abs(local.y-205.89));
      float rib=1.-.24*smoothstep(.356,.491,abs(fract(local.x*.11)-.5));
      float uplit=(.66+.34*rib)*(.038+.245*reflected+.12*hg);
      vec3 led=classID==1.?honey*1.17:classID==4.?vec3(.029,.314,.368):
               classID==7.?pearl*2.6:vec3(1.,.563,.362)*sqrt(raw)*uplit;
      led+=vec3(3.47,2.59,1.41)*returnEdge*wall;
      led+=vec3(.236,.176,.448)*max(0.,-wNormal.y)*smoothstep(193.,204.2,local.y)*.56;
      if(local.y>207.26&&classID==2.)led+=vec3(.863,.604,.327)*wall*max(0.,raw.r-.235);
      nocturne=lit*.322+led*(.18+.82*smoothstep(.03,.496,1.-max(.0,wNormal.y)));
    }else if(local.y>7.4){
      float uplight=1.-smoothstep(8.,196.,local.y);
      float back=classID==1.?.336:.121;
      nocturne=lit*.469+sqrt(raw)*honey*(back+.121*uplight);
    }else if(classID==1.)nocturne=lit*.511+honey*.182;
  }else if(local.x> -347.&&local.x<244.&&local.z< -78.&&local.z> -298.&&local.y>1.12&&local.y<35.4&&classID!=17.){
    float h=local.y;
    float face=1.-smoothstep(.246,.874,abs(wNormal.y));
    float rail=1.-smoothstep(.029,.197,abs(h-5.987));
    float s=local.x*.183-local.z*.021;
    float shop=lot(vec2(floor(s),floor(h/5.39)));
    float glow=1.-smoothstep(.037,.78,abs(h-5.934));
    vec3 gold=vec3(1.172,.487,.163);
    vec3 shopLight=mix(gold,pearl,shop);
    if(classID==16.||classID==1.){
      float cornice=exp(-3.67*abs(.19-fract((h-4.36)*.18)));
      float panel=1.-smoothstep(.349,.5,abs(fract(2.94*s)-.5));
      float retreat=smoothstep(11.,148.,radius);
      float opening=clamp(.59*length(lit)+.16+.23*retreat,.127,.768);
      nocturne=lit*.218+shopLight*(.131+.869*shop)*(.334+1.36*cornice)*(.43+.57*panel)*opening;
      nocturne+=shopLight*retreat*.124;
    }else if(classID==15.||classID==14.){
      float mullion=1.-smoothstep(.012,.137,abs(fract(s+.5)-.5));
      nocturne=lit*.257+sqrt(raw)*gold*(.21+.35*mullion+.56*exp(-.079*abs(h-12.)));
    }else if(classID==2.||classID==0.){
      float wash=exp(-.052*abs(h-12.6));
      nocturne=lit*.42+gold*sqrt(raw)*(.034+.34*wash*face+.41*glow);
      nocturne+=pearl*face*(3.56*rail+.58*glow+.84*(1.-smoothstep(.064,.202,abs(h-11.993))));
    }else if(classID==7.)nocturne+=pearl*3.05;
  }else if(dot(flyer,flyer)<14400.){
   float r=length(vec2(length(flyer),worldBlock.y-92.));
   float outline=smoothstep(64.,70.77,r);
   float frame=1.-smoothstep(.31,2.47,abs(r-69.336));
   if(classID==7.)nocturne+=raw*3.841;
   else if(classID==24.)nocturne=lit*.61+vec3(.041,.173,.226)*(.267+.73*incidence);
   else if(worldBlock.y>17.18){
    float pod=classID==0.?1.:.72;
    vec3 rim=mix(vec3(.099,.293,.384),vec3(.666,.948,1.197),outline*.697+frame*.426);
    nocturne=lit*.554+raw*rim*(.567+1.353*max(outline,frame))*pod;
   }else if(classID==16.)nocturne+=pearl*.221;
  }else if(worldBlock.x> -2448.&&worldBlock.x< -2341.&&worldBlock.z< -1253.&&worldBlock.z> -1524.&&worldBlock.y<23.5){
    float h=worldBlock.y;
    float z=worldBlock.z;
    float band=.5+.5*cos(z*.521+.7);
    vec3 cobalt=vec3(.032,.266,.889);
    vec3 tube=mix(cobalt,vec3(.616,.136,.371),smoothstep(.71,.971,band));
    float glow=.4+.6*max(.0,wNormal.y);
    if(classID==2.)nocturne=lit*.2+sqrt(raw)*tube*(.383+1.28*smoothstep(7.,12.7,h))*(.774+.236*band);
    else if(classID==26.)nocturne+=raw*mix(cobalt,neutral,.65)*.374;
    else nocturne+=raw*cobalt*.291*glow;
  }else if(classID==17.){
    float h=worldBlock.y;
    float ridge=cos(atan(beneath.y,beneath.x)*10.-.925);
    float refNormal=dot(wNormal.xz,normalize(beneath));
    float root=exp(-.077*abs(h-19.4));
    float rim=pow(1.-min(1.,incidence),2.1);
    vec3 cool=mix(vec3(.872,.894,1.17),vec3(.311,.43,.787),smoothstep(14.4,59.,h));
    cool+=vec3(.108,-.058,.129)*cos(atan(beneath.y,beneath.x)*3.0+1.53);
    vec3 wash=mix(vec3(.843,.578,.349),cool,smoothstep(11.31,20.,h));
    float slope=.18+.78*smoothstep(-.076,.998,refNormal+.61*max(.0,-wNormal.y));
    float focused=pow(.5+.5*ridge,1.39)*(.465+.52*root);
    float joint=clamp(.5-abs(fract(h*.396-.11)-.5),0.,1.);
    float seam=(1.-smoothstep(.0,.022,joint))*(1.-smoothstep(.022,.187,fwidth(h)));
    float eff=.458+.037*cos(h*.118+.61*ridge);
    nocturne=lit*.139+wash*slope*(.375+focused+.15*root)*eff*(1.-.19*seam);
    nocturne+=vec3(.029,.087,.241)*rim;
  }else if(classID==20.){
   float jade=smoothstep(.03,.21,raw.g);
   nocturne=lit*.75+mix(vec3(.087,.173,.285),vec3(.21,.52,.483),jade)*.393;
  }else if(classID==21.||classID==22.||classID==23.){
   float root=smoothstep(5.,46.,worldBlock.y);
   float t=.12*sgTime-.086*worldBlock.y+dot(worldBlock.xz,vec2(.0012,.0028));
   float bloom=.5+.5*sin(t);
   vec3 colour=mix(vec3(.062,.374,.676),vec3(.93,.115,.488),bloom);
   float amount=(classID==21.?.91:classID==22.?.12:.331)*(.38+.73*root);
   nocturne=lit+colour*amount;
  }else if(classID==7.){
   nocturne+=raw*vec3(2.6,2.24,1.41);
  }else if(classID==16.||classID==1.||classID==8.){
   vec2 uv=vec2(dot(local.xz,vec2(.257,.463)),local.y*.221);
   float pane=lot(floor(uv)+vec2(.381,.719));
   float a=classID==16.?.28:.164;
   nocturne=lit*.49+mix(honey,pearl,pane)*a*(.278+.851*pane);
  }else if(classID==15.||classID==14.){
    nocturne=lit*.272+raw*vec3(.237,.151,.092);
  }else if(classID==2.||classID==19.){
    nocturne=lit*.633+raw*pearl*.108;
  }
  lit=mix(lit,nocturne,night);
 }
`
