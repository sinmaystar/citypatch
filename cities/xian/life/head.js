import {MathUtils} from 'three'
import {tau} from '../../../src/engine/sampling.js'

const {sin,cos,abs,exp,PI}=Math
const {smoothstep:S}=MathUtils

// Heights, half-widths, face and nape depths and nose projection in
// millimetres. Keep the same eyelid, lip and jaw landmarks as the close rig.
const sections=[
  [97,36,49,51],[76,60,69,78],[47,71,85,91],[17,75,94,94],[1,75,90,93,4],
  [-12,75,91,90,13],[-27,75,94,84,20],[-36,74,95,78,20],[-44,72,97,70,11],
  [-57,68,101,55],[-70,63,104,35],[-80,59,102,21],[-89,55,98,6],
  [-102,47,96,-19],[-114,31,86,-38],[-119,0,62,-62]
]
const arc=[0,.13,.231,.429,.642,.828,.952,1]
const falloff=(x,r)=>exp(-x*x/(r*r))

const ear=[[0,-7,.41],[1,-2,.89],[.953,2,1.07],[.654,3,.68],[0,0,.384]]

function middleHead({surface},fitted){
  // More of the samples face forward to keep a continuous curve from the
  // bridge into the sockets. The remaining six spans round the skull.
  surface(1,20,sections.length,(u,t,i,j)=>{
    const [h,w,front,back,nose=0]=sections[j]
    const k=abs(i-10),side=i<10?1:-1
    const x=k<=7?arc[k]:cos((k-7)*tau/12)
    const r=w*(1-(fitted?.081:0)*S(-h,29,97))
    const width=x*r
    const socket=falloff(width-32,22)*falloff(h,14)
    const malar=falloff(width-43,23)*falloff(h+28,18)
    const muzzle=falloff(width,21)*falloff(h+68,13)
    const wing=falloff(width-14,5)*falloff(h+38,5)
    const temple=-51*S(-h,57,122)
    const z=k>7?temple+(back-temple)*sin((k-7)*tau/12):
      temple-(front+temple)*(1-x*x)**.414+6*socket-2.1*malar-1.6*muzzle-4.1*wing-nose*(1-S(width,4,18.5))
    const shade=.947-.263*S(h,32,71)-.21*S(-h,72,109)-.089*S(width,49,72)
    const ao=k<=7?.224*socket+.168*wing+.261*falloff(h+46,7)*falloff(width,15):.19*S(-h,15,53)
    return [.001*side*width,.001*h,.001*z,shade-ao]
  })
  for(const side of [-1,1]){
    surface([1,1,0xffdcd8],8,ear.length,(u,t,i,j)=>{
      const [radius,out,tone]=ear[j]
      const a=tau*u*side
      const d=radius*cos(a)*(13+2.5*sin(a))
      const y=27*radius*sin(a)
      return [.001*side*(77+.67*d+.792*out),.001*(y-16),.001*(.729*d+.19*y-.661*out),tone]
    })
  }
}

function fringe({surface,middle}){
  // The part divides the broad sweep from a shorter lock at the temple.
  const guide=(s,t,relief=0)=>{
    const edge=S(abs(s-.51),.285,.51)
    const part=falloff(s-.328,.078)
    const a=(s-.5)*2.841-(.319+.198*t)*(1-t)+.07*sin(t*PI)*sin(5*s)
    const limit=1.207+.07*sin(6.2*s-2.66)-.141*part+.044*sin(13*s)+.037*sin(51*s)+.169*edge
    const phi=.251+t*(limit-.251)
    const wave=.0025*cos(56*s+.73*t)+.0019*sin(37*s)
    const lift=(.007*sin(t*PI)+.0048-.007*part+wave-.008*edge*t*t)*S(t,0,.36)+relief
    const x=(.082+lift-.006*edge*t)*sin(a)*sin(phi)-.011*(1-t)**2
    const y=.011+(.106+lift)*cos(phi)
    const z=.006-(.108+lift)*cos(a)*sin(phi)
    return [x,y,z,.941+wave*43-.246*part,undefined,.094+.256*s+.0027*sin(8*t+31*s),t]
  }
  surface(11,middle?17:38,middle?5:10,(u,t)=>guide(1-u,t),false)
  if(!middle)for(let i=0;i<51;i++){
    const fine=i>=28
    const stop=.976+(fine?.154:.109)*sin(i*4.091)**2
    const root=(i%28+.287*cos(i*3.802))/28
    const width=(fine?.005:.03)+.010*sin(i*1.89)**2
    surface(11,fine?1:2,6,(u,t)=>{
      const strand=(1-u-.5)*(1-.918*t)
      const s=root+width*strand+.014*sin(t*4.2+i)
      return guide(s,.27+t*(stop-.27),.00049+.0028*sin(PI*t)*(.46+.54*sin(PI*u)))
    },false)
  }
}

