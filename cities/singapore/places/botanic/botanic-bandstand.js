// Tanglin's octagonal Bandstand. Setout follows the surveyed perimeter and
// eastern stair of the small pavilion. All other lengths are photographic.
import {box,frame,segment,inOctagon,octagon,install,relief,blade,lamp} from './botanic-kit.js'
import {tau,hash} from '../../streets/kit.js'
const {cos,sin,abs,hypot,max,min,PI,floor}=Math
const cream=0xfffdeb,white=0xf3f3ed,pale=0xdbdfda,shade=0xa2aca7,rosemary=0x516c4d
const radius=4.086,stepRise=.156,tread=.307,landing=radius+5*tread
const stepEnd=landing+.256
export function bandstand(sg){
 const p=frame(-7305.792,34.181,-3912.614,.014)
 const {pt,d,wrap}=octagon(p)
 const floorY=(x,z,up)=>{
    const [u,v]=p.at(x,z)
    if(inOctagon(u,v,radius))return p.y
    if(u>=radius&&u<=stepEnd&&abs(v)<1.032)return p.y-stepRise*min(5,1+floor((u-radius)/tread))
 }
 install(sg,p,121118,3.013,5.996,(u,v)=>5.972-.487*max(abs(u),abs(v),(abs(u)+abs(v))*.707106))
 for(let i=0;i<8;i++){
   const a=i*PI*.25
   const q=t=>[cos(a)*3.811-sin(a)*t,sin(a)*3.811+cos(a)*t]
   segment(sg,p,q(-1.652),q(i?-1.652+3.304:-.977),.098,1.098,-.6)
   if(!i)segment(sg,p,q(.977),q(1.652),.098,1.098,-.6)
   const x=3.735*(cos(a)+sin(a)*d),z=3.735*(sin(a)-cos(a)*d)
   segment(sg,p,[x-.143,z],[x+.143,z],.137,3.477)
 }
 // The shadow line along both faces of each white timber rail remains
 // visible at eye height. Alternate diagonals in two planes cross cleanly.
 function balustrade(k,point,a,b,y,Y,n,high,r=3.817){
   const f=(u,h,v=0)=>point(u,h,r+v)
   const mid=(a+b)*.5
   blade(k,white,f(a,y),f(b,y),.083,.108)
   blade(k,white,f(a,Y-.048),f(b,Y-.048),.096,.087)
   blade(k,cream,f(a,Y+.022),f(b,Y+.022),.144,.051)
   if(!high){
     for(let j=0;j<=n;j++){
        const t=a+(b-a)*j/n
        k.rod(pale,f(t,y),f(t,Y),.027,.027,4)
     }
     return
   }
   for(let j=0;j<n;j++){
      const u=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n
      k.rod(white,f(u,y+.05,.013),f(v,Y-.06,.013),.032,.032,4)
      k.rod(white,f(v,y+.05,-.013),f(u,Y-.06,-.013),.032,.032,4)
   }
   if(b-a>.812)k.rod(white,f(mid,y),f(mid,Y),.051,.051,6)
 }
 function model(k,hi){
   const high=hi>1
   // Moulded masonry foundation, weathered cream timber floor.
   wrap(k,0xa19e8f,-1.981,4.016,-.227,4.016)
   wrap(k,shade,-.227,4.016,-.204,4.056)
   wrap(k,0xdadad0,-.204,4.056,-.045,4.056)
   wrap(k,cream,-.045,4.09,0,4.09)
   wrap(k,0xd4cdc0,0,4.087,0,2.837)
   wrap(k,0xa9a99f,0,2.837,0,2.747)
   wrap(k,0xcecabb,0,2.747,0,.747)
   wrap(k,0xa9a99f,0,.747,0,.622)
   wrap(k,0xe2d9c2,0,.622,0,.014)
   for(let j=0;j<5;j++){
      const t=j*stepRise,x=radius+tread*(.5+j)
      box(k,p,0xc2c0b6,x,-t-.156-.332,0,tread,.664,1.963)
      box(k,p,0xe5e1d7,x,-t-.156-.027,0,tread+.035,.054,2.043)
      if(high)for(let b=0;b<2;b++)box(k,p,shade,x+.099+b*.024,-t-.153,0,.009,.007,1.862)
   }
   for(const s of [-1,1]){
     const q=(u,h)=>p(u,h,s*.984)
     for(const u of [4.006,landing-.099]){
        const h=u>5?-.773:0
        box(k,p,white,u,h+.503,s*.984,.134,1.105,.134)
        box(k,p,cream,u,h+1.072,s*.984,.183,.062,.183)
        if(hi)relief(k,cream,p,u,h+1.186,s*.984,.104)
     }
     for(const t of [.17,.94,1.038])blade(k,white,q(4.01,t),q(landing-.066,t-.765),.114,.068)
     if(hi)for(let j=1;j<10;j++){
       const x=4.007+j*.154
       k.rod(pale,q(x,.183-.077*j),q(x,.93-.077*j),.027,.027,4)
     }
   }
   for(let i=0;i<8;i++){
     const a=i*PI/4,ca=cos(a),sa=sin(a)
     const u=3.735*(ca+sa*d),v=3.735*(sa-ca*d)
     const point=(t,h,r)=>p(ca*r-sa*t,h,sa*r+ca*t)
     const post=(w,h,y,c=white)=>box(k,p,c,u,y,v,w,h,w,a-.3927)
     post(.292,2.769,1.609)
     post(.391,.384,.192,0xdadcd4)
     post(.409,.085,.402,cream)
     post(.332,.087,2.83,cream)
     post(.408,.153,2.948,pale)
     post(.477,.065,3.057,white)
     if(!hi)continue
     const l=3.735*d
     if(i){
        balustrade(k,point,-l,l,.198,1.066,6,high)
        for(let b=0;b<4;b++)box(k,p,0xe8e6d9,ca*(3.104+b*.123),.474,sa*(3.104+b*.123),.109,.046,2.392,a)
        for(const side of [-1,1])box(k,p,pale,ca*3.307-sa*side,.206,sa*3.307+ca*side,.345,.455,.088,a)
     }else for(const side of [-1,1])balustrade(k,point,side<0?-l:.972,side<0?-.972:l,.198,1.066,1,high)
     // Short piano-key grille above each architrave, with mitred blocks,
     // scrolled corbels and a narrow dark soffit behind the spindles.
     blade(k,white,point(-l,3.08,3.76),point(l,3.08,3.76),.22,.093)
     blade(k,pale,point(-l,3.531,3.76),point(l,3.531,3.76),.184,.077)
     if(high){
       for(let j=-12;j<=12;j++){
          const t=j*.1136
          box(k,p,white,ca*3.76-sa*t,3.313,sa*3.76+ca*t,.081,.422,.042,a)
       }
       for(const side of [-1,1]){
          let last
          for(let j=0;j<9;j++){
             const theta=j*PI/16,pt=point(side*(l-.564+.454*cos(theta)),2.573+.454*sin(theta),3.773)
             if(last)k.rod(white,last,pt,.044,.044,6)
             last=pt
          }
          k.rod(pale,point(side*(l-.122),2.61,3.72),point(side*(l-.537),3.037,3.72),.032,.032,4)
       }
     }
     // Spokes seen from beneath the roof.
     blade(k,pale,p(0,4.619,0),pt(i,3.561,-1,4.49),.137,.133)
   }
   wrap(k,0xcdd4cd,3.493,4.663,3.559,4.731)
   wrap(k,cream,3.559,4.731,3.71,4.731)
   wrap(k,pale,3.71,4.731,3.763,4.804)
   wrap(k,0xc9cbbf,3.526,4.692,4.616,.039)
   wrap(k,0x4d5653,3.763,4.804,3.834,4.805)
   wrap(k,0x797c77,3.834,4.805,3.884,4.667)
   wrap(k,0x545a57,3.884,4.667,5.939,.119)
   if(hi)for(let i=0;i<8;i++){
      const q=(u,t)=>pt(i,3.891+u*2.055,t,4.667-4.548*u)
      k.rod(0x8b8f86,q(0,-1),q(1,-1),.046,.028,6)
      if(high){
        for(let j=-7;j<=7;j++)k.rod(0x757971,q(0,j/8),q(.907,j/8),.012,.008,4)
        for(let j=1;j<15;j++)blade(k,0x636863,q(j/16,-1),q(j/16,1),.029,.016)
        const n=15
        for(let j=0;j<n;j++)blade(k,white,pt(i,3.462,2*j/n-1,4.646),pt(i,3.462,2*(j+.72)/n-1,4.646),.118,.083)
      }
   }
   k.rod(white,p(0,5.776,0),p(0,6.038,0),.358,.184,8)
   k.rod(cream,p(0,6,0),p(0,6.743,0),.08,.017,8)
   relief(k,white,p,0,6.123,0,.132,10)
   if(high){
      k.rod(0x46453c,p(0,4.584,0),p(0,3.774,0),.014)
      lamp(k,p,0,3.62,0)
      for(let i=-9;i<=9;i++){
         const x=i*.383,y=max(.013,4.081*1.4142-abs(x))
         const z=min(y,4.061)
         box(k,p,0xb6b5aa,x,.002,0,.006,.002,z*2)
      }
   }
 }
 return {p,model,floorY}
}
