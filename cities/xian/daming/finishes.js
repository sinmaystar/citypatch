import * as T from 'three'
import {eave} from './roof.js'
import {gateLight} from './lighting.js'
import {architecturalDepth} from '../render/caster.js'
import {paint} from '../heritage/finishes.js'
import {random} from '../../../src/engine/sampling.js'
import signs from './signs.json' with {type:'json'}

const lettering=18,labels=Object.keys(signs)
export const M={
  adobe:paint(0xbf9863,.34,1,.047),ochre:paint(0xb58a5a,.39,1,.12),
  sandstone:paint(0xc7a16f,.58,0,.19),sand:paint(0xd0b693,.18,5,.08),
  soil:paint(0x9b7c57,.12,3),clay:paint(0x846545,.15,3),
  brick:paint(0x96918a,.17,2,.12),brickwork:paint(0x777671,.17,2,.08),
  stone:paint(0xb1a99d,.14,4,.11),cap:paint(0xdad2be,.29,0,.19),ash:paint(0x726c60,.13,0,.11),
  iron:paint(0x504943,.11,0,.43),bronze:paint(0x826142,.63,0,.51),
  gold:paint(0xbc8a48,1.24,0,.78),rim:paint(0xffc976,3.4,0,.45),
  aged:paint(0x745235,.39,0,.28),nail:paint(0xb0905a,.53,0,.47),
  barrel:paint(0xc29963,.52,0,.31),
  hip:paint(0x946942,.41,6,.26),slate:paint(0x79716b,.17,6,.15),
  pillar:paint(0xbb9160,.56,0,.24),dou:paint(0x815937,.49,0,.14),
  door:paint(0xb58b5c,.29,8,.18),screen:paint(0xbc935f,.43,9,.12),
  grille:paint(0xac8e68,.29,10,.13),wood:paint(0x896448,.24,0,.18),
  plank:paint(0x9f805e,.23,7,.13),corten:paint(0x835e48,.26,16,.24),
  rust:paint(0x994634,.29,0,.36),steel:paint(0x575354,.31,0,.43),
  plaster:paint(0xe0d6c4,.27,0,.11),lacquer:paint(0x953b2c,.74,0,.24),
  shadow:paint(0x362c25,.08),glass:paint(0x445059,.16,10,.67),
  warm:paint(0xffe1ab,4.4,0),museum:paint(0x706556,.32,4,.31),
  tile:paint(0x8d8471,.56,11,.07),grass:paint(0x79844b,.08,12),
  rush:paint(0x7b864e,.04),straw:paint(0xb3a368,.05),
  reed:paint(0x9b995a,.12,13),chalk:paint(0xe2d7bc,.62),
  asphalt:paint(0x6b6766,.16,17,.09),line:paint(0xdfb74c,.16),
  gilded:paint(0xb69142,.31,0,.49),
  darkClay:paint(0x7f5937,.32,1,.13),
  framing:paint(0xe5ded0,.31,15,.11),frame:paint(0x613b31,.36,0,.17),
  shingle:paint(0xb2aba0,.24,6,.11),truss:paint(0x93989a,.19,0,.33),
  paper:paint(0xe6dac4,.22,0,.07),brass:paint(0xc7ad80,.43,0,.38),
  loess:paint(0xa78b61,.13,3),
  inset:paint(0xaf8949,.33,14,.48),
  highlight:paint(0xd8b992,.43,4,.18)
}

const inks=labels.map((id,i)=>paint(0xffffff,id==='gate'?1.12:.93,lettering+i,.18))
export const label=id=>inks[labels.indexOf(id)]

