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
  if(style==17.){
    float trim=sleeve?smoothstep(.192-edge,.195+edge,-y):smoothstep(.522-edge,.526+edge,y);
    float stitch=sleeve?abs(y+.184):abs(y-.519);
    float line=1.-smoothstep(.001-edge,.002+edge,stitch);
    diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,.851*trim+.418*line);
    if(!sleeve&&(xaFace.w<-.317?z<-.051:z>.051&&xaFace.z>.16)){
      vec2 uv=vec2(x*sign(z),y-.37)/.184;
      float gate=texture2D(xaInk,uv+.5).r;
      diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,.919*gate);
    }
  }else if(style==18.){
    float u=(x+.47*z+.01*h+.0019*grain)/.052;
    float blur=clamp(fwidth(u),.012,1.);
    float d=abs(fract(u+.5)-.5);
    float stripe=1.-smoothstep(.103-blur,.103+blur,d);
    float line=1.-smoothstep(.026-blur,.026+blur,abs(d-.22));
    float weight=mix(.671*stripe+.586*line,.202,smoothstep(.24,.78,blur));
    diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,weight);
  }else if(style==1.||style==2.){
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
      float opening=.047+.017*abs(y-.246)+.004*sin(17.*y);
      float panel=abs(x)-opening;
      float inside=1.-smoothstep(-edge,edge,panel);
      diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb*.892,inside);
      float hole=length(vec2(x-opening-.012,fract((y-.021)/.069+.5)*.069-.0345));
      float button=1.-smoothstep(.003-edge,.005+edge,hole);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.423,.403,.361),.764*button);
      diffuseColor.rgb*=.497+.503*smoothstep(.001,.009+edge,abs(panel));
    }
  }else if(style==8.){
    if(xaFace.z<-.216){
      float stripe=abs(fract((h+.0011*grain)/.049+.5)-.5)*.049;
      float line=1.-smoothstep(.001-edge,.0018+edge,stripe);
      line=mix(line,.058,smoothstep(.014,.038,edge));
      float band=1.-smoothstep(.454,.481,h);
      if(!sleeve&&z<0.)band*=1.-smoothstep(.376,.399,h)*(1.-smoothstep(.012,.017,abs(x)));
      diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,.766*band*line);
    }
    if(sleeve){
      float trim=smoothstep(.181-edge,.188+edge,-y);
      float cuff=1.-smoothstep(.001-edge,.003+edge,abs(y+.201));
      diffuseColor.rgb*=1.-.492*trim;
      diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,.748*cuff);
    }else if(z<-.044){
      float flap=abs(x)-.013;
      float tail=smoothstep(.384-edge,.391+edge,y);
      float seam=(1.-smoothstep(.001,.003+edge,abs(flap)))*(1.-smoothstep(.45,.472,y));
      float notch=abs(x)-(y-.464)*.51;
      float inside=1.-smoothstep(-edge,edge,notch);
      float eye=length(vec2(x,abs(y-.428)-.025));
      float button=1.-smoothstep(.004-edge,.006+edge,eye);
      diffuseColor.rgb*=1.-tail*(.383*seam+.627*inside);
      diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,.712*button);
    }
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
    if(style==9.){
      float height=sleeve?.457:.47+xaDye.x;
      float rows=sleeve?6.:floor((height+.011)/.104+.5);
      float down=sleeve?-y-.028:.481-y;
      float offset=abs(fract(down*rows/height+.5)-.5)*height/rows;
      float fill=smoothstep(.002-edge,.02+edge,offset);
      float seam=smoothstep(.001-edge,.004+edge,offset);
      float range=smoothstep(-.007,.004,down)*(1.-smoothstep(height-.008,height+.009,down));
      #ifdef DISTRICT_PORTRAIT
        diffuseColor.rgb*=1.-range*(.137-.137*seam);
      #else
        diffuseColor.rgb*=1.-range*(.43-.25*fill-.18*seam);
      #endif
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
  if(style<9.||style>=17.){
    float seam=abs(z-.011);
    float stripe=smoothstep(.271,.418,h)*(1.-smoothstep(.446,.536,h));
    float shade=(1.-smoothstep(.026,.129,seam))*stripe;
    float wrinkle=0.;
    if(sleeve){
      float side=xaPart.y==8.?1.:-1.;
      float pit=smoothstep(-.013,.059,side*x);
      diffuseColor.rgb*=1.-.429*pit*stripe;
      float u=-y+.231*side*x+.622*z-.163;
      wrinkle=.513*shade*sin(109.*u+1.87*xaFace.w+17.*x);
    }else{
      float a=abs(x);
      float edgeFold=smoothstep(.035,.168,a);
      float pleat=a+.012*xaFace.z+.087*(h-.281)+.009*sin(13.*h+xaFace.w)-.083;
      float fall=1.-smoothstep(.407,.515,h);
      float depth=smoothstep(.004,.038,abs(pleat));
      float ridge=1.-smoothstep(.006,.031,abs(pleat-.023));
      wrinkle+=(.597+.269*xaFace.y)*fall*(depth-1.+.714*ridge);
      float slack=1.-smoothstep(.012,.152,abs(h-.099-.028*xaFace.w));
      float u=h-.032*xaFace.z-.267*x*xaFace.w-.455*x*x+.021*sin(22.*x+h*15.);
      wrinkle+=slack*(.627+.317*edgeFold)*(sin(102.*u)+.371*cos(167.*u+.654));
      float pull=h-.387-.577*(a-.133)-xaFace.z*x*.224;
      float stretch=smoothstep(.004,.021,abs(pull))-smoothstep(.004,.029,abs(pull-.015));
      wrinkle+=edgeFold*stripe*(stretch-.243*sin(126.*pull+1.491*xaFace.w));
      float strap=abs(x+.276-.755*h);
      float under=style!=6.&&xaFace.x>0.&&z<-.059?1.-smoothstep(.009,.043,strap):0.;
      diffuseColor.rgb*=1.-.523*shade-.412*under;
    }
    wrinkle*=1.-smoothstep(.007,.033,edge);
    diffuseColor.rgb*=1.+.131*wrinkle;
    #ifdef DISTRICT_PORTRAIT
      surfaceKind=1.;
      skinHeight=.0021*wrinkle;
    #endif
  }
  if(!sleeve&&(style<5.||style>=17.)){
    float neck=abs(y-.519);
    diffuseColor.rgb*=.822+.178*smoothstep(.001,.005+edge,neck);
    float seam=abs(z-.011);
    float armpit=smoothstep(.337,.434,h);
    diffuseColor.rgb*=1.-(.184+.273*armpit)*(1.-smoothstep(.001,.004+edge,seam));
  }
}else if(xaPart.x==7.&&xaPart.y==12.){
  vec2 uv=vec2(-sign(rawGarment.x)*rawGarment.z,rawGarment.y+.235)/.158;
  float logo=texture2D(xaInk,uv+.5).g*smoothstep(.031,.045,abs(rawGarment.x));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.864,.707,.477),.914*logo);
  float fold=abs(rawGarment.y+.363-.612*abs(rawGarment.x));
  float crease=1.-smoothstep(.001,.004+fwidth(fold),fold);
  diffuseColor.rgb*=1.-.312*crease;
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
}else if(xaPart.x==5.&&(xaPart.y==6.||xaPart.y==7.)){
  #ifndef DISTRICT_PORTRAIT
    float sole=1.-smoothstep(-.081,-.073,rawGarment.y);
    float welt=1.-smoothstep(.001,.004+fwidth(rawGarment.y),abs(rawGarment.y+.066));
    float heel=smoothstep(.032,.058,rawGarment.z)*smoothstep(-.05,-.023,rawGarment.y);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.013,.012,.012),.821*sole);
    diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,.391*heel+.26*welt);
  #endif
}else if(xaPart.x==4.&&xaPart.y>=2.&&xaPart.y<=3.){
  float h=-rawGarment.y;
  float wash=smoothstep(.086,.253,h)*(1.-smoothstep(.389,.523,h));
  float knee=wash*smoothstep(.018,.066,-rawGarment.z);
  float cuff=smoothstep(.762,.801,h)*(1.-smoothstep(.809,.822,h));
  diffuseColor.rgb*=1.+.143*knee+.203*cuff;
  diffuseColor.rgb+=vec3(.009,.011,.013)*knee;
  float seam=abs(rawGarment.z-.005);
  float edge=clamp(fwidth(seam),.0005,.019);
  float top=1.-smoothstep(.001,.004+edge,seam);
  float stitch=1.-smoothstep(.0006,.0024+edge,abs(seam-.005));
  diffuseColor.rgb*=1.-.351*top+.187*stitch;
}
if((xaPart.x==9.||xaPart.x==3.)&&xaDye.a==19.){
  vec2 warp=vec2(rawGarment.x+.621*rawGarment.z,rawGarment.y)/.056;
  vec2 cell=floor(warp);
  vec2 q=fract(warp)-.5+.148*vec2(cos(cell.x*7.2+cell.y),sin(cell.y*4.1-cell.x));
  float edge=clamp(fwidth(warp.x),.014,1.);
  float bloom=length(q)-.045*cos(5.*atan(q.y,q.x));
  float ink=(1.-smoothstep(.113-edge,.145+edge,bloom))*(1.-smoothstep(.21,.92,edge));
  diffuseColor.rgb=mix(diffuseColor.rgb,xaDye.rgb,.491*ink);
}
`
