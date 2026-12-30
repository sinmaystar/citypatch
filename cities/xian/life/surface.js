import * as T from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {groundLights,relief as sky} from '../render/roofs.js'
import {prints,transfers} from './prints.js'
import {middlePigment} from './head.js'
import {galleryLight,spillOnClothes} from './gallery.js'
import {skinFrame} from '../../../src/models/people/arms.js'
import {cheeks,relief} from '../../../src/models/people/expression.js'
import {complexion} from '../../../src/models/actors/rig-portrait-atlas.js'
import {twill} from '../../../src/models/actors/gear-weave.js'

// Each row stores 14 bone matrices, eleven swatches with another
// control in each alpha, then gaze, head aspect, clothing, hair, grip, outerwear and fit controls.
const rig=`
uniform highp sampler2D xaBones;
attribute float rigRow,swatch;
attribute vec2 jointID;
attribute vec4 link;
#ifdef DISTRICT_PORTRAIT
  attribute vec2 comb;
#endif
vec4 palette(int id){return texelFetch(xaBones,ivec2(56+id,int(rigRow)),0);}
mat4 jointAt(float id){
  ivec2 ij=ivec2(4*int(id),int(rigRow));
  return mat4(texelFetch(xaBones,ij,0),texelFetch(xaBones,ij+ivec2(1,0),0),
    texelFetch(xaBones,ij+ivec2(2,0),0),texelFetch(xaBones,ij+ivec2(3,0),0));
}
${skinFrame}
`
const varyings=`
varying vec3 rawGarment;
flat varying vec4 xaDye,xaPart,xaFace;
#ifdef DISTRICT_PORTRAIT
  varying vec2 xaFlow;
#endif
`