// Each print repeats on its own mip chain. Only real signage uses text.
function atlas(){
  const size=256,n=lettering+labels.length
  const bytes=new Uint8Array(size*size*4*n)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const g=canvas.getContext('2d',{willReadFrequently:true}),rng=random(7439)
  const gray=a=>'rgb('+a+','+a+','+a+')'
  function rect(c,x=0,y=0,w=size,h=size){
    g.fillStyle=typeof c==='number'?gray(c):c
    g.fillRect(x,y,w,h)
  }
  function line(c,width,x,y,u,v){
    g.strokeStyle=typeof c==='number'?gray(c):c
    g.lineWidth=width
    g.beginPath()
    g.moveTo(x,y)
    g.lineTo(u,v)
    g.stroke()
  }
  function save(i,grain=0){
    const b=g.getImageData(0,0,size,size).data
    if(grain)for(let j=0;j<b.length;j+=4){
      const a=(rng()-.5)*grain
      b[j]+=a;b[j+1]+=a;b[j+2]+=a
    }
    bytes.set(b,i*size*size*4)
  }
  function blocks(index,cols,rows,base,gap,grain,shift){
    rect(base*.56)
    const w=size/cols,h=size/rows
    for(let i=0;i<rows;i++)for(let j=-1;j<cols;j++){
      const x=j*w+(i%2)*w*shift,y=i*h,value=base+24*(rng()-.5)
      rect(value+14,x,y,w-gap,h-gap)
      rect(value,x+1,y+1,w-gap-1,h-gap-1)
    }
    save(index,grain)
  }
  rect(237)
  for(let i=0;i<940;i++){
    const x=rng()*256,y=rng()*256
    rect(230-9*rng(),x,y,3+8*rng(),1.4+2*rng())
  }
  save(0,44)
  // Horizontal rammed lifts with variable grain, broken seams and form ties.
  rect(221)
  for(let i=0;i<20;i++){
    const y=i*12.8
    rect(211+31*rng(),0,y,256,12.8)
    line(156,1.3,0,y,256,y)
    line(246,.82,0,y+1,256,y+1)
    for(let j=0;j<32;j++){
      const x=rng()*256,v=y+12*rng()
      line(183+rng()*71,.52+rng(),x,v,x+rng()*96,v+1.3*rng()-.65)
    }
  }
  for(let i=0;i<1600;i++){
    const x=256*rng(),y=256*rng(),r=.46+rng()*1.42
    rect(124+115*rng(),x,y,r,.62*r)
  }
  for(const u of [4,251])for(let i=0;i<3;i++){
    const a=42+i*85.3
    rect(240,u-1.5,a-1,3.3,2.8)
    rect(145,u-1.2,a-1.5,2.8,2.4)
  }
  line(138,.89,0,0,0,256)
  line(248,.87,1,0,1,256)
  line(144,1.48,0,0,256,0)
  save(1,31)
  blocks(2,7,15,226,1.37,40,.5)
  rect(235)
  for(let i=0;i<790;i++){
    const x=rng()*256,y=rng()*256,c=151+104*rng()
    line(c,.8+rng()*1.42,x,y,x+7*rng()-3.5,y+10*rng())
  }
  for(let i=0;i<10;i++){
    const y=26*i+6
    line(206,1.25,0,y,256,y+4*rng())
  }
  for(let k=0;k<41;k++){
    let x=rng()*256,y=rng()*256
    for(let i=0;i<7;i++){
      const u=x+7*rng()-3.5,v=y+rng()*6
      line(159,.87,x,y,u,v)
      line(237,.87,x+1.2,y,u+1.2,v)
      x=u
      y=v
    }
  }
  save(3,32)
  blocks(4,4,6,233,1.12,27,.5)
  blocks(5,2,2,239,.93,41,0)
  rect(168)
  for(let i=0;i<8;i++)for(let j=0;j<9;j++){
    const x=32*i,y=j*256/9
    rect(193,x,y+1,32,25)
    line(119,2,x,y,x+32,y)
    rect(104,x+6,y,18,29)
    rect(179,x+5,y,17,27)
    rect(239,x+6,y+1,9,25)
    rect(212,x+8,y+3,10,24)
    line(136,1,x+4,y+26,x+21,y+26)
  }
  save(6,20)
  blocks(7,2,16,235,1.4,24,.5)
  for(let i=0;i<370;i++){
    const x=rng()*256,y=rng()*256
    line(198+45*rng(),.43,x,y,x+50*rng(),y+.51)
  }
  save(7,21)
  rect(227)
  for(let i=0;i<3900;i++){
    const x=256*rng(),y=256*rng()
    line(204+rng()*41,.69,x,y,x+.18,y+7+34*rng())
  }
  for(let i=0;i<12;i++)rect(i===6?126:196,i*256/12,0,.81,256)
  save(8,17)
  for(const k of [-1,1]){
    for(let i=0;i<5;i++)for(let j=0;j<7;j++){
      const x=128+k*(19+i*22),y=30+j*32.4
      const circle=(c,u,v,r)=>{
        g.fillStyle=typeof c==='number'?gray(c):c
        g.beginPath();g.arc(u,v,r,0,2*Math.PI);g.fill()
      }
      circle(117,x,y+2,5.3)
      circle(188,x,y,4.72)
      circle(252,x-1,y-1,3.47)
      if(!i&&j===3)circle('#593823',x,y+4,8.1)
    }
  }
  save(9,9)
  rect(136)
  for(let i=0;i<24;i++){
    const x=i*256/24
    rect(155,x,0,4.8,256)
    rect(231,x+1,0,3.4,256)
  }
  save(10)
  rect(213)
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6
    g.beginPath()
    g.ellipse(128+Math.cos(t)*62,128+Math.sin(t)*62,42,14,t,0,2*Math.PI)
    g.strokeStyle=gray(121)
    g.lineWidth=5.8
    g.stroke()
  }
  for(const r of [22,101,114]){
    g.beginPath()
    g.arc(128,128,r,0,2*Math.PI)
    g.stroke()
  }
  save(11,24)
  rect(208)
  for(let i=0;i<6700;i++){
    const x=rng()*256,y=rng()*256
    line(119+136*rng(),1.12,x,y,x+7*rng()-3.5,y+5*rng())
  }
  save(12,43)
  g.clearRect(0,0,256,256)
  for(let i=0;i<113;i++){
    const x=30+rng()*196,a=20+rng()*202
    line(140+111*rng(),1.5,x,256,x+31*rng()-15,a)
    if(i%4===0)line('#f3cd86',6,x,256,x+7,224)
  }
  save(13)
  g.clearRect(0,0,256,256)
  for(let i=0;i<16;i++){
    const x=16*i+8
    rect(204,x-1.7,0,3.4,256)
    rect(245,x-1.7,0,1,256)
    rect(212,x-5.6,29,11.2,48)
    rect(142,x-4,33,8,39)
    rect(236,x-3,38,6,29)
    rect(147,x-2,47,4,13)
  }
  rect(225,0,26,256,7)
  save(14)
  rect('#f6f4ed')
  rect('#75493b',0,0,256,21)
  for(let i=0;i<3;i++){
    const x=i*256/3
    rect('#633e35',x,0,7,256)
    rect('#7c4c39',x+6,0,4,256)
    rect('#9f755d',x+10,46,74,190)
    rect('#543d37',x+14,51,66,166)
    for(let a=0;a<5;a++)rect('#825847',x+15+13*a,52,4,165)
    for(const y of [113,166,211])rect('#75493b',x+13,y,69,7)
    rect('#b8a398',x+10,24,2,18)
  }
  rect('#704138',0,42,256,7)
  rect('#45322b',0,236,256,6)
  save(15,17)
  rect(219)
  for(let i=0;i<790;i++){
    const x=rng()*256,y=rng()*256
    line(194+rng()*41,.81,x,y,x+.34,y+rng()*142)
  }
  save(16,17)
  rect(231)
  for(let j=0;j<5300;j++){
    const x=256*rng(),y=256*rng(),r=.4+1.45*rng()
    rect(159+96*rng(),x,y,r,r*.82)
  }
  save(17,44)
  for(const [i,id] of labels.entries()){
    const plaque=id==='gate',text=signs[id]
    rect(plaque?'#b98a43':'#594733')
    g.strokeStyle=plaque?'#f1cb73':'#c9ab75'
    g.lineWidth=5
    g.strokeRect(7,7,242,242)
    g.fillStyle=plaque?'#ffdf87':'#ffefca'
    g.textAlign='center'
    g.textBaseline='middle'
    g.font='bold 72px KaiTi, "Noto Serif CJK SC", serif'
    if(plaque){
      for(let j=0;j<3;j++){
        g.save()
        g.translate(128,60+68*j)
        g.scale(1.36,.89)
        g.fillText(text[j],0,0)
        g.restore()
      }
    }else{
      g.save()
      g.translate(128,123)
      g.scale(1,2.12)
      g.fillText(text,0,0,222)
      g.restore()
    }
    save(lettering+i,9)
  }
  const map=new T.DataArrayTexture(bytes,size,size,n)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.anisotropy=4
  map.needsUpdate=true
  return map
}

