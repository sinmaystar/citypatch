// Coordinates are in millimetres in the common arm bind pose. Both
// pieces of the wrist sample exactly the same field through the seam.
export const wristDetail=`
  float flank=(abs(objectP.x)-.206)*1000.;
  float lengthwise=(objectP.y+.116)*1000.;
  float across=objectP.z*1000.;
  float nearHand=1.-smoothstep(.64,1.83,length(vViewPosition));
  float dorsal=smoothstep(6.,24.,flank);
  float palmSide=smoothstep(8.,23.,-flank);
  float back=dorsal*smoothstep(2.,32.,lengthwise)*(1.-smoothstep(174.,278.,lengthwise));
  float ridge=across-6.31-1.39*sin(.063*lengthwise)+.035*lengthwise+1.53*tint;
  float vessel=1.-smoothstep(.45,2.18,abs(ridge));
  float furrow=1.-smoothstep(.37,2.31,abs(ridge-2.28));
  float branch=1.-smoothstep(.3,1.7,abs(ridge+.314*(lengthwise-118.)+1.7*sin(.061*lengthwise)));
  float fork=smoothstep(21.,65.,lengthwise)*(1.-smoothstep(84.,121.,lengthwise));
  float vein=back*(vessel+.81*fork*branch);
  float fold=1.-smoothstep(.16,1.17,abs(lengthwise-88.+.019*across*across-2.4*tint));
  fold+=.53*(1.-smoothstep(0.,.89,abs(lengthwise-95.+.134*across+1.92*tint)));
  float line=fold*palmSide;
  float edgeNail=smoothstep(.02,.21,nail)*(1.-smoothstep(.29,.56,nail));
  vec3 blanch=vec3(.129,.244,.417)*cuticle-.134*edgeNail;
  diffuseColor.rgb*=1.+blanch+nearHand*(vec3(-.097,-.029,.031)*vein
         -.078*back*furrow-.091*line);
  // The knuckle creases follow the angular finger rows of the
  // original cylindrical grasp. Keep the fingers on their own side
  // of the thenar pad, and let the skin lighten over each tendon.
  if(lengthwise<107. && nearHand>.01){
     float stagger=sin(.143*across+.584);
     float tendons=sin(.34*across-.015*lengthwise-.63);
     float lift=smoothstep(-.5,1.,tendons)*back;
     float joint=lengthwise-8.4+1.73*stagger+.74*tint;
     float warm=1.-smoothstep(1.9,13.7,abs(joint));
     float pad=dorsal*warm;
     float hand=1.-smoothstep(17.,29.,lengthwise);
     float tipAngle=atan(-lengthwise,flank+.00237*across*across+.0001);
     float finger=hand*smoothstep(-23.,-13.,flank);
     float lineA=31.*(tipAngle-1.121-.055*stagger)+.663*tendons-.684*tint;
     float lineB=29.*(tipAngle-2.19-.126*stagger)-.472*tendons+.571*tint;
     float crease=1.-smoothstep(.087,.629,abs(lineA));
     crease+=.38*(1.-smoothstep(.123,.7,abs(abs(lineA+.27)-1.91)));
     crease+=.77*(1.-smoothstep(.169,.617,abs(lineB)));
     float thumb=(1.-smoothstep(-17.,-7.,flank))*(1.-smoothstep(-23.,-18.,across));
     float ridgeAt=.742*(flank+20.3)+.683*(lengthwise-22.7)+.223*(across+32.)+.664*tint;
     float hinge=1.-smoothstep(.071,.761,abs(ridgeAt));
     hinge+=.46*(1.-smoothstep(.08,.644,abs(abs(ridgeAt)-1.84)));
     float detail=(thumb*hinge+finger*crease)*(1.-cuticle);
     vec3 flush=vec3(.063,-.017,-.021)*pad;
     diffuseColor.rgb*=1.+nearHand*(flush+.087*lift-vec3(.157,.179,.204)*detail);
  }
`

// The engine's five-tap kernel rotates with an interleaved screen
// gradient. At driver's-eye distance one texel on the shadow map can
// cover half a hand. A symmetric filter in light space keeps that
// contact continuous when a wrist turns under the edge of the roof.
// These nine weighted bilinear samples reconstruct a five-texel tent.
const filter=`
     vec2 ls=shadowCoord.xy*shadowMapSize+.5;
     vec2 cell=floor(ls),sub=ls-cell;
     vec2 centre=(cell-.5)*texelSize;
     vec2 wl=4.-3.*sub,wr=1.+3.*sub;
     vec2 lo=centre+((3.-2.*sub)/wl-2.)*texelSize;
     vec2 mid=centre+((3.+sub)/7.)*texelSize;
     vec2 hi=centre+(sub/wr+2.)*texelSize;
     float sz=shadowCoord.z;
     vec3 cols=vec3(wl.x,7.,wr.x);
     vec3 sums=vec3(
        dot(cols,vec3(texture(shadowMap,vec3(lo,sz)),texture(shadowMap,vec3(mid.x,lo.y,sz)),texture(shadowMap,vec3(hi.x,lo.y,sz)))),
        dot(cols,vec3(texture(shadowMap,vec3(lo.x,mid.y,sz)),texture(shadowMap,vec3(mid,sz)),texture(shadowMap,vec3(hi.x,mid.y,sz)))),
        dot(cols,vec3(texture(shadowMap,vec3(lo.x,hi.y,sz)),texture(shadowMap,vec3(mid.x,hi.y,sz)),texture(shadowMap,vec3(hi,sz))))
     );
     shadow=dot(sums,vec3(wl.y,7.,wr.y))*(1./144.);
`
export function closeShadows(chunk,portrait=false){
 const rotated=/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s+shadow = \([^;]+\) \* 0\.2;/
 return chunk.replace(rotated,old=>portrait?filter:
    '\n#ifdef ACTIVE_GARMENT\n'+filter+'\n#else\n'+old+'\n#endif\n')
}

