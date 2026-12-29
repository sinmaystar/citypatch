import {CanvasTexture} from 'three'

// Two original, single-ink transfers. The red channel masks the city
// gate. The green channel holds the 长安 seal for the smaller chest patch.
export function transfers(){
  const cloth=document.createElement('canvas')
  cloth.width=cloth.height=256
  const c=cloth.getContext('2d')
  c.fillStyle='black'
  c.fillRect(0,0,256,256)
  c.fillStyle='#bc0000'
  c.beginPath()
  c.arc(171,76,36,0,Math.PI*2)
  c.fill()
  c.fillStyle='#f00'
  c.fillRect(126,25,4,26)
  for(const [y,r] of [[67,63],[97,79],[129,100]]){
    c.save()
    c.translate(128,y)
    c.scale(r/100,1)
    c.fill(new Path2D('M-100 -8 Q-83 5 -57 -7 L0 -27 L57 -7 Q83 5 100 -8 L85 4 H-85Z'))
    c.fillRect(-79,7,158,3)
    c.fillRect(-65,10,130,16)
    c.fillStyle='black'
    for(let i=-3;i<=3;i++)c.fillRect(i*17-6,12,12,13)
    c.restore()
  }
  c.fillRect(21,153,214,8)
  c.fillRect(26,164,204,31)
  c.fillRect(13,198,230,4)
  c.fillRect(67,210,122,3)
  c.fillRect(96,219,64,3)
  c.fillStyle='black'
  for(let i=-1;i<=1;i++){
    c.beginPath()
    c.arc(128+54*i,184,14,Math.PI,2*Math.PI)
    c.lineTo(142+54*i,195)
    c.lineTo(114+54*i,195)
    c.fill()
  }
  c.globalCompositeOperation='lighter'
  c.strokeStyle='#0f0'
  c.lineWidth=9
  c.strokeRect(14,67,228,122)
  c.lineWidth=7
  c.stroke(new Path2D('M106 87 Q89 101 63 109 M30 122 H118 M52 81 V173 L80 156 M76 122 Q89 153 119 168 M174 80 L181 90 M137 111 V97 H218 V111 M132 126 H223 M178 104 L158 144 Q188 152 217 173 M202 126 Q194 164 139 174'))
  const texture=new CanvasTexture(cloth)
  texture.name='Xi’an / city gate and Chang’an stamp'
  return texture
}

