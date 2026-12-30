import * as T from 'three'
import {ceiling,radius} from '../vehicles.js'

// Camera, rider and vehicle poses all refer to the same presentation tick.
// Frustum tests apply to drawing only. Off-screen drivers keep moving.
export function fleetView(){
  const volume=new T.Frustum(),projection=new T.Matrix4(),sphere=new T.Sphere()
  const previous=new WeakMap()
  let near,mid,far,cabin,shadow,side,other,mounted,passenger
  function begin(ctx,observer,ride,night){
    const camera=ctx.camera.view
    camera.updateMatrixWorld()
    volume.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    passenger=ride?.v
    mounted=observer.seated
    other=!ctx.available&&!passenger
    const {width,height}=ctx.stage.resolution
    // The software canvas is often much smaller than the CSS viewport.
    const scale=Math.min(1,Math.min(width,height)/720)*(ctx.stage.quality?1:.83)
    // Project a two-metre vehicle width. Keep the fine body above
    // about 74 pixels and the middle one down to about 24 pixels.
    const focal=height*.5*Math.abs(camera.projectionMatrix.elements[5])
    near=T.MathUtils.clamp(focal/37,10.5,31)**2
    mid=T.MathUtils.clamp(focal/12,29,99)**2
    cabin=T.MathUtils.clamp(focal/8.7,36,110)**2
    far=(90+85*scale)**2
    shadow=(64+81*scale)**2
    side=night>.025?12:5
  }
  function level(v,d){
    if(v===passenger)return 1
    if(d>ceiling**2)return -1
    sphere.center.copy(v.p)
    sphere.center.y+=v.height*.5
    sphere.radius=v.length*.62+side
    if(!volume.intersectsSphere(sphere)){
      // Preserve nearby shadows and lights, and keep rear views populated.
      if(d>22**2&&!other&&!mounted)return -1
      if(mounted||!other)return d<22**2?1:0
    }
    // The wider sphere catches the beam of a car outside the image.
    // It needs a silhouette and lights, but no grille or cabin.
    sphere.radius-=side
    if(!other&&!volume.intersectsSphere(sphere))return d<22**2?1:0
    const last=previous.get(v)
    const body=v.kind==='bus'?cabin:mid
    const rank=v.kind!=='bus'&&d<near*(last===2?1.21:1)?2:d<body*(last?1.21:1)?1:0
    previous.set(v,rank)
    return rank
  }
  function coverage(v,range,d,time){
    const {smoothstep}=T.MathUtils
    const edge=1-smoothstep(range,(radius-118)**2,radius**2)
    const altitude=1-smoothstep(d,(ceiling-250)**2,ceiling**2)
    const appearing=v.born==null?1:smoothstep(time-v.born,0,.62)
    const leaving=v.retiring==null?0:smoothstep(time-v.retiring,0,.7)
    return edge*altitude*appearing*(1-leaving)
  }
  return {begin,level,coverage,distant:d=>d>far,contact:d=>d<shadow}
}