// Eyelid margins run from zero at the cornea to one at the orbital
// crease. Keep each lid over the 12.04 mm globe throughout a blink.
const portrait=`
#ifdef DISTRICT_PORTRAIT
  xaFlow=comb;
  if(jointID.x==12.&&swatch==1.&&comb.y>0.){
    float beat=fract(palette(9).a*.086);
    float lift=smoothstep(.103,.172,beat)*(1.-smoothstep(.172,.244,beat));
    float flick=smoothstep(.041,.116,beat)*(1.-smoothstep(.162,.237,beat));
    float read=1.-smoothstep(1.36,1.46,(bone*vec4(0.,-.305,-.014,1.)).y);
    transformed+=read*comb.y*(vec3(.0005,-.0019,.0148)*flick+vec3(.0032,.001,0.)*lift);
  }
  xaFace=vec4(palette(11).xy,palette(5).a,palette(11).w);
  if(jointID.x==1.){
    float x=abs(position.x),y=position.y;
    float jaw=palette(1).a,shape=palette(2).a;
    float fore=smoothstep(.048,.075,-position.z);
    float age=xaFace.z;
    float mood=palette(12).z;
    if(swatch==1.){
      float bridge=fore*(1.-smoothstep(.007,.019,x))*(1.-smoothstep(.009,.034,abs(y+.024)));
      float cheek=fore*smoothstep(.017,.043,x)*(1.-smoothstep(.007,.026,abs(y+.032)));
      float corner=smoothstep(.009,.02,x)*(1.-smoothstep(.023,.034,x));
      float lip=fore*(1.-smoothstep(.004,.019,abs(y+.069)));
      transformed.x+=position.x*(.097*shape*bridge+.042*jaw*cheek);
      transformed.z+=(.0032+.0025*shape)*bridge-.0036*jaw*cheek+.003*lip;
      transformed.y+=.0018*shape*bridge+lip*corner*(.0016+.0013*mood-.001*age);
      float speak=palette(3).a*smoothstep(.066,.076,-y)*fore;
      transformed.y-=.0083*speak;
      transformed.z+=.0016*speak;
      vColor.rgb*=vec3(.972,.922,.903)-.031*age;
    }
    if(comb.x< -2.1&&comb.x> -3.2){
      vColor.rgb*=.72*palette(2).rgb+vec3(.03,.021,.017);
      transformed.y+=shape*.0016+.0021*mood*(1.-smoothstep(.019,.043,x))+.0018*jaw*smoothstep(.029,.054,x);
    }
    float blink=palette(0).a;
    if(comb.x== -1.)transformed.z+=.009*smoothstep(.82,.991,blink);
    if(comb.x< -1.5&&comb.x>=-2.01){
      float dx=x-.0329;
      bool top=comb.x> -1.79;
      bool lower=comb.x< -1.815&&comb.x> -1.84;
      float height=top?.0083:lower?-.0063:comb.x< -1.996?-.0016:0.;
      float seam=-.0021+.071*dx+comb.y*height;
      float change=.123+.119*age+.047*mood-19.*xaFace.y+.042*shape;
      float k=mix(change,1.,blink)*(1.-smoothstep(.009,.013,abs(dx)));
      if(top||lower)k*=1.-smoothstep(.46,1.,comb.y);
      float h=mix(y,seam,k);
      float excess=sqrt(max(0.,.000152-dx*dx-h*h))-sqrt(max(0.,.000152-dx*dx-y*y));
      transformed.y=h;
      transformed.z-=max(0.,excess)+.00034*k;
    }
    if(swatch==2.||swatch==14.){
      float time=palette(9).a;
      if(comb.y>=5.){
        float freeEnd=smoothstep(5.31,5.92,comb.y);
        transformed.x+=freeEnd*(.0026*jaw+.0017*sin(time+18.*comb.x));
        transformed.z+=freeEnd*(.0038*shape+.0018*cos(1.27*time+23.*comb.x));
      }else if(comb.y>=3.){
        float tip=comb.y-3.;
        float lengthChange=jaw*.079+.034*age;
        transformed.x+=tip*tip*(.024*sin(1.417*time-1.6*tip)+.029*shape);
        transformed.y+=tip*lengthChange;
        transformed.z+=tip*(.013*cos(1.351*time-tip)+.142*bone[1].z);
      }else if(comb.y>=1.28){
        float edge=smoothstep(1.894,2.226,comb.y);
        vColor.rgb=mix(vColor.rgb,palette(1).rgb,.147*edge*edge);
      }
    }
    if(swatch==1.||swatch==2.||swatch>10.){
      float crown=smoothstep(.041,.116,y);
      transformed.y+=.008*crown*jaw;
      transformed.x+=.009*crown*shape;
    }
  }
#endif
`

const normals=`
  #ifndef DISTRICT_PORTRAIT
  // A deep bend flattens the blended axes. Keep the low-resolution
  // sleeve round about the elbow shared by its two neighbours.
  if(link.w==.5&&(jointID.x==8.||jointID.x==9.)&&palette(13).w>=0.){
    vec3 center=bone[3].xyz+position.y*bone[1].xyz;
    vec3 axis=normalize(bone[1].xyz);
    vec3 back=normalize(cross(bone[0].xyz,axis));
    bone[0].xyz=cross(axis,back);
    bone[1].xyz=axis;
    bone[2].xyz=back;
    bone[3].xyz=center-position.y*axis;
  }
  #endif
  if(jointID.x==1.&&swatch==1.){
    float mask=smoothstep(.023,.05,abs(position.x))*smoothstep(.007,.037,-position.y);
    mask*=1.-smoothstep(.099,.127,-position.y);
    vec3 sweep=normalize(vec3(position.x*1.31,(position.y+.016)*.791,position.z));
    objectNormal=normalize(mix(objectNormal,sweep,.421*mask));
  }
  if(swatch==1.&&jointID.x>=8.&&jointID.x<=12.){
    float y=position.y+(jointID.x<10.?.292:0.);
    float edge=1.-smoothstep(.004,.022,abs(y+.238));
    vec3 radial=normalize(vec3(position.x,.001,position.z));
    objectNormal=normalize(mix(objectNormal,radial,.824*edge));
  }
  objectNormal=mat3(bone)*objectNormal;
`