const cache=new WeakMap()
let texture
export function material(u,gate){
  if(cache.has(u))return cache.get(u)
  const mat=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide})
  const illumination=gateLight(gate)
  mat.customProgramCacheKey=()=> 'xian_daming'
  mat.onBeforeCompile=s=>{
    texture??=atlas()
    const {sgNight,sgLightDir,sgWet}=u
    Object.assign(s.uniforms,illumination,{sgNight,sgLightDir,sgWet,parkPrint:{value:texture},
      gateRotation:{value:new T.Vector2(Math.cos(gate.angle),Math.sin(gate.angle))}})
    const vary='varying vec4 dmTint,dmFinish; varying vec2 dmUV; varying vec3 dmWorld;\n'
    s.vertexShader=vary+'attribute vec4 pigment,inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      dmWorld=position;
      dmUV=vec2(uv.x,1.-uv.y);
      dmTint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      dmFinish=inlay*vec4(1.,.05,1./255.,1.);
    `)
    s.fragmentShader=vary+`
      uniform highp sampler2DArray parkPrint;
      uniform float sgNight,sgWet;
      uniform vec3 sgLightDir;
      uniform sampler2D gateLight;
      uniform vec4 gateBounds;
      uniform vec2 gateLevels,gateRotation;
    `+s.fragmentShader.replace('#include <color_fragment>',`
      float id=floor(dmFinish.x+.5),power=dmFinish.y,gloss=dmFinish.z;
      vec2 uvp=dmUV;
      bool paving=(id==4.||id==5.||id==7.||id==12.);
      vec3 face=abs(cross(dFdx(dmWorld),dFdy(dmWorld)));
      vec2 p=face.y>max(face.x,face.z)?dmWorld.xz:face.x>face.z?dmWorld.zy:dmWorld.xy;
      if(id==1.)uvp=p*vec2(.217,.37);
      if(id==2.)uvp=p*vec2(.435,.596);
      if(id==3.)uvp=p*.68;
      if(id==4.)uvp=p*.37;
      if(id==5.)uvp=p*.15;
      if(id==7.)uvp=p*.52;
      if(id==12.)uvp=p*.51;
      if(id==16.)uvp=p*.56;
      if(id==17.)uvp=p*1.08;
      vec4 print=texture(parkPrint,vec3(uvp,id));
      if(print.a<.35)discard;
      vec3 tint=dmTint.rgb*print.rgb;
      float relief=dot(print.rgb,vec3(.29,.52,.19));
      float bump=.002;
      if(id<=7.||id==12.||id==17.){
        float dust=texture(parkPrint,vec3(p*.087,3.)).g;
        float grit=texture(parkPrint,vec3(p*.89,0.)).r;
        float tone=texture(parkPrint,vec3(p*.019,3.)).g;
        tint*=.57+.21*dust+.21*tone+.22*grit;
        if(id==1.){
          float silt=texture(parkPrint,vec3(p*vec2(.122,.93),1.)).g;
          float streak=texture(parkPrint,vec3(p*vec2(.17,.12),16.)).g;
          tint*=.72+.32*silt+.19*streak;
          relief+=silt*.21+streak*.19;
        }
        if(id==3.){
          vec2 strata=vec2(dot(dmWorld.xz,vec2(.093,.127)),dmWorld.y*.6);
          float band=texture(parkPrint,vec3(strata+vec2(0.,.069*dust),1.)).r;
          float seep=texture(parkPrint,vec3(strata*vec2(2.,.29),3.)).g;
          tint*=.13+.4*dust+.24*grit+.29*band+.29*seep;
          relief+=band*.36+seep*.27;
        }
        if(id==17.)gloss+=sgWet*.55;
        if(id==2.)tint*=.67+.32*dust+.18*tone;
        relief+=dust*.19+grit*.21;
        bump=id==3.?.018:id==6.?.032:id==1.?.023:paving?.008:.014;
        if(paving)gloss+=sgWet*.58*smoothstep(.47,.81,tone);
      }
      vec3 lamp=vec3(1.05,.72,.48);
      vec2 local=(dmWorld.xz-gateBounds.xy)*gateBounds.zw;
      // Approximate the visible sky from each point beneath the balcony
      // or the curved eave. The direct sun and local lights stay separate.
      float skylight=1.;
      if(max(abs(local.x),abs(local.y))<.5){
        float h=(dmWorld.y-gateLevels.x)*gateLevels.y;
        if(id==1.)tint*=.71+.29*smoothstep(.0,.35,h);
        float height=dmWorld.y-gateLevels.x;
        if(height>8.&&height<25.){
          vec2 r=gateRotation;
          vec2 span=abs(mat2(r.x,-r.y,r.y,r.x)*(dmWorld.xz-gateBounds.xy));
          float lip=${eave.lip.toFixed(3)}-.50;
          vec2 extent=vec2(${eave.x.toFixed(3)},${eave.z.toFixed(3)});
          float camber=pow(clamp(max(span.x/extent.x,span.y/extent.y),0.,1.),4.);
          bool low=height<14.16;
          vec2 inside=(low?vec2(37.79,20.285):extent)-span;
          float recess=max(0.,min(inside.x,inside.y));
          float gap=(low?14.16:lip+.91*camber)-height;
          float cover=recess/max(.1,length(vec2(gap,recess)));
          skylight=1.-.71*cover*smoothstep(-.19,.21,gap);
        }
        if(sgNight>.001){
          vec4 profile=texture2D(gateLight,local+.5);
          vec4 blend=max(vec4(0.),1.-abs(vec4(0.,1.,2.,3.)-max(0.,h)));
          power+=.83*dot(profile,blend);
        }
      }
      if(id==8.||id==9.||id==10.){
        float jamb=smoothstep(.0,.19,min(dmUV.x,1.-dmUV.x));
        float head=smoothstep(.0,.26,dmUV.y);
        skylight*=mix(.53,1.,jamb*head);
      }
      diffuseColor.rgb=tint*dmTint.a*(1.-.185*sgWet);
      totalEmissiveRadiance=power*lamp*tint*dmTint.a*mix(.084,1.,sgNight);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
      vec3 bu=cross(b,normal),bv=cross(normal,a);
      float denom=max(abs(dot(a,bu)),.0000001);
      normal=normalize(normal-bump*(bu*dFdx(relief)+bv*dFdy(relief))/denom);
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      reflectedLight.indirectDiffuse*=skylight;
    `).replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition),sun=mat3(viewMatrix)*sgLightDir;
      float spec=pow(max(0.,dot(normal,normalize(sun+eye))),19.+gloss*81.);
      float rim=pow(max(0.,1.-dot(normal,eye)),4.);
      outgoingLight+=gloss*(1.-sgNight)*(.44*spec*vec3(1.,.86,.65)+rim*vec3(.14,.18,.23));
      #include <opaque_fragment>
    `)
  }
  cache.set(u,mat)
  return mat
}

let maskedDepth
export function cutoutDepth(){
  if(maskedDepth)return maskedDepth
  // A cutout shares its batch with the sunlit pavement and the walls.
  // Preserve the architectural slope bias even on the masked passes.
  const mat=architecturalDepth.clone()
  mat.customProgramCacheKey=()=> 'xian_daming_cutouts'
  mat.onBeforeCompile=s=>{
    texture??=atlas()
    s.uniforms.parkPrint={value:texture}
    const varying='varying vec3 dmMask;\n'
    s.vertexShader=varying+'attribute vec4 inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      dmMask=vec3(uv.x,1.-uv.y,inlay.x);
    `)
    s.fragmentShader=varying+'uniform highp sampler2DArray parkPrint;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      if(dmMask.z>12.5&&dmMask.z<14.5&&texture(parkPrint,dmMask).a<.35)discard;
    `)
  }
  return maskedDepth=mat
}