function bob({surface,middle},slot){
  const guide=(u,t,lift=0)=>{
    const a=(u-.5)*(3.574+.713*S(t,.174,.471)+.143*sin(5*t))
    const curl=.0046*sin(13*a+4*t)+.0023*sin(19*a+3*t)
    const ripple=curl*S(t,.195,.675)
    const fullness=.034+.065*sin(t*2.21+.113)+ripple+lift
    const edge=.008*cos(9*a)+.007*sin(6*a)-.014*S(abs(a),1.371,2)
    const length=slot===2?.227:.304
    return [(fullness+.008*sin(t*6.17))*sin(a),.104-(length+edge)*t,
      .011+(.02+fullness)*cos(a)-.012*t,.948+ripple*32-.293*t**8,undefined,.124+.261*u,t]
  }
  surface(slot,middle?15:34,middle?7:13,(u,t)=>guide(u,t),false)
  // The inner layer remains visible between the ends and the neck.
  surface([slot,.54,0xffffff],middle?13:29,middle?4:8,(u,t)=>guide(1-u,.234+.766*t,-.009),false)
  if(!middle)for(let j=0;j<24;j++){
    const start=.077+.051*cos(7*j)
    const stop=1+.055*sin(4.43*j)
    surface(slot,2,8,(u,t)=>{
      const s=(j+.63)/25+.013*sin(3.42*t+j)+.032*(u-.5)*(1-.869*t)
      return guide(s,start+(stop-start)*t,.0025+.0018*sin(u*PI))
    },false)
  }
}

function middleHair(b,style,fitted){
  const {surface}=b
  const swept=style===0||style===7
  const cap=style===2||style===22
  const short=style===4||style===6||style===12||style===17||swept
  const cropped=style===6||style===17||style===12||style===23||cap
  const long=fitted&&style!==3
  surface(2,20,8,(u,t)=>{
    const a=tau*u,c=cos(a),s=sin(a)
    const nape=S(c,.013,short?.612:.747)
    const fore=1-S(c,-.918,-.283)
    const side=1-fore-nape
    const edge=.058+.005*s+.004*sin(6*a)+(swept?.011:0)
    const part=.007*falloff(s-.447,.146)
    const top=edge+part
    const tip=short?-.004*falloff(c+.12,.143):0
    const end=fore*top+side*(.015+tip-.009*S(c,-.35,-.09))-(short?.074+.002*sin(11*a):.062)*nape
    const crest=cropped?.115:.123
    const v=Math.min(1,t*7/6)
    const theta=v*Math.acos((end-.01)/(crest-.01))
    const curl=.0033*sin(9*a+.61*t)
    const taper=(short?.011:.01)*S(t,.87,1)
    const splay=sin(theta)*(1-.061*v**5)
    const y=.01+(crest-.01)*cos(theta)
    const underCap=cap?1-.151*S(y,.019,.046):1
    const w=(.086+curl-.001*fore-taper+.005*(1-v))*splay
    const d=(.111+.004*fore+.002*nape+curl-taper)*splay
    const edgeCut=short?nape*S(t,.526,.833):0
    return [s*w*underCap,y,.009+c*d*underCap-.004*edgeCut,.923+curl*49-.213*t*t-.089*edgeCut]
  })
  if(style===3)bob(b,2)
  else if(long){
    const h=style===22?.049:style===1?.036:.013
    const length=style===22?.174:.218
    b.loft([7,.591,0xffffff],[[h+.015,.024,.026],[h+.003,.034,.034],[h-.013,.029,.028]],0,0,.112,12)
    b.loft(14,[[h+.019,.013,.017,0,.086],[h,.034,.038,0,.105],
      [h-.036,.033,.035,0,.131],[h-.133,.026,.029,0,.151],[h-length,.009,.012,0,.151]],0,0,0,12)
  }
}

function shades({rod,surface},sport){
  const black=[0,1,0x272426]
  for(const side of [-1,1]){
    surface([0,1,sport?0x293737:0x3a332f],10,3,(u,t)=>{
      const a=tau*u*side
      const x=.034+.029*sin(a)*t
      return [x*side,.021*cos(a)*t,-.103+4.9*x*x,.911-.327*t]
    })
    rod(black,[side*.063,0,-.084],[side*.078,.006,.008],.003)
    rod(black,[side*.012,.006,-.102],[0,.007,-.106],.0024)
  }
}

export function head(b,style,fitted){
  b.set(1)
  if(b.middle){
    middleHead(b,fitted)
    middleHair(b,style,fitted)
    const runner=style===2||style===22
    if(runner){
      b.loft(7,[[.136,0],[.123,.041],[.11,.069,.082],[.066,.085,.106],[.032,.092,.117]],0,0,0,20)
      b.ell(7,0,.038,-.094,.088,.008,.092,16)
    }
    if(runner||style===23||style===4)shades(b,style!==4)
  }
  if([0,1,4,6,12,16,17].includes(style))fringe(b)
  if(style===1||style===16){
    b.ell(13,.004,.033,.121,.042,.041,.038,14)
    bob(b,12)
  }
}

