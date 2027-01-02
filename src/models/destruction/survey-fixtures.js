import {BufferGeometry,CanvasTexture,DoubleSide,Float32BufferAttribute,MeshBasicMaterial,SRGBColorSpace} from 'three'
import {contains,key} from '../../engine/survey/data.js'
import {streetBox,streetRod} from '../../engine/destruction/street-parts.js'
import {cadence,mesh} from '../structures/kit.js'
import {streetFixtureLayer} from './streets.js'

const steel=0x809392,dark=0x435255,paint=0x314b5b
export const railDeck=f=>f.type<=20&&f.h>=2.2

function labels(){
 const entries=[]
 return {
   plate(name,p,w){if(typeof document!=='undefined')entries.push({name,p,w})},
   put(group){
     if(!entries.length)return
     const cols=Math.ceil(Math.sqrt(entries.length*.5)),rows=Math.ceil(entries.length/cols)
     const canvas=document.createElement('canvas')
     canvas.width=cols*256;canvas.height=rows*64
     const ctx=canvas.getContext('2d')
     ctx.fillStyle='#314b5b';ctx.fillRect(0,0,canvas.width,canvas.height)
     ctx.font='bold 35px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
     ctx.fillStyle='#f6f4e7'
     const position=[],uv=[],index=[]
     for(let i=0;i<entries.length;i++){
       const {name,p,w}=entries[i],c=i%cols,r=Math.floor(i/cols)
       ctx.fillText(name,c*256+128,r*64+34,238)
       const u=(c+.008)/cols,v=1-(r+.047)/rows,U=(c+.992)/cols,V=1-(r+.953)/rows
       for(const side of [-1,1]){
         const a=w*.5*side,b=side*.058,n=position.length/3
         position.push(...p(-a,2.301,b),...p(a,2.301,b),...p(a,2.699,b),...p(-a,2.699,b))
         uv.push(u,V,U,V,U,v,u,v)
         index.push(n,n+1,n+2,n,n+2,n+3)
       }
     }
     const g=new BufferGeometry(),map=new CanvasTexture(canvas)
     map.colorSpace=SRGBColorSpace
     const material=new MeshBasicMaterial({map,side:DoubleSide})
     g.setAttribute('position',new Float32BufferAttribute(position,3))
     g.setAttribute('uv',new Float32BufferAttribute(uv,2))
     g.setIndex(index)
     g.addEventListener('dispose',()=>{material.dispose();map.dispose()})
     mesh(group,'Surveyed street names',g,material)
   }
 }
}

function clearSite(data,x,z){
 const y=data.land(x,z)
 if(y<data.water(x,z)+.19)return
 const walls=data.walls.get(key(Math.floor(x/64),Math.floor(z/64)))
 if(walls?.some(f=>!f.platform&&f.bot<2&&contains(f,x,z)))return
 const q=data.road(x,z,22,true)
 if(!q||q.d>q.f.h*.5+.27||q.f.flags&1&&Math.abs(q.y-y)>1.42)return y
}

function frame(x,y,z,u,v){
 const yaw=Math.atan2(v,u)
 const p=(d,h,s=0)=>[x+u*d-v*s,y+h,z+v*d+u*s]
 return {p,yaw}
}

function lamp(layer,x,y,z,u,v){
 if(layer.near&&!layer.near(x,z,8.25))return
 const {p,yaw}=frame(x,y,z,u,v)
 const a=p(0,.016),b=p(0,6.75),c=p(.56,7.36),d=p(1.42,7.53),head=p(1.42,7.51)
 layer.add({kind:'lamp',x,y,z,height:8.25,heel:.14,
   parts:[streetRod(a,b,.079),streetRod(b,c,.05),streetRod(c,d,.044),streetBox(...head,.72,.143,.32,yaw)],
   draw(kit,details,fallen){
     kit.rod(steel,a,b,.092,.049)
     kit.rod(steel,b,c,.056,.046)
     kit.rod(steel,c,d,.046,.041)
     kit.rod(dark,a,p(0,.48),.137,.113)
     kit.box(dark,...head,.72,.143,.32,yaw)
     kit.box(fallen?0x999788:0xf2ead4,...p(1.47,7.425),.56,.039,.269,yaw)
   }
 })
}

function sign(layer,name,x,y,z,u,v){
 if(layer.near&&!layer.near(x,z,3.22))return
 const {p,yaw}=frame(x,y,z,u,v),w=Math.min(3.1,Math.max(1.17,name.length*.122))
 const a=p(0,.016),b=p(0,2.42)
 layer.add({kind:'sign',x,y,z,height:3.22,heel:.09,
   parts:[streetRod(a,b,.055),streetBox(...p(0,2.5),w,.426,.113,yaw)],
   draw(kit,details){
     kit.rod(steel,a,b,.057,.045)
     kit.box(paint,...p(0,2.5),w,.426,.105,yaw)
     details?.plate(name,p,w)
   }
 })
}

