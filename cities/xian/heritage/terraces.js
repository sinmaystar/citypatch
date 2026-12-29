import {M,paint,lightKind} from './finishes.js'

const pi=Math.PI
const masonry=(x,y,w,h)=>[x*.25,y*.26,w*.25,h*.26]
const stoneTrim=paint(0xb3a28b,.69,3,.08)
const tunnel=paint(0x978976,3.31,1,.015,4)
const northVault=paint(0x978976,2.54,1,.015,4)
const parapetLight=paint(0xc6c4b5,1.45,1,.02,5)
const shaded=paint(0xbab7af,1.43,1,.09,1)
const handrail=paint(0xe6dbc2,1.07,3,.12,5)
const alabaster=paint(0xe2ded4,.89,3,.18,5)
const gate=paint(0x332e2a,.29,3,.36)
const slate=paint(0x636266,1.02,3,.28)
const patina=paint(0x9a8b73,1.31,3,.51)
const medallion=paint(0x948672,.48,3,.17)
const strip=paint(0xf5f4dd,5.48,0,.04,lightKind.strip)

function fittings(g,entrance){
 const {d,site}=g.frame
 const v=d-1.14
 for(const sign of [-1,1]){
  g.box(sign*1.644,.06,v,.094,1.868,.111,gate)
  for(const y of [.22,1.33,1.56])g.box(sign*2.31,y,v,1.38,.046,.064,gate)
  for(let i=0;i<10;i++){
   const x=(1.696+i*.137)*sign
   g.box(x,.153,v,.024,1.574,.024,gate)
   if(g.level===2){
    g.rod([x,1.67,v],[x,1.765,v],.036,gate,4,.003)
    g.box(x,1.475,v,.063,.052,.049,patina)
   }
  }
 }
 if(entrance)return
 const x=4.86,start=.14
 const y=site.deck-.71
 g.rod([x,start,d+.09],[x,y,d+.09],.092,slate,g.level===2?12:6)
 g.box(x,y-.22,d+.11,.21,.21,.195,patina)
 g.wall(x-.13,.095,x+.14,y,d+.008,M.dark,[0,0,.031,1.85],[.36,.83,.81,.55])
 if(g.level===2){
  for(let i=0;i<6;i++){
   const height=1.03+i*1.26
   g.rod([x,height,d+.097],[x,height+.081,d+.097],.109,patina,8)
   g.box(x,height+.014,d+.044,.39,.051,.041,slate)
  }
  for(const at of [10.42,-9.64]){
   g.wall(at-.024,.25,at+.024,y,d+.009,slate,[0,0,.11,2.17],[.9,.77,.63,.81])
  }
 }
}

