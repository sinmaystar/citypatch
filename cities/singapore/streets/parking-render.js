import earcut from 'three/src/extras/lib/earcut.js'
const {sin,cos,PI,max,min,floor,abs}=Math
const pad={type:19,flags:0,h:4.8}
const aluminum=0x9caaa7,edge=0x374740,dark=0x122527,pale=0xe5e4d9,blue=0x1755a0
const orange=0xe69327,red=0xb74436
function pave(bed,sg,shape){
 const xyz=Array.from(shape.pts),holes=[]
 for(const ring of shape.holes){
   holes.push(xyz.length*.5)
   xyz.push(...ring.pts)
 }
 const ix=earcut(xyz,holes,2)
 const pt=i=>[xyz[2*i],xyz[2*i+1],xyz[2*i],xyz[2*i+1]]
 bed.bias=-.054;bed.before=-1e4;bed.after=1e4
 for(let i=0;i<ix.length;i+=3)bed.stamp(sg,pad,[pt(ix[i]),pt(ix[i+1]),pt(ix[i+2])],1,12.17)
}
function rectangle(bed,sg,x,z,yaw,width,length,mode,bias,id){
 const dx=cos(yaw),dz=sin(yaw),w=width*.5
 const pt=(u,v)=>[x+u*dx+(v-length*.5)*dz,z+u*dz-(v-length*.5)*dx,u,v]
 bed.bias=bias;bed.before=length;bed.after=id
 bed.stamp(sg,pad,[pt(-w,0),pt(w,0),pt(w,length),pt(-w,length)],w,mode)
}
function markers(bed,sg,lot){
 const {gate}=lot
 const arrow=(x,z,angle,length,d)=>{
   const ax=cos(angle),az=sin(angle),X=x-d*ax,Z=z-d*az
   rectangle(bed,sg,X,Z,angle,1.02,length,16,.025,0)
 }
 for(const [x,z,angle] of lot.arrows)arrow(x/64,z/64,angle/1e5,2.438,0)
 if(gate.shared)return
 const {x,z,yaw}=gate
 const dx=sin(yaw),dz=-cos(yaw)
 arrow(x+dx*2.815,z+dz*2.815,yaw,2.617,1.099)
 arrow(x+dx*2.815,z+dz*2.815,yaw+PI,2.617,1.099)
 if(lot.style===1){
   rectangle(bed,sg,x+dx*.69,z+dz*.69,yaw,4.411,.496,17,.033,0)
 }
}
function entry(kit,labels,sg,lot,near){
 const {side,offset,x,z,yaw}=lot.gate
 if(!side||lot.gate.shared)return
 const u=cos(yaw),v=sin(yaw)
 const X=x+u*side+v*offset,Z=z+v*side-u*offset
 if(sg.inside(X,Z)||sg.land(X,Z)<.17)return
 const y=sg.land(X,Z)
 const p=(a,h,b)=>[X+u*a+v*b,y+h,Z+v*a-u*b]
 const box=(c,a,h,b,w,H,d)=>kit.box(c,...p(a,h,b),w,H,d,yaw)
 const post=(c,a,b,h,H,r)=>kit.rod(c,p(a,h,b),p(a,H,b),r,r,near?8:4)
 const label=(txt,c,a,h,b,w,H)=>{
    const z=b-.007
    labels.label(txt,c,p(a-w*.5,h-H*.5,z),p(a+w*.5,h-H*.5,z),p(a+w*.5,h+H*.5,z),p(a-w*.5,h+H*.5,z))
 }
 for(const a of [-.587,.587]){
    post(aluminum,a,.064,-.229,3.24,.061)
    box(0xa19d8c,a,.035,.069,.37,.282,.391)
 }
 box(edge,0,2.177,0,1.836,2.343,.108)
 box(pale,0,2.177,-.06,1.774,2.281,.027)
 box(blue,0,2.692,-.077,1.685,1.173,.026)
 // A front-facing sign on a pair of galvanized uprights. The backing
 // stays plain; no mirrored lettering on the exit side.
 label('P',5,-.435,2.691,-.095,.679,1.046)
 box(0xf4f3ee,0,1.835,-.075,1.663,.394,.021)
 box(lot.style?0xc06122:0x287262,0,1.392,-.081,1.664,.441,.029)
 label(lot.gate.title||lot.ref||'IN',6,.357,2.713,-.092,.889,.382)
 if(near){
   for(const a of [-.508,.508])box(edge,a,3.416,-.189,.053,.068,.627)
   box(edge,0,3.406,-.505,1.388,.106,.161)
   box(0xfbf6db,0,3.333,-.492,1.313,.038,.124)
 }
 label(lot.name,2,0,1.832,-.091,1.627,.343)
 label(lot.style?'HDB CAR PARK':'PARKING',4,0,1.397,-.097,1.556,.345)
 if(!near&&lot.style!==1)return
 for(const a of [-.764,.764])for(const h of [2.182,3.22])post(aluminum,a,-.092,h,h+.037,.018)
 for(const h of [1.536,2.108,2.91])box(aluminum,0,h,.078,1.609,.069,.055)
 if(lot.style!==1)return
 // Electronic-parking cabinet and raised barrier at the shoulder. The
 // beam points upward so an arriving driver never hits an invisible arm.
 const sideIn=-Math.sign(side)
 const A=sideIn*.697,B=.912
 box(0x92938a,A,.069,B,.936,.261,2.811)
 for(const u of [-.48,.48])for(let j=-2;j<=2;j++){
    box(j%2?dark:orange,A+u,.111,B+j*.509,.031,.16,.495)
 }
 box(0x577369,A,.784,B,.484,1.203,.564)
 box(0x287064,A,1.417,B,.556,.394,.613)
 box(dark,A,1.439,B-.315,.467,.256,.048)
 box(0x4fdb82,A,1.453,B-.341,.323,.065,.015)
 box(dark,A,1.682,B,.577,.156,.641)
 post(0x283c39,A,B,1.744,1.867,.066)
 post(0xcd9245,A,B,1.867,1.998,.072)
 const base=p(A+sideIn*.316,1.419,B)
 const bar=i=>[base[0]+sideIn*u*i*.026,base[1]+i*.344,base[2]+sideIn*v*i*.026]
 for(let i=0;i<9;i++)kit.rod(i%2?red:pale,bar(i),bar(i+1),.066,.066,4)
 for(const r of [-1,1]){
   post(orange,A,B+r,-.044,.916,.069)
   post(dark,A,B+r,.637,.731,.073)
 }
}
export function parkingTile(sg,tile,level,paving,kit,labels){
 const lots=sg.parking?.tiles.get(tile.id)
 if(!lots||!level)return
 const near=level===2
 const {bias,before,after}=paving
 for(const lot of lots){
   for(const shape of lot.groups)pave(paving,sg,shape)
   for(const q of lot.slots){
      const dye=(q.id*13+lot.osm*31)%277/277
      const mode=(lot.style?14:13)+.431+.391*dye
      rectangle(paving,sg,q.x,q.z,q.yaw,q.width-.012,q.length,mode,-.041,q.id)
   }
   for(const garden of lot.garden)planter(kit,sg,garden,near)
   markers(paving,sg,lot)
   entry(kit,labels,sg,lot,near)
 }
 paving.bias=bias;paving.before=before;paving.after=after
}