function signal(layer,x,y,z,u,v){
 if(layer.near&&!layer.near(x,z,4.05))return
 const {p,yaw}=frame(x,y,z,u,v)
 const a=p(0,.022),b=p(0,3.84),head=p(-.27,3.438)
 layer.add({kind:'signal',x,y,z,height:4.05,heel:.16,
   parts:[streetRod(a,b,.105),streetBox(...head,.431,.965,.27,yaw)],
   draw(kit,details,fallen){
     kit.rod(steel,a,b,.105,.068,8)
     kit.rod(dark,a,p(0,.42),.139,.13,7)
     kit.box(0x272b28,...head,.431,.965,.27,yaw)
     for(let i=0;i<3;i++){
       const h=3.72-i*.277
       kit.rod(i===2&&!fallen?0x4aa278:0x242a27,p(-.27,h,.132),p(-.27,h,.162),.112,.107,12)
       kit.rod(0x222b2a,p(-.27,h+.118,.137),p(-.27,h+.111,.265),.095,.09,7)
     }
   }
 })
}

function rails(layer,data,f){
 const {pts,h}=f
 for(let i=2;i<pts.length;i+=2){
   const x=pts[i-2],z=pts[i-1],dx=pts[i]-x,dz=pts[i+1]-z,len=Math.hypot(dx,dz)
   if(len<.08)continue
   const ux=dx/len,uz=dz/len,count=Math.ceil(len/5.45),width=h*.5
   for(const side of [-1,1]){
     const e=side*(width-.1)
     const anchor=d=>{
       const a=x+d*ux,b=z+d*uz
       return [a-e*uz,data.roadY(f,a,b)+.045,b+e*ux]
     }
     let a=anchor(0)
     for(let j=1;j<=count;j++){
       const b=anchor(j*len/count),[x,y,z]=a.map((p,k)=>(p+b[k])*.5)
       if(layer.near&&!layer.near(x,z,len/count*.5+1)){a=b;continue}
       const top=p=>[p[0],p[1]+.875,p[2]]
       const c=top(a),d=top(b)
       const parts=[streetRod(c,d,.054),streetRod(b,d,.049)]
       layer.add({kind:'rail',x,y,z,height:len/count*.5+1,heel:.075,normal:[-uz,ux],parts,
         draw(kit){kit.rod(steel,c,d,.054);kit.rod(dark,b,d,.049)}})
       a=b
     }
   }
 }
}

export function surveyFixtures(root,data,tile){
 const layer=streetFixtureLayer(root,tile,'Surveyed street fixtures',false,labels)
 surveyStreetFixtures(data,tile,layer)
 layer.finish()
}

export function surveyStreetFixtures(data,tile,layer){
 const names=new Set(),signals=[]
 for(const pt of tile.points){
   if(pt.type!==25)continue
   const q=data.road(pt.x,pt.z,10)
   if(!q||q.f.flags&3||q.f.type>18)continue
   const u=Math.cos(q.yaw),v=Math.sin(q.yaw),side=q.f.h*.5+.69
   for(const s of [-1,1]){
     const x=q.x+s*(u*side+v*3.4),z=q.z+s*(v*side-u*3.4)
     const y=clearSite(data,x,z)
     if(y==null||signals.some(([a,b])=>(x-a)**2+(z-b)**2<9))continue
     signals.push([x,z])
     signal(layer,x,y,z,u*s,v*s)
   }
 }
 for(const f of tile.ways){
   if(f.flags&2)continue
   if(f.flags&1){
     if(railDeck(f))rails(layer,data,f)
     continue
   }
   if(f.type>18||f.h<4)continue
   cadence(f,38,(x,z,u,v,i)=>{
     const s=i%2?1:-1,d=s*(f.h*.5+.74)
     const a=x+u*d,b=z+v*d,y=clearSite(data,a,b)
     if(y==null||signals.some(([x,z])=>(x-a)**2+(z-b)**2<9))return
     lamp(layer,a,y,b,-u*s,-v*s)
     if(!f.name||names.has(f.name))return
     const X=a-v*2.65,Z=b+u*2.65,Y=clearSite(data,X,Z)
     if(Y==null||signals.some(([x,z])=>(x-X)**2+(z-Z)**2<3.24))return
     sign(layer,f.name,X,Y,Z,-v,u)
     names.add(f.name)
   },.39)
 }
}