const deform=`
  if(jointID.x==1.){
    float jaw=palette(1).a,shape=palette(2).a;
    vec4 cut=palette(12);
    float skull=1.-smoothstep(.111,.141,-position.y);
    float lower=smoothstep(.011,.085,-position.y);
    transformed.x*=mix(1.,palette(11).z*(1.004+jaw*(.029+.045*lower)),skull);
    transformed.y*=1.+skull*shape*.024;
    float chin=smoothstep(.014,.121,-position.y)*smoothstep(-.018,.072,-position.z);
    transformed.y+=chin*(.009+.0047*cut.w-.0036*jaw);
    // Move complete sockets, including the eyelids and frames, so
    // variation in eye spacing does not open a hole at a blink.
    float x=abs(position.x);
    float orbit=(1.-smoothstep(.012,.034,abs(position.y)))*smoothstep(.032,.068,-position.z);
    float bridge=smoothstep(.003,.021,x)*(1.-smoothstep(.048,.081,x));
    transformed.x+=sign(position.x)*orbit*bridge*.0035*cut.z;
    transformed.y+=orbit*bridge*position.x*.033*shape;
    float smile=1.-smoothstep(.006,.023,abs(position.y+.069));
    transformed.x*=1.+chin*smile*(.072*cut.z-.051*shape);
    transformed.y+=chin*smile*.0031*cut.z*smoothstep(.009,.023,x);
    float mask=1.-smoothstep(.011,.038,abs(position.y+.08));
    transformed.x*=1.+chin*(.032*shape+.043*cut.w)*mask;
    transformed.z+=chin*(.0042*jaw-.0024*shape);
    if(swatch==11.){
      float ends=1.-smoothstep(.022,.104,position.y);
      float shortCut=step(1.5,cut.x);
      float swept=1.-smoothstep(.008,.079,abs(position.x-.019*cut.w));
      transformed.y+=ends*(.008*cut.w-.002+shortCut*(.013-.011*swept));
      transformed.x+=ends*(.004*shape-.005*shortCut)*swept;
    }
    if(swatch==12.){
      float tip=smoothstep(.013,.218,-position.y);
      transformed.y+=tip*.057*cut.w;
      transformed.z+=tip*.146*bone[1].z;
    }
    if(swatch==15.){
      transformed.xz*=1.-.197*smoothstep(.076,.16,length(position.xz))*cut.z;
      float cap=palette(13).w;
      if(cap==2.||cap==22.||cap==7.||cap==8.||cap==23.){
        float rim=1.-smoothstep(.028,.067,position.y);
        transformed.x*=1.-.469*rim;
        transformed.z*=1.-rim*(position.z<-.11&&cap!=23.?.086:.422);
      }else if(palette(13).y==0.)transformed=vec3(0.);
    }
    if(swatch==11.&&cut.x==0.||swatch==12.&&cut.y!=1.||swatch==7.&&cut.y!=0.||
       swatch==13.&&cut.y!=2.||swatch==14.&&cut.y!=0.)transformed=vec3(0.);
    transformed.z*=mix(1.,.52+.48*palette(11).z,skull);
    float child=palette(14).w;
    transformed.xz*=1.+child*vec2(.134,.102);
    transformed.y*=1.+child*(.139-.107*lower);
  }
  if(swatch==1.&&(jointID.x==11.&&palette(13).x>0.||jointID.x==13.&&palette(13).x==0.))
    transformed=vec3(0.);
  if(jointID.x==11.&&swatch!=1.&&(palette(14).w>0.||palette(12).w<.043))transformed=vec3(0.);
  if(swatch==24.&&palette(6).a!=7.&&palette(6).a!=8.)transformed=vec3(0.);
  if(swatch==3.||swatch==4.){
    vec4 fit=palette(15);
    if(swatch==3.&&fit.x>0.){
      if(jointID.x==0.){
        float drop=1.-smoothstep(.003,.256,position.y);
        transformed.y-=drop*fit.y;
        transformed.xz*=1.+(.054*fit.x-.021)*(1.-smoothstep(.117,.442,position.y));
        if(position.y<.152){
          // The advancing thigh only pushes the facing panel. Pulling
          // the back as well would expose the opposite trouser pocket.
          vec3 thigh=jointAt(position.x<0.?2.:3.)[1].xyz*mat3(bone);
          float y=transformed.y,z=transformed.z;
          float depth=.031-min(.031,y);
          float follow=-thigh.z*depth/max(.45,thigh.y);
          float facing=smoothstep(.008,.071,abs(position.z));
          float lift=smoothstep(.12,.72,abs(thigh.z))*facing*(1.-smoothstep(.063,.109,position.y));
          float outside=sign(position.z);
          transformed.z+=outside*max(0.,follow*outside)*facing*.861+position.z*lift*.122;
          if(position.z<0.)transformed.y+=.021*lift;
          // Once the thigh is nearly horizontal the front gathers
          // above the lap. The side and back still fall below the belt.
          float rest=smoothstep(.786,.954,thigh.z);
          float panel=smoothstep(-.047,.071,-position.z);
          float height=.032-.129*thigh.y+.169*(y+.063)+.021*smoothstep(.013,.073,abs(position.x));
          float gather=1.-smoothstep(.086,.152,position.y);
          transformed.y=mix(transformed.y,max(y,height),rest*panel*gather);
          transformed.z=mix(transformed.z,z-.041*panel*(1.-smoothstep(-.089,.15,y)),rest);
        }
      }else if(jointID.x==8.||jointID.x==9.){
        float reach=smoothstep(.047,.138,-position.y);
        transformed.y-=reach*fit.z;
        transformed.xz*=1.+reach*(.108*fit.x-.047);
      }
    }
    if(swatch==4.&&(jointID.x==2.||jointID.x==3.)&&palette(13).w<0.){
      float width=fit.w*smoothstep(.174,.574,-position.y)*(1.-smoothstep(.813,.851,-position.y));
      transformed.xz*=1.+width*14.;
    }
  }
  if((swatch==16.||swatch==17.||swatch==23.)&&palette(13).z==0.)transformed=vec3(0.);
  if(swatch==20.&&palette(14).x==0.||swatch==19.&&palette(14).y==0.)transformed=vec3(0.);
  if(swatch>=18.&&jointID.x==0.&&position.y<0.){
    if(palette(13).w>=0.)transformed.y=-palette(14).z;
    transformed.y*=1.+.147*palette(12).w;
  }
  if(((swatch==8.||swatch==26.)&&palette(8).a<.5)||(swatch==10.&&palette(10).a<.5))transformed=vec3(0.);
  transformed=(bone*vec4(transformed,1.)).xyz;
  if(swatch==9.&&palette(13).w>=0.&&palette(13).w!=11.)transformed=bone[3].xyz;
  else if(swatch==9.||swatch>=18.&&jointID.x==0.&&position.y<.079&&palette(13).w<0.){
    mat4 left=jointAt(4.),right=jointAt(5.);
    vec3 a=left[3].xyz-bone[3].xyz,b=right[3].xyz-bone[3].xyz;
    // The front of a bent thigh rises above its centreline. Take up
    // the slack at the hip before the advancing knee reaches the hem.
    bool coat=swatch!=9.;
    float depth=max(0.,coat?bone[3].y-transformed.y+.014:-position.y);
    // Smooth the bend where the pleats bridge the knee crease.
    // A lined coat ends above the knee.
    vec2 knee=vec2(a.y,b.y)+depth;
    vec2 shins=coat?max(vec2(0.),knee):.5*(knee+sqrt(knee*knee+.011));
    vec2 thigh=min(vec2(1.),(coat?vec2(depth):depth-shins)/max(vec2(.14),depth-knee));
    float za=a.z*thigh.x-left[1].z*shins.x;
    float zb=b.z*thigh.y-right[1].z*shins.y;
    float ease=coat?smoothstep(-.076,.052,-position.y):smoothstep(.01,.19,depth);
    float span=coat?.148:.134+.075*clamp((.152-position.y)/.739,0.,1.);
    float bend=coat?.028*smoothstep(.14,.29,max(abs(a.z),abs(b.z))):0.;
    float flare=coat?.571-.182*smoothstep(.112,.323,depth):.552-.207*smoothstep(.04,.366,abs(za-zb));
    transformed.z+=ease*((coat?.47:.5)*(za+zb)+position.z*(flare*abs(za-zb)+bend)/span);
    transformed.y+=ease*(.011*sin(5.*position.x+palette(9).a)+(coat?.009:.041)*palette(12).z);
  }
`

