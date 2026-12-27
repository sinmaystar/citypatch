// Mute swans at Tanglin. The layered primaries, breast, head, neck and
// wake are independent meshes. No pre-rendered cut-outs or image warping.
import * as T from 'three'
import {waterline} from '../../streets/swan-water.js'
import {tau,CityKit} from '../../streets/kit.js'
const {max,min,sin,cos,abs,hypot,atan2,PI}=Math
const ivory=0xf8f7f2,black=0x171c1c
const plumage=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
const down=new T.MeshLambertMaterial({side:T.DoubleSide,color:0xf8f7f4})
function loft(k,rows,c,n=14,side=1){
 let last
 const src=rows.map(([x,y,r,h=r,z=0])=>[x,y,r,h,z])
 // Interpolate cross-section radii as well as centrelines. A single coarse
 // loft makes a faceted breast and a flat cap over the eye.
 const dense=[]
 for(let i=0;i<src.length-1;i++){
    const a=src[max(0,i-1)],b=src[i],d=src[i+1],e=src[min(i+2,src.length-1)]
    for(const t of [0,.333333,.666666]){
       const pt=b.map((v,j)=>v+.5*t*((d[j]-a[j])+t*(2*a[j]-5*v+4*d[j]-e[j]+t*(-a[j]+3*v-3*d[j]+e[j]))))
       dense.push(pt)
    }
 }
 dense.push(src.at(-1))
 for(const [x,y,r,h,z] of dense){
   const line=[]
   for(let j=0;j<=n;j++){
      const a=j*tau/n,t=sin(a),q=cos(a)
      line.push([x,y+h*q,side*(z+r*t)])
      if(j&&last){
        const f=typeof c==='function'?c(x,j):c
        if(side>0)k.face(f,last[j-1],last[j],line[j],line[j-1],.857+.142*q)
        else k.face(f,last[j],last[j-1],line[j-1],line[j],.857+.142*q)
      }
   }
   last=line
 }
 return dense
}
function featherNormals(obj){
 const {normal,position}=obj.geometry.attributes,m=new Map(),all=[]
 for(let i=0;i<position.count;i++){
    const x=Math.round(position.getX(i)*50000),y=Math.round(position.getY(i)*50000),z=Math.round(position.getZ(i)*50000)
    const hash=x+y*131072+z*17179869184
    let n=m.get(hash)
    if(!n)m.set(hash,n=new T.Vector3())
    n.x+=normal.getX(i);n.y+=normal.getY(i);n.z+=normal.getZ(i)
    all.push(n)
 }
 for(const n of m.values())n.normalize()
 for(let i=0;i<all.length;i++)normal.setXYZ(i,all[i].x,all[i].y,all[i].z)
}
function breast(){
 const k=new CityKit()
 loft(k,[[-.822,.177,.001,.004],[-.621,.129,.095,.094],[-.458,.079,.167,.133],[-.274,.048,.218,.182],[-.056,.043,.227,.204],[.165,.052,.202,.176],[.283,.065,.164,.162],[.348,.064,.119,.121],[.379,.066,.089,.086],[.396,.064,.056,.042],[.399,.063,.009,.014]],ivory,20)
 // Folded flight feathers overlap and reveal a strip of the vanes below.
 for(const side of [-1,1]){
   const profile=loft(k,[[-.702,.277,.009,.003,.093],[-.536,.206,.093,.098,.113],[-.339,.159,.118,.125,.133],[-.167,.138,.081,.115,.159],[.029,.121,.061,.097,.162],[.148,.106,.018,.068,.148],[.179,.097,.003,.014,.147]],ivory,20,side)
   const point=(x,angle,lift)=>{
      let j=1
      while(profile[j][0]<x&&j<profile.length-1)j++
      const a=profile[j-1],b=profile[j]
      const t=(x-a[0])/(b[0]-a[0]),at=i=>a[i]+(b[i]-a[i])*t
      return [x,at(1)+cos(angle)*(at(3)+lift),side*(at(4)+sin(angle)*(at(2)+lift))]
   }
   // The primary and covert feathers follow the camber of the folded wing.
   // A shared ridge and overlapping vanes break the highlight into filaments.
   for(let layer=0;layer<3;layer++){
     const n=[13,16,14][layer],len=[-.684,-.461,-.208][layer]
     for(let i=0;i<n;i++){
       const t=i/(n-1)
       const a=-.365+2.846*t
       const b=a*.833+.083+.069*sin(t*6.73)
       const root=[-.157,.043,.126][layer]+.012*cos(i*7.18)
       const tip=len+.133*t*t+.026*sin(i*5.181)
       let prev
       for(let j=0;j<=10;j++){
          const v=j/10,x=root+(tip-root)*v
          const ang=a+(b-a)*v+.036*sin(v*PI)
          const w=(.041+.123*sin(PI*(v*.82+.143)))*(1.-v**12)
          const arch=.005+layer*.0074+.0027*sin(PI*v)+.003*i/n
          const row=[point(x,ang-w,arch-.0028),point(x,ang,arch),point(x,ang+w,arch-.001)]
          if(prev){
             for(let r=0;r<2;r++){
                const color=r===0?0xecece7:0xfcfbf5
                const tone=.922+.074*cos(ang)
                if(side===1)k.face(color,prev[r],row[r],row[r+1],prev[r+1],tone)
                else k.face(color,prev[r+1],row[r+1],row[r],prev[r],tone)
             }
          }
          prev=row
       }
     }
   }
 }
 return k
}
function face(){
 const k=new CityKit()
 loft(k,[[-.091,.005,.014],[-.076,.021,.05,.051],[-.037,.025,.067,.066],[.014,.022,.068,.061],[.049,.014,.053,.056],[.076,.004,.037,.033],[.087,-.003,.029,.022]],ivory)
 loft(k,[[.051,.011,.037,.03],[.084,.007,.035,.028],[.11,-.007,.031,.017],[.173,-.014,.026,.012],[.186,-.018,.012,.005]],x=>x<.105?black:0xe76e28)
 loft(k,[[.024,.039,.012],[.058,.052,.031,.033],[.089,.06,.023,.019],[.109,.025,.005]],black,9)
 loft(k,[[.161,-.019,.012],[.183,-.018,.012,.009],[.187,-.017,.004]],0x333332,8)
 for(const side of [-1,1]){
   const z=.058*side
   k.face(black,[.012,.024,z],[.032,.046,z],[.084,.012,.039*side],[.073,-.014,.041*side])
   loft(k,[[.015,.032,.003,.003,.063],[.024,.033,.009,.009,.065],[.034,.032,.003,.003,.062]],0x241f19,8,side)
   k.rod(black,[.112,.005,.031*side],[.131,-.001,.028*side],.005,.001,5)
 }
 return k
}
const N=29,M=16
// When the bill reaches the water the neck extends. A spline through moving
// cervical anchors preserves the natural S profile between feeding phases.
function neck(g){
 const geo=new T.BufferGeometry(),v=new Float32Array((N+1)*M*3),ix=[]
 for(let i=1;i<=N;i++)for(let j=0;j<M;j++){
    const a=(i-1)*M+j,b=(i-1)*M+(j+1)%M
    ix.push(a,b,b+M,a,b+M,a+M)
 }
 geo.setIndex(ix)
 const attr=new T.BufferAttribute(v,3);attr.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',attr)
 geo.boundingSphere=new T.Sphere(new T.Vector3(.571,.412,0),.812)
 const mesh=new T.Mesh(geo,down)
 mesh.castShadow=true
 g.add(mesh)
 const curve=new T.CatmullRomCurve3(Array.from({length:7},()=>new T.Vector3()))
 const pt=new T.Vector3(),dir=new T.Vector3(),cross=new T.Vector3(),other=new T.Vector3(),up=new T.Vector3(0,0,1),cache=[]
 function deform(look,tuck){
    const t=tuck
    const m=curve.points
    m[0].set(.138,.037,.013*look)
    m[1].set(.237,.159-.039*t,0)
    m[2].set(.259+.171*t,.312-.091*t,.033*look)
    m[3].set(.23+.398*t,.492-.249*t,.058*look)
    m[4].set(.298+.452*t,.634-.423*t,.087*look)
    m[5].set(.399+.419*t,.696-.578*t,.125*look)
    m[6].set(.468+.362*t,.692-.635*t,.166*look)
    let k=0
    for(let i=0;i<=N;i++){
       const f=i/N,h=.04+.123*(1-f)**4.12+.006*f*f
       curve.getPoint(f,pt)
       const v=cache[i]??=new T.Vector3()
       v.copy(pt)
       if(i<N)curve.getPoint((i+1)/N,dir)
       else dir.copy(pt).add(pt).sub(cache[i-1])
       dir.sub(i?cache[i-1]:pt).normalize()
       cross.crossVectors(dir,up).normalize()
       other.crossVectors(dir,cross).normalize()
       for(let j=0;j<M;j++){
          const a=h*cos(tau*j/M),b=h*sin(tau*j/M)
          vset(pt.x+cross.x*a+other.x*b,pt.y+cross.y*a+other.y*b,pt.z+cross.z*a+other.z*b)
       }
    }
    function vset(a,b,c){v[k++]=a;v[k++]=b;v[k++]=c}
    attr.needsUpdate=true
    geo.computeVertexNormals()
    return m[6]
 }
 return deform
}
export function muteSwan(t,i,target={}){
  const a=.06172*t-.493*i-.029,r=5.741+.936*i
  const x=-7304.65+r*cos(a),z=-3574.739+8.241*sin(a)-.613*i
  const yaw=-atan2(8.241*cos(a),-r*sin(a))
  const v=t*(.444+i*.031)+i*3.044
  const q=max(0,min(1,(cos(v-1.676)-.806)/.174))
  const tuck=q*q*(3-2*q)
  return Object.assign(target,{x,z,yaw,tuck,look:.499*sin(v)+.201*sin(1.79*v)})
}
function swimmer(sg,root,i){
 const body=new T.Group(),head=new T.Group()
 const group=new T.Group()
 group.name='Tanglin • mute swan '+i
 root.add(group);group.add(body,head)
 featherNormals(breast().put(body,'Folded wings',true,plumage))
 featherNormals(face().put(head,'Mask and orange bill',true,plumage))
 const deform=neck(group)
 const ripple=waterline(sg,group)
 const state={}
 let stamp=-1
 const update=(eye,t)=>{
    if(!group.visible&&stamp===t)return
    muteSwan(t,i,state)
    const {x,z,yaw,tuck,look}=state
    group.visible=(eye.x-x)**2+(eye.z-z)**2+(max(0,eye.y-2))**2<96**2
    if(!group.visible)return
    const surf=sg.wave?sg.wave(x,z,t):0
    group.position.set(x,surf+.002,z)
    group.rotation.y=yaw
    const ahead=sg.wave?sg.wave(x+.323*cos(yaw),z-.323*sin(yaw),t):0
    body.rotation.z=.022*sin(1.8*t+i)-.044*tuck+min(.056,max(-.056,(ahead-surf)*.319))
    body.rotation.x=.018*cos(2.67*t+i)
    head.rotation.y=-look*.913
    head.rotation.z=-.141-.956*tuck-.061*cos(t+i)
    if(stamp!==t)head.position.copy(deform(look,tuck))
    ripple(t,head,tuck)
    stamp=t
 }
 return update
}
export function flotilla(sg,root){
 if(!root)return ()=>{}
 const g=new T.Group()
 root.add(g);g.visible=false
 let pair
 return (p,t)=>{
    g.visible=abs(p.x+7304)<107&&abs(p.z+3574)<107&&p.y<104
    if(!g.visible)return
    if(!pair)pair=[swimmer(sg,g,0),swimmer(sg,g,1)]
    for(const b of pair)b(p,t)
 }
}
