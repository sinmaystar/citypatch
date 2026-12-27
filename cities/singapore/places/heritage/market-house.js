import * as T from 'three'
import body from '../../art/sg-heritage/pagoda.gz'
import {counterShade} from './market-contact.js'
import {veranda} from './market-verandah.js'
import {retail,tumbler} from './market-retail.js'
import {painted,gable} from './market-print.js'
import {M,glassSides} from './market-plan.js'
import {Fit,teak,cane,brass,clearPanel,finishShop,inlay,porch,bronze} from './market-work.js'
import {weatherUniforms} from '../../render/weather.js'
const {min,max,abs,hypot,cos,sin}=Math
const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t))
function galleries(shop,sg){
 const {room,material}=shop
 const k=new Fit(),pane=new Fit(),glass=clearPanel(sg)
 k.box(porch,10.212,-.097,7.422,20.484,.177,14.95)
 k.box(inlay,10.233,-.061,7.173,20.412,.129,10.94)
 k.box(porch,-1.707,-.149,7.392,3.449,.234,15.59)
 k.box(porch,-4.923,-.142,7.557,3.052,.219,15.961)
 // Five-foot way steps, tread nosings and threshold drainage.
 for(const [x,z,w,a] of [[10.222,-.051,20.557,0],[-3.376,7.382,15.378,Math.PI/2]]){
   const h=a?-.025:-.001
   k.box(cane,x,h-.091,z,w,.194,.071,a)
   const p=d=>[x+sin(a)*d,z-cos(a)*d]
   const [X,Z]=p(.147)
   k.box(0x433d32,X,h+.014,Z,w,.027,.132,a)
   for(const s of [-.071,.071]){
      const [x1,z1]=p(.147+s)
      k.box(bronze,x1,h+.023,z1,w,.022,.019,a)
   }
   for(let j=.08;j<w;j+=.097){
      k.box(0x736d60,X+cos(a)*(j-w/2),h+.03,Z+sin(a)*(j-w/2),.038,.014,.131,a)
   }
 }
 for(const {x,z,a,p,doors} of glassSides){
   const at=(u,h,d=0)=>[x+cos(a)*u-sin(a)*d,h,z+sin(a)*u+cos(a)*d]
   for(let i=0;i<p.length-1;i++){
      const u=p[i],U=p[i+1],c=(u+U)*.5,L=U-u
      pane.face(0x93a095,at(u,2.847),at(U,2.847),at(U,3.372),at(u,3.372))
      if(doors.includes(i)){
         // A flush terrazzo sill with two narrow door tracks. The exposed
         // stone and adjoining passage are level across the usable opening.
         k.box(0x776e5c,...at(c,.012,-.096),L,.021,.253,a)
         k.box(0xb9a688,...at(c,.023,-.123),L-.016,.006,.166,a)
         for(const d of [-.196,-.171,-.157,-.016]){
            k.box(d===-.196?bronze:0x604f3f,...at(c,.026,d),L-.016,.005,.008,a)
         }
         for(let j=.026;j<L-.025;j+=.056){
            const x=u+j
            k.box(0xd0c0a5,...at(x,.027,-.178),.03,.004,.007,a)
         }
         k.box(teak,...at(c,2.697,-.124),L+.181,.181,.183,a)
         shop.doors.push({x,z,a,c,L,open:0,at})
         continue
      }
      pane.face(0x7a948f,at(u,.405),at(U,.405),at(U,2.814),at(u,2.814))
      k.box(teak,...at(c,.214),L,.427,.102,a)
      k.box(cane,...at(c,.417),L,.073,.143,a)
      k.box(teak,...at(c,2.416),L,.063,.097,a)
      k.box(brass,...at(c,.192,-.059),L-.094,.026,.012,a)
      if(a||i===0)k.box(teak,...at(c,1.402),.031,2.018,.088,a)
   }
 }
 shop.clear=glass
 k.build(room,material,'Pagoda House • patterned five-foot way',true)
 pane.build(room,glass,'Pagoda House • ventilated transoms')
 const frame=new Fit(),lites=new Fit()
 for(const x of [-.472,.472])frame.box(teak,x,1.31,0,.056,2.59,.053)
 for(const y of [.076,2.57])frame.box(teak,0,y,0,.994,.127,.058)
 frame.box(cane,0,.226,0,.986,.286,.061)
 frame.box(brass,0,.371,0,.999,.016,.066)
 frame.box(cane,0,2.124,0,.994,.031,.041)
 for(const z of [-.071,.071]){
   frame.rod(brass,[.391,.872,z],[.391,1.326,z],.016,.016,9)
   for(const h of [.92,1.289])frame.rod(brass,[.391,h,z],[.391,h,0],.012)
 }
 lites.face(0xc3cdca,[-.47,.372,0],[.465,.372,0],[.465,2.554,0],[-.47,2.554,0])
 const assemblies=[frame.build(room,material,'Sash'),lites.build(room,glass,'Glazing')].map(m=>{
    room.remove(m)
    const o=new T.InstancedMesh(m.geometry,m.material,shop.doors.length*2)
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.castShadow=false
    o.name='Pagoda House • paired sliding doors · '+m.name
    o.frustumCulled=false
    room.add(o);return o
 })
 const tmp=new T.Matrix4()
 const occupied=(u,v)=>{
    for(const w of sg.marketActors||[])if((w.x-u)**2+(w.z-v)**2<2.37**2)return true
    return false
 }
 return (p,dt)=>{
   let j=0,dirty=false
   for(const q of shop.doors){
     const [x,,z]=M(...q.at(q.c,0))
     const d=hypot(p.x-x,p.z-z)
     const goal=d<4.1&&abs(p.y-M.y)<2.64||occupied(x,z)?1:0
     const old=q.open
     // The activation zone extends beyond sprint braking distance. Keep
     // the centre clear in both directions even in a single frame seek.
     q.open=max(abs(p.y-M.y)<2.64?ease((2.23-d)/.795):0,min(1,max(0,old+dt*(goal?2.33:-1.39))))
     const extent=ease(q.open)
     for(const t of [-1,1]){
        const u=q.c+t*(.251+.221*extent)*q.L
        const a=q.a+(t>0?Math.PI:0)
        tmp.makeRotationY(-a).scale({x:q.L*.501,y:1,z:1}).setPosition(...q.at(u,.014,-.169))
        for(const o of assemblies)o.setMatrixAt(j,tmp)
        j++
     }
     if(old!==q.open||!q.initialized)dirty=q.initialized=true
   }
   if(dirty)for(const o of assemblies)o.instanceMatrix.needsUpdate=true
 }
}
export function assembleHouse(root,sg,read){
 const shop=sg.pagodaHouse
 if(!shop)return
 const group=shop.group=new T.Group(),room=shop.room=new T.Group()
 group.name='Pagoda House • 51, 49, 47, 45'
 group.position.set(M.x,M.y,M.z);group.rotation.y=-M.angle
 group.add(room);root.add(group)
 const material=shop.material=finishShop(sg,shop)
 const skin=shop.skin=[]
 const folio=shop.folio=painted(sg)
 skin.push([gable(folio,group),272])
 const panels=galleries(shop,sg)
 let last=-1,decor
 const weather=weatherUniforms(sg)
 const ready=read(body).then(model=>{
   for(const [level,g] of model.layers){
      const m=new T.Mesh(g,material)
      m.name='Pagoda House • Blender '+level
      m.receiveShadow=true;m.castShadow=level<2
      group.add(m);skin.push([m,[2588,284,116,42][level]])
   }
 })
 function update(p){
   const d=hypot(p.x-M.x,p.z-M.z,p.y-4)
   group.visible=d<2589
   if(!group.visible)return
   for(const [o,r] of skin)o.visible=d<r
   if((room.visible=d<107)){
      if(!decor){
        decor=shop.decor=new T.Group()
        decor.name='Pagoda House • serving room'
        room.add(decor)
        const k=new Fit(),ink=folio(),pane=new Fit()
        veranda(k,ink);retail(k,ink,pane)
        k.build(decor,material,'Pagoda House • chairs, shelves and counter')
        pane.build(decor,shop.clear,'Pagoda House • pastry panels')
        ink.put(decor,'prices and labels')
        counterShade(decor)
      }
      decor.visible=d<76
      for(const w of shop.agents)if(w.cafe&&!w.cup){
         const k=new Fit()
         tumbler(k,0,0,0,[0xf5d4a1,0x87534c,0x4f7b68,0xd9b081][w.identity%4],.124,12)
         w.cup=k.build(decor,material,'Pagoda House • ceramic cup')
         w.cup.position.set(w.localX-.446*w.side,w.y-M.y+.757,w.localZ-.114)
      }
      const t=weather.sgTime.value
      panels(p,max(0,t-last))
      last=t
      for(const fn of shop.motion)fn(p,t,d)
   }else last=-1
 }
 update.ready=ready
 return update
}

