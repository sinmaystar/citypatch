// Three different boarding structures are mapped at the reserve.
// The southern boat plaza has an elevated link above the bank trail,
// whereas the two northern gangways meet the trail at grade.
import * as T from 'three'
import {contains} from '../../map/data.js'
import {place,post,pitched,bound} from './mandai-buildings.js'
const {abs,min,max,sin,cos,PI,hypot,atan2,ceil,round,floor}=Math
const dark=0x504031,beam=0x644632,pine=0xab7649,oxide=0x524e47,steel=0x848a86
const clamp=(v,a=0,b=1)=>max(a,min(b,v))
const bounds=(f,x,z)=>f.left<=x&&x<=f.right&&f.top<=z&&z<=f.bottom
function seats(sg,p,k,u,v,side,n,level){
 const center=u+.5*n
 if(!k){
    bound(sg,p,u,v,center+n*.5,v,.253,.788)
    const list=sg.bankSeats??=new Map()
    for(let i=0;i<round(n/1.79);i++){
       const [x,y,z]=p(u+(i+.514)*n/round(n/1.79),v)
       list.set(x+','+z,{x,y,z,yaw:p.angle+(side===1?0:PI),height:.457})
    }
    return
 }
 for(let j=0;j<=2;j++){
    const t=u+.267+(n-.534)*.5*j
    k.box(dark,...p(t,v,.213),.136,.418,.406,p.angle)
    k.box(0x352d28,...p(t,v,.392),.14,.073,.519,p.angle)
    k.rod(0x393932,p(t,v-side*.217,.254),p(t,v-side*.312,.862),.039)
 }
 for(let j=-2;j<=2;j++)k.box(j===1?0x9d6542:0x875638,...p(center,v+.102*j,.433),n,.052,.091,p.angle)
 k.box(beam,...p(center,v-side*.293,.729),n,.191,.068,p.angle)
 if(level===2)for(let j=0;j<=2;j++)for(let d=-2;d<=2;d++){
    const t=u+.267+(n-.534)*.5*j
    k.rod(steel,p(t,v+.102*d,.441),p(t,v+.102*d,.464),.009,.009,6)
 }
}
function buoy(k,p,u,v,h,w=.314){
 const q=(i,r=w)=>p(u+r*cos(i*PI/12),v,h+r*sin(i*PI/12))
 for(let i=0;i<24;i++){
    const tone=i%6<2?0xe1d9c7:0xee4817
    k.rod(tone,q(i),q(i+1),.067,.067,7)
    k.rod(0xe2dabd,q(i,w+.114-.015*cos(i*PI/3)),q(i+1,w+.114-.015*cos((i+1)*PI/3)),.009,.009,4)
 }
 for(let i=0;i<4;i++)k.rod(0xe5dfcf,q(i*6+.8),q(i*6+.8,w+.102),.011,.011,4)
}
function slab(k,d,p,u,v,a,b,h=0,t=h,tone=0x8d6b4f){
 const w=(b-v)*.5
 d.quad(p(u,v,h),p(u,b,h),p(a,b,t),p(a,v,t),w,u,a,tone)
 for(const [x,z,y,l,m,n] of [[u,v,h,u,b,h],[a,v,t,a,b,t],[u,v,h,a,v,t],[u,b,h,a,b,t]]){
   k.face(0x574335,p(x,z,y),p(l,m,n),p(l,m,n-.243),p(x,z,y-.243))
 }
 k.face(0x433830,p(u,v,h-.243),p(u,b,h-.243),p(a,b,t-.243),p(a,v,t-.243))
}
const L=28.132
const H=(t,v)=>abs(v)>1.551||t>8.61?0:-.967*(1-clamp((t-1.287)/7.323))
function shed(sg,p,k,d,level){
 const build=!k
 for(const v of [-3.249,3.791,10.883])for(const x of [3.62,8.87,14.12,19.37,24.62]){
    if(build){post(sg,p,x,v,.149);continue}
    const foot=p(x,v,-1.871)
    k.rod(dark,foot,p(x,v,3.777),.139,.128,8)
    if(!level)continue
    k.rod(0x776859,foot,p(x,v,.472),.198,.194,9)
    k.rod(0x52514a,p(x,v,.431),p(x,v,.498),.204,.209,9)
    for(const t of [-1,1]){
       k.rod(beam,p(x,v,2.536),p(x+1.02*t,v,3.598),.076,.073,6)
       if(abs(v+1.23*t-3.791)<8)k.rod(dark,p(x,v,2.422),p(x,v+1.24*t,3.584),.073)
    }
 }
 for(const q of [[5.114,9.641,-1,2.94],[9.634,5.38,1,3.888],[14.683,9.688,-1,3.781],[19.876,5.193,1,4.025]]){
    if(level||build)seats(sg,p,k,...q,level)
 }
 if(build){
    for(const sign of [-1,1])bound(sg,p,1.44,sign*1.541,8.291,sign*1.541,.061,1.862,-.967)
    for(const [a,b,c,e] of [[2.82,-3.717,2.82,-1.647],[2.82,1.647,2.82,11.245],[2.82,11.245,8.36,11.245],[2.82,-3.717,8.36,-3.717]]){
       bound(sg,p,a,b,c,e)
    }
    return
 }
 // A raised timber floor around the recessed ramp keeps a continuous
 // connection across the 98 cm bank between the pier and the loop.
 slab(k,d,p,1.287,-1.551,8.61,1.551,-.967,0,0x9a7453)
 slab(k,d,p,2.82,-3.717,8.61,-1.551)
 slab(k,d,p,2.82,1.551,8.61,11.245)
 slab(k,d,p,8.61,-3.717,25.77,11.245)
 pitched(k,p,14.169,3.719,12.858,8.843,3.966,3.496,0x585347,0x5f4229,level)
 for(const j of [-1,1]){
    const v=j*1.555
    k.face(dark,p(2.82,v),p(8.61,v),p(8.61,v,-.142),p(2.82,v,-.904))
    if(!level)continue
    for(let i=0;i<6;i++){
       const t=1.476+i*1.405,y=H(t,0)
       k.rod(steel,p(t,v,y-.156),p(t,v,y+1.098),.034)
       if(y>-.475)k.rod(dark,p(t,v,y-.156),p(t,v,y+.183),.051)
    }
    for(const h of [.071,.691,1.083]){
       k.rod(h>1?pine:steel,p(1.471,v,H(1.471,0)+h),p(8.501,v,H(8.501,0)+h),h>.99?.053:.025)
    }
 }
 if(!level)return
 for(const z of [-3.24,3.791,10.883]){
    k.box(beam,...p(14.149,z,3.571),23.489,.264,.203,p.angle)
 }
 for(const x of [3.62,8.87,14.12,19.37,24.62]){
    k.box(beam,...p(x,3.782,3.713),.225,.229,16.86,p.angle)
    if(x>5&&x<22){
       for(const s of [-1,1]){
          k.rod(beam,p(x,3.719+s*7.588,3.788),p(x,3.719,6.973),.137)
          for(let i=0;i<3;i++){
             const v=3.717+s*(.81+i*2.276)
             k.rod(beam,p(x,v,3.777),p(x,v,6.636-i*.961),.074)
          }
       }
    }
 }
 for(const side of [-3.717,11.245]){
    for(let i=0;i<4;i++){
       const t=2.82+1.842*i
       k.rod(beam,p(t,side,-.327),p(t,side,1.065),.057)
    }
    for(const h of [.113,.521,1.054])k.rod(h>1?pine:dark,p(2.82,side,h),p(8.346,side,h),h>1?.053:.032)
 }
 for(const [a,b] of [[-3.717,-1.613],[1.613,11.245]]){
    const n=ceil((b-a)/1.997)
    for(let i=0;i<=n;i++){
       const z=a+(b-a)*i/n
       k.rod(beam,p(2.851,z,-.288),p(2.851,z,1.058),.069,.061)
    }
    for(const h of [.105,.486,1.047])k.rod(h>1?pine:dark,p(2.851,a,h),p(2.851,b,h),h>1?.063:.033)
 }
 if(level===2){
    k.box(dark,...p(4.69,-3.689,.698),.166,1.438,.143,p.angle)
    k.box(dark,...p(5.477,3.966,.793),.166,1.639,.143,p.angle)
    buoy(k,p,4.69,-3.536,.829)
    buoy(k,p,5.477,3.797,1.174)
    for(let i=0;i<15;i++){
       const v=5.204+i*.344
       k.rod(beam,p(24.753,v,.045),p(24.753,v,3.688),.047,.046)
    }
    for(let i=0;i<4;i++){
       const x=9.63+i*4.31
       for(const v of [0,7.473]){
          k.rod(0x435044,p(x,v,3.692),p(x,v,3.203),.024)
          k.rod(0x684d32,p(x,v,3.234),p(x,v,3.031),.068,.247,9)
          k.rod(0xe8d5a1,p(x,v,3.091),p(x,v,2.982),.071,.067,8)
       }
    }
 }
}
function uplift(sg,p,k,d,level){
 const ivory=0xe1ddcf,charcoal=0x4b4841,build=!k
 for(const side of [-1,1])for(let j=0;j<=6;j++){
    const t=j*4.727-14.181,v=6.047*side
    if(build){post(sg,p,t,v,.183);continue}
    k.box(ivory,...p(t,v,1.482),.321,4.594,.332,p.angle)
    if(!level)continue
    k.box(0xd8d3c5,...p(t,v,.412),.459,.836,.451,p.angle)
    k.box(ivory,...p(t,v,.876),.488,.101,.492,p.angle)
    k.box(ivory,...p(t,v,3.371),.506,.159,.512,p.angle)
    if(level===2)for(const sign of [-1,1]){
       k.rod(ivory,p(t,v,2.668),p(t+sign*.786,v,3.542),.079,.077,6)
    }
 }
 if(build){
    bound(sg,p,-14.844,6.467,14.844,6.467)
    return
 }
 slab(k,d,p,-15.17,-6.723,15.17,6.723,0,0,0xbd946b)
 pitched(k,p,0,0,16.199,7.779,3.912,3.877,charcoal,0x493a30,level,0xab8861)
 for(const s of [-1,1]){
    k.box(ivory,...p(0,6.031*s,3.593),29.343,.37,.423,p.angle)
    k.box(0x796657,...p(0,6.489*s,-.946),30.368,1.621,.312,p.angle)
    if(level)for(const h of [.129,.989])k.box(ivory,...p(0,6.477,h),29.957,.101,.114,p.angle)
 }
 if(!level)return
 const n=level===2?173:61
 for(let i=0;i<=n;i++)k.box(ivory,...p(29.8*(i/n-.5),6.469,.562),.069,.861,.071,p.angle)
 for(let i=0;i<6;i++){
    const x=-11.815+4.727*i
    k.box(0xdfd2b5,...p(x,0,3.626),.139,.219,12.03,p.angle)
    k.rod(0x655545,p(x,0,3.562),p(x,0,3.242),.026)
    k.rod(0xe6d9b9,p(x,0,3.172),p(x,0,3.013),.149,.243,9)
 }
 if(level===2){
    for(let j=0;j<=3;j++){
       const u=-8.563+j*5.709
       for(const v of [-3.406,3.684]){
          k.rod(0x76614e,p(u,v,.014),p(u,v,.725),.074)
          k.rod(0xdddbcf,p(u,v,.662),p(u,v,.741),.73,.739,16)
          for(let j=0;j<6;j++){
             const ox=cos(j*PI/3),oz=sin(j*PI/3)
             k.box(0xe5decd,...p(u+ox*1.149,v+oz*1.149,.457),.423,.059,.437,p.angle-j*PI/3)
             for(const s of [-1,1]){
                const q=u+ox*1.337+s*oz*.177,m=v+oz*1.337-s*ox*.177
                k.rod(0xd6cdb9,p(q,m),p(q,m,.873),.031)
                k.rod(0xd6cdb9,p(q-ox*.346,m-oz*.346),p(q-ox*.346,m-oz*.346,.421),.028)
             }
             for(const h of [.691,.827])k.rod(0xdaceb4,p(u+ox*1.337+oz*.177,v+oz*1.337-ox*.177,h),p(u+ox*1.337-oz*.177,v+oz*1.337+ox*.177,h),.037)
          }
       }
    }
 }
}

