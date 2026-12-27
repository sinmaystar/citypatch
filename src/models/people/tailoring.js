// Drape plackets, pockets and webbing on the real shirt. Project onto
// the triangles once, when this garment is made. No per-frame raycasts.
const {sin,cos,PI,abs,min,pow}=Math
const shirt=3,trim=7,bag=6
const shade=(slot,n,c=0xffffff)=>[slot,n,c]
export function fabricDepth(b,start){
 const {pos,idx}=b,end=idx.length
 return (x,y)=>{
   let z=0
   for(let i=start;i<end;i+=3){
     const a=idx[i]*3,d=idx[i+1]*3,e=idx[i+2]*3
     const ax=pos[a],ay=pos[a+1],u=pos[d]-ax,v=pos[d+1]-ay,w=pos[e]-ax,r=pos[e+1]-ay
     const det=u*r-v*w
     if(abs(det)<1e-12)continue
     const s=((x-ax)*r-(y-ay)*w)/det,t=(u*(y-ay)-v*(x-ax))/det
     if(s>=-.0001&&t>=-.0001&&s+t<=1.0001)z=min(z,pos[a+2]*(1-s-t)+s*pos[d+2]+t*pos[e+2])
   }
   return z
 }
}
function overlay(b,depth,color,span,y0,y1,distance,n=4,h=6){
 const shape=(u,t)=>{
    const y=y0+(y1-y0)*t
    const [left,right]=span(t,y)
    const x=left+(right-left)*u
    return [x,y,depth(x,y)-distance,.901+.105*sin(PI*u)]
 }
 b.surface(color,b.middle?2:n,b.middle?3:h,shape,false)
}
export function dressShirt(b,depth,slim){
 const {loft,box,ell,middle}=b
 if(!middle){
    // Folded, curved points and a button-down seam. The shaded outer rim
    // is part of the collar, including at steep yaw to the camera.
    overlay(b,depth,shade(shirt,.847),()=>[-.014,.014],.068,.517,.0026,3,23)
    overlay(b,depth,shade(shirt,1.056),()=>[-.012,.012],.073,.516,.0035,3,21)
    for(let j=0;j<6;j++){
       const y=.459-j*.0722
       const z=depth(0,y)-.0058
       ell(shade(shirt,.728),0,y,z,.005,.005,.0025,7)
       ell(shade(shirt,1.375),0,y,z-.0013,.004,.004,.0024,7)
    }
 }
 // Stand, underfold and collar points share the rounded neck. Leave
 // the top button open for a narrow V between the two leaves.
 b.surface(shade(shirt,1.058),middle?14:26,middle?4:7,(u,t)=>{
    const a=(u-.5)*2*(PI-.376+.273*t),c=cos(a),v=sin(a)
    const edge=Math.max(0,-c)
    const h=.562-.041*t-.014*edge-.0054*edge*t
    const w=.058*slim+.023*t+.0046*sin(t*PI)
    const d=.058+.022*t+.007*sin(t*PI)
    return [w*v,h,.005+d*c,.823+.134*sin(PI*t)-.033*t]
 },false)
 for(const s of [-1,1]){
    for(let layer=0;layer<(middle?1:2);layer++)b.surface(shade(shirt,layer?1.173:.643),middle?3:7,middle?5:10,(u,t)=>{
       if(s<0)u=1-u
       const x=s*(.043+(.014+.065*u-.043)*t+.0026*sin(PI*t)-.0017*layer*(u-.5))
       const y=.459+(.081-.017*u)*t+.0023*sin(PI*t)+.004*layer
       const contact=depth(x,y)
       const upper=-.073+.028*u
       const k=Math.max(0,Math.min(1,(y-.508)/.021))
       const z=(contact-.0061)*(1-k)+upper*k-.0056*sin(PI*t)-.0034*layer
       return [x,y,z,.813+.21*sin(PI*u)+.047*t]
    },false)
 }
 const ox=.077*slim
 const width=.04*slim
 const pocket=t=>[ox-width*(1-.237*pow(1-t,13)),ox+width*(1-.237*pow(1-t,13))]
 overlay(b,depth,shade(shirt,.855),pocket,.331,.411,.0032)
 overlay(b,depth,shade(shirt,1.06),pocket,.334,.409,.0046)
 overlay(b,depth,shade(shirt,1.178),pocket,.399,.411,.0063,5,2)
 if(!middle){
    const px=ox-.014
    box(shade(0,1,0x353e45),px,.408,depth(px,.408)-.009,.0056,.034,.005,0,.207,.11)
 }
 for(const s of [-1,1]){
    b.rod(trim,[s*.077,.518,depth(s*.077,.518)-.012],[s*.068,.541,-.021],.0055,.0058,5)
    b.rod(trim,[s*.068,.541,-.021],[s*.054,.544,.036],.0058,.0056,5)
    overlay(b,depth,trim,t=>{
       const x=s*(.006+.071*t)
       return [x-.0057,x+.0057]
    },.298,.518,.012,2,16)
 }
 const z=depth(0,.303)-.021
 box(trim,0,.271,z,.072,.092,.006,.039,.017,-.138)
 box(shade(0,1,0xe1e2d8),0,.267,z-.005,.062,.072,.004,.039,.017,-.138)
 box(shade(0,1,0x587185),-.017,.281,z-.009,.021,.024,.004,.039,.017,-.138)
 if(!middle){
   for(let j=0;j<4;j++)box(shade(0,1,0x728385),.011,.292-j*.008,z-.011+j*.001,.026,.003,.002,.039,.017,-.138)
   box(trim,0,.247,z-.006,.048,.004,.002,.039,.017,-.138)
   box(shade(0,1,0x817567),0,.311,z-.004,.015,.024,.009,.039)
 }
}
export function raceTop(b,depth){
 const trimLine=shade(trim,.861)
 for(const s of [-1,1]){
    overlay(b,depth,trimLine,t=>{
        const x=s*(.066+.091*Math.sqrt(1.0001-t))
        return [x-.003,x+.003]
    },.365,.523,.0031,2,18)
 }
 b.loft(shade(6,.847),[[.111,.167,.12],[.098,.169,.121],[.074,.169,.12],[.072,.163,.118]],0,0,0,22)
 b.loft(bag,[[.127,.04,.018],[.121,.075,.028],[.099,.086,.029],[.068,.084,.024],[.062,.064,.017],[.059,0]],0,0,-.128,15,.578)
 b.box(trim,0,.104,-.157,.133,.004,.002)
 if(!b.middle)b.box(shade(0,.98,0xa8acac),.057,.098,-.16,.005,.018,.004,-.11)
 overlay(b,depth,trim,()=>[-.095,-.046],.376,.384,.0027,5,2)
}
function wovenStrap(b,s,track){
 const n=b.middle?5:9
 // Loft the thickness following the centreline over the shoulder.
 b.surface(bag,n,track.length,(u,t,i,j)=>{
    const [x,y,z,r]=track[j]
    const a=track[Math.max(0,j-1)],d=track[min(j+1,track.length-1)]
    const gy=d[1]-a[1],gz=d[2]-a[2],w=Math.hypot(gy,gz)
    const v=2*PI*u,k=cos(v),m=sin(v)
    const thick=.009*Math.sign(k)*pow(abs(k),.633)
    const wide=r*Math.sign(m)*pow(abs(m),.639)
    return [x*s+wide,y+thick*gz/w,z-thick*gy/w,.731+.225*abs(k)]
 })
}
export function travelPack(b,slim){
 const {loft,box,rod,middle}=b
 const cloth=shade(bag,.788)
 const edge=shade(bag,1.28)
 const metal=shade(0,1,0x968975)
 const width=slim*.117
 for(const s of [-1,1]){
    const path=[
      [.112,.423,.142,.023],[.126,.482,.081,.023],[.122,.509,.052,.023],[.114,.522,.013,.024],
      [.114,.521,-.033,.024],[.113,.507,-.069,.024],[.115,.467,-.102,.024],
      [.117,.427,-.116,.024],[.117,.371,-.122,.022],[.117,.306,-.119,.02],
      [.119,.259,-.099,.016],[.129,.222,-.061,.015],[.143,.194,-.012,.015],
      [.144,.164,.057,.014],[.117,.128,.151,.013]
    ]
    for(const k of path)k[0]*=slim
    wovenStrap(b,s,path)
    box(shade(0,1,0x313738),s*width,.304,-.123,.046,.031,.021,.017,s*.052,.063)
    box(edge,s*width,.302,-.136,.027,.013,.003,.017,s*.052,.063)
    if(!middle){
      for(const k of [-1,1]){
         const p=j=>[s*path[j][0]+k*(path[j][3]-.006),path[j][1],path[j][2]-.0064]
         for(let j=7;j<=9;j++)rod(edge,p(j-1),p(j),.0012,.0011,5)
      }
      box(metal,s*width,.316,-.135,.038,.005,.005)
    }
 }
 loft(bag,[[.468,0],[.464,.054,.042],[.451,.096,.071],[.431,.119,.083],[.402,.132,.086],
     [.279,.138,.091,0,0,.959,.003],[.194,.14,.093,0,0,1,.002],[.112,.14,.092,0,0,.931,.002],
     [.081,.134,.086],[.064,.121,.076],[.056,.092,.056],[.055,0]],0,0,.165,middle?16:22,.619)
 loft(cloth,[[.278,0],[.274,.077,.032],[.264,.104,.039],[.246,.112,.04],[.143,.11,.041],[.11,.097,.031],[.103,.071,.025],[.102,0]],0,0,.247,middle?14:21,.581)
 if(!middle){
    loft(cloth,[[.105,.139,.088],[.078,.136,.084],[.062,.123,.074],[.056,.108,.061]],0,0,.166,22,.61)
    for(const s of [-1,1]){
      rod(edge,[s*.121,.445,.194],[s*.136,.364,.21],.003,.003,5)
      rod(edge,[s*.136,.364,.21],[s*.138,.126,.203],.003,.003,5)
    }
    for(const q of [-1,1])rod(edge,[q*.04,.446,.168],[q*.024,.482,.162],.007,.008,6)
    rod(edge,[-.025,.481,.162],[.025,.481,.162],.008,.008,6)
    box(shade(trim,1.22),0,.178,.29,.051,.026,.006)
    box(metal,.004,.178,.295,.029,.004,.002)
 }
 box(edge,0,.243,.288,.185,.006,.005)
 box(metal,.071,.231,.294,.009,.029,.004,-.19)
}

