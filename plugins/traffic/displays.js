import {t as msg} from './messages.js'
// Passenger equipment. Coordinates here are local to the RHD cabin.
// The screen is a live plan of the same geo features the vehicle follows.
import * as T from 'three'
import {stationOf} from './routes.js'
const {sin,cos,floor,max,min,round,PI}=Math
function monitor(parent,map,x,y,z,w,h,angle=0){
 const material=new T.MeshBasicMaterial({map,toneMapped:false})
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),material)
 mesh.position.set(x,y,z);mesh.rotation.x=angle
 parent.add(mesh)
 return mesh
}
function passengerBoard(parent,map,{x,y,z,w,h,header}){
 const frame=new T.Mesh(new T.BoxGeometry(w+.033,h+.031,.052),
   new T.MeshStandardMaterial({color:0x354147,roughness:.78}))
 frame.position.set(x,y,z-.03)
 parent.add(frame)
 if(header){
   const top=y+h*.5+.012,length=header-top
   const bracket=new T.BoxGeometry(.027,length,.033)
   for(const side of [-1,1]){
     const post=new T.Mesh(bracket,frame.material)
     post.position.set(x+side*w*.35,top+length*.5,z-.032)
     parent.add(post)
   }
 }
 monitor(parent,map,x,y,z,w,h)
}
function display(parent,bus,network,title,platePrefix,upper){
 const sheet=document.createElement('canvas')
 sheet.width=bus?760:576;sheet.height=bus?180:268
 const c=sheet.getContext('2d')
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 if(bus){
   passengerBoard(parent,map,{x:-.632,y:2.228,z:-5.653,w:.65,h:.148})
   passengerBoard(upper,map,{x:-.740,y:3.830,z:-5.811,w:.546,h:.131,header:4.018})
 }else parent.userData.navigation=monitor(parent,map,0,0,0,1,1)
 c.textBaseline='middle';c.lineCap='round';c.lineJoin='round'
 const text=(msg,x,y,w,size,ink='#cde7ef',weight='500')=>{
   c.fillStyle=ink;c.font=weight+' '+size+'px Arial, sans-serif';c.fillText(msg,x,y,w)
 }
 const line=(x1,y1,x2,y2,col,w)=>{
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
 }
 const paint=v=>{
   const road=v.f.name||title
   c.fillStyle='#102026';c.fillRect(0,0,sheet.width,sheet.height)
   if(bus){
     const next=stationOf(v),at=v.atStop&&v.doors>.085,requested=v.ring||v.halt?.leave
     c.fillStyle='#1c4439';c.fillRect(8,10,129,160)
     text(v.service?.line.ref||platePrefix,20,92,105,55,'#d4ffaa','bold')
     const status=requested?'busDisplayStop':at?'busDisplayAt':next?'busDisplayNext':'busDisplayVia'
     text(msg(status,{place:''}).trim(),158,31,580,29,requested?'#ff9e7b':'#fdd477','bold')
     text(next||road,158,86,580,54,'#f5f7ea','bold')
     line(158,121,738,121,'#426263',2)
     text(msg('busDisplayTo',{place:v.service?.line.display||road}),158,149,580,28,'#c9e7db')
   }else{
     const {x,z}=v.p
     const xy=(u,w)=>{
       const dx=u-x,dz=w-z
       return [192+(v.rx*dx+v.rz*dz)*2.19,179-(v.fx*dx+v.fz*dz)*2.19]
     }
     c.save();c.beginPath();c.rect(0,0,394,sheet.height);c.clip()
     c.fillStyle='#1d3337';c.fillRect(0,0,394,sheet.height)
     const set=new Set()
     for(let i=floor((x-129)/64);i<=floor((x+129)/64);i++)
     for(let j=floor((z-129)/64);j<=floor((z+129)/64);j++){
       for(const f of network.waysInCell(i,j)){
         if(set.has(f)||f.type>19)continue
         const pts=f.pts
         set.add(f)
         for(let a=2;a<pts.length;a+=2){
           const A=xy(pts[a-2],pts[a-1]),B=xy(pts[a],pts[a+1])
           if(min(A[0],B[0])>415||max(A[0],B[0])< -18||min(A[1],B[1])>285||max(A[1],B[1])< -18)continue
           line(...A,...B,f.type<=17?'#47646c':'#395256',max(4,min(19,f.h*1.29)))
         }
       }
     }
     c.strokeStyle='#62cec3';c.lineWidth=9;c.beginPath()
     for(let i=max(0,v.cursor-2);i<v.path.length;i++){
       const a=v.path[i]
       c.lineTo(...xy(a.x,a.z))
     }
     c.stroke()
     c.fillStyle='#90d3e0';c.beginPath();c.arc(192,179,22,0,PI*2);c.fill()
     c.fillStyle='#ecf6f7';c.beginPath();c.moveTo(192,162);c.lineTo(179,193);c.lineTo(192,188);c.lineTo(205,193);c.fill()
     c.fillStyle='#142829';c.fillRect(13,13,360,51)
     text(road,25,39,334,24,'#e3e8df','bold')
     c.restore()
     line(397,0,397,268,'#46605e',2)
     text(msg('taxiMeter'),432,34,115,21,'#9fbbb8','bold')
     text(String(round(v.speed*3.6)).padStart(2,'0'),429,105,127,81,'#eff5f0','bold')
     text('km/h',460,165,82,22,'#b3d6d6')
     line(418,198,556,198,'#3e5a5c',2)
     text(v.halt?.leave?msg('taxiStopping'):msg('taxiOccupied'),430,233,113,22,v.halt?.leave?'#ffa779':'#7befbd','bold')
   }
   map.needsUpdate=true
 }
 return {paint,dispose:()=>map.dispose()}
}

