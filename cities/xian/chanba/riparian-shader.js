export const waterGarden=`
        }else if(id==32.){
          float slat=panel.y*6.43;
          float row=floor(slat);
          float seam=joint(slat,.022);
          vec2 grainUv=panel*vec2(.46,3.71)+vec2(0.,.316*row);
          float fiber=texture2D(cbGrain,grainUv).b-.5;
          float tone=hashStone(vec2(row,floor(panel.x*.133)));
          float jointMask=joint(panel.x*.193+.12*floor(tone*4.),.0019);
          tint*=.88+.198*tone+.78*fiber+.053*stain-.62*max(jointMask,seam);
          float peg=length(vec2(fract(panel.x*.5)-.5,(fract(slat)-.32)*.079));
          tint=mix(tint,vec3(.13),1.-smoothstep(.004,.008,peg));
          gloss+=sgWet*.52;
        }else if(id==33.){
          float tip=smoothstep(.11,.96,panel.y);
          float edge=smoothstep(.38,.5,abs(panel.x-.5));
          tint*=.81+.19*tip+.22*edge;
        }else if(id==34.){
          float u=panel.x-.21;
          float v=abs(panel.y);
          float s=step(.31,fract(u*.236));
          float line=max(stroke(v-1.81,.058,.26*length(fwidth(panel))),stroke(v,.046,.26*length(fwidth(panel)))*s);
          tint*=clamp(.961+.81*fine+.24*stain,.64,1.46);
          tint=mix(tint,vec3(.814,.78,.69),line);
          gloss+=sgWet*.39;
        }else if(id==35.){
          float t=panel.y;
          float u=panel.x+.623*t*t;
          float h=hashStone(vec2(floor(u),2.37));
          float bend=abs(fract(u)-.5-.12*sin(6.2*t+12.*h));
          float height=.31+.68*h;
          if(bend>.37-.28*t/height||t>height)discard;
          float bloom=smoothstep(.79,.93,t/height)*step(.82,h);
          tint=mix(tint,vec3(.47,.36,.117),bloom);
          tint*=.42+.61*t+.42*h;
`

export const breeze=`
        if(inlay.x==33.||inlay.x==35.){
          float gust=sin(position.x*.77+position.z*.21+sgTime*.84);
          float flicker=sin(position.z*.7+sgTime*1.77);
          float tip=smoothstep(.03,1.3,uv.y);
          transformed.x+=tip*(.121*gust+.061*flicker);
          transformed.z+=tip*.068*gust;
        }
`
