import * as T from 'three'
import {blossom,pattern} from './malai-flower.js'
const {abs,sin,cos}=Math

// The backing cord is sold with short runs of tightly bound jasmine buds.
// Bind the buds in threes around the cotton, flanked by a small pair of
// folded leaves. Keep the centres of the colour bands free for the player.
export function budChain(bench,petals,held){
   const spin=new T.Quaternion(),v=new T.Vector3()
   const mats=[new T.Matrix4(),new T.Matrix4()]
   const buf=[2,3].map((s,i)=>{
      const obj=new T.InstancedMesh(blossom(s,true,2),petals,196)
      obj.receiveShadow=true;obj.frustumCulled=false
      obj.name=i?'Bracts • paired':'Jasmine • bundled'
      bench.add(obj)
      return obj
   })
   let count=0
   return function string(n){
     if(n===count)return
     count=n
     const rand=pattern(3205+n)
     function tuck(kind,p,theta,along,across,r,b,tilt){
         const o=buf[kind]
         const c=cos(theta),s=sin(theta)
         v.set(p.x+c*along+s*across,.032+b,p.z-s*along+c*across)
         const h=.771+.329*rand()
         const t=tilt+.31*(rand()-.5)
         spin.setFromEuler(new T.Euler(.123*(rand()-.5),theta+rand()*.672,t,'YXZ'))
         const q=new T.Vector3(r*(kind?1.263:.874),r*(kind?.753:1.114),r)
         const i=o.count++
         o.setMatrixAt(i,mats[kind].compose(v,spin,q))
         o.setColorAt(i,new T.Color(h*(kind?.952:1),h,h*.889))
     }
     for(const o of buf)o.count=0
     for(let j=0;j<n-1;j++){
        const k=j+.5,t=-2.639+5.278*k/(n-1)
        const p=held(k,n)
        const width=.021*(8/n)**.872
        for(const a of [-1,1]){
          tuck(1,p,t,0,a*.023,.024,.001,.163*a)
          tuck(1,p,t,a*width*.912,a*.026,.015,-.002,-.207*a)
        }
        const rows=n<=9?2:1
        for(let i=0;i<rows;i++)for(let a=-1;a<=1;a++){
           const off=i-(rows-1)*.5
           tuck(0,p,t,width*(off+(rand()-.5)*.113),a*.0215+.005*sin(2.52*i+t),(.0124+rand()*.0026)*(n>11?.873:1),
             .004+.005*(1-abs(a))-.0021*abs(off)+rand()*.004,-.535*a+.116*off)
        }
     }
     for(const o of buf){
        o.instanceMatrix.needsUpdate=true
        if(o.instanceColor)o.instanceColor.needsUpdate=true
     }
   }
}

