import {paint} from './materials.js'

const {atan2,ceil,hypot}=Math
const block=paint(0x625f65,35,.111),lime=paint(0xb9aea0,5,.215)
const seam=paint(0x4b4541,36,.045),frameStone=paint(0x9e978d,36,.193)
const moss=paint(0x403f39,5,.042),iron=paint(0x433c37,9,.072)
const band=paint(0x89848b,36,.123)
const stone=paint(0x8a837c,2,.123),coping=paint(0xc2b6a6,5,.246)
const timber=paint(0x683027,8,.279),post=paint(0x532820,11,.152)
const soil=paint(0x3c3724,2,.03),wood=paint(0x4f3932,11,.163)
const paving=paint(0x7b7778,8,.124),plank=paint(0x817d79,8,.124)
const turf=paint(0x687c37,30,.03),light=paint(0xfde4ad,0,-.76)
const mix=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t)
const add=([x,y,z],h)=>[x,y+h,z]
const span=(a,b)=>hypot(b[0]-a[0],b[2]-a[2])

function section(k,tone,a,b,c,d){
 // Match the diagonal used by the two support triangles.
 const tri=(a,b,c)=>{
  const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
  if(up>0)k.face(tone,a,b,c)
  else k.face(tone,a,c,b)
 }
 tri(a,b,c)
 tri(a,c,d)
}

function frame(a,b){
 const dx=b[0]-a[0],dz=b[2]-a[2],len=span(a,b)
 const p=(u,h=0,v=0)=>[a[0]+(u*dx-v*dz)/len,a[1]+h+(b[1]-a[1])*u/len,a[2]+(u*dz+v*dx)/len]
 return {p,len,yaw:atan2(dz,dx)}
}

// The low walk has a reddish timber balustrade with an open centre
// panel between split uprights. The short pickets survive the first LOD.
function handrail(k,a,b,high){
 const {len,p,yaw}=frame(a,b)
 const n=ceil(len/(high?2.26:1.837))
 const body=high?lime:timber,shaft=high?coping:post
 const bar=(h,r)=>k.rod(body,p(0,h),p(len,h),r,r,4)
 bar(high?.799:.952,high?.081:.058)
 if(k.level<0)return
 bar(.284,high?.095:.043)
 if(!high)bar(.733,.037)
 for(let i=0;i<=n;i++){
  const s=len*i/n
  if(high){
   k.box(shaft,...p(s,.503),.23,1.02,.23,yaw)
   k.box(coping,...p(s,.987),.256,.14,.256,yaw)
   continue
  }
  for(const d of [-.071,.071])k.box(shaft,...p(s+d,.531),.093,1.053,.143,yaw)
  k.box(body,...p(s,1.055),.256,.078,.175,yaw)
  if(!k.near)continue
  k.box(iron,...p(s,.056),.265,.132,.205,yaw)
  k.box(iron,...p(s,.964),.241,.038,.165,yaw)
  if(!i)continue
  for(const d of [.232,.773])k.box(shaft,...p(s-len*d/n,.508),.063,.831,.063,yaw)
  if(k.fine)for(const d of [.334,.671])k.box(body,...p(s-len*d/n,.508),.043,.451,.049,yaw)
  if(i%4===2)k.glow(p(s,.21,-.096),1.32,.078,.044,.016)
 }
}

function facing(k,panels,retained,start){
 for(let i=1;i<panels.length;i++){
  const a=panels[i-1],b=panels[i]
  const end=start+span(a.toe,b.toe)
  const joint=panels.length>2&&i>1&&i<5
  if(joint){
   k.face(i===3?seam:frameStone,a.toe,b.toe,b.brim,a.brim,1,[start,end,end,start])
   if(i===3&&k.near){
    for(let j=1;j<16;j++){
     const h=j/16,mid=mix(a.toe,b.brim,h)
     k.rod(iron,mix(a.toe,a.brim,h),mid,.022,.022,4)
     k.rod(iron,mid,mix(b.toe,b.brim,h),.022,.022,4)
    }
   }
  }else if(retained){
   // Intersect the lighter top band with the same two triangles
   // that carry the bank. The middle point lies on their diagonal.
   const h=.806,t=start+(end-start)*h
   const left=mix(a.toe,a.brim,h),right=mix(b.toe,b.brim,h),mid=mix(a.toe,b.brim,h)
   k.face(block,a.toe,b.toe,right,mid,1,[start,end,end,t])
   k.face(block,a.toe,mid,left,null,1,[start,t,start])
   k.face(band,mid,right,b.brim,null,1,[t,end,end])
   k.face(band,mid,b.brim,a.brim,left,1,[t,end,start,start])
  }else section(k,turf,a.toe,b.toe,b.brim,a.brim)
  start=end
 }
}

