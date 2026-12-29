// North stairs and the three open faces use different lighting. Below
// the balcony, the cooler wash during twilight gives way to an amber
// flood. The stone railing and the gold eaves have separate lamps.
export const towerLight=/* glsl */`
  vec3 illumination(vec3 light,float lamp,float layer,float power,vec2 uv,vec3 point,vec3 normal){
    vec3 warmth=vec3(1.34,1.263,.323);
    float civil=smoothstep(-.156,-.077,sgSolar.y);
    if(lamp>.5&&lamp<1.5){
      float height=clamp(-uv.y*.458,0.,1.);
      float heat=1.-smoothstep(.12,.876,height);
      float energy=pow(max(.001,light.r),.938)*(1.659+.893*heat);
      float north=1.-smoothstep(1.44,2.02,power);
      vec3 gold=vec3(1.,mix(.427,.694,heat),mix(.059,.016,heat));
      vec3 neutral=mix(vec3(.892,.614,.51),vec3(1.,.799,.613),heat);
      float pool=.5+.5*cos(.874*(point.x+point.z));
      float focus=pool*pool*pool;
      float beam=mix(.611+.8*focus,.937,height);
      energy*=beam*(.846+.403*heat-.227*civil);
      vec3 stair=light*mix(vec3(1.124,1.014,.514),vec3(1.17,1.15,.99),civil);
      gold=mix(gold,neutral,civil);
      return mix(energy*gold,stair,north*.947)*(1.-.057*north);
    }
    if(lamp>3.5&&lamp<4.5){
      float mouth=smoothstep(2.1,4.77,uv.x);
      float arch=1.-smoothstep(.1,.87,abs(normal.y));
      if(power<3.)return light*vec3(1.41,1.5,.531)*(.58+.42*arch);
      vec3 wash=mix(vec3(.762,.517,.731),vec3(1.58,1.64,.017),mouth);
      vec3 amber=mix(light*wash,light.r*vec3(2.21,1.297,.047),.819*mouth);
      return mix(amber,light*vec3(1.3,1.31,1.21),civil)*(.61+.39*arch);
    }
    if(lamp>4.5&&lamp<5.5)return light*vec3(.49,.475,.427);
    if(lamp>7.5&&lamp<8.5){
      float slope=.5+.5*dot(normal,vec3(-.47,.44,.74));
      vec3 tile=light*mix(vec3(.92,.637,.31),vec3(.876,.917,1.08),civil);
      return tile*(.71+.54*slope)+vec3(.082,.117,.092)*civil*slope;
    }
    if(lamp>8.5&&lamp<9.5)return light*mix(vec3(1.12,.759,.317),vec3(1.51,1.36,1.034),civil);
    if(lamp>9.5&&lamp<10.5)return light*vec3(1.16,1.31,.615);
    if(lamp>10.5&&lamp<11.5)return light*vec3(.426,.373,.138);
    if(lamp>11.5&&lamp<12.5)return light*mix(vec3(1.71,1.561,.053),vec3(1.74,1.62,.82),civil);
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
    return light*mix(warmth,vec3(1.38,1.21,.88),civil*.737)*lit*accent;
  }
`
