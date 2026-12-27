// Cabin surfaces share the body pass. Every opaque interior vertex carries
// a trim family and visibility from the workshop's hemispherical AO bake.
// Features are anchored to the unrotated part. Fade them before the grain
// can alias against the dashboard, even at moving oblique angles.
export const cabinShader=`
 if(part>12.5&&part<13.5){
    float family=floor(trim.y*8.+.5);
    float ambient=clamp(trim.z,.14,1.16);
    vec3 eye=normalize(vViewPosition);
    vec3 wn=inverseTransformDirection(normal,viewMatrix);
    vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float fres=pow(1.-clamp(dot(eye,normal),.0,1.),3.75);
    float side=smoothstep(-.42,.85,ray.y);
    float sky=smoothstep(-.63,.8,wn.y);
    float daylight=.136+.864*sgDay;
    float lobe=.142+side*.687+.269*sky;
    float roll=exp(-27.*abs(ray.y-.397));
    float width=max(.001,length(fwidth(ray)));
    roll*=1.-smoothstep(.046,.46,width);
    float satin=.004,edge=.014;
    float grain=.0;
    if(family==1.||family==2.||family==7.){
       float pitch=family==1.?431.:664.;
       vec3 q=cabinPoint*pitch;
       vec3 a=fract(q*vec3(.1031,.1030,.0973));
       a+=dot(a,a.yzx+33.33);
       float n=fract((a.x+a.y)*a.z)-.5;
       float fade=1.-smoothstep(.38,1.27,length(fwidth(q)));
       grain=.174*n*fade;
       if(family==7.) {
          // Perforation in the thumb rests. The second row is staggered.
          vec2 uv=vec2(q.y+.217*q.z,q.x+.68*q.z)*.521;
          uv.x+=.5*floor(uv.y);
          float dotRadius=length(fract(uv)-.5);
          grain-=.576*(1.-smoothstep(.115,.278,dotRadius))*fade;
       }
       satin=family==1.?.012:.017;
       edge=family==1.?.031:.047;
    }else if(family==3.){
       vec3 q=cabinPoint;
       float v=q.y*527.+3.2*sin(q.x*7.43+q.z*1.31)+1.33*sin(17.3*q.z+q.x);
       grain=(.068*sin(v)+.051*sin(v*2.9)+.06*sin(v*.37))*(1.-smoothstep(.8,3.7,fwidth(v)));
       satin=.019;edge=.068;
    }else if(family==4.){
       satin=.105;edge=.175;
       lobe=.21+.78*side+.66*roll;
    }else if(family==5.){
       satin=.025;edge=.142;
       lobe*=.507+3.15*roll;
    }else if(family==6.){
       outgoingLight+=diffuseColor.rgb*(.387+.287*sgNight);
    }
    vec3 skyTint=mix(vec3(.823,.783,.731),vec3(.741,.875,1.),sky);
    // Keep the darker reflected footwell and the cooler window line
    // separate. A broad lobe reads along the rim in diffuse garage light.
    float reflected=satin*lobe+edge*fres;
    outgoingLight*=ambient*(.86+.19*sky+grain);
    outgoingLight+=skyTint*reflected*ambient*daylight;
 }
`