function planter(k,sg,g,near){
 const {x,y,z,yaw,wide,kind}=g
 const u=cos(yaw),v=sin(yaw)
 const p=(a,d,h)=>{
   const X=x+u*a+v*d,Z=z+v*a-u*d
   return [X,sg.land(X,Z)+h,Z]
 }
 const w=wide?1.075:.623,t=wide?2.211:.641
 const q=.226
 // Rounded planter corners are easier to swing past than a square curb.
 const corners=[[-w,-t+q],[-w+q,-t],[w-q,-t],[w,-t+q],[w,t-q],[w-q,t],[-w+q,t],[-w,t-q]]
 const inner=([a,b])=>[a*(1-.126/w),b*(1-.126/t)]
 const h=.186
 for(let j=0;j<8;j++){
    const a=corners[j],b=corners[(j+1)%8],A=inner(a),B=inner(b)
    k.face(0x898676,p(...a,-.035),p(...b,-.035),p(...b,h),p(...a,h))
    k.face(0xb0ac9e,p(...a,h),p(...b,h),p(...B,h),p(...A,h))
    if(near)k.face(0x575548,p(...A,h),p(...B,h),p(...B,.15),p(...A,.15))
    k.face(0x46522c,p(...A,.152),p(...B,.152),p(0,0,.151))
 }
 if(kind!==1)return
 const post=(a,b,r,R=r)=>k.rod(0x747c77,[x,y+a,z],[x,y+b,z],r,R,near?7:4)
 post(.15,.61,.117)
 post(.58,7.1,.084,.049)
 for(const s of [-1,1]){
    const U=u*s,V=v*s
    k.rod(0x808881,[x,y+6.754,z],[x+U*.776,y+7.171,z+V*.776],.037,.034,4)
    k.box(edge,x+U*.964,y+7.174,z+V*.964,.632,.117,.368,yaw)
    k.box(pale,x+U*.982,y+7.098,z+V*.982,.556,.061,.302,yaw)
 }
}
