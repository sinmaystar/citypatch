import {t as msg} from './messages.js'
import * as T from 'three'
import {DOORS,color} from './network.js'
import {heading} from './wayfinding.js'
const {PI,sin,cos,min,max,abs}=Math
const pattern=service=>service.route.id+(service.loop?'-loop':'')
function atlas(services){
 const patterns=services.filter(s=>s.dir>0)
 const page=document.createElement('canvas')
 const height=patterns.length*556+361,dest=patterns.length*453+12
 page.width=2048;page.height=patterns.length>3?4096:2048
 const ctx=page.getContext('2d')
 ctx.scale(1,page.height/height)
 const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const type=(x,y,size,width,text,style='#17282d',bold=600)=>{
   ctx.fillStyle=style;ctx.font=bold+' '+size+'px "Helvetica Neue",Arial,"PingFang SC",sans-serif'
   ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(text,x,y,width)
 }
 const rows={}
 for(const [i,service] of patterns.entries()){
   const line=service.route,key=pattern(service)
   const y=i*453+6
   const c=color(line)
   fill(0,y,2048,445,'#f4f4e7');fill(0,y,2048,8,c)
   type(25,y+62,61,1969,service.loop?msg('allLoop',{direction:line.name}):line.name)
   fill(40,y+171,1965,19,c)
   for(const [j,q] of service.stops.entries()){
     const x=41+j*1963/(service.stops.length-1)
     ctx.fillStyle=q.other?'#ffe693':'#fcfbee'
     ctx.strokeStyle=c;ctx.lineWidth=5
     ctx.beginPath();ctx.arc(x,y+180,q.other?18:11,0,PI*2);ctx.fill();ctx.stroke()
     ctx.save();ctx.translate(x+5,y+218);ctx.rotate(PI*.5)
     type(0,0,23,188,q.zh,'#243c3e',650)
     ctx.restore()
     type(x-24,y+139,17,50,q.code,c)
   }
   rows[key]=[8,y+9,2032,420]
   const reverse=service.loop?line.loopNegative:line.negative
   for(const [j,direction] of [service,reverse].entries()){
     const x=4+j*1024,Y=dest+i*103
     fill(x,Y,1016,98,'#081012')
     ctx.font='600 94px "Helvetica Neue",Arial,sans-serif'
     const destination=(direction.loop?heading(direction,direction.first):direction.last.zh).toUpperCase()
     const left=508-Math.min(889,ctx.measureText(destination).width)*.5
     type(x+left,Y+52,94,889,destination,'#f8ba4c',600)
     for(let a=x;a<x+1009;a+=4)fill(a,Y,1,98,'#11151728')
     rows[key+j]=[x+5,Y+3,1006,92]
   }
 }
 for(const [j,name] of [msg('prioritySeat'),msg('mindTheGap')].entries()){
   const x=4+j*1024,y=dest+patterns.length*103
   fill(x,y,1016,349,j?'#963129':'#006e69')
   ctx.fillStyle='#fcf6e6';ctx.beginPath();ctx.arc(x+149,y+171,114,0,2*PI);ctx.fill()
   if(j){
     type(x+119,y+186,187,70,'!','#942922',750)
   }else{
     ctx.fillStyle='#12685e';ctx.beginPath();ctx.arc(x+129,y+109,25,0,PI*2);ctx.fill()
     fill(x+93,y+136,66,77,'#12685e');fill(x+103,y+189,104,24,'#12685e');fill(x+184,y+198,23,61,'#12685e')
     fill(x+77,y+147,10,87,'#12685e');fill(x+84,y+219,86,15,'#12685e')
   }
   type(x+298,y+124,99,654,name,'#faf9e8',750)
   type(x+304,y+237,65,651,msg(j?'gapDetail':'seatDetail'),'#f8f4df',450)
   rows[j?'gap':'seat']=[x+7,y+8,1001,336]
 }
 const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const mat=new T.MeshBasicMaterial({map,side:T.FrontSide})
 function patch(name,w,h,n){
   const [x,y,W,H]=rows[name]
   const plane=new T.PlaneGeometry(w,h)
   const uv=plane.getAttribute('uv')
   for(let j=0;j<uv.count;j++)uv.setXY(j,(x+W*uv.getX(j))/2048,1-(y+H*(1-uv.getY(j)))/height)
   const m=new T.InstancedMesh(plane,mat,n)
   m.count=0;m.visible=false;m.frustumCulled=false;m.layers.enable(5)
   m.name='MRT • '+name+' route sign'
   return m
 }
 return patch
}
export function vehicleSigns(root,rails,pose){
 let patch
 const M=new T.Object3D()
 function place(model,trans,x,y,z,j,pitch=0){
   if(model.count>=model.instanceMatrix.count)return
   M.position.set(x,y,z)
   M.rotation.set(pitch,j,0,'YXZ')
   M.updateMatrix();M.matrix.premultiply(trans)
   model.setMatrixAt(model.count++,M.matrix)
 }
 const signs=new Map()
 function label(name,w,h,n){
   let m=signs.get(name)
   if(!m){
     if(!patch)patch=atlas(rails.services)
     m=patch(name,w,h,n);signs.set(name,m);root.add(m)
   }
   return m
 }
 return {
   begin(){for(const m of signs.values())m.count=0},
   update(v,f,d,primary){
     const key=pattern(v.service),m=pose(f)
     if(d<126&&f.index===0)place(label(key+(v.dir>0?0:1),.895,.123,8),m,0,2.021,-11.611,PI)
     if(d>33||!primary&&d>15)return
     for(const s of [-1,1]){
       for(const z of [-5.678,0,5.678]){
         place(label(key,1.29,.198,52),m,s*1.405,1.992,z,-s*PI*.5)
         if(z)place(label('seat',.426,.142,58),m,s*1.549,1.288,z+s*1.229,-s*PI*.5)
       }
       for(const z of DOORS){
         // Fixed upper door panel remains legible while leaves slide.
         const offset=(v.doorSide===s?v.doors:0)*.769
         for(const j of [-1,1])place(label('gap',.337,.096,144),m,s*(1.479+min(.047,offset*1.3)),1.803,z+j*(.372+offset),-s*PI*.5)
       }
     }
   },
   commit(){for(const m of signs.values()){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=true}}
 }
}
export function riderShadows(root){
 const plane=new T.PlaneGeometry(2,2)
 plane.rotateX(-PI/2)
 const mat=new T.MeshBasicMaterial({color:0x1c2323,depthWrite:false,transparent:true,opacity:.548})
 mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 edgeUV;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     edgeUV=position.xz;`)
   s.fragmentShader='varying vec2 edgeUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      diffuseColor.a*=1.-smoothstep(.04,1.,dot(edgeUV,edgeUV));
      #include <opaque_fragment>`)
 }
 const mesh=new T.InstancedMesh(plane,mat,134)
 mesh.name='MRT • contact shade';mesh.frustumCulled=false;mesh.layers.enable(5)
 root.add(mesh)
 const M=new T.Object3D()
 return crowd=>{
   mesh.count=0
   for(const seat of crowd??[]){
     if(seat.role!=='seated'&&seat.role!=='commuter'||mesh.count>=134)continue
     const s=seat.role==='seated',d=s?.484:.033
     M.position.set(seat.x+sin(seat.yaw)*d,seat.y+.016+d*sin(seat.pitch||0),seat.z-cos(seat.yaw)*d)
     M.rotation.set(seat.pitch||0,-seat.yaw,seat.bank||0,'YXZ')
     M.scale.set(s?.395:.398,1,s?.441:.337)
     M.updateMatrix();mesh.setMatrixAt(mesh.count++,M.matrix)
   }
   mesh.visible=mesh.count>0
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
 }
}

