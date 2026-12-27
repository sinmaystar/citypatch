import {box,frame,segment,relief,blade} from './botanic-kit.js'
import {tau} from '../../streets/kit.js'
const {max,min,hypot,sin,cos,abs,atan2,PI}=Math
// Swan Lake. The 19th-century ironwork is an interpretation of the shelter
// recorded at this site. Outlines and path directions follow OSM 142598054.
const dark=0x173a34,iron=0x35564a,light=0x597462,wood=0x895137
export function shelter(sg){
 const p=frame(-7285.927,1.068,-3572.862,.666)
 const U=2.537,V=3.392
 const posts=[]
 for(const s of [-1,1]){
   for(const [u,v] of [[-1.211,s*2.876],[1.211,s*2.876]]){
      segment(sg,p,[u-.887,v],[u+.887,v],.279,.942)
   }
 }
 // Split the two long sides into three arches to leave the diagonal
 // footpath from the lake clear through the centre of the pavilion.
 for(const s of [-1,1])for(const z of [-V,-V/3,V/3,V])posts.push([s*U,z])
 for(const [u,v] of posts)segment(sg,p,[u-.088,v],[u+.088,v],.088,3.084)
 const roof=sg.obstacle([[-2.873,-3.697],[2.873,-3.697],[2.873,3.697],[-2.873,3.697]].flatMap(([x,z])=>{
    const a=p(x,0,z);return [a[0],a[2]]
 }),p.y,4.178,2.876)
 roof.roofY=(x,z)=>p.y+4.178-.433*abs(p.at(x,z)[0])
 const floorY=(x,z,up)=>{
    const [u,v]=p.at(x,z)
    if(abs(u)<=2.819&&abs(v)<=3.621)return p.y
 }
 function model(k,level){
   const hi=level>1
   box(k,p,0x918e82,0,-.646,0,5.532,1.163,7.165)
   box(k,p,0xccc7b4,0,-.046,0,5.638,.092,7.242)
   for(const s of [-1,1]){
      box(k,p,0x74867c,s*2.598,.0026,0,.107,.004,6.771)
      box(k,p,0x74867c,0,.0026,s*3.377,5.272,.004,.107)
   }
   const eave=2.931,top=4.143
   for(const [u,v] of posts){
     const spindle=(h,r,b,R,c=iron)=>k.rod(c,p(u,h,v),p(u,b,v),r,R,hi?9:5)
     spindle(.031,.092,2.966,.059)
     spindle(.036,.128,.322,.112,dark)
     spindle(.268,.124,.435,.093,light)
     spindle(.445,.108,.556,.091,dark)
     spindle(2.414,.087,2.784,.134,light)
     spindle(2.784,.157,2.893,.193,dark)
     if(hi)for(const y of [.076,.32,.479,2.378,2.458,2.697,2.775])spindle(y,.127,y+.035,.122)
     box(k,p,dark,u,.041,v,.263,.082,.263)
   }
   function arch(origin,along,n,span){
      for(let j=0;j<n;j++){
         const x=(j-(n-1)*.5)*span
         const t=(u,h)=>along?p(origin,h,x+u):p(x+u,h,origin)
         blade(k,dark,t(-span*.5,2.851),t(span*.5,2.851),.127,.125)
         const steps=hi?24:10
         let prev
         for(let i=0;i<=steps;i++){
            const a=i*PI/steps,d=.5*span-.083,r=cos(a)*d,h=2.019+.742*sin(a)
            const c=t(r,h)
            if(prev)k.rod(iron,prev,c,.043,.043,hi?7:4)
            prev=c
            if(hi&&i%2===0&&i>0&&i<steps){
               const q=t(r,2.815)
               k.rod(iron,c,q,.014)
               k.rod(light,t(r-.058,h),t(r+.058,2.794),.011)
            }
         }
         if(hi)for(const side of [-1,1]){
            let q
            for(let i=0;i<=21;i++){
               const s=i*.529,r=.021+.016*i
               const c=t(side*(span*.5-.354+r*cos(s)),2.538+r*sin(s)*.635)
               if(q)k.rod(light,q,c,.016,.016,5)
               q=c
            }
         }
      }
   }
   for(const side of [-1,1]){
      arch(side*U,true,3,V*2/3);arch(side*V,false,2,U)
      // The central post of each end is behind the benches.
      k.rod(dark,p(0,0,side*V),p(0,eave,side*V),.108,.076,8)
      const roofWidth=2.979,v=3.781
      const q=(u,h,z)=>p(u*side,h,z)
      k.face(0x4e645b,q(roofWidth,eave,-v),q(roofWidth,eave,v),q(0,top,v),q(0,top,-v))
      k.face(0x244238,q(roofWidth,eave-.06,-v),q(0,top-.061,-v),q(0,top-.061,v),q(roofWidth,eave-.061,v))
      blade(k,light,q(roofWidth,eave-.019,-v),q(roofWidth,eave-.019,v),.067,.115)
      if(hi)for(let j=-19;j<=19;j++)k.rod(j%2?dark:iron,q(roofWidth,eave,.197*j),q(0,top,.197*j),.021,.021,5)
      k.rod(light,p(-roofWidth,eave,side*v),p(0,top,side*v),.064,.064,9)
      k.rod(light,p(roofWidth,eave,side*v),p(0,top,side*v),.064,.064,9)
      if(hi){
         let prev
         for(let j=0;j<=24;j++){
           const a=j*PI/24,x=cos(a)*2.257,h=sin(a)*.966
           const q=p(x,eave+h,v*side)
           k.rod(iron,p(0,eave,v*side),q,.018)
           if(prev)k.rod(light,prev,q,.023)
           prev=q
         }
         for(let j=-21;j<=21;j++){
            const a=j*.172
            k.rod(iron,p(side*roofWidth,eave-.078,a-.084),p(side*roofWidth,eave-.214,a),.021)
            k.rod(iron,p(side*roofWidth,eave-.214,a),p(side*roofWidth,eave-.078,a+.084),.021)
         }
      }
      for(const x of [-1.185,1.185]){
         const z=side*2.877
         for(let i=0;i<5;i++){
           box(k,p,wood,x,.453,z+(i-2)*.087,1.981,.046,.076)
           if(i<4)box(k,p,0x8d593c,x,.637+.092*i,z+side*(.196+.029*i),1.981,.075,.045)
         }
         for(const u of [x-.806,x+.806]){
           k.rod(dark,p(u,.037,z-.159),p(u,.444,z-.159),.034)
           k.rod(dark,p(u,.037,z+.159),p(u,.444,z+.159),.034)
           k.rod(dark,p(u,.363,z+side*.112),p(u,.969,z+side*.334),.034)
           k.rod(iron,p(u,.606,z-.187),p(u,.606,z+.187),.026)
         }
      }
   }
   k.rod(iron,p(0,top,-3.942),p(0,top,3.942),.068,.068,10)
   for(let j=-9;j<=9;j++){
      k.rod(dark,p(0,top,.418*j),p(0,top+.246,.418*j),.063,.012,5)
      if(hi)relief(k,light,p,0,top+.247,.418*j,.049)
   }
 }
 return {p,model,floorY}
}

