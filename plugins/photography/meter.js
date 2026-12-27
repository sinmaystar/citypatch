const {hypot,max,min}=Math

function curtain(camera,frame){
 const eye=camera.position,centre=frame.place.centre
 const x=centre.x-eye.x,z=centre.z-eye.z,range=hypot(x,z)
 if(range<=frame.margin)return
 const v=camera.matrixWorld.elements,m=camera.projectionMatrix.elements
 return {
   x:(x*v[0]+z*v[2])/range/m[0],y:(x*v[4]+z*v[6])/range/m[5],
   forward:-(x*v[8]+z*v[10])/range,near:range-frame.margin
 }
}

// Distances are along the optical axis. A transparent curtain may write
// depth or show the background. Count blockers in front of its near side.
export function meter(depth,camera,frame){
 const {x,y,w,h,d,margin,place}=frame
 const crop={x:.5+.5*x,y:.5+.5*y,width:min(.8,w*.71),height:min(.85,h*.79)}
 const {columns,rows,distances}=depth.sample(crop)
 const sheet=place.mode==='curtain'?curtain(camera,frame):undefined
 const near=max(.01,d-margin),far=d+margin
 // A near rail can bisect a distant subject even when its edges and
 // the skyline are visible. Check the central third separately.
 const foreground=min(14,near*.22)
 let hits=0,walls=0,count=0,close=0,centre=0,crossing=0
 for(let row=0;row<rows;row++){
   const v=crop.y+((row+.5)/rows-.5)*crop.height
   for(let col=0;col<columns;col++){
     const distance=distances[row*columns+col]
     if(!Number.isFinite(distance))continue
     if(!sheet){
       const rail=distance<foreground
       if(rail)close++
       if(Math.abs((row+.5)/rows-.5)<=1/6&&Math.abs((col+.5)/columns-.5)<=1/6){
         centre++
         if(rail)crossing++
       }
     }
     if(sheet){
       const u=crop.x+((col+.5)/columns-.5)*crop.width
       if(distance*((2*u-1)*sheet.x+(2*v-1)*sheet.y+sheet.forward)>=sheet.near)hits++
       else walls++
     }else if(distance<=near)walls++
     else if(distance<=far)hits++
     count++
   }
 }
 return {visible:hits/max(count,1),blocked:walls/max(count,1),
   obscured:close/max(count,1)>=.4||crossing/max(centre,1)>=.6}
}
