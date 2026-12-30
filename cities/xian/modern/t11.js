import {at,frame,front,footprint,oval} from './plan.js'
import {COOL,GLASS,LOUVRE,METAL,SMOKED,WARM,COURT} from './finishes.js'
import {beacons,roofPlant} from './business.js'
import {table} from './terrace.js'
import {stores} from './retail.js'

const {PI,sin,cos,round,hypot}=Math
const bronze=0x80634a,dark=0x292e39,rim=0x9d998e,sand=0xd2cabc
const roof=15.48,clear=9.1

// Above the three retail floors each tower follows its own survey ring.
function tower(letter,height,levels){
  return (site,f)=>{
    const ring=footprint(f),head=height-2.84,office=letter==='A'
    const base=roof-.91
    site.solid(ring,base,head,GLASS,office?0x63859b:0x495e70,levels-3,1.46)
    site.solid(ring,head,height,LOUVRE,0x445463,1,1.3,0x70787b)
    const fans=roofPlant(site,f.x,f.z,height,office?6:3)
    site.detail=p=>{
      p.trim(ring,height-.34,.23,0xffbb66,WARM,.133)
      if(p.level<0)return
      p.trim(ring,head,.29,dark,METAL,.71)
      for(let i=0;i<4;i++){
        const a=ring[i],b=ring[(i+1)%4],wall=front(a,b,0)
        const length=hypot(b[0]-a[0],b[1]-a[1]),bays=round(length/1.46)
        p.link(a,base,a,height,.47,rim)
        p.link(at(wall,-length/2+.34,.3),base,at(wall,-length/2+.34,.3),height,.101,0xe6b17b,COOL)
        if(p.level<2)continue
        for(let k=1;k<bays;k++){
          const u=(k/bays-.5)*length
          const post=at(wall,u,.078)
          p.link(post,base,post,head,k%4?.087:.184,k%4?dark:rim)
        }
        for(let j=6;j<levels-3;j+=6){
          const y=base+j*(head-base)/(levels-3)
          p.link(at(wall,-length/2,.037),y,at(wall,length/2,.037),y,.195,dark,METAL,.36)
        }
      }
      beacons(p,ring,height)
      fans(p)
    }
  }
}

// The gallery bows away from the western approach. Keep the same arc
// for its roof, the sill, and the headroom check under the span.
function gallery(site){
  const axis=frame(-5217.875,3263.25,PI/2),steps=24
  const curve=(i,d=0)=>{
    const u=i/steps*2-1
    return at(axis,18.91*u,-3.1+5.2*u*u+4.8*Math.max(0,u)**3-d)
  }
  const left=Array.from({length:steps+1},(_,i)=>curve(i))
  const right=left.map((_,i)=>curve(i,8.75))
  const ring=[...left,...right.reverse()]
  site.solid(ring,clear,roof,SMOKED,0x4a535b,1,1.55)
  site.pool(...curve(12,4.4),17,.44,.39)
  return (p,art)=>{
    if(p.level<0)return
    const y=site.y
    for(let k=0;k<steps;k++){
      const a=left[k],b=left[k+1],wall=front(a,b,0),w=hypot(b[0]-a[0],b[1]-a[1])/2
      const backA=curve(k,8.75),backB=curve(k+1,8.75)
      for(const h of [clear+.08,clear+.7,roof-2.5,roof-.12]){
        p.link(a,h,b,h,.194,dark,METAL,.18)
        p.link(backA,h,backB,h,.167,dark,METAL,.154)
      }
      p.link(a,clear,a,roof,.086,dark)
      p.link(backA,clear,backA,roof,.086,dark)
      art.cladding(wall,-w,w,y+roof-2.45,y+roof-.193,.033,k%3?rim:0xb3b1aa)
      art.cladding(wall,-w,w,y+clear+.18,y+clear+.61,.039,bronze)
      if(p.level<1)continue
      p.link(a,clear-.04,backA,clear-.04,.113,dark)
      if(k%2)p.link(curve(k,.39),clear-.069,curve(k,8.34),clear-.069,.073,0xffd297,WARM)
      p.panel(wall,-w,w,y+roof-1.324,y+roof-1.273,.058,METAL,dark)
      const cell=k%4*.25
      const light=[0xc39e8d,0xd9a179,0xffd078,0x7292ff,0x958fcd,0xefbb82][k>>2]
      art.panel(wall,-w,w,y+clear+.79,y+roof-2.61,.027,4,light,cell+.25,1,cell,0)
    }
    const sign=front(curve(8),curve(16),.37)
    art.label(sign,'t11',.62,y+roof+1.308,.171,9.17,1.87,0xffdc6e)
    const x=-5.772
    for(let j=0;j<3;j++){
      const u=x+j*.59,h=roof+2.98-j*.51
      p.link(at(sign,u,.154),roof+.59,at(sign,u,.154),h,.267,0xffc543,WARM)
      p.link(at(sign,u,.154),h,at(sign,u+.451,.154),h+.128,.121,0xffd161,WARM)
    }
    for(let i=8;i<=16;i+=2){
      const post=at(sign,(i-12)*1.49,0)
      p.link(post,roof-.116,post,roof+1.84,.082,dark)
      p.link(post,roof+1.68,curve(i,1.28),roof,.077,bronze)
    }
    p.link(at(sign,-6.1,0),roof+.61,at(sign,6.31,0),roof+.61,.083,dark)
  }
}