export function passengerMedia(bus,taxi,upper,network,title,platePrefix){
 const board=display(bus,true,network,title,platePrefix,upper),lcd=display(taxi,false,network,title,platePrefix)
 const nav=taxi.userData.navigation
 const dial=document.createElement('canvas')
 dial.width=320;dial.height=128
 const d=dial.getContext('2d'),texture=new T.CanvasTexture(dial)
 texture.colorSpace=T.SRGBColorSpace
 const cluster=monitor(taxi,texture,0,0,0,1,1)
 function place(m,[x,y,z,w,h,angle]){
    m.position.set(x,y+.033*sin(angle),z+.033*cos(angle))
    m.scale.set(w,h,1);m.rotation.x=-angle
 }
 function panel(v){
    const q=v.model,m=q.displays
    place(nav,m.at(-1))
    cluster.visible=m.length>1
    if(cluster.visible){
      place(cluster,m[0])
      d.fillStyle='#102027';d.fillRect(0,0,320,128)
      d.font='bold 77px Arial';d.textAlign='center';d.fillStyle='#f0f5f4';d.fillText(String(round(v.speed*3.6)),160,87)
      d.fillStyle='#b7cacb';d.font='21px Arial';d.fillText('km/h',160,114)
      d.font='bold 26px Arial';d.fillStyle='#7ae5ad';d.fillText(v.brake?'P':'D',274,109)
      for(const a of [54,266]){
        d.beginPath();d.arc(a,57,39,.829*PI,2.174*PI)
        d.lineWidth=9;d.strokeStyle='#385261';d.stroke()
        d.beginPath();d.arc(a,57,39,.829*PI,(a===54?1.759:1.102+v.speed*.043)*PI)
        d.strokeStyle=a===54?'#55d4a1':'#76b1ed';d.stroke()
      }
      texture.needsUpdate=true
    }
 }
 const view=new T.PerspectiveCamera(23.7,3.34,.18,253)
 let refreshed=-1,displayed=-1,rear,last,v,cabin,time,quality
 function draw(vehicle,clock,detail,interior){
   v=vehicle;cabin=interior;time=clock;quality=detail
   if(!v)return
   if(last!==v){displayed=refreshed=-1;last=v}
   const busRide=v.kind==='bus'
   if(displayed<time){
      displayed=time+(busRide?.39:.144)
      ;(busRide?board:lcd).paint(v)
      if(!busRide)panel(v)
   }
   const live=taxi.userData.livery
   live.cabReflect.value=quality&&rear?1:0
 }
 function mirror(frame){
   if(!v||v.upper||!quality||refreshed>time)return
   if(!rear){
     rear=new T.WebGLRenderTarget(384,116,{depthBuffer:true})
     rear.texture.repeat.x=-1;rear.texture.offset.x=1
     monitor(bus,rear.texture,.779,2.144,-5.336,.282,.083)
     taxi.userData.livery.cabRear.value=rear.texture
   }
   refreshed=time+.092
   // Don't render the cab itself into the view from its rear window.
   cabin.visible=false
   view.position.set(0,v.kind==='bus'?2.294:v.model.eye[1],v.length*.41)
   view.position.applyQuaternion(cabin.quaternion).add(v.p)
   view.rotation.set(-v.pitch-.048,-v.yaw+PI,-v.roll,'YXZ')
   view.updateMatrixWorld(true)
   try{frame.world(view,rear)}
   finally{cabin.visible=true}
 }
 return {draw,mirror,dispose(){rear?.dispose();texture.dispose();board.dispose();lcd.dispose()}}
}