export const prints=`
if(xaPart.x==3.){
  float style=xaDye.a;
  float x=rawGarment.x,y=rawGarment.y,z=rawGarment.z;
  bool sleeve=xaPart.y>=8.;
  float h=y+(sleeve?.472:0.);
  float grain=thread.a-.5;
  float edge=clamp(fwidth(h),.00035,.032);
  if(style==1.||style==2.){
    float pitch=style==1.?.034:.062;
    float line=style==1.?.0022:.011;
    float d=abs(fract((h+.0027*grain)/pitch+.5)-.5)*pitch;
    float stroke=1.-smoothstep(line-edge,line+edge,d);
    stroke=mix(stroke,2.*line/pitch,smoothstep(.21,.83,edge/pitch));
    diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb*(.871+.16*grain),.687*stroke);
  }else if((style==3.||style==4.)&&!sleeve&&z<-.05){
    vec2 uv=style==3.?vec2(-x,y-.356)/.215:vec2(.078-x,y-.386)/.087;
    vec2 transfer=texture2D(xaInk,uv+.5).rg;
    float inside=1.-smoothstep(.439,.499,max(abs(uv.x),abs(uv.y)));
    float weight=inside*(style==3.?transfer.r:transfer.g);
    diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,.839*weight*(.901+.274*grain));
  }else if(style==5.){
    float w=max(.007,h*.311-.089);
    float seam=abs(abs(x)-w);
    float inner=1.-smoothstep(w-edge,w+edge,abs(x));
    if(sleeve){
      diffuseColor.rgb*=.746+.254*smoothstep(-.5,-.478,y);
    }else if(z<-.039&&y<.534){
      diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb*.836,inner);
      float zip=1.-smoothstep(.0018-edge,.0023+edge,seam);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.221),zip);
      diffuseColor.rgb*=.736+.264*smoothstep(.002,.008,seam);
      float welt=abs(abs(x)-(.176-.279*h));
      float pocket=smoothstep(.061,.089,h)*(1.-smoothstep(.189,.214,h));
      diffuseColor.rgb*=1.-.539*pocket*(1.-smoothstep(.002,.007,welt));
    }
  }else if(style==7.){
    vec2 warp=vec2(x+.66*z,h+.11*z)+.0028*grain;
    vec2 pitch=vec2(.056,.063);
    vec2 blur=clamp(fwidth(warp)/pitch,.009,1.);
    vec2 line=abs(fract(warp/pitch+.5)-.5);
    vec2 band=1.-smoothstep(.123-blur,.123+blur,line);
    vec2 stitch=1.-smoothstep(.019-blur,.019+blur,abs(line-.322));
    vec2 check=mix(.73*band+.62*stitch,vec2(.205),smoothstep(.32,.89,blur));
    float dye=.486*max(check.x,check.y)+.247*min(check.x,check.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,dye);
    if(!sleeve&&z<-.047){
      float opening=.056+.029*abs(y-.246)+.006*sin(17.*y);
      float panel=abs(x)-opening;
      float inside=1.-smoothstep(-edge,edge,panel);
      diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb*.924,inside);
      diffuseColor.rgb*=.497+.503*smoothstep(.001,.009+edge,abs(panel));
    }
  }else if(style==8.){
    float cuff=sleeve?1.-smoothstep(.005-edge,.009+edge,abs(y+.193)):0.;
    float trim=sleeve?smoothstep(.169-edge,.171+edge,-y):smoothstep(.485,.535,y);
    if(!sleeve&&z<-.044){
      float seam=abs(x)-max(.006,(y-.411)*.63);
      trim=max(trim,smoothstep(.391,.398,y)*(1.-smoothstep(-edge,edge,seam)));
      cuff=1.-smoothstep(.001-edge,.003+edge,length(vec2(x,y-.425)));
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.013,.02,.028),trim);
    diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,cuff);
  }else if(style>=9.&&style<16.){
    bool wool=style==10.;
    if(style==15.&&sleeve){
      // The patterned sleeve protectors on the winter food stalls end
      // in elastic at the forearm and wrist.
      float guard=smoothstep(.194-edge,.2+edge,-y)*(1.-smoothstep(.483-edge,.493+edge,-y));
      vec2 uv=vec2(x+.646*z,y)/.026;
      float dotSize=length(fract(uv)-.5);
      float motif=(1.-smoothstep(.094,.206,dotSize))*(1.-smoothstep(.004,.015,edge));
      vec3 linen=mix(vec3(.204,.263,.364),vec3(.626,.646,.723),motif);
      diffuseColor.rgb=mix(diffuseColor.rgb,linen*(.88+.22*grain),.78*guard);
    }
    if(style==14.){
      // Broken granite-coloured panels over the same fine woven base.
      // A coarser mip supplies the mottled edge without another texture.
      vec2 uv=vec2(x+.64*z,h-.32*z)/.638;
      float rocks=texture2D(xaTwill,uv,1.75).a+.612*texture2D(xaTwill,uv*1.863,1.25).a-.806;
      float feather=.008+edge;
      float shape=smoothstep(-.051-feather,-.051+feather,rocks);
      shape+=1.19*smoothstep(.035-feather,.035+feather,rocks);
      shape+=1.083*smoothstep(.117-feather,.117+feather,rocks);
      diffuseColor.rgb*=.212+.79*shape;
    }
    if(style==13.){
      vec2 line=abs(fract(vec2(x+.691*z+h,x+.691*z-h)/.098+.5)-.5)*.098;
      float d=min(line.x,line.y);
      float quilt=smoothstep(.001-edge,.007+edge,d);
      diffuseColor.rgb*=.692+.308*quilt;
      #ifdef DISTRICT_PORTRAIT
        surfaceKind=1.;
        skinHeight=.0018*quilt+.0014*smoothstep(.003,.031,d);
      #endif
    }
    if(sleeve){
      float cuff=1.-smoothstep(.491,.506,-y);
      diffuseColor.rgb*=.603+.397*cuff;
    }else if(z<-.063){
      float seam=1.-smoothstep(.002-edge,.006+edge,abs(x));
      diffuseColor.rgb*=1.-.529*seam;
      float welt=abs(abs(x)-(.141-.389*h));
      float pocket=smoothstep(.028,.051,h)*(1.-smoothstep(.144,.161,h));
      diffuseColor.rgb*=1.-.52*pocket*(1.-smoothstep(.002,.008+edge,welt));
    }
    if(!wool)diffuseColor.rgb*=1.-.106*xaWet;
  }else if(style==6.||style==16.){
    float tape=1.-smoothstep(.007-edge,.008+edge,abs(h-.351));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.644,.626,.598),.85*tape);
    float dark=sleeve?smoothstep(.035,.047,abs(x))*(1.-smoothstep(.142,.213,h)):
      smoothstep(.117,.166,abs(x))*(1.-smoothstep(.193,.358,h));
    diffuseColor.rgb*=1.-.916*dark;
  }
}else if(xaPart.x==19.||xaPart.x==20.){
  // Rib knit and a narrow, different-colour selvedge. Fade individual
  // ribs as their projected width falls below one pixel.
  float y=rawGarment.y;
  float u=rawGarment.x+.71*rawGarment.z+.027*y;
  float visible=1.-smoothstep(.0019,.0053,fwidth(u));
  float rib=sin(937.*u+thread.a*.93)*visible;
  float fringe=xaPart.x==19.?y-.254:y-.034;
  float distanceToBand=abs(abs(fringe)-.008);
  float line=1.-smoothstep(.001,.004+fwidth(y),distanceToBand);
  diffuseColor.rgb*=1.+.101*rib;
  diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,.39*line);
  #ifdef DISTRICT_PORTRAIT
    surfaceKind=1.;
    skinHeight=.00041*rib;
  #endif
}else if(xaPart.x==4.&&xaPart.y>=2.&&xaPart.y<=3.){
  float h=-rawGarment.y;
  float wash=smoothstep(.086,.253,h)*(1.-smoothstep(.389,.523,h));
  float knee=wash*smoothstep(.018,.066,-rawGarment.z);
  float cuff=smoothstep(.762,.801,h)*(1.-smoothstep(.809,.822,h));
  diffuseColor.rgb*=1.+.143*knee+.203*cuff;
  diffuseColor.rgb+=vec3(.022,.026,.031)*knee;
}
`