// The crossing vaults end at the diagonal where both cylinders have the
// same elevation. Their openings stay clear through the extended landing.
function portal(g,entrance){
 const {w,d,site:{arch:r,spring:h,id,deck}}=g.frame
 const bell=id==='bell',f=entrance?d+2.7:d
 if(bell&&g.level>0)fittings(g,entrance)
 const brick=bell?(entrance?shaded:M.rampart):M.brick
 const underside=bell&&entrance?northVault:tunnel
 const count=g.level===2?32:g.level>=0?16:8
 const start=bell?r:0
 if(g.level>=0){
  const t=bell?.36:.48
  g.floor(-r,start,r,f,.098,M.walk,[-r/3,start/3,r/3,f/3],[.41,.41,t,t])
  if(bell&&g.frame.i===0)g.floor(-r,-r,r,r,.098,M.walk,[-1,-1,1,1],[t,t,t,t])
 }
 if(g.level>0)for(let z=5;z<f;z+=5.5){
  g.box(0,h+r-.11,z,.34,.092,.78,M.ink)
  g.box(0,h+r-.132,z,.28,.033,.68,M.lamp)
 }
 for(const sign of [-1,1]){
  const l=r*sign,b=bell?r:0
  g.wall(l,-1,w*sign,deck,d,brick,masonry(l,-1,w*sign,deck))
  g.quad(underside,[l,-1,b],[l,-1,f],[l,h,f],[l,h,b],masonry(b,-1,f,h),[.34,.84,1,.26])
  if(entrance)g.quad(brick,[l,h,d],[l,h,f],[l,deck,f],[l,deck,d],masonry(d,h,f,deck))
 }
 let x=r,y=h
 for(let k=1;k<=count;k++){
  const a=pi*k/count,u=r*Math.cos(a),v=h+r*Math.sin(a)
  const z=bell?Math.abs(x):0,s=bell?Math.abs(u):0
  g.quad(brick,[x,y,f],[u,v,f],[u,deck,f],[x,deck,f],
   [x/4,y*.26,u/4,v*.26,u/4,deck*.26,x/4,deck*.26])
  g.quad(underside,[x,y,z],[x,y,f],[u,v,f],[u,v,s],
   [z*.25,k*.1,f*.25,k*.1,f*.25,(k+1)*.1,s*.25,(k+1)*.1],[.25,.92,.92,.25])
  x=u
  y=v
 }
 if(g.level>=0){
  const relief=(radius,i,z)=>[radius*Math.cos(pi*i/count),h+radius*Math.sin(pi*i/count),z+f]
  for(let i=0;i<count;i++){
   const a=relief(r,i,.073),b=relief(r,i+1,.073),c=relief(r+.46,i+1,.073),e=relief(r+.46,i,.073)
   g.quad(bell?M.border:stoneTrim,a,b,c,e,[i*4/count,0,(i+1)*4/count,1])
   if(g.level===2){
    g.quad(stoneTrim,c,e,relief(r+.46,i,0),relief(r+.46,i+1,0))
    g.quad(M.coping,a,b,relief(r,i+1,0),relief(r,i,0))
    g.quad(M.dark,c,relief(r+.46,i+1.05,.074),relief(r,i+1.05,.074),b)
   }
  }
 }
}

function stairs(batch,site){
 for(const {frame,start,end,v,depth,low,high,n} of site.stairs){
  const g=batch.facade(site,frame.i),outer=v+depth/2,inner=v-depth/2
  const steps=g.level>0?n:1
  for(let i=0;i<steps;i++){
   const x=start+(end-start)*i/steps,z=start+(end-start)*(i+1)/steps
   const y=low+(high-low)*i/steps,t=low+(high-low)*(i+1)/steps
   const a=steps===1?y:t
   g.quad(M.walk,[x,a,outer],[z,t,outer],[z,t,inner],[x,a,inner],[x*.33,0,z*.33,depth*.33])
   for(const edge of [outer,inner]){
    g.quad(site.id==='bell'?shaded:M.brick,[x,-1,edge],[z,-1,edge],[z,t,edge],[x,a,edge],
     [x*.25,-.26,z*.25,-.26,z*.25,t*.26,x*.25,a*.26])
   }
   if(steps>1){
    g.quad(M.coping,[x,y,outer],[x,y,inner],[x,t,inner],[x,t,outer],[0,0,1,.06])
   }
  }
  for(const [x,h] of [[start,low],[end,high]]){
   if(site.id==='bell'&&Math.abs(x)===site.arch)continue
   if(h>0)g.quad(site.id==='bell'?shaded:M.brick,[x,-1,inner],[x,-1,outer],[x,h,outer],[x,h,inner],masonry(inner,-1,outer,h))
  }
 }
}

