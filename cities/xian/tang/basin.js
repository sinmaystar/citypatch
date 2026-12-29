// The terrace, white stone, eaves and lantern have very different colours
// in the water. Keep separate profiles for the high pavilion and the flower.
// Heights are relative to the deck, never to a particular viewpoint.
export const palaceLight=`
  float crease(float y,float a,float w){
    return 1.-smoothstep(w*.23,w,abs(y-a));
  }
  vec3 lotusImage(float x,float h,float radius,float lum){
    float flare=1.-smoothstep(.21,9.6,h);
    float leaf=crease(h,2.2,2.19);
    float eaves=crease(h,15.34,3.64);
    float bud=crease(h,20.38,3.43);
    float width=.31+.457*flare+.63*leaf+.57*eaves+.32*bud;
    float r=abs(x)/(width*radius);
    float light=1.-smoothstep(.97,1.12,r);
    vec3 thread=vec3(1.,.743,.413);
    vec3 silk=mix(vec3(.82,.7,.456),thread,abs(cos(x*5.413)));
    vec3 body=mix(silk,vec3(.218,.724,.819),smoothstep(.62,.841,r));
    body=mix(body,thread*1.7,eaves+bud);
    body=mix(body,vec3(.823,.031,.089),leaf);
    body*=.163+.083*(1.-r)+sgNight*(1.83+1.27*lum);
    return body*light;
  }
  vec3 palaceImage(float y,float x,float w,float pulse){
    float terrace=1.-smoothstep(-.49,.08,y);
    float side=abs(x)/w;
    float ridge=crease(y,7.74,1.13)+crease(y,18.02,1.09)+crease(y,23.64,.89);
    float bracket=crease(y,6.87,1.44)+crease(y,17.04,1.27)+crease(y,21.66,1.49);
    float room=crease(y,3.08,3.41)+crease(y,13.49,3.38);
    float rail=crease(y,.36,1.58);
    float pillar=1.-smoothstep(.058,.125,abs(fract(x*.246+.5)-.5));
    float edge=1.-smoothstep(.75,1.16,side+(y>18.?.165:y>10.?.089:0.));
    vec3 tile=vec3(.013,.017,.024);
    vec3 pane=mix(vec3(.134,.238,.294),vec3(.54,.219,.037),.5+.5*sin(x*1.87));
    vec3 eave=vec3(1.14,.029,.021);
    vec3 hall=tile+(.185+sgNight*.84)*(pane*room*(1.-pillar)+eave*bracket*(1.-.681*pillar));
    vec3 cool=vec3(.439,.881,.973);
    hall+=sgNight*(ridge*vec3(.325,.433,.548)+eave*crease(y,10.83,.91));
    float spot=.48+.52*cos(x*1.167);
    vec3 wall=mix(vec3(.327,.025,.016),vec3(1.22,.113,.029),spot*sgNight);
    wall*=.129+sgNight*(.369+.79*smoothstep(-11.,-.34,y));
    hall=mix(hall,wall,terrace);
    hall+=cool*rail*sgNight*(1.12+.38*pulse);
    return mix(tile,hall,edge);
  }
`