// Retain the complete pier perimeter, cutting only where the inclined
// access crosses it. A separate deck query lets one stand above the
// boardwalk, or walk below it with 3 m clear to the soffit.
const high=30.072,sill=28.127,low=26.334
const zs=-13918.758
const left=-9989.263,first=-9984.802,right=-9971.896,last=-9963.256
const stairs=[[left,first,12,sill,high], [right,last,23,high,low]]
function linkLevel(x,smooth=false){
   if(x<=left)return sill
   if(x>=last)return low
   if(x>=first&&x<=right)return high
   const [a,b,n,y,h]=stairs[x<first?0:1]
   const f=(x-a)/(b-a)
   return y+(h-y)*(smooth?f:round(f*n)/n)
}
function cruise(sg,m,k,d,level){
 const {front,jetty}=m
 const build=!k,half=1.836
 const p=(x,v,h=0)=>[x,linkLevel(x)+h,zs+v]
 const s=(x,v,h=0)=>[x,linkLevel(x,true)+h,zs+v]
 if(build){
    sg.obstacle([first,zs-half,right,zs-half,right,zs+half,first,zs+half],sill,high-sill,high-sill-.322)
 }else{
    const top=place(0,zs,0,0)
    slab(k,d,top,first,-half,right,half,high,high,0x8e7250)
 }
 for(const [a,b,n,Y,H] of stairs){
    const width=(b-a)/n
    for(let j=0;j<=n;j++){
       const x=a+max(0,j-.5)*width,u=a+min(j+.5,n)*width
       const h=Y+(H-Y)*j/n
       const verts=[x,zs-half,u,zs-half,u,zs+half,x,zs+half]
       if(build)sg.obstacle(verts,h-.35,.35)
       else{
          k.box(0x916a43,(x+u)*.5,h-.143,zs,u-x+.002,.286,half*2)
          if(level){
             k.box(0xcdbb84,H>Y?x+.023:u-.023,h+.003,zs,.043,.009,half*2-.167)
             if(level===2)k.box(0x49433a,H>Y?x+.096:u-.096,h+.004,zs,.021,.008,half*2-.178)
          }
       }
    }
 }
 for(const sign of [-1,1]){
    for(const [a,b] of [[left,first],[first,right],[right,last]]){
       const v=half*sign,n=ceil((b-a)/1.774)
       for(let j=0;j<n;j++){
          const x=a+(b-a)*j/n,u=a+(b-a)*(j+1)/n
          if(build){
             const y=linkLevel(x,true),h=linkLevel(u,true)
             sg.obstacle([x,zs+v-.049,u,zs+v-.049,u,zs+v+.049,x,zs+v+.049],min(y,h)-.164,abs(y-h)+1.317,.039)
          }else{
             k.rod(beam,s(x,v,-.244),s(x,v,1.095),.068)
             k.rod(0x755638,s(x,v,1.097),s(u,v,1.098),.063,.061)
             k.rod(0x5d4732,s(x,v,-.223),s(u,v,-.223),.139)
             if(level){
                k.rod(steel,s(x,v,.121),s(u,v,.121),.023)
                d.wire.panel(s(x,v,.121),s(u,v,.121),s(u,v,1.049),s(x,v,1.049),x-left,u-left,.926)
             }
          }
       }
    }
    for(const x of [-9982.377,-9972.876]){
       if(build)sg.obstacle([x-.142,zs+half*sign-.142,x+.142,zs+half*sign-.142,x+.142,zs+half*sign+.142,x-.142,zs+half*sign+.142],25.141,4.786)
       else{
          k.rod(0x5e544a,p(x,half*sign,-5.914),p(x,half*sign,-.121),.144,.144,8)
          k.rod(dark,p(x,half*sign,-1.064),p(x-(x< -9976?-1:1),half*sign,-.251),.083)
       }
    }
 }
 for(const z of [-13942.127,-13894.761]){
    const q=place(-9940.721,z,0,low)
    for(const a of [-6.893,0,6.893])for(const b of [-2.999,2.986]){
       if(build)post(sg,q,a,b,.123)
       else k.rod(steel,q(a,b,-.226),q(a,b,2.978),.102,.094)
    }
    if(!build){
       pitched(k,q,0,0,8.486,3.789,3.112,1.116,0x66695c,beam,level,0x80795e)
       if(level===2)buoy(k,q,-6.777,2.849,1.127)
    }
 }
 if(!build){
    const shape=jetty.pts
    const outline=[]
    for(let j=4;j<shape.length-4;j+=2)outline.push(new T.Vector2(shape[j],shape[j+1]))
    const v=(q,h=0)=>[q.x,low+h,q.y]
    const tris=T.ShapeUtils.triangulateShape(outline,[])
    for(const [i,j,l] of tris)d.triangle([v(outline[i]),v(outline[j]),v(outline[l])],0x977f62,{x:0,z:1},jetty)
    for(let j=0;j<outline.length;j++){
       const a=outline[j],b=outline[(j+1)%outline.length]
       k.face(0x45443c,v(a),v(a,-.837),v(b,-.837),v(b))
       if(level)k.rod(steel,v(a,-.113),v(b,-.113),.078)
       if(level===2&&a.x> -9957){
          k.rod(0x504338,v(a,-.877),v(a,.311),.129,.124,7)
          k.rod(0x928d75,v(a,.311),v(a,.373),.161,.152,7)
       }
    }
 }
 const Q=place(-9988.719,zs,0,sill)
 for(const x of [-6.955,.026,6.841])for(const v of [-4.822,5.287]){
    if(build)post(sg,Q,x,v,.127,4.27)
    else{
       k.rod(beam,Q(x,v,-1.234),Q(x,v,4.599),.147,.148,8)
       for(const s of [-1,1])k.rod(dark,Q(x,v,3.286),Q(x+s*1.236,v,4.489),.084)
    }
 }
 if(!build){
    pitched(k,Q,0,.24,8.721,6.147,4.789,2.876,0x625747,beam,level)
    slab(k,d,Q,-7.861,-5.62,7.772,5.779,0,0,0xa5825f)
    for(const u of [-7.093,-.496,6.947])for(const v of [-5.044,0,5.324])k.rod(0x666051,Q(u,v,-3.489),Q(u,v,-.192),.18,.18,7)
    slab(k,d,Q,-7.178,5.779,-.963,25.194)
    pitched(k,place(-9992.646,zs-15.622,-.5*PI,sill),0,0,10.291,4.566,3.644,1.994,0x634e3b,beam,level)
 }
 for(let i=0;i<5;i++){
    for(const a of [-7.013,-1.262]){
       const v=6.093+4.642*i
       if(build)post(sg,Q,a,v,.149)
       else k.rod(dark,Q(a,v,-.214),Q(a,v,3.647),.166)
    }
 }
}
function cap(sg,w,k,d,level){
 if(!w)return
 const q=w.points.at(-1)
 const x=q.x,z=q.z,y=q.y,h=w.half-.047
 const p=place(x-.471*q.rz,z+.471*q.rx,atan2(q.rz,q.rx),y)
 if(!k){bound(sg,p,-h,0,h,0);return}
 slab(k,d,p,-h,0,h,.471)
 for(const a of [-h,h])k.rod(dark,p(a,0,-.196),p(a,0,1.074),.069,.069)
 for(const h1 of [.057,1.072])k.rod(beam,p(-h,0,h1),p(h,0,h1),.065)
 if(level)d.wire.panel(p(-h,0,.101),p(h,0,.101),p(h,0,1.014),p(-h,0,1.014),0,h*2,.914)
}
export function piers(sg,deckY){
 const east=sg.ways[42726],north=sg.ways[41018]
 const jetty=sg.ways[44767],front=sg.buildings[26690]
 const dock=sg.buildings[25739],white=sg.buildings[24899]
 const waterwalk=sg.ways[41039]?.bankWalk
 if(!east?.gangway||!north?.gangway||!jetty||!dock||!front||!white)return
 if(jetty.left!==-9980.875||front.name!=='Boat Plaza'||white.name!=='Pavilion By The Lake')return
 const m={jetty,front}
 for(const [f,h,b] of [[front,8.303,4.329],[white,7.9,3.493],[dock,7.799,3.767]]){
    f.flags|=1;f.h=h;f.bot=b
 }
 const e=east.pts
 const p=place(e[0],e[1],atan2(e[3]-e[1],e[2]-e[0]),L)
 const lake=place(-9731.713,-14505.597,.164,28.128)
 const landing=(x,z)=>{
    const [u,v]=p.at(x,z)
    if((abs(v)<=1.551&&u>=1.29&&u<=25.814)||(v>=-3.719&&v<=11.248&&u>=2.819&&u<=25.773))return p.y+H(u,v)
 }
 const old=east.civicY
 east.civic='bankwalk'
 east.civicY=(x,z)=>landing(x,z)??old(x,z)
 jetty.civic='bankwalk'
 jetty.civicWalk=new Float32Array([0,0,0,0])
 jetty.h=.1
 jetty.civicY=(x,z)=>sg.land(x,z)
 const change=north.civicY
 const first=north.pts
 north.pts=Float32Array.from([first[0]+(first[2]-first[0])*.307,first[1]+(first[3]-first[1])*.307,...first.slice(2)])
 north.civicY=(x,z)=>change(x,z)
 const t1=sg.tile(dock.x,dock.z),t2=sg.tile(white.x,white.z),t3=sg.tile(jetty.x,jetty.z)
 shed(sg,p);uplift(sg,lake);cruise(sg,m);cap(sg,waterwalk)
 return {
   landing,p,lake,
   surface(x,z,up){
     if(x> -9548&&x< -9500&&z< -14082&&z> -14127){
       const y=landing(x,z)
       if(y!=null&&y<=up)return y
     }
     if(x> -9751&&x< -9708&&z< -14491&&z> -14524){
       const [u,v]=lake.at(x,z)
       if(abs(u)<15.21&&abs(v)<=6.76&&28.128<=up)return 28.128
     }
     if(x> -9999&&x< -9928&&z> -13948&&z< -13889){
       if(abs(z-zs)<=1.857&&x>=left&&x<=last+.145){
           const h=linkLevel(x)
           if(h<=up)return h
       }else if(x>=last-.142&&contains(jetty,x,z)){
           if(low<=up)return low
       }else if(up>=sill){
           const a=x+9988.719,b=zs-z
           if(b>=-5.638&&b<=5.827&&a>=-7.871&&a<=7.798||b>=5.779&&b<25.207&&a>=-7.198&&a<=-.935)return sill
       }
     }
   },
   clear(x,z){
      if(bounds(dock,x,z)||bounds(white,x,z)||bounds(front,x,z)||contains(jetty,x,z))return true
      if(abs(z-zs)<3.647&&x>=-9994&&x<=-9961)return true
      if(abs(x+9731.713)<22&&abs(z+14505.597)<18)return true
      return x> -9548&&x< -9500&&z< -14082&&z> -14127&&landing(x,z)!=null
   },
   draw(tile,k,d,level){
     if(tile===t1){shed(sg,p,k,d,level);cap(sg,waterwalk,k,d,level)}
     if(tile===t2)uplift(sg,lake,k,d,level)
     if(tile===t3)cruise(sg,m,k,d,level)
   }
 }
}
