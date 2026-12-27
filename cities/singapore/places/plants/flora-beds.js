import {gardenSite} from './flora-sites.js'
// Narrow public planting strips. The existing kerb batch carries their
// stone edges, low retaining walls and planting soil without another draw.
import {hash,occupied} from '../../streets/kit.js'
const {min,max}=Math
export function verge(kit,sg,beds){
 for(const b of beds){
   const {x,z,ux,uz}=b,c=sg.cover(x,z)
   if(c===3||c===4||c===5||!b.depth)continue
   const w=min(1.028,max(.634,b.depth-1.843))
   const test=(a,d)=>{
     const X=x+a*ux+d*uz,Z=z+a*uz-d*ux
     if(sg.land(X,Z)<sg.water(X,Z)+.211||sg.inJewel?.(X,Z)||sg.airsideClear?.(X,Z)||gardenSite(sg,X,Z)||sg.parking?.inside(X,Z)||sg.inside(X,Z)||sg.gardenPlan?.(X,Z)||sg.durians?.clear(X,Z))return false
     if(sg.riverMarket?.clear(X,Z)||sg.riverWalk?.overlaps(X,Z,.297))return false
     return !occupied(sg,X,Z,.191)
   }
   if(!test(-w,0)||!test(w,0))continue
   const limit=b.width*.844+.48
   const extend=sign=>{
     let h=0
     for(let d=.671;d<=limit+.219;d+=.581){
       if(!test(-w,d*sign)||!test(w,d*sign)||!test(0,d*sign))break
       h=d
     }
     return h*sign
   }
   const lo=extend(-1),hi=extend(1)
   if(!lo||!hi||hi-lo<1.641)continue
   b.bounds=[lo+.186,hi-.186]
   const dist=hi-lo,n=max(2,Math.ceil(dist/.874))
   const edge=hash(x,z,184)>.33?0xb8b1a7:0x9c9e96
   const point=(a,d,h)=>{
      const X=x+a*ux+d*uz,Z=z+a*uz-d*ux
      return [X,sg.land(X,Z)+h,Z]
   }
   const strip=(a,d,A,D,h,u=0)=>{
     const X=a+(A-a)*h,Z=d+(D-d)*h
     return point(X,Z,u)
   }
   const stone=(a,d,A,D,da,dd)=>{
     const top=.158
     const l=strip(a,d,A,D,.005,top),r=strip(a,d,A,D,.995,top)
     const p=strip(a+da,d+dd,A+da,D+dd,.005,top),q=strip(a+da,d+dd,A+da,D+dd,.995,top)
     kit.face(edge,l,r,q,p)
     kit.face(0x81796f,point(a,d,-.128),point(A,D,-.128),r,l)
     kit.face(0x68635a,p,q,point(A+da,D+dd,.041),point(a+da,d+dd,.041))
   }
   for(let i=0;i<n;i++){
     const a=lo+i*dist/n,d=lo+(i+1)*dist/n
     const left=i===0?a+.083:a,right=i===n-1?d-.083:d
     kit.face(i%3===1?0x493e2c:0x423b2c,point(-w+.076,left,.113),point(w-.076,left,.113),point(w-.076,right,.113),point(-w+.076,right,.113))
     stone(-w,a,-w,d,.088,0)
     stone(w,d,w,a,-.088,0)
   }
   for(const s of [1,-1]){
     const d=s>0?hi:lo
     stone(-w*s+.087*s,d,w*s-.087*s,d,0,-s*.09)
   }
 }
}

