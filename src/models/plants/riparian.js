// Freshwater stands. Each sedge, pendant raceme, folded blade, corolla
// and floating rosette is built in local metres, including the petioles.
import {random} from '../../engine/sampling.js'
const {PI,sin,cos,sqrt,pow,abs,max,min,floor}=Math
const tau=PI*2
const at=(p,a,d,h)=>[p[0]+d*cos(a),p[1]+h,p[2]+d*sin(a)]
const unit=(x,y,z)=>{const mag=sqrt(x*x+y*y+z*z)||1;return [x/mag,y/mag,z/mag]}
const tint=(c,s)=>[c[0]*s,c[1]*s,c[2]*s]
function blade(m,p,ang,d,lift,arc,width,green,n=4,curl=0,fold=.336,treatment=2.255){
 const x=cos(ang),z=sin(ang),k=m.p.length/3
 for(let j=0;j<=n;j++){
   const t=j/n,stem=sin(PI*t)
   const len=d*t*(.392+.608*t),h=lift*t+arc*stem
   const reach=d*(.392+1.216*t),rise=lift+arc*PI*cos(PI*t)
   const w=width*pow(max(.004,stem),.628)
   for(let l=0;l<=2;l++){
     const u=l-1,tilt=fold*u+curl*.306
     const v=curl*t*t+u*w
     const A=[p[0]+x*len-z*v,p[1]+h+abs(u)*w*fold,p[2]+z*len+x*v]
     const nrm=unit(-rise*x+tilt*z*reach,reach,-rise*z-tilt*x*reach)
     m.put(A,nrm,tint(green,(.529+.496*t)*(1+.131*u)),l*.5,t,.032*t,treatment)
     if(l>0&&j>0){
       const s=k+j*3+l
       m.ix.push(s-4,s,s-1,s-4,s-3,s)
     }
   }
 }
}
function stem(m,o,p,girth,col,n=4){
 const k=m.p.length/3
 for(let i=0;i<=n;i++){
   const b=(i/n)*tau,u=cos(b),v=sin(b)
   m.put(at(o,b,girth,0),[u,.06,v],tint(col,.682),i/n,0,0,2)
   m.put(at(p,b,girth*.718,0),[u,.16,v],col,i/n,1,.014,2)
   if(i){
      const q=k+i*2
      m.ix.push(q-2,q,q+1,q-2,q+1,q-1)
   }
 }
}
function plume(m,o,a,length,w,col,near=true){
 const k=m.p.length/3,walk=near?5:3
 for(let j=0;j<=walk;j++){
   const t=j/walk,r=w*pow(max(.047,sin(PI*t)),.683)
   const C=at(o,a,length*t*t*.364,length*t)
   for(let i=0;i<4;i++){
     const b=i*PI/2+t*.513
     m.put(at(C,b,r,0),[cos(b),t*.257,sin(b)],tint(col,.71+.391*t),0,t,.016,2)
     if(j){
       const q=k+(j-1)*4+i,s=k+(j-1)*4+(i+1)%4
       m.ix.push(q,s,s+4,q,s+4,q+4)
     }
   }
 }
}
export function sedge(m,near){
 const rnd=random(42001)
 const count=near?41:17
 for(let i=0;i<count;i++){
   const a=2.399*i+.34*rnd(),d=rnd()*.517,p=at([0,-.164,0],a,d,0)
   const q=rnd(),height=.514+q*.797
   const tip=at(p,a+.724*rnd(),rnd()*.243,height)
   const g=.826+.38*rnd()
   const color=i%9===1?[.269,.173,.049]:i%3?[.104,.192,.042]:[.196,.267,.062]
   if(i%6===1){
     stem(m,p,tip,near?.008:.012,[.219,.252,.066],3)
     if(near)plume(m,tip,a,.182,.015,[.285,.171,.063])
   }
   const b=a+.628*rnd(),dx=cos(b),dz=sin(b)
   const steps=near?4:2,reach=.151+.371*rnd()
   const k=m.p.length/3,w=(near?.012:.023)+.012*rnd()
   for(let j=0;j<=steps;j++){
      const t=j/steps,r=reach*t*t,h=height*(t+sin(PI*t)*.186)
      for(const u of [-1,1]){
        const v=w*u*(1.021-t*t),C=[p[0]+r*dx-v*dz,p[1]+h,p[2]+r*dz+v*dx]
        m.put(C,unit(dx+.071*u,.24+.644*t,dz),tint(color,g*(.37+.75*t)),u*.5+.5,t,.048*t,2)
        if(u===1&&j){const s=k+j*2+1;m.ix.push(s-3,s-2,s,s-3,s,s-1)}
      }
   }
 }
}
export function thalia(m,near){
 const rnd=random(2858)
 const count=near?15:9
 for(let i=0;i<count;i++){
   const a=i*2.399+.246*rnd()
   const p=at([0,-.165,0],a,.236*rnd(),0)
   const d=.39+.347*rnd(),h=.751+.764*rnd(),tip=at(p,a,d*.412,h*.573)
   const c=i%2?[.073,.164,.057]:[.127,.249,.082]
   if(i%5===2){
     const top=at(p,a,d*.523,h*1.21)
     stem(m,p,top,.009,c)
     if(near){
       for(let j=0;j<4;j++)plume(m,at(top,a+j*2.399,.018*j,.018*j),a+j*2.399,.106,.016,[.327,.158,.396])
     }
   }else{
     stem(m,p,tip,.012,c,3)
     blade(m,tip,a,d,h*.394,.153,.109,tint(c,.641+rnd()*.644),near?6:3,.163*rnd(),.318,2.124)
   }
 }
}
export function lilyPads(m,near,bloom=false){
 const rnd=random(bloom?109355:32308)
 for(let i=0;i<(bloom?6:8);i++){
   const a=2.399*i+1.17*rnd(),l=.18+.179*rnd(),d=.171+.524*rnd()
   const O=at([0,.007,0],a,d,i*.0021)
   const k=m.p.length/3,n=near?26:11
   const color=i%4===0?[.123,.141,.049]:i%3?[.064,.164,.067]:[.105,.182,.056]
   const wedge=.024+.022*rnd(),phase=.419+1.173*rnd()
   m.put(O,[0,1,0],tint(color,.581),.5,.5,0,2.36)
   const rings=near?2:1
   for(let r=1;r<=rings;r++)for(let j=0;j<=n;j++){
     const local=(wedge+(1-2*wedge)*j/n)*tau
     const b=local+a,t=r===rings?1:.751
     const margin=j===0||j===n?.758:j===1||j===n-1?.91:1
     const wave=sin(3*local+i)+.531*cos(5*b-phase)+.281*sin(9*b+i)
     const w=t*l*(.923+.052*cos(2*local+i)+.036*cos(b*3)+.018*cos(b*7))*margin
     // Floating blade with a narrow sinus, a shallow central dish and an
     // upturned, irregular rim. Younger leaves are curled along one side.
     const curl=max(0,cos(b+phase))*max(0,sin(i*4.121+1.454))
     const y=.004*t+wave*.0056*t+.036*curl*t*t*t+(r===rings?.006:0)
     const normal=.019+.045*t+.213*curl*t*t
     const p=at(O,b,w,y)
     const shade=.914+.089*cos(local*3.17+i)+wave*.031+(r===rings?.071:0)
     m.put(p,unit(-cos(b)*normal,1,-sin(b)*normal),tint(color,shade),cos(local)*.499*t+.5,sin(local)*.499*t+.5,0,2.36)
     if(!j)continue
     const q=k+1+j+(r-1)*(n+1)
     if(r===1)m.ix.push(k,q,q-1)
     else m.ix.push(q-1,q-n-2,q-n-1,q-1,q-n-1,q)
   }
 }
 if(!bloom)return
 for(let i=0;i<(near?3:2);i++){
   const a=i*2.398,p=at([0,-.132,0],a,.337,.011),C=at(p,a,.054,.271+.169*rnd())
   const center=[1.069,.722,.111]
   stem(m,p,C,.007,[.174,.319,.052])
   plume(m,C,a,.051,.034,center,near)
   const count=near?25:9
   for(let j=0;j<count;j++){
     const u=j/count,b=a+2.399*j
     const col=i===1?[1.316,.932,.92]:[1.471,.434+.516*u,.766+.239*u]
     const range=near?.118:.161
     blade(m,C,b,range*(1.-.81*u),.021+.127*u,.013,near?.024:.029,col,near?3:2,.006,.321,2)
   }
 }
}
export function heliconia(m,near){
 const rnd=random(865003)
 for(let j=0;j<(near?8:5);j++){
   const a=j*2.399+.212*rnd(),q=rnd()
   const O=at([0,-.161,0],a,q*.367,0),stemY=.726+.681*rnd(),H=at(O,a,.227+q*.234,stemY)
   stem(m,O,H,.032,[.139,.204,.046])
   for(let t=0;t<(near?3:2);t++){
     const b=a+(t%2?-.816:1.003)+.168*rnd(),d=.416+.496*rnd(),h=.196+t*.178
     const join=.641+.148*t
     const node=at(O,a,(.227+.234*q)*join,stemY*join)
     const p=at(node,b,.049+.022*t,.082+.028*t)
     stem(m,node,p,.014,[.171,.258,.067],3)
     const leaf=t%2?[.049,.156,.043]:[.082,.223,.062]
     blade(m,p,b,d,h,.24,.129+.056*rnd(),leaf,near?7:3,.18*(rnd()-.5),.422,2.119)
   }
   if(j%2===0)continue
   for(let s=0;s<(near?6:4);s++){
     const p=at(H,a,s*.012,s*.048)
     if(s)stem(m,at(H,a,(s-1)*.012,(s-1)*.048),p,.012,[.752,.138,.024],3)
     const b=a+(s%2?0:PI),c=s>2?[1.13,.241,.018]:[.831,.064,.013]
     blade(m,p,b,.153-.012*s,.065+.009*s,-.023,.038,c,near?4:2,-.013,.856,2)
     if(near)plume(m,at(p,b,.064,.03),b,.079,.008,[1.036,.634,.021])
   }
 }
}
export function willow(m,near){
 const rnd=random(71299),twig=random(75141),leaf=random(67017)
 const stem=[[-.13,-.521,.08],[0,.03,0],[.146,.914,.061],[.416,2.051,.162],[.491,2.66,.278],[.285,3.024,.371]]
 m.limb(stem,[.311,.332,.284,.246,.207,.172],near?11:7,.784,true)
 if(near)for(let j=0;j<6;j++){
    const a=j*2.399
    m.limb([stem[2],at(stem[1],a,.391,.131),at(stem[1],a,.991,-.207)],[.123,.098,.026],5,.636)
 }
 const pendant=(p,a,w,h)=>{
    const dx=cos(a),dz=sin(a),f=.68+leaf()*.322
    m.patch(11,near?4:2,(u,v)=>{
      const reach=sin(v*PI*.636)*.43+v*v*.097
      const side=(u-.5)*w*(1.36-.63*v)+.129*sin(v*PI*1.47)
      const Q=[p[0]+dx*reach-dz*side,p[1]+sin(v*PI)*.19-v*h,p[2]+dz*reach+dx*side]
      const color=tint([1.121,1.171,.818],f*(1.-.341*v))
      return [Q,unit(dx,.194+.41*v,dz),color,.187*v*v]
    })
 }
 for(let i=0;i<11;i++){
    const a=i*2.399+.317*rnd()
    const range=3.236+rnd()*1.033-(i>7?1.357:0),H=2.21+2.14*rnd()+(i>7?1.927:0)
    const p=stem[i%3+3],b=at(p,a-.32,range*.246,H*.536),c=at(p,a,range*.74,H),e=at(p,a+.173,range,H-.346)
    m.limb([p,b,c,e],[.129,.097,.056,.024],near?7:4,.771)
    for(let j=0;j<5;j++){
      const phi=a+.52*(j-2),q=j%2===0?e:c
      const slope=.223+twig()*.749
      const B=at(q,phi-.123,.854,slope),C=at(q,phi,.92+twig()*.69,slope*.88)
      if(near)m.limb([q,B,C],[.041,.024,.007],4,.844)
      m.spray(j%2?1:0,q,phi,1.671,.61+.77*twig(),1.996,.216*cos(phi),.894,2,.104)
      const h=min(C[1]-.51,1.921+2.482*twig())
      pendant(C,phi,near?1.546:2.186,h)
      if(near){
        pendant(B,phi-.472,1.035,h*.742)
        pendant(at(B,phi,.074,.147),phi+.525,1.19,h*.941)
        for(let l=0;l<4;l++){
          const v=phi+twig()-.5
          const root=at(C,v,.276,.015)
          const end=at(root,v,.381,-h*(.831+twig()*.192))
          m.limb([root,at(root,v,.216,-h*.283),end],[.008,.005,.001],3,.813)
        }
      }
    }
 }
}
export function traveller(m,near){
 const rnd=random(90887)
 const stemPoints=[[0,-.553,.086],[0,.53,0],[.117,2.262,-.08],[.195,3.64,-.062]]
 m.tag=.211
 m.limb(stemPoints,[.219,.197,.164,.144],near?9:5,.894)
 m.tag=0
 const n=near?21:15
 for(let j=0;j<n;j++){
   const q=(j/(n-1)-.5)*2.,v=abs(q),a=q<0?PI:.0
   const O=at(stemPoints[2],a,.163*v,.512-.625*v)
   const head=at(O,a,2.52*v,2.676-1.212*v)
   const c=j%3?[.096,.214,.046]:[.114,.24,.081]
   stem(m,O,head,.071,[.129,.202,.073])
   const b=a+.452*(rnd()-.5)
   blade(m,head,b,.53+2.072*v,2.578-3.761*v*v,.433,.291+.116*rnd(),c,near?10:5,.26*(rnd()-.5),.541,2.149)
 }
}

