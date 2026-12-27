// Kranji. Origin at the centre of the surveyed roof, +b down the lawn
// towards Woodlands Road. Heights are relative to the 28 m mapped datum.
// OSM 851996693–5 / 1549014770–3 / 161976783. The two pavilions deviate
// slightly from the path axis. The wings deviate a further 2.95 degrees.
const {sin,cos,abs,max,min,hypot,ceil,PI}=Math
export const kranjiAngle=PI+.1746
const C=cos(kranjiAngle),S=sin(kranjiAngle)
const X=-13781.271,Z=-15849.448
export const memorialOrigin=[X,Z,28,C,S]
export const localMemorial=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
export const kranjiPoint=(u,b)=>({x:X+u*C+b*S,z:Z-u*S+b*C})
const ramp=(x,w)=>max(0,min(1,x/w))
const blend=x=>x*x*(3-2*x)
export const memorial={
  wing:-.05158,span:63.61,pier:4.511,rib:4.483,
  pad:1.316,top:.866,cross:-.624,garden:-1.494,entry:-4.441,
  first:-5.311,paver:-5.891,lower:-6.616,
  gates:[[-6.708,114.73],[7.674,114.563]],
  steps:[// b at the lowest riser, number, rise, going, clear width, top
     [138.96,7,.145,.394,6.89,-6.616],
     [119.92,5,.145,.398,7.94,-5.891],
     [111.139,4,.145,.415,7.946,-5.311],
     [104.812,6,.145,.393,5.68,-4.441],
     [34.668,6,.145,.403,5.68,-.624],
     [22.716,5,.149,.42,4.882,.121],
     [18.78,5,.149,.42,4.882,.866]
  ],
  terraces:[// bounds from back to front, clear half width, level
    [136.202,138.96,5.3,-6.616],
    [119.92,136.202,5.3,-6.616],
    [111.139,117.93,4.09,-5.891],
    [104.812,109.479,4.09,-5.311],
    [32.25,32.251,20.42,-.624],[18.78,20.616,2.453,.121]
  ]
}
export function slope(u,b){
 const k=memorial,t=abs(u)
 const garden=k.entry+(k.garden-k.entry)*ramp(102.454-b,67.786)
 if(b>102.454){
   const landing=k.entry-.87*ramp(b-102.454,2.358)-.58*ramp(b-109.479,1.66)-.725*ramp(b-117.93,1.99)-1.015*ramp(b-136.202,2.758)-.042*max(0,b-138.96)
   const rim=garden-.003*max(0,t-9.76)-.049*max(b-102.454,0)
   return rim+(landing-.157*ramp(b-102.454,.53)*ramp(138.96-b,1.1)-rim)*blend(ramp(13-t,6))
 }
 const lawn=garden-.003*max(0,t-9.76)
 if(b>=34.668)return lawn
 const fore=k.cross-(k.cross-lawn)*ramp(b-32.25,2.418)
 const back=k.top-1.49*ramp(b-16.68,6.036)-.019*max(0,-9.1-b)
 const altar=back+(fore-back)*blend(ramp(b-22.41,.306))
 const path=altar+(lawn-altar)*blend(ramp(t-19.41,6.47))
 const wall=k.top-1.49*ramp(b-(14.001-.115*t),7.9)
 const width=blend(ramp(t-3,2.95))
 const wing=blend(ramp(44.737-t,8.924))
 const grade=path+(wall-path)*blend(ramp(21.24-.158*t-b,6.12))*width*wing
 const court=grade+(lawn+.046*max(0,20-b)-grade)*width*(1-wing)
 return court-.003
}
export function terraceGrade(u,b){
 // Stair treads take priority over the continuous terrain beneath them.
 const t=abs(u)
 for(const [start,n,h,d,w,level] of memorial.steps){
   if(b<=start&&b>start-n*d&&t<w*.5+.047)return level-h*(n-ceil((start-b+.0002)/d))
 }
 if(t<5.5&&b>=119.92&&b<=136.202){
   const edge=max((t-2.17)/1.77,(abs(b-126.367)-1.062)/1.171)
   return memorial.lower+(edge<.242?.421:edge<.485?.283:edge<.88?.142:0)
 }
 for(const [a,c,w,y] of memorial.terraces)if(t<=w&&b>=a&&b<c)return y
 if(b>109.321&&b<117.985&&t<10.7&&b>111.435)return memorial.paver
 if(t<=19.477&&b<32.251&&b>22.716)return memorial.cross
 if(t<2.459&&b>=16.22&&b<=16.68)return memorial.top
 if(b>=102.371&&b<102.455&&t<3.418)return memorial.entry
 if(b<16.68&&b> -11.371&&t<39){
   const c=cos(memorial.wing),s=sin(memorial.wing)
   const a=abs(u*c-b*s),v=b*c+u*s
   const f=hypot(a,max(0,v-5.825))
   const r=hypot(max(0,a-25.99),abs(v)+.07268*min(25.99,a))
   const side=(r-6.014)
   const front=f-3.371
   const d=min(front,side)
   if(d<.782)return memorial.pad-(d<0?0:d<.39?.15:.30)
   return memorial.top-.019*max(0,-9.1-b)
 }
 return slope(u,b)
}
export function memorialBlend(u,b){
 const d=min(68.884-abs(u),28.211+b,122.47-b)
 return max(blend(ramp(d,7.683)),blend(ramp(min(15.46-abs(u),b-76.2,150.37-b),6.521)))
}
export function memorialLand(x,z,natural){
 const [u,b]=localMemorial(x,z),f=memorialBlend(u,b)
 if(!f)return natural
 return natural+(slope(u,b)+28-natural)*f
}
export function planting(){
 const rows=[],trees=[]
 for(const s of [-1,1]){
   const row=(u,b,n,dist=.891,a=0)=>{
     rows.push([u*s,b,n,dist,s,a])
   }
   for(let j=0;j<24;j++){
     const b=37.259+2.413*j+Math.floor(j/5)*2.114
     row(5.043,b,18,.863)
     row(25.562,b,20)
     row(44.53,b,20)
   }
   for(let j=1;j<=6;j++){
      row(25.562,37.259-j*2.413,20)
      row(44.53,37.259-j*2.413,20)
   }
   for(let j=1;j<=5;j++)row(44.53,22.781-j*2.413,20)
   for(let j=0;j<13;j++){
     const b=6.44-2.383*j
     row(51.21,b,12,.872,-s*.06)
   }
   for(let j=0;j<3;j++){
     row(4.83,-13.78-2.424*j,22,.883)
     row(26.23,-13.78-2.424*j,20,.883)
   }
   for(const b of [34.91,60.464,81.583,97.083])trees.push([s*22.449,b,1,.324])
   for(const [x,b,size] of [[45.54,-8.51,.631],[57.384,-24.11,.795],[35.61,-21.904,.759],[19.276,-25.814,.84],[6.379,-26.58,.592],[52.73,110.95,1.14],[25.49,116.367,.973],[16.65,122.91,.755],[18.19,134.367,.804]])trees.push([s*x,b,1,size])
   for(let i=0;i<=8;i++)trees.push([s*(66.2+.585*sin(i*5.2)),11.822*i+1.05,1,.84+sin(i*.71+s)*.237])
 }
 return {rows,trees}
}


