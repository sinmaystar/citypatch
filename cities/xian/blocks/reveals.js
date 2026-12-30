import {BAY} from './atlas.js'
import {openings} from './rooms.js'

// Include the outside half of the sash in the recessed panel.
const cut=({x,y,w,h})=>`vec4(${x-2}.,${y-2}.,${x+w+2}.,${y+h+2}.)`

export const reveals=/* glsl */`
  float windowPattern(int code,vec2 id,float row,float column,float roll,inout bool flip){
    // A step to the next bay or floor increases its shift by 0 or 1.
    // With zero increment the pattern changes parity. With one, both
    // neighbours sample the same pair and their slots differ by two.
    vec2 shift=floor((id+vec2(column,row))*vec2(.414,.382));
    float pair=step(.5,sampleBay(id-shift));
    float decor=mod(id.x+id.y+shift.x+shift.y+2.*pair,4.);
    if(code==${BAY.barred}||code==${BAY.lane}){
      // On the ground floor only slots 0–4 have room for a grille.
      if(compact||id.y!=0.||decor==0.)decor+=step(.5,roll)*4.;
      if(code==${BAY.barred}&&id.y>0.){
        if(mod(id.x+id.y*${openings.barred.stagger}.,${openings.barred.spacing}.)==0.){
          decor=0.;
          flip=mod(id.y,2.)>0.;
        }else if(decor==0.)decor=4.;
      }
    }
    if(code==${BAY.apartment})decor+=step(.56,column)*4.;
    return decor;
  }

  // A single anisotropic lookup spanning opposite UV directions can
  // leave dotted seams at bay boundaries, even with explicit gradients.
  vec4 panel(vec2 uv,float layer,bool flip,vec2 dx,vec2 dy){
    if(flip)return textureGrad(xaBays,vec3(-uv,layer),-dx,-dy);
    return textureGrad(xaBays,vec3(uv.x,-uv.y,layer),vec2(dx.x,-dx.y),vec2(dy.x,-dy.y));
  }

  vec4 bayPaint(int code,vec2 uv,float layer,bool flip,vec2 dx,vec2 dy,vec3 n,vec3 ray){
    bool brick=code==${BAY.barred};
    vec4 recess=vec4(0.);
    float inside=0.;
    if(brick||code==${BAY.lane}||code==${BAY.utility}||code==${BAY.apartment}){
      float dist=length(xaPoint-cameraPosition);
      if(dist<76.){
        vec4 hole=brick?${cut(openings.barred)}:code==${BAY.lane}?${cut(openings.lane)}:
          code==${BAY.utility}?${cut(openings.utility)}:layer>=${BAY.apartment*8+4}.?
          ${cut(openings.louvred)}:${cut(openings.apartment)};
        vec2 q=fract(uv*vec2(1.,-1.))*256.;
        vec2 border=min(q-hole.xy,hole.zw-q);
        float aa=clamp(128.*max(length(dx),length(dy)),.5,5.);
        inside=smoothstep(-aa,aa,min(border.x,border.y));
        if(inside>0.){
          // Project through the opening to glazing 9–14 cm behind the wall,
          // in a typical 3.38 m bay and 3.1 m storey. Keep the room ID.
          float inset=brick?.14:code==${BAY.lane}?.09:.115;
          float fade=1.-smoothstep(22.,76.,dist);
          vec3 across=vec3(n.z,0.,-n.x);
          vec2 slope=vec2(dot(ray,across),ray.y)/max(.2,-dot(n,ray));
          vec2 offset=slope*inset*fade/vec2(3.38,3.1);
          recess=panel(uv+offset,layer,flip,dx,dy);

          // Whichever edge the ray meets first is the visible jamb, head or sill.
          vec2 shift=offset*vec2(256.,-256.);
          vec2 gap=mix(q-hole.xy,hole.zw-q,step(vec2(0.),shift));
          vec2 t=gap/max(abs(shift),vec2(.0001));
          vec2 projected=q+shift;
          vec2 back=min(projected-hole.xy,hole.zw-projected);
          float span=min(back.x,back.y);
          float shade=t.x<t.y?.55:shift.y>0.?.83:.27;
          vec3 trim=mix(xaCoat.rgb,vec3(.56,.52,.48),brick?.13:.36);
          trim*=shade*(1.-.52*clamp(min(t.x,t.y),0.,1.));
          recess.rgb*=1.-.38*fade*(1.-smoothstep(0.,5.,span));
          float cover=(1.-smoothstep(-aa,aa,span))*smoothstep(0.,aa,length(shift));
          recess=mix(recess,vec4(trim,0.),cover);
          if(inside>=1.)return recess;
        }
      }
    }
    return mix(panel(uv,layer,flip,dx,dy),recess,inside);
  }
`