// The night photo guides the shape of the ribs and the coloured light.
function lamp(site){
  const x=-5230.4,z=3263.2,grade=site.data.land(x,z)+.1-site.y
  const hull=oval(x,z,1.33,16)
  site.solid(hull,0,grade+.49,METAL,bronze)
  site.block(oval(x,z,.87,10),0,grade+6.72)
  site.block(oval(x,z,4.4,14),grade+6.74,grade+9.53)
  site.pool(x,z,12.5,1.09,.29)
  return (p,art)=>{
    if(p.level<0)return
    art.lights.push({x,z,y:site.y+grade,r:15.8,k:0,gain:1.65})
    art.projector=[x,site.y+grade+8.12,z]
    p.trim(hull,grade+.22,.078,0xffbd5b,WARM)
    p.prism(oval(x,z,.342,12),grade+.39,grade+7.81,METAL,0x73201c)
    p.prism(oval(x,z,.43,12),grade+7.81,grade+8.19,WARM,0xffed87)
    const n=p.level===2?14:7
    for(let k=0;k<11;k++){
      const edge=frame(x,z,2*PI*k/11),height=8.14+cos(k*3.41)*1.04
      const reach=3.84+.53*sin(k*7.37)
      const branch=(i,side,below=0)=>{
        const t=i/n,r=.57+reach*t**2
        const h=grade+.46+(height-.46)*(1-(1-t)**3)-below
        const w=.05+.53*sin(PI*t**3)
        return p.p(at(edge,side*w+.37*t*t,r),h+.22*w*side*side)
      }
      for(let i=0;i<n;i++){
        const a=branch(i,-1),b=branch(i+1,-1)
        const c=branch(i+1,1),d=branch(i,1)
        p.face(a,b,c,d,METAL,bronze)
        p.face(a,b,c,d,METAL,0x483632,1,1,true)
        p.beam(branch(i,0,.05),branch(i+1,0,.05),.096,0x743914)
        p.beam(a,b,.049,k%3?0xffa338:0xff5b27,k%3===0?WARM:METAL)
        p.beam(c,d,.052,bronze)
      }
      const tip=at(edge,0,1.39)
      p.link(tip,grade+7.32,tip,grade+7.85,.19,0xffc236,WARM)
      p.link(at(edge,0,.25),grade+6.06,tip,grade+7.32,.08,dark)
    }
  }
}