// Identical in both renderers. Heights are planting levels, not foliage
// heights. Limit the most detailed vegetation to the visitor's eye line.
export function memorialBeds(rows){
 let seed=28112
 const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const beds=[]
 function plant(u,v,y,k,s,h,range){
    const theta=rand()*2*PI
    beds.push([u,y,v,k,theta,s,h,Math.floor(rand()*5),range])
 }
 for(const side of [-1,1]){
   for(const [x,b,y,w,d,h] of [[12.527,32.271,-.678,14.81,.871,.628],
     [11.246,22.484,-.663,16.691,.762,.52],
     [19.362,27.423,-.784,.831,10.58,.653],
     [3.19,16.725,1.319,1.291,4.981,.686],
     [3.19,21.39,.543,1.291,4.223,.769],
     [8.679,110.92,-5.978,4.267,1.213,.939],
     [23.581,116.793,-5.828,25.312,1.567,1.438],
     [4.651,14.278,1.315,2.714,.811,.691],
     [side>0?18.222:17.04,side>0?6.397:6.431,.887,9.041,1.322,1.036]]){
      const n=ceil(max(w,d)/.319)
      for(let i=0;i<n;i++){
        const along=(i+.22+rand()*.556)/n-.5,across=(i%2?1:-1)*(.188+.252*rand())
        const u=side*(x+w*(w>d?along:across)),v=b+d*(w>d?across:along)
        plant(u,v,y+h-.117,4,.133+.149*rand(),.162+.098*rand(),26.61)
        if(w>d&&x>6&&rand()>.44){
          const a=v+.593*d
          plant(u,a,slope(u,a)-.015,rand()<.7?23:7,.199+.29*rand(),.193+.31*rand(),32.713)
        }
      }
   }
   for(let j=0;j<47;j++){
      const t=j*2.4+side*4.1
      const u=side*11.577+(1.233+.318*rand())*cos(t),b=27.433+(1.27+.32*rand())*sin(t)
      plant(u,b,-.527,rand()<.27?7:23,.257+.297*rand(),.284+.428*rand(),43.63)
   }
   for(const [b,x,y] of [[33.472,3.592,.044],[103.684,3.662,-3.88],[118.97,4.561,-5.417]]){
     for(let j=0;j<9;j++)plant(side*(x+(j%2?.277:-.277)),b+(j-4)*.201,y,23,.439+.238*rand(),.457+.311*rand(),51.4)
   }
 }
 for(const [x,b,n,d,s,a] of rows){
   for(let i=0;i<n-1;i++){
     const u=x+(i+.52)*d*s,v=b+(i+.52)*d*a+.015
     if(abs(u)>24&&rand()<.611)continue
     plant(u,v,slope(u,v)+.01,rand()>.67?4:23,.193+.132*rand(),.211+.253*rand(),17.746)
   }
 }
 // Mown sward. Very short grass near the centre and the longest, uneven
 // edge growth where the lawn meets the beds.
 for(let j=0;j<112;j++){
   for(let i=0;i<18;i++){
     const u=(rand()*.914+i-9)*.583,v=35+(j+.89*rand())*.593
     const edge=abs(u)>4.48
     if(!edge&&rand()<.46)continue
     plant(u,v,slope(u,v)-.006,21,.27+.211*rand(),.093+.158*rand()+(edge?.178:0),9.38)
   }
 }
 return beds
}