export function busConsole(k){
 const blue=0x17384d,rail=0xe8bd45,black=0x1d2428,chrome=0x939e9b
 k.box(black,0,2.406,-5.785,2.423,.475,.173)
 k.rod(black,[.768,2.38,-5.534],[.783,2.147,-5.359],.019,.014,6)
 k.box(0x171d20,.783,2.147,-5.367,.323,.127,.043)
 k.box(0x425563,.783,2.147,-5.342,.29,.092,.007)
 for(const s of [-1,1]){
    const x=s*1.106
    k.rod(rail,[x,.393,-4.946],[x,2.591,-4.946],.032,.029,8)
    k.rod(chrome,[x,.997,-4.946],[x,1.067,-4.946],.039,.037,8)
    k.rod(rail,[x,1.087,-4.946],[x,1.087,-5.428],.025,.025,7)
    k.box(black,s*1.175,1.189,-4.945,.092,2.309,.064)
 }
 k.box(black,-1.09,1.415,-4.907,.099,.179,.071)
 k.box(0xd94330,-1.09,1.433,-4.863,.083,.097,.032)
 k.box(0xede1b9,-1.09,1.444,-4.842,.059,.013,.008)
 // Transit reader, stanchion and safety handrail return.
 k.rod(rail,[.042,.641,-4.802],[.042,1.514,-4.802],.029,.029,7)
 k.box(blue,.037,1.344,-4.804,.219,.29,.139)
 k.box(0x171b1c,.037,1.382,-4.731,.183,.154,.016)
 k.box(0x86cfb4,.037,1.383,-4.716,.166,.096,.016)
 k.box(0x569278,.037,1.369,-4.707,.124,.018,.007)
 k.box(0x97aaaf,.037,1.247,-4.725,.132,.032,.033)
 k.box(0xd3bf79,.037,1.237,-4.702,.099,.021,.018)
 k.box(chrome,0,1.125,-5.143,2.291,.027,.059)
 k.box(0x243137,0,1.183,-5.211,2.293,.116,.191)
 k.box(0x5e6b6e,0,1.243,-5.359,2.282,.026,.476)
 for(let j=0;j<6;j++)k.box(0x182329,-.483,1.261,-5.536+j*.024,.916,.012,.011)
 k.box(black,0,1.259,-5.582,2.159,.012,.027)
 k.rod(chrome,[-1.049,1.082,-4.999],[.037,1.082,-4.999],.025,.026,8)
}