// The OSM mall envelope spans the full court. Keep its outer returns
// but split the ground floor along the lane between A/B, D/C and F/E.
function arcades(site,f){
  const outer=footprint(f)
  const north=[outer[0],outer[1],outer[2],[-5262,3259.6],[-5240,3258.2],
    [-5233,3254.44],[-5217.5,3250.12],[-5206,3254.6],[-5190,3247.1],
    [-5172,3252.8],[-5151,3252.8],[-5137,3260.2],[-5114.1,3260.2],outer[11]]
  const south=[...outer.slice(3,11),[-5156,3286.375],[-5167,3285.2],
    [-5188,3278.85],[-5226,3278.85],[-5232,3280.67],[-5242,3287.5]]
  site.solid(north,0,roof,GLASS,0x3e464e,3,1.44)
  site.solid(south,0,roof,GLASS,0x57504e,3,1.51)
  site.yard(-5216,3273,204,124,0,COURT,0x999593)
  site.yard(-5104,3273,20,25,0,COURT,0x999593)
  const fitted=[
    gallery(site),lamp(site),
    roofPlant(site,-5244,3231,roof,3),roofPlant(site,-5179,3301,roof,3),roofPlant(site,-5151,3230,roof,3),
    stores(site,north[0],north[1],['elevators','bank','dining'],1.41,4.79),
    stores(site,north[1],north[2],['fresh','elevators'],1.41,4.79),
    stores(site,north[3],north[4],['mobile','fresh'],.96,4.79),
    stores(site,north[5],north[6],['dessert'],0,4.79),
    stores(site,north[6],north[7],['dealer'],.91,4.79),
    stores(site,north[7],north[8],['elevators'],.91,4.79),
    stores(site,north[8],north[9],['dining'],1.07,4.79),
    stores(site,north[9],north[10],['dessert','movie'],1.07,4.79),
    stores(site,north[11],north[12],['movie','beauty'],.91,4.79),
    stores(site,north[12],north[13],['elevators','kiosk','grocer'],1.41,4.79),
    stores(site,south[1],south[2],['hotpot','branch'],1.83,4.79),
    stores(site,south[7],south[8],['dining','elevators','fresh'],1.27,4.79),
    stores(site,south[9],south[10],['dessert','elevators'],0,4.79),
    stores(site,south[10],south[11],['elevators','cafe'],.91,4.79),
    stores(site,south[12],south[13],['dining'],1.64,4.79),
    stores(site,south[13],south[0],['fresh','burger','elevators'],1.07,4.79)
  ]
  for(let i=0;i<4;i++){
    fitted.push(table(site,-5223.3+i*4.33,3276.31,i*.5,0x743246))
    site.hedge(-5223.3+i*4.33,3274.16,3.94,.89,0,null)
  }
  for(const [x,z] of [[-5299,3267],[-5296,3283],[-5168,3257],[-5169,3279],[-5126,3264],[-5126,3283]]){
    site.hedge(x,z,7.24,2.03,0,'ginkgo')
    site.post(x+4.5,z,4.41)
  }
  site.paths=[
    [-5312,3273,-5252,3274,3.8],[-5305,3279,-5244,3279,4.71],
    [-5265,3264,-5241,3264,4.3],[-5244,3268,-5218,3270,3.81],
    [-5234,3261.25,-5220,3256.5,3.28],[-5222,3262,-5172,3266,3.82],
    [-5226,3271.8,-5182,3272,3.09],[-5180,3271,-5100,3273,4.16],
    [-5164,3267,-5116,3269,5.3],[-5153,3278,-5118,3278,4.1]
  ]
  site.detail=(p,art)=>{
    for(const draw of fitted)draw(p,art)
    if(p.level<0)return
    for(const ring of [north,south]){
      for(const h of [4.67,clear,roof-.13]){
        p.trim(ring,h,.347,dark,METAL,.46)
        p.trim(ring,h-.18,.41,bronze,METAL,.094)
      }
      for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],edge=front(a,b,0)
        const length=hypot(b[0]-a[0],b[1]-a[1]),n=round(length/1.52)
        p.link(a,-1,a,roof,.46,dark)
        if(p.level<1)continue
        for(let k=1;k<n;k+=p.level===2?1:3){
          const leg=at(edge,(k/n-.5)*length,.076)
          p.link(leg,4.76,leg,roof,.093,k%3?dark:bronze)
        }
        if(length>8){
          p.link(a,clear-.351,b,clear-.351,.101,0xffda9d,WARM)
          p.link(a,roof-.441,b,roof-.441,.067,sand)
        }
      }
    }
    if(p.level>0){
      // Second-floor restaurants around the gallery, above the signs.
      for(const [ring,i,room,light] of [
        [north,3,3,0x9a857f],[north,5,1,0x777d94],[north,6,7,0xae9284],
        [south,10,3,0xe2c7ac],[south,12,0,0xa9afa6],[south,13,7,0xc6af99]
      ]){
        const a=ring[i],b=ring[(i+1)%ring.length],edge=front(a,b,0)
        const w=hypot(b[0]-a[0],b[1]-a[1])*.5
        const y=site.y
        art.store(edge,-w,w,y+4.93,y+8.59,.022,room,round(w/4),light)
        p.panel(edge,-w,w,y+5.7,y+5.76,.11,METAL,dark)
        p.panel(edge,-w,w,y+8.12,y+8.18,.11,METAL,bronze)
      }
    }
    const heading=front(north[0],north[1],.41)
    art.label(heading,'t11',0,site.y+12.17,0,15.8,2.98,0xffc348)
  }
}

export const t11Parcels=[
  [-5308.75,3213.5,arcades],
  [-5292.625,3214.5,tower('A',169.9,41)],
  [-5293.375,3326.875,tower('B',100.4,24)],
  [-5212.875,3279.125,tower('C',101.2,28)],
  [-5217.875,3246.375,tower('D',101.2,28)],
  [-5162.25,3288.625,tower('E',101.2,28)],
  [-5136.25,3214.625,tower('F',100.6,26)]
]
