// North stairs and the three open faces use different lighting. Below
// the balcony the amber flood washes up the brickwork from the island.
// White strips on the railing and the gold eaves have separate lamps.
export const towerLight=/* glsl */`
  vec3 illumination(vec3 light,float lamp,float layer,float power,vec2 uv,vec3 point,vec3 normal){
    vec3 warmth=vec3(1.34,1.263,.323);
    if(lamp>.5&&lamp<1.5){
      float height=clamp(-uv.y*.458,0.,1.);
      float heat=1.-smoothstep(.12,.876,height);
      float energy=pow(max(.001,light.r),.938)*(1.659+.893*heat);
      float north=1.-smoothstep(1.44,2.02,power);
      vec3 gold=vec3(1.,mix(.436,.731,heat),mix(.018,.001,heat));
      float pool=.5+.5*cos(.82*(point.x+point.z));
      energy*=mix(.815+pool*.311,1.,height);
      vec3 stair=light*vec3(1.124,1.014,.514);
      return mix(energy*gold,stair,north*.947)*(1.-.057*north);
    }
    if(lamp>3.5&&lamp<4.5){
      float mouth=smoothstep(2.1,4.77,uv.x);
      float arch=1.-smoothstep(.1,.87,abs(normal.y));
      if(power<3.)return light*vec3(1.41,1.5,.531)*(.58+.42*arch);
      vec3 wash=mix(vec3(.762,.517,.731),vec3(1.58,1.64,.017),mouth);
      return mix(light*wash,light.r*vec3(2.21,1.297,.005),.819*mouth)*(.61+.39*arch);
    }
    if(lamp>4.5&&lamp<5.5)return light*vec3(.49,.475,.427);
    if(lamp>7.5&&lamp<8.5)return light*vec3(.897,.607,.194);
    if(lamp>8.5&&lamp<9.5)return light*vec3(1.093,.717,.26);
    if(lamp>9.5&&lamp<10.5)return light*vec3(.892,1.31,.581);
    if(lamp>10.5&&lamp<11.5)return light*vec3(.426,.373,.138);
    if(lamp>11.5&&lamp<12.5)return light*vec3(1.71,1.561,.017);
    if(lamp>14.5)return light*vec3(1.21,.809,.474);
    if(lamp>13.5)return light*vec3(1.,1.04,.81);
    if(lamp>12.5||lamp>6.5&&lamp<7.5)return light;
    float turn=dot(normal,normalize(vec3(.46,-.91,.33)));
    float lit=.875+.196*turn;
    float accent=.981+.081*sin(point.x*2.01+point.z*1.844);
    if(layer<.5&&lamp<.5)warmth=vec3(1.157,1.112,.311);
    if(layer>4.5&&layer<6.5||layer>17.5){
      float hue=smoothstep(.05,.321,light.g);
      warmth=mix(warmth,vec3(1.51,1.271,.173),hue);
      light.r+=max(0.,light.g-light.r*.586)*.943;
    }
    return light*warmth*lit*accent;
  }
`