const bronze=0x715439,verdigris=0x465949
const lakeCentre=[-7331.216,-3596.942]
// A rising flock. Loft silhouettes and underwings separately. Prime and
// secondary feathers spread differently on the raised and landing wings.
function sculpture(k,p,radius,n,pose){
 const v=(x,h,z)=>p(x*radius,h*radius,z*radius)
 const sections=[[-1.273,.16,.034,.022],[-.86,.123,.214,.174],[-.432,.081,.32,.299],[.11,.075,.391,.34],[.526,.168,.318,.287],[.724,.247,.146,.163]]
 const m=n>1?16:8
 function limb(tube){
    let pre
    for(const [x,h,r,d=r] of tube){
       const row=[]
       for(let j=0;j<=m;j++){
          const t=tau*j/m
          row.push(v(x,h+r*cos(t),d*sin(t)))
          if(j&&pre)k.face(j<=m/2?bronze:0x664a31,row[j-1],row[j],pre[j],pre[j-1])
       }
       pre=row
    }
 }
 limb(sections)
 let u=.646,H=.206,r=.14
 for(const [x,h,R] of [[.978,.421,.136],[1.282,.711,.098],[1.683,.907,.087],[1.961,1.059,.081],[2.044,1.108,.087]]){
    k.rod(bronze,v(u,H,0),v(x,h,0),r*1.084,R,9)
    u=x;H=h;r=R
 }
 limb([[1.921,1.1,.039],[2.011,1.13,.138],[2.134,1.124,.146],[2.231,1.088,.066],[2.411,1.036,.017]])
 for(const side of [-1,1]){
   const count=n>1?17:9
   const rise=pose>0?1.742:.246,reach=pose>0?1.413:2.207
   let last
   for(let j=0;j<=count;j++){
      const t=j/count
      const h=.269+rise*t+.424*sin(t*PI)
      const z=(.203+reach*t)*side
      const lead=.447-.637*t-1.168*t*t+.079*sin(PI*4*t)
      const chord=(.648+.424*sin(t*PI))*(1-.88*t*t*t*t)
      const A=v(lead,h,z),B=v(lead-chord*.331,h+.071,z),C=v(lead-chord,h-.063,z+side*.112*t)
      if(last){
         k.face(0x926e48,last.A,A,B,last.B)
         k.face(0x776045,last.B,B,C,last.C)
         if(n>1){
            k.rod(verdigris,B,C,.021*.86,.011,4)
            k.rod(bronze,last.A,A,.039-.021*t,.039-.021*t,5)
         }
      }
      last={A,B,C}
   }
   k.rod(bronze,v(.01,-.17,.097*side),v(-.59,-.347,.27*side),.081,.043,6)
   k.rod(verdigris,v(-.59,-.347,.27*side),v(-.754,-.869,.38*side),.043,.016,5)
 }
 if(n>1){
    for(let j=0;j<13;j++){
       const phase=j*tau/13,z=sin(phase)*.281,h=j%3===0?.275:.015
       k.rod(verdigris,v(-.44,-.673,z),v(-1.476+.514*cos(phase),-.473+h,sin(phase)*.539),.048,.006,5)
    }
 }
 k.rod(verdigris,p(-.267,-1.879,.04),v(-.261,-.101,.015),.137,.106,9)
}
export function swans(){
 const [x,z]=lakeCentre,p=frame(x,.702,z,.514)
 return {p,model(k,level){
   for(const [u,h,v,s,a] of [[-2.661,0,-2.117,1,1],[.736,.411,1.481,1.138,0],[3.918,1.412,-.659,1.174,1]]){
     const q=frame(...p(u,h,v),p.angle+.037*v)
     sculpture(k,q,s,level,a)
   }
 }}
}