// In a street view the gap between the lids is only a few pixels. Shade
// it on the continuous skin in eye space. The full rig uses moving lids.
export const middlePigment=`
  if(xaPart.y==1.&&xaPart.x==1.&&xaFace.z>=0.){
    vec3 q=rawGarment*1000.;
    float x=abs(q.x),y=q.y;
    float age=xaFace.z,fitted=xaFace.w;
    vec2 aa=clamp(fwidth(q.xy)*.5,.23,4.);
    float front=smoothstep(41.,65.,-q.z);
    float eye=x-32.7;
    float orbit=1.-smoothstep(4.,23.,length(vec2(eye,(y+1.)*1.44)));
    float cheek=1.-smoothstep(3.,31.,length(vec2(x-39.,y+29.)));
    vec3 skin=diffuseColor.rgb*(vec3(.972,.922,.903)-.031*age);
    skin*=1.-vec3(.154,.217,.247)*orbit+vec3(.064,-.039,-.043)*cheek;
    if(y> -23.&&y<28.){
      float eyeY=y+1.61-.072*eye-.16*sin(eye*.24);
      float arc=1.-min(1.,eye*eye*.00657);
      float open=arc*(1.-xaDye.x)*(.939-.214*age-.097*xaDye.w);
      float lid=eyeY-4.81*open;
      float bottom=-eyeY-3.72*open;
      float mask=1.-smoothstep(-aa.y,aa.y,max(lid,bottom));
      vec2 iris=vec2(eye,eyeY)-1000.*vec2(xaFace.x*sign(q.x),xaFace.y);
      vec3 white=vec3(.419,.363,.325)*(.84-.038*eyeY);
      vec3 ink=mix(vec3(.047,.019,.013),white,smoothstep(4.97-aa.x,5.54+aa.x,length(iris)));
      ink+=.371*(1.-smoothstep(.29,1.63+aa.x*.318,length(iris-vec2(-1.29*sign(q.x),1.8))));
      float edge=1.-smoothstep(10.1-aa.x,13.8+aa.x,abs(eye));
      skin=mix(skin,ink,mask*edge);
      float crease=1.-smoothstep(.14,2.1+aa.y,abs(lid-4.));
      float lash=1.-smoothstep(.44,1.28+aa.y,abs(lid));
      skin*=1.-(.227*crease+.767*lash)*edge;
      skin*=1.-.28*edge*(1.-smoothstep(.2,1.67+aa.y,abs(bottom)));
      float f=clamp((x-12.)/45.,0.,1.);
      float line=y-12.3-fitted*1.21-2.5*sin(3.812*f)+2.*f-xaDye.z*1.37;
      float brow=sin(f*3.14159);
      float thickness=(2.51-.327*fitted)*brow*(1.21-.59*f);
      float hair=1.-smoothstep(thickness-aa.y-.61,thickness+aa.y+.79,abs(line));
      skin*=1.-(.829-.28*smoothstep(.71,.97,age))*hair*smoothstep(0.,.163,brow);
    }else if(y<=-23.){
      float nostril=length(vec2(x-9.3,(y+42.)*1.78));
      skin*=1.-.658*(1.-smoothstep(.86,4.12+aa.x,nostril));
      vec2 wing=vec2(x-9.,y+36.);
      float tip=1.-smoothstep(1.,12.,length(vec2(x,y+33.)));
      skin*=1.+.23*tip-.178*(1.-smoothstep(.14,4.,abs(length(wing)-6.9)))*smoothstep(7.,15.,x);
      float lip=y+71.2-3.4*fitted-(.004+.0037*xaDye.w)*x*x;
      float corners=1.-smoothstep(17.,28.,x);
      float speak=xaDye.y*5.;
      float seam=lip+speak-.761*sin(x*.176);
      float border=1.-smoothstep(3.,8.2+aa.y,abs(seam));
      skin*=1.-vec3(.053,.418,.354)*border*corners;
      skin*=1.-.853*(1.-smoothstep(.29+speak,1.82+aa.y+speak,abs(seam)))*corners;
      float cupid=1.-smoothstep(.21,4.,abs(lip-3.5));
      float lower=1.-smoothstep(.51,5.,abs(lip+4.4));
      skin*=1.+(.213*lower-.207*cupid)*corners;
      skin*=1.-.167*(1.-smoothstep(.36,6.,abs(lip+11.)))*corners;
      skin*=1.-(.114+.139*age)*(1.-fitted)*smoothstep(46.,101.,-y);
    }
    float crease=(1.-smoothstep(.1,5.,abs(x-17.+(y+42.)*.421)))*smoothstep(38.,52.,-y);
    skin*=1.-.237*age*crease*(1.-smoothstep(59.,83.,-y));
    diffuseColor.rgb=mix(diffuseColor.rgb,skin,front);
  }
`
