// At grazing angles a subpixel tread or rail can have two identical
// screen derivatives. Normalizing that cross product would contaminate
// neighbouring pixels through the half-float scene target and bloom.
export const faceDirection=/* glsl */`
  vec3 surfaceFace(vec3 point){
    vec3 slope=cross(dFdx(point),dFdy(point));
    float area=dot(slope,slope);
    return area>1.e-24?slope*inversesqrt(area):vec3(0.,1.,0.);
  }
`