const tint=`
  int dye=int(swatch);
  if(swatch==10.)dye=6;
  if(swatch>=11.&&swatch<=14.)dye=2;
  if(swatch==15.||swatch==17.)dye=0;
  if(swatch==16.||swatch==19.||swatch==20.)dye=7;
  if(swatch==18.||swatch==24.)dye=3;
  if(swatch==21.)dye=10;
  if(swatch==22.||swatch==25.||swatch==26.)dye=0;
  if(swatch==23.)dye=9;
  if(swatch==1.&&jointID.x>=10.&&palette(14).z>0.&&palette(13).y>0.)dye=10;
  vColor.rgb*=palette(dye).rgb;
  float outfit=palette(13).w;
  if(outfit>=0.){
    bool phone=outfit==1.||outfit==4.;
    bool runner=outfit==2.||outfit==22.;
    bool vendor=outfit==7.||outfit==8.;
    if(swatch==6.&&outfit!=12.&&!phone&&palette(10).a==0.||
       swatch==7.&&outfit!=3.&&outfit!=11.&&outfit!=12.||
       swatch==14.&&palette(11).w==0.||swatch==22.&&!phone)transformed=vec3(0.);
    if(swatch==22.&&outfit==1.)transformed=link.xyz;
    if(swatch==1.&&jointID.x==10.&&phone)bone=jointAt(12.);
    if(swatch==15.){
      if(outfit==8.)vColor.rgb=color*palette(7).rgb;
      else if(runner)vColor.rgb=color*palette(4).rgb;
      else if(outfit==23.)vColor.rgb=color*palette(3).rgb;
      else if(!vendor)vColor.rgb=color*vec3(.68,.522,.277);
    }
    if(swatch==14.&&outfit==3.){
      transformed.x=.092*sign(position.x);
      transformed.z-=.045;
    }
    if(swatch==6.&&!phone){
      if(outfit==12.){
        transformed=position*vec3(.655,.218,.457)+vec3(0.,.182,palette(14).z>0.?-.271:-.242);
        vColor.rgb=color*vec3(.031,.033,.035);
      }else if(palette(10).a>0.){
        transformed.xy=transformed.xy*vec2(.91,.687)+vec2(-.056,.035);
        transformed.z*=.872;
      }
    }
    if(swatch==7.&&outfit==11.)vColor.rgb=color*vec3(.519,.225,.089);
    if(swatch==7.&&outfit==3.)vColor.rgb=color*palette(6).rgb;
    if(swatch==4.&&jointID.x>=2.){
      float leg=-position.y+(jointID.x>=4.?.418:0.);
      if(palette(14).z==0.&&(runner||outfit==11.)){
        if(jointID.x>=4.)vColor.rgb=color*palette(1).rgb;
        if(leg>.35&&leg<.48)transformed.y+=.093;
        if(leg>.67)transformed.xz*=.681;
      }else{
        float taper=smoothstep(.015,.63,leg);
        transformed.xz*=palette(15).x>0.?.839+.356*taper:1.+.081*taper;
      }
    }
    if(swatch==3.&&jointID.x==0.){
      if(phone||outfit==6.||outfit==12.||outfit==16.||outfit==17.){
        float hem=1.-smoothstep(.035,.264,position.y);
        transformed.xz*=1.+.153*hem;
        transformed.y-=.093*hem;
      }
      if(vendor&&position.z<0.){
        vColor.rgb=color*palette(7).rgb;
        if(position.y<.041)transformed.y-=.124;
        transformed.z-=.025;
      }
    }
    if(swatch==1.&&jointID.x>=8.&&jointID.x<10.&&
       (outfit==0.||outfit==17.||outfit==23.)){
      vColor.rgb=color*palette(3).rgb;
      transformed.xz*=1.294;
    }
  }
  rawGarment=position;
  if(swatch==24.)vColor.rgb*=palette(6).a==8.?vec3(.814):vec3(1.11);
  xaPart=vec4((swatch==19.||swatch==20.||swatch==24.||swatch==25.)?swatch:float(dye),jointID.x,palette(7).a,palette(4).a);
  xaDye=vec4(palette(10).rgb,palette(6).a);
  if(dye==3&&xaDye.a==9.)xaDye.x=palette(14).z;
  if(swatch==25.)xaDye.a=smoothstep(1.392,1.48,(bone*vec4(0.,-.305,-.014,1.)).y);
  #ifndef DISTRICT_PORTRAIT
    // The face uses the ink channels for blink, speech, brow and expression.
    if(jointID.x==1.&&swatch==1.){
      xaFace=vec4(palette(11).xy,outfit<0.?palette(5).a:-1.,palette(11).w);
      xaDye=vec4(palette(0).a,palette(3).a,palette(2).a,palette(12).z);
    }
  #endif
  ${portrait}
  // Cloth uses the face controls for the strap, fit and direction of pull.
  if(swatch==3.)xaFace=vec4(palette(10).a,palette(15).x,palette(12).zw);
`

