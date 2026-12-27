// The MRT station and the twin running bores have different sections.
// End returns close the remaining gaps around the two track envelopes.
import {colors,railPoint} from './rail-data.js'
const {cos,sin,floor,max,min,abs,PI}=Math
const aluminium=0x969f9d, stainless=0xb5bfbe,night=0x1f2a2a,porcelain=0xe0dfd2
const slot=0x434c4c, shadow=0x435255,grout=0x7f8886
export function platformFinish(k,q,near){
 const line=q.line,S=q.route.span,W=q.envelope
 const p=(a,h,b)=>railPoint(q,a,b,h)
 const box=(c,x,y,z,w,h,d)=>k.box(c,...p(x,y,z),w,h,d,q.yaw)
 const stripe=colors[line],radius=2.083
 const wood=line==='TE',circle=line==='CC',blue=line==='DT',violet=line==='NE'
 const warm=wood?0xffedc0:circle?0xfffcdf:blue?0xe8f2fb:0xf9faed
 const paint=wood?0x8d684a:circle?0xc5b998:blue?0xadc2c5:violet?0xbda9b8:0xa8afaa
 const ceilingHeight=3.614
 for(const s of [-1,1]){
   const z=s*S
   const center=max(.02,q.w-radius),wing=max(.023,W-radius-q.w)
   box(aluminium,0,1.131,z,center*2,5.417,.255)
   box(0x525f5d,0,4.933,z,2*W,3.827,.268)
   box(slot,0,-1.817,z,2*W,.742,.268)
   const ribZ=z-s*.199
   for(const u of [-1,1]){
      const x=u*(W-wing*.5)
      box(shadow,x,1.13,z,wing,5.49,.275)
      box(slot,u*min(W-.03,q.w+radius+.087),1.264,ribZ,.192,4.585,.181)
      box(slot,u*max(.035,q.w-radius-.064),1.264,ribZ,.141,4.585,.181)
   }
   const seat=q.side?q.w+radius+wing*.52:0
   for(const x of q.side?[seat,-seat]:[seat]){
      const w=q.side?wing:center*2
      box(grout,x,.308,ribZ,w,.561,.198)
      box(porcelain,x,1.832,ribZ,w,2.763,.178)
      box(stripe,x,2.986,ribZ-s*.104,w,.159,.053)
      box(0x282f30,x,3.441,ribZ,w,.392,.233)
      box(slot,x,1.195,ribZ-s*.118,1.681,2.386,.166)
      box(aluminium,x,1.169,ribZ-s*.216,1.566,2.316,.063)
      box(shadow,x,1.169,ribZ-s*.252,.076,2.311,.031)
      for(const t of [-1,1]){
         box(0x374e53,x+t*.389,1.66,ribZ-s*.266,.394,.581,.038)
         box(stainless,x+t*.389,1.104,ribZ-s*.279,.641,.069,.044)
         if(near)for(let j=0;j<6;j++)
            box(grout,x+t*.389,.211+j*.047,ribZ-s*.257,.419,.016,.021)
      }
      k.mode=4
      box(0x688269,x,2.614,ribZ-s*.159,.756,.258,.082)
      box(0xf9f3d4,x,2.616,ribZ-s*.201,.413,.052,.023)
      k.mode=0
      if(near)for(let j=0;j<6;j++)box(0x838986,x,3.29+j*.058,ribZ-s*.126,w,.023,.049)
   }
   const X=q.edge*s
   if(!q.side){
      box(slot,X,3.221,0,.261,.791,2*S)
      box(stripe,X-s*.14,3.426,0,.028,.151,2*S)
   }
   // A continuous baffle hides the irregular reveal where the short
   // platform-screen-door modules meet the two end returns.
   const t=q.side?-s:s
   for(const u of [-1,1])box(slot,X,1.474,u*(S-2.537),.173,2.968,5.33)
   if(!near)continue
   for(let i=0;i<q.route.count;i++){
      const z=(i-.5*(q.route.count-1))*23.11
      const a=X-t*.113
      for(const v of [-1,1]){
         box(stainless,a,3.104,z+v*5.735,.099,.642,.325)
         box(grout,a-t*.05,3.109,z+v*5.735,.037,.557,.04)
      }
   }
   const U=s*(q.edge*.68)
   box(shadow,U,3.552,0,.33,.116,S*2-.181)
   k.mode=4;box(warm,U,3.481,0,.122,.041,S*2-.188);k.mode=0
 }
 // Fine parallel louvres between the rows of downlights. Each station
 // uses the same prefabricated profile and a different finish.
 const width=q.side?W-.654:min(5.946,q.edge-.23)
 if(near){
   for(let j=-17;j<=17;j++){
      const x=width*j/17
      const c=wood?(j%3===1?0x8a6144:0xac825c):circle?(j%3===1?0xb9a783:0xc5ba9f):j%2?0x788385:paint
      const y=ceilingHeight-.013*(1+sin(.733*j+q.index))
      box(c,x,y,0,.107,.095,S*2-.277)
   }
   for(let j=-floor((S-1)/5.61);j<=floor((S-1)/5.61);j++){
      const z=5.61*j
      box(0x7a8180,0,3.564,z,2*width+.237,.126,.132)
      for(const side of [-1,1]){
         const x=side*min(width*.73,3.661)
         box(slot,x,3.432,z,.77,.133,.182)
         k.mode=4;box(warm,x,3.358,z,.656,.046,.143);k.mode=0
      }
   }
 }
 const n=floor((S-2)/11.69)
 for(let j=-n;j<=n;j++){
    const z=11.69*j
    for(const s of [-1,1]){
       box(0x758283,.366*s,1.552,z,.067,2.956,1.113)
       box(stainless,.402*s,1.546,z,.031,2.89,1.009)
       box(paint,.425*s,1.653,z,.026,2.56,.931)
       box(stripe,.447*s,2.37,z,.037,.117,.928)
       box(0x3a4849,.455*s,2.127,z,.034,.347,.936)
       if(near)for(let i=0;i<5;i++)box(0xd6d6c8,.472*s,2.066+.037*i,z+.056,.016,.017,.549-.041*(i%3))
    }
    box(0x596365,0,.104,z,.869,.22,1.193)
    box(0x495454,0,3.099,z,.91,.189,1.297)
    k.mode=4;box(warm,0,3.201,z,.895,.057,1.285);k.mode=0
    box(aluminium,0,3.388,z,1.108,.326,1.472)
 }
}
export function entranceGlass(k,point,bar,route){
 const stripe=colors[route.id]
 // Two shadowed glass leaves indicate the entrance interaction. The
 // transfer to the deep platform itself is handled by the passenger state.
 for(const side of [-1,1]){
   bar(0x3c5258,side*.756,1.227,3.066,1.493,2.456,.075)
   bar(0x637b7b,side*.756,1.381,3.008,1.385,1.919,.038)
   for(const a of [-1,1])bar(stainless,side*(.756+.702*a),1.22,2.953,.054,2.431,.079)
   bar(stripe,side*.756,1.183,2.977,1.426,.068,.027)
   bar(0xced6ce,side*.756,1.248,2.976,1.425,.026,.028)
   bar(stainless,side*.133,1.191,2.902,.044,.639,.069)
   bar(0x45555a,side*1.577,1.757,1.526,.124,1.224,3.051)
   bar(stainless,side*1.511,1.179,1.52,.126,.069,3.052)
   for(const z of [.182,1.468,2.841])bar(aluminium,side*1.518,1.99,z,.134,2.817,.113)
   k.rod(0xb9c5c2,point(side*1.316,1.047,.154),point(side*1.316,1.047,2.667),.044)
   for(const z of [.184,2.637])k.rod(0x899a99,point(side*1.316,.037,z),point(side*1.316,1.047,z),.039)
 }
 bar(0x303d41,0,2.802,3.046,3.047,.784,.127)
 bar(stripe,0,2.593,2.981,2.854,.137,.043)
 for(const z of [.492,1.366,2.469]){
   k.mode=4;bar(0xfff9e7,0,3.349,z,2.519,.041,.169);k.mode=0
 }
 for(let i=0;i<4;i++)bar(0xbca348,0,.0915,-.168+.117*i,2.331,.007,.077)
}
