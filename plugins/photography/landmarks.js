import {Vector3,MathUtils} from 'three'
import {meter} from './meter.js'

const {abs,atan2,hypot,max,min,round}=Math
const {clamp}=MathUtils
const vec=point=>new Vector3(...point)

function aperture(patch){
 return patch?.centre?{...patch,centre:vec(patch.centre)}:patch
}

function place(landmark,terrain){
 const {name,width,height,margin,from,yawOffset=0}=landmark
 const centre=vec(landmark.centre),{x,z}=from
 const y=from.y??terrain.surface(x,z,from.maxY)
 const start={
   name,x,y,z,raw:true,yaw:atan2(centre.x-x,z-centre.z)+yawOffset,
   pitch:atan2(centre.y-y-1.65,hypot(centre.x-x,z-centre.z))
 }
 const profileViews=Object.fromEntries(Object.entries(landmark.profiles??{}).map(([id,settings])=>[id,aperture(settings)]))
 return {...landmark,centre,width,height,margin,start,profileViews,meter:aperture(landmark.meter)}
}

function within(eye,{x,z,radius,minEye,maxEye}){
 return eye.y>minEye&&eye.y<maxEye&&hypot(eye.x-x,eye.z-z)<radius
}

function exhibition(camera,plates,area,t){
 const eye=camera.position,forward=camera.getWorldDirection(new Vector3())
 let nearest=6.53,result
 for(const {title,centre,normal,right,w,h} of plates){
   const dot=normal.dot(forward)
   if(dot>-.132)continue
   const delta=eye.clone().sub(centre),d=-normal.dot(delta)/dot
   if(d<.06||d>nearest)continue
   delta.addScaledVector(forward,d)
   if(abs(delta.y)>h*.5+.077||abs(delta.dot(right))>w*.5+.086)continue
   result={captionOnly:true,label:t('plateView',{area:area.caption,title})}
   nearest=d
 }
 return result
}

function accepts(place,eye,profile,inGallery,art){
 if(place.excludeProfiles?.includes(profile)||place.plateArea&&!inGallery)return false
 if(eye.y<(place.minEye??-Infinity)||eye.y>(place.maxEye??Infinity))return false
 const dx=eye.x-place.centre.x,dz=eye.z-place.centre.z
 if(hypot(dx,dz)>(place.profileViews[profile]?.maxRange??place.maxRange??Infinity))return false
 if(place.approach){
   const {sideX,sideZ,min,max,halfWidth}=place.approach,forward=sideX*dx+sideZ*dz
   if(forward<min||forward>max||abs(sideZ*dx-sideX*dz)>halfWidth)return false
 }
 if(place.light&&(art.light?.[place.light.cue]??0)<=place.light.min)return false
 return true
}

function sight(camera,place){
 const {centre,width,height,margin}=place
 const target=centre.clone().applyMatrix4(camera.matrixWorldInverse),d=-target.z
 if(d<max(1,margin*.62)||d>2600)return
 const m=camera.projectionMatrix.elements,w=width*m[0]/(2*d),h=height*m[5]/(2*d)
 const span=max(min(w,max(.627,w*camera.aspect/1.46)),h)
 if(span<.054||span>3.3)return
 const {x,y}=target.applyMatrix4(camera.projectionMatrix)
 if(abs(x)>.77||abs(y)>.76)return
 const sharp=clamp(1-abs(Math.log(span/.643))*.51,0,1)
 const grade=sharp*.57+.43*clamp(1-.94*hypot(x,y),0,1)
 return {place,x,y,w,h,d,margin,span,grade}
}

function viewportCoverage(camera,{centre,width,height}){
 const dx=centre.x-camera.position.x,dz=centre.z-camera.position.z,range=hypot(dx,dz)
 if(range===0)return 0
 const halfWidth=width/(2*range),corner=new Vector3()
 let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity
 for(const side of [-1,1])for(const end of [-1,1]){
   corner.set(centre.x-side*dz*halfWidth,centre.y+end*height/2,centre.z+side*dx*halfWidth).project(camera)
   if(abs(corner.z)>1)return 0
   left=min(left,corner.x);right=max(right,corner.x)
   bottom=min(bottom,corner.y);top=max(top,corner.y)
 }
 const fit=(lo,hi)=>max(0,min(1,hi)-max(-1,lo))/max(1e-6,hi-lo)
 return fit(left,right)*fit(bottom,top)
}

export function landmarks(ctx,art){
 const {t}=ctx
 const subjects=(ctx.config.landmarks??[]).map(row=>place(row,ctx.terrain))
 const plateArea=ctx.config.plateArea
 function inspect(camera,profile){
   const eye=camera.position
   const inGallery=plateArea&&within(eye,plateArea)
   if(inGallery){
     const plate=exhibition(camera,art.plates??[],plateArea,t)
     if(plate)return plate
   }
   let best
   for(const p of subjects){
     if(!accepts(p,eye,profile,inGallery,art))continue
     let subject=p
     if(p.narrow&&camera.aspect<p.narrow.aspect){
       subject={...p,width:max(p.narrow.minWidth,p.narrow.scale*camera.aspect)}
     }
     const aperture=p.profileViews[profile]
     const frame=sight(camera,aperture?{...subject,...aperture}:subject)
     if(frame&&(!best||frame.grade>best.frame.grade))best={frame,subject}
   }
   if(!best)return
   const {frame,subject}=best,{place,span,x,y}=frame,offset=hypot(x,y)
   // A viewing aperture suggests where to aim. The subject keeps its real size for scoring.
   const coverage=viewportCoverage(camera,subject)
   const framingIssue=span<.139?'comeCloser':span>1.53?'stepBack':offset>.545?'adjustFrame':null
   const cue=t(framingIssue??(coverage<.94?'fitLandmark':'landmarkReady'))
   return {...frame,coverage,framed:!framingIssue,label:t('landmarkView',{place:place.name,cue})}
 }
 function expose(camera,frame){
   if(!frame?.framed)return
   // Meter a solid part of the subject when its visual effect is translucent.
   const sampleFrame=frame.place.meter?sight(camera,{...frame.place,...frame.place.meter}):frame
   if(!sampleFrame)return
   const sample=meter(ctx['world-depth'],camera,sampleFrame)
   if(sample.obscured||sample.blocked>.74||sample.visible<.036)return
   const {x,y,span,coverage}=frame
   const framing=clamp(1-1.26*hypot(min(abs(x),abs(abs(x)-1/3)),min(abs(y),abs(abs(y)-.29))),0,1)
   const scale=clamp(1-abs(Math.log(span/.671))*.54,0,1)
   const visible=min(1,sample.visible/.28)*(1-.68*sample.blocked)
   // For a translucent landmark, depth in front of the curtain measures
   // how much of the photographed subject is hidden by the foreground.
   const inclusion=coverage*(sampleFrame.place.mode==='curtain'?1-sample.blocked:1)
   const composition=.38+.62*clamp(inclusion/.97,0,1)
   return round((28+framing*26+scale*27+visible*19)*composition)
 }
 return {subjects,inspect,expose}
}