const pigment=`
#ifdef DISTRICT_PORTRAIT
  float skinHeight=0.;
  float surfaceKind=xaPart.x;
  if(xaPart.y==1.&&abs(xaFlow.x+1.)<.01){
    vec2 iris=1000.*(rawGarment.xy-vec2(xaFlow.y,0.)-xaFace.xy);
    float r=length(iris);
    float spokes=sin(24.*atan(iris.y,iris.x)+.92*r);
    vec3 brown=vec3(.059,.027,.013)*(.84+.145*spokes-.064*iris.y);
    brown=mix(brown,vec3(.009,.004,.003),smoothstep(3.91,5.59,r));
    brown=mix(vec3(.005,.003,.003),brown,smoothstep(1.94,2.67,r));
    diffuseColor.rgb=mix(brown,vec3(.487,.424,.382),smoothstep(5.17,5.93,r));
    float wet=1.-smoothstep(.381,1.19,length(iris-vec2(-1.86,2.01)));
    diffuseColor.rgb*=.89-.18*smoothstep(-.002,.002,rawGarment.y);
    totalEmissiveRadiance+=.471*wet*(1.-xaNight*.733);
  }else if(surfaceKind==1.){
    float age=xaFace.z,fitted=xaFace.w;
    vec3 q=rawGarment*1000.;
    vec2 uvSkin=(q.xy+vec2(.63,-.53)*q.z)/92.+vec2(age,-age);
    vec4 dermis=texture2D(follicles,uvSkin);
    float sharp=1.-smoothstep(.74,2.61,length(vViewPosition));
    diffuseColor.rgb*=1.+.314*(dermis.g-.473)-dermis.a*(.116+.204*age);
    if(xaPart.y==1.){
      float x=abs(q.x),y=q.y;
      float fore=smoothstep(39.,74.,-q.z);
      ${cheeks}
      float wing=length(vec2((x-9.1)*.92,(y+41.4)*1.49));
      float hollow=1.-smoothstep(.97,4.17,wing);
      float underNose=1.-smoothstep(.3,7.4,abs(y+46.4));
      diffuseColor.rgb*=1.-fore*(.354*hollow+.131*underNose*(1.-smoothstep(8.,17.,x)));
      float eye=x-32.7;
      float lowerLid=1.-smoothstep(.46,2.88,abs(y+7.1-eye*eye*.013));
      float foldLine=1.-smoothstep(.26,2.11,abs(y-6.42+eye*eye*.017));
      float orb=1.-smoothstep(6.,16.,abs(eye));
      diffuseColor.rgb*=1.-fore*orb*((.061+.186*age)*lowerLid+.166*foldLine);
      float shade=smoothstep(19.,55.,y+.19*x);
      float ridge=smoothstep(46.,73.,x)*(1.-smoothstep(22.,68.,abs(y)));
      diffuseColor.rgb*=1.-fore*(.172*shade+.114*ridge);
      float smileLine=1.-smoothstep(.24,4.9,abs(x-17.+(y+42.)*.421));
      smileLine*=smoothstep(38.,52.,-y)*(1.-smoothstep(59.,83.,-y));
      float lipTone=1.-smoothstep(.43,4.62,abs(lips.y-3.9));
      diffuseColor.rgb*=1.-fore*(.237*age*smileLine+.181*lipTone*mouth);
      diffuseColor.rgb*=1.+fore*vec3(.068,-.058,-.049)*tinge;
      float lipEdge=1.-smoothstep(.021,.994,length(vec2(lips.x/27.,lips.y/9.)));
      float catchLight=1.-smoothstep(.97,3.91,length(vec2(lips.x*.33,lips.y+4.)));
      diffuseColor.rgb+=fore*lipEdge*catchLight*vec3(.083,.061,.048);
      float beardZone=smoothstep(47.,82.,-y)*(1.-smoothstep(111.,127.,-y));
      float growth=beardZone*(1.-fitted)*(1.-mouth)*(.201+.6*age);
      diffuseColor.rgb*=1.-growth*(.116+1.21*dermis.r);
      diffuseColor.rgb*=mix(vec3(1.),vec3(.983,.776,.787),mouth*fore);
      float temple=smoothstep(37.,52.,x)*(1.-smoothstep(1.,12.,abs(y+2.)));
      float upper=smoothstep(14.,26.,y)*(1.-smoothstep(34.,49.,y));
      float fold=sin(1.11*y+.036*x+.743*sin(.31*x));
      float crease=sin(1.362*y+.19*x+.126*x*sign(y));
      float lines=age*age*fore*(upper*fold+.817*temple*crease);
      diffuseColor.rgb*=1.+.069*lines;
      skinHeight+=sharp*.000186*lines;
    }
  }else if(surfaceKind==2.&&xaPart.y==1.){
    float wave=xaFlow.x*891.+xaFlow.y*7.;
    float root=cos(.341*wave+.683*sin(.182*wave));
    diffuseColor.rgb*=1.+.218*root+.181*cos(wave)+.283*(thread.a-.5);
  }
#else
  ${middlePigment}
#endif
`

