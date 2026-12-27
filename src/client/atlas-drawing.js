const {abs,max,hypot}=Math
const aqua='#68e9d0',gold='#ffe09b',ink='#071e2a'

export function drawRouteTrace(c,g,x,z,scale,mini=false){
 const q=g.waypoint
 if(!q)return
 c.lineJoin='round';c.lineCap='round'
 const route=g.guidance.path
 let px=(g.p.x-x)*scale,py=(g.p.z-z)*scale
 function line(style,dash=[]){
   c.setLineDash(dash)
   c.strokeStyle=ink;c.lineWidth=mini?4.4:6;c.stroke()
   c.strokeStyle=style;c.lineWidth=mini?2.5:3.6;c.stroke()
 }
 function bearing(s,t){
   if(hypot(s-px,t-py)<1.7)return
   c.beginPath();c.moveTo(px,py);c.lineTo(s,t);line(gold,[1.1,5])
   px=s;py=t
 }
 function leg(path){
   const {pts,kinds,foot,cursor}=path
   if(!pts.length)return
   const i0=cursor?.i??2
   bearing(((cursor?.x??pts[0])-x)*scale,((cursor?.z??pts[1])-z)*scale)
   const dashed=foot?[5,4]:[]
   let open=false
   for(let i=i0;i<pts.length;i+=2){
     const sx=(pts[i]-x)*scale,sy=(pts[i+1]-z)*scale
     if(kinds?.[i/2]===0){
        if(open)line(foot?gold:aqua,dashed)
        open=false;bearing(sx,sy);continue
     }
     if(!open){c.beginPath();c.moveTo(px,py);open=true}
     c.lineTo(sx,sy);px=sx;py=sy
   }
   if(open)line(foot?gold:aqua,dashed)
 }
 if(route){
   if(route.part==='entry'&&route.entry)leg(route.entry)
   if(route.part!=='exit')leg(route)
   if(route.exit)leg(route.exit)
 }
 bearing((q.x-x)*scale,(q.z-z)*scale)
 c.setLineDash([])
}
export function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,6.284);c.fill()
}

export function drawAtlasFootprints(c,layers,{x,z,scale,w,h}){
  for(const {footprints=[]} of layers)for(const shape of footprints){
    const {x:px,z:pz,width,length,tint,yaw=0}=shape
    const u=(px-x)*scale,v=(pz-z)*scale,pad=max(width,length)*scale
    if(abs(u)>(w+pad)/2||abs(v)>(h+pad)/2)continue
    c.save();c.translate(u,v);c.rotate(yaw)
    c.fillStyle=tint
    c.fillRect(-width*scale/2,-length*scale/2,width*scale,length*scale)
    c.restore()
  }
}

export function drawAtlasMarkers(c,layers,{x,z,scale,w,h}){
  for(const {markers=[]} of layers)for(const marker of markers){
    const {x:px,z:pz,color,radius,outline}=marker
    const u=(px-x)*scale,v=(pz-z)*scale
    if(abs(u)>w/2||abs(v)>h/2)continue
    if(outline)dot(c,u,v,radius+1.5,outline)
    dot(c,u,v,radius,color)
  }
}

export function drawAtlasRoute(c,game,planner,view){
  const layer=planner.active
  if(!layer?.draw){drawRouteTrace(c,game,view.x,view.z,view.scale);return}
  c.save()
  try{layer.draw(c,{...view,route:planner.journey})}finally{c.restore()}
}