function railings(batch,site){
 const {id,deck}=site
 const great=id==='great'
 for(const {frame,start,end,v,low,high,height} of site.rails){
  const g=batch.facade(site,frame.i),length=Math.abs(end-start)
  const n=Math.max(1,Math.round(length/1.83))
  const slope=low!==high
  const parapet=height<1
  const p=parapet?parapetLight:great?stoneTrim:id==='little'?M.marble:id==='bell'?alabaster:handrail
  if(g.level<0){
   g.quad(p,[start,low,v],[end,high,v],[end,high+height*.76,v],[start,low+height*.76,v])
   continue
  }
  g.beam(start,low-.06,end,high-.06,v,parapet?height:.47,.17,p,[0,0,length/4,.27])
  g.beam(start,low+height-.29,end,high+height-.29,v,.12,.21,p)
  if(parapet)continue
  if(great&&!slope){
   g.wall(start,deck+.23,end,deck+.73,v,M.lattice,[0,0,length*1.37,.56])
  }
  if(g.level>0)for(let k=0;k<=n;k++){
   const x=start+(end-start)*k/n,y=low+(high-low)*k/n
   g.box(x,y-.024,v,.21,1.03,.21,p)
   if(id==='bell'&&k<n){
    const dx=(end-start)/n,dy=(high-low)/n
    g.beam(x+dx*.057,y+dy*.057+.298,x+dx*.943,y+dy*.943+.298,v+.092,.064,.024,strip)
   }
   if(g.level===2){
    g.box(x,y+.8,v,.255,.068,.255,p)
    g.box(x,y+.86,v,.24,.205,.24,p)
    g.wall(x-.066,y+.882,x+.066,y+1.032,v+.123,id==='bell'?medallion:stoneTrim)
    if(id==='bell'){
     g.rod([x,y+.958,v+.122],[x,y+.958,v+.147],.055,stoneTrim,8,.047)
     if(k<n){
      const a=x+(end-start)*.11/n,b=x+(end-start)*.89/n,h=(high-low)/n
      for(const t of [.105,.325]){
       const u=y+t+h*.11,w=y+t+h*.89,z=v+.087
       g.quad(medallion,[a,u,z],[b,w,z],[b,w+.032,z],[a,u+.032,z])
      }
     }
    }
    if(k<n)g.box(x+(end-start)*.5/n,y+.44+(high-low)*.5/n,v,.114,.295,.14,p)
   }
  }
 }
}

export function terrace(batch,site){
 const {w,d,deck,id,arch,entry}=site
 const front=batch.facade(site)
 const bell=id==='bell'
 for(let i=0;i<4;i++){
  const g=batch.facade(site,i),{w,d}=g.frame
  if(bell||id==='drum'&&!(i%2))portal(g,i===entry)
  else g.wall(-w,-1,w,deck,d,M.brick,masonry(-w,-1,w,deck))
  if(g.level>=0){
   const bands=arch?[[.26,.18,.2,M.coping],[.43,.12,.28,M.coping],[.53,.1,.19,M.dark],[.7,.17,.17,M.coping]]:
    [[.32,.3,.19,M.coping],[.48,.16,.12,M.brick]]
   for(const [drop,h,over,p] of bands){
    g.box(0,deck-drop,d,2*w+.004,h,2*over,p)
   }
   if(arch){
    g.wall(-w,deck-.69,w,deck-.52,d+.18,M.teeth,[0,0,w*.77,1])
    if(g.level===2){
     const count=Math.round(w*6.1)
     for(let j=0;j<count;j++){
      const x=w*((2*j+1)/count-1),y=deck-.68
      const tip=[x,y,d+.322],top=[x,y+.153,d+.322]
      g.quad(M.coping,[x-.16,y,d+.17],tip,top,[x-.16,y+.153,d+.17],[0,0,.08,.06])
      g.quad(stoneTrim,[x+.16,y,d+.17],tip,top,[x+.16,y+.153,d+.17])
     }
    }
   }
   if(g.level===2){
    const gap=bell||id==='drum'&&i%2===0?site.arch:0
    for(const sign of [-1,1])g.wall(sign*w,-.28,sign*gap,.28,d+.02,M.coping,masonry(w,-.28,gap,.28))
   }
  }
 }
 if(arch){
  const g=batch.facade(site,entry),edge=g.frame.d
  g.floor(-arch,edge,arch,edge+2.7,deck,M.walk,masonry(-arch,edge,arch,edge+2.7))
  if(!bell)g.wall(-arch,-1,arch,deck,edge+2.7,M.brick,masonry(-arch,-1,arch,deck))
 }
 front.floor(-w,-d,w,d,deck,M.walk,masonry(-w,-d,w,d))
 stairs(batch,site)
 railings(batch,site)
}