const finish=`
  if(xaPart.z<1.&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>xaPart.z)discard;
  vec2 tile=(rawGarment.xy+rawGarment.z*vec2(.674,-.261))/.128;
  vec4 thread=texture2D(xaTwill,tile);
  ${pigment}
  ${prints}
  if(xaPart.x==25.){
    vec3 display=vec3(.031,.052,.068);
    #ifdef DISTRICT_PORTRAIT
      vec2 p=vec2(xaFlow.x,xaFlow.y*2.);
      float edge=clamp(fwidth(p.x)+fwidth(p.y),.019,.266);
      vec2 street=abs(fract((p+vec2(.122,.21))/.531+.5)-.5);
      float road=1.-smoothstep(.016,.092+edge,min(street.x,street.y));
      float route=abs(p.x-.396*smoothstep(-.26,.21,p.y)+.112);
      float path=1.-smoothstep(.028,.051+edge,route);
      float marker=1.-smoothstep(.081,.13+edge,length(p-vec2(-.112,-.67)));
      vec3 map=vec3(.074,.133,.117)+vec3(.121,.118,.117)*road;
      map=mix(map,vec3(.058,.317,.71),path);
      map=mix(map,vec3(.72,.811,.901),marker);
      float footer=1.-smoothstep(-1.54,-1.47,p.y);
      float ring=abs(length(p-vec2(0.,-1.537))-.189);
      float button=1.-smoothstep(.022,.047+edge,ring);
      vec3 camera=display+.014*p.y+.427*button;
      display=mix(mix(map,display,footer),camera,xaDye.a);
    #else
      display=mix(vec3(.087,.159,.181),display,xaDye.a);
    #endif
    diffuseColor.rgb=display*.463;
    totalEmissiveRadiance+=display*.589;
  }
  #ifndef DISTRICT_PORTRAIT
  if(xaPart.x==1.&&xaPart.y==1.&&xaFace.z<0.){
    float x=abs(rawGarment.x),y=rawGarment.y;
    float shade=1.-smoothstep(.004,.027,length(vec2(x-.032,(y-.004)*1.33)));
    float lips=1.-smoothstep(.002,.022,length(vec2(x,(y+.063)*1.63)));
    diffuseColor.rgb*=1.-smoothstep(.04,.078,-rawGarment.z)*(.648*shade+.394*lips);
  }
  if(xaPart.x==2.&&xaPart.y==1.){
    float strand=atan(rawGarment.x,rawGarment.z)*34.+rawGarment.y*45.;
    diffuseColor.rgb*=1.+.182*sin(strand)+.127*cos(1.87*strand);
  }
  #endif
  if(xaPart.x>=3.)diffuseColor.rgb*=1.+.227*(thread.a-.5)+.15*(thread.b-.5);
  totalEmissiveRadiance+=diffuseColor.rgb*(xaLight+xaNight*(vec3(.24,.17,.12)+xaPart.w*vec3(.54,.37,.236)));
`