// A knit Henley for the two readers. Follow the chest under the pocket
// flap so the trim remains attached while the arms lift the folio.
export function readerTop(b,depth){
 const dark=shade(shirt,.673),thread=shade(shirt,1.133)
 const width=t=>.052-.008*pow(1-t,9)
 const pocket=t=>[-.089-width(t),-.089+width(t)]
 overlay(b,depth,dark,pocket,.294,.406,.0026,7,13)
 overlay(b,depth,thread,t=>[-.087-width(t),-.091+width(t)],.297,.406,.0046,7,13)
 overlay(b,depth,shade(shirt,.854),pocket,.389,.401,.00645,7,4)
 overlay(b,depth,shade(shirt,1.061),pocket,.392,.405,.00768,7,4)
 if(b.middle)return
 const widthAt=t=>.014-.005*pow(1-t,6)
 overlay(b,depth,dark,t=>[-widthAt(t),widthAt(t)],.408,.524,.0032,4,13)
 overlay(b,depth,thread,t=>[-widthAt(t)+.0019,widthAt(t)-.0019],.41,.525,.0046,4,13)
 overlay(b,depth,dark,t=>[-.001,.001+.006*pow(t,5)],.419,.525,.0064,2,9)
 for(const y of [.424,.462,.495]){
    const z=depth(0,y)-.0082
    b.ell(shade(0,1,0x6e533e),0,y,z,.00561,.00583,.00232,9)
    b.ell(shade(0,1,0xb69975),0,y,z-.0018,.00412,.00404,.00161,9)
 }
 // Small woven tab, sewn through the outer pocket edge.
 overlay(b,depth,shade(0,1,0x3b4a53),()=>[-.144,-.131],.363,.388,.00768,3,4)
 overlay(b,depth,shade(0,1,0xc1ac77),()=>[-.143,-.132],.381,.383,.00901,2,2)
}