function flowerbed(k,a,b){
 const {p,len,yaw}=frame(a.lip,b.lip)
 k.face(wood,a.lip,b.lip,add(b.lip,.548),add(a.lip,.548))
 k.face(wood,a.bed,b.bed,add(b.bed,.548),add(a.bed,.548))
 k.tread(soil,add(a.lip,.491),add(b.lip,.491),add(b.bed,.491),add(a.bed,.491))
 for(const q of [a,b])k.face(wood,q.lip,q.bed,add(q.bed,.548),add(q.lip,.548))
 if(k.level<0)return
 for(const h of [.024,.541])k.rod(iron,p(0,h),p(len,h),.033,.033,5)
 if(!k.near)return
 const n=ceil(len/.238)
 for(let i=0;i<n;i++)k.box(wood,...p(len*(i+.5)/n,.265,.014),len/n-.017,.498,.072,yaw)
}

function deck(k,a,b){
 section(k,paving,a.edge,b.edge,b.toe,a.toe)
 const lower=(tone,l,r)=>k.face(tone,add(a.edge,l),add(b.edge,l),add(b.edge,r),add(a.edge,r))
 lower(moss,-.192,-1.92)
 lower(iron,-.192,-.107)
 lower(lime,-.107,0)
 if(!k.near)return
 const n=ceil(span(a.edge,b.edge)/.28)
 const point=(l,r,t)=>add(mix(l,r,t),.017)
 for(let i=0;i<n;i++){
  const u=(i+.039)/n,v=(i+.965)/n
  k.tread(i%3===0?plank:paving,point(a.edge,b.edge,u),point(a.edge,b.edge,v),point(a.toe,b.toe,v),point(a.toe,b.toe,u))
 }
}

function treePit(k,[x,y,z]){
 k.box(soil,x,y+.098,z,.92,.185,.92,0)
 for(const s of [-.43,.43]){
  k.box(wood,x+s,y+.14,z,.081,.254,.933,0)
  k.box(wood,x,y+.14,z+s,.782,.254,.081,0)
 }
 if(!k.near)return
 for(const s of [-1,1]){
  const top=[x+.06*s,y+1.09,z]
  k.rod(wood,[x+.37*s,y+.185,z],top,.024,.017,6)
  k.rod(iron,top,[x,y+1.09,z],.029)
 }
}

export function promenade(k,{a,b,panels,start,upper,stone:retained,planted,pit}){
 deck(k,a,b)
 if(pit)treePit(k,pit)
 handrail(k,a.guard,b.guard,false)
 facing(k,panels,retained,start)
 section(k,lime,a.brim,b.brim,b.top,a.top)
 section(k,stone,a.top,b.top,b.bed,a.bed)
 section(k,turf,a.bed,b.bed,b.rear,a.rear)
 if(!upper)return
 if(planted)flowerbed(k,a,b)
 else handrail(k,a.lip,b.lip,true)
 if(k.level>=0){
  k.face(coping,a.brim,b.brim,add(b.brim,.137),add(a.brim,.137))
  k.tread(coping,add(a.brim,.137),add(b.brim,.137),add(b.top,.065),add(a.top,.065))
  k.face(light,add(a.brim,-.033),add(b.brim,-.033),add(b.brim,-.006),add(a.brim,-.006))
  k.shadow(add(a.lip,.022),add(b.lip,.022),add(b.top,.022),add(a.top,.022),.441)
 }
}