export function fabric(texture,u,layer,detail,shadow,mask){
  const material=shadow?new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}):
    new T.MeshPhongMaterial({vertexColors:true,specular:0x090807,shininess:16})
  if(detail&&!shadow)material.defines={DISTRICT_PORTRAIT:1}
  const outdoor=layer===0&&u?.xaRoof
  if(outdoor)material.defines={...material.defines,XA_STREET:1}
  material.onBeforeCompile=shader=>{
    shader.uniforms.xaBones={value:texture}
    shader.vertexShader=rig+(shadow?'':varyings)+shader.vertexShader
      .replace('void main() {','void main() { mat4 bone=skinFrame();')
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+normals)
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+(shadow?'':tint)+deform)
    if(shadow)return
    if(u?.xaLanding){
      shader.uniforms.xaLanding=u.xaLanding
      shader.fragmentShader=galleryLight+shader.fragmentShader
        .replace('#include <opaque_fragment>',spillOnClothes+'\n#include <opaque_fragment>')
    }
    shader.uniforms.xaLight={value:layer===5?.51:0}
    shader.uniforms.xaWet=u?.sgRain??{value:0}
    shader.uniforms.xaNight=u?.sgNight??{value:0}
    shader.uniforms.xaTwill={value:twill()}
    shader.uniforms.xaInk={value:mask.ink??=transfers()}
    if(detail)shader.uniforms.follicles={value:complexion()}
    if(outdoor){
      Object.assign(shader.uniforms,u)
      shader.fragmentShader=atmosphereFields+sky+shader.fragmentShader
        .replace('#include <lights_fragment_begin>',`
          vec2 xaShade=xaProjection(cameraPosition-vViewPosition*mat3(viewMatrix));
          float xaSunVisibility=xaShade.x;
          ${groundLights}
        `)
        .replace('#include <opaque_fragment>','outgoingLight*=xaShade.y;\n#include <opaque_fragment>')
    }
    shader.fragmentShader=varyings+`
      uniform float xaNight,xaLight,xaWet;
      uniform highp sampler2D xaTwill,follicles,xaInk;
    `+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+finish)
      .replace('#include <normal_fragment_maps>',`#ifdef DISTRICT_PORTRAIT\n${relief}\n#endif`)
      .replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
        if(xaPart.x==1.){
          material.specularColor=vec3(.012,.009,.007);
          material.specularShininess=24.;
        }
        if(xaPart.x==2.){
          float glow=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
          material.specularColor=vec3(.022,.019,.018)*(.577+glow);
          material.specularShininess=26.;
        }
        if(xaPart.x==3.&&xaDye.a>=9.&&xaDye.a<=16.&&xaDye.a!=10.){
          material.specularColor=vec3(.009+.022*xaWet);
          material.specularShininess=26.+19.*xaWet;
        }
      `)
  }
  return material
}
