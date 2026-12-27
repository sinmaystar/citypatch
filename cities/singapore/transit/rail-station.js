import * as T from 'three'
import {pair,pose} from './rail-model.js'
import {platformFinish,entranceGlass} from './rail-hall.js'
import {TrackKit} from './rail-viaduct.js'
import {CAR,DOORS,railPoint,centre,channels,colors} from './rail-data.js'
import {t} from '../travel/messages.js'
const {PI,cos,sin,min,max,ceil,round,abs}=Math
const rail=0x8d9490,slate=0x4f5e61,ink=0x1b3032,stone=0xcac9bd,pale=0xdcdcd2,white=0xf3f3e9
const amber=0xeac451,warm=0xf2e19c,sage=0x5b9a82
function signs(q,root){
 const c=document.createElement('canvas')
 c.width=1024;c.height=1024
 const ctx=c.getContext('2d')
 const face=(t,size,x,y,w,col='#f8f6ed',bold=600)=>{
   ctx.fillStyle=col;ctx.font=bold+' '+size+'px "Helvetica Neue",Arial,"PingFang SC",sans-serif'
   ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t,x,y,w)
 }
 const badge=(a,x,y)=>{
   ctx.fillStyle=channels[a.line];ctx.beginPath();ctx.roundRect(x,y-52,186,104,52);ctx.fill()
   face(a.code==='CG0'?'CG':a.code,57,x+21,y+4,145)
 }
 ctx.fillStyle='#12242c';ctx.fillRect(0,0,1024,1024)
 badge(q,22,94);face(q.name,94,232,79,761);if(q.localizedName!==q.name)face(q.localizedName,43,235,152,666,'#c4d3d3',400)
 ctx.fillStyle='#ffd253';ctx.fillRect(0,211,1024,181)
 face(t('rail.exit-sign'),97,42,302,923,'#162a32',700)
 ctx.fillStyle=q.other?'#142428':channels[q.line];ctx.fillRect(0,407,1024,216)
 if(q.other){
    badge(q,17,518);badge(q.other,206,518)
    face(q.name,83,420,481,588);if(q.localizedName!==q.name)face(q.localizedName,48,422,571,581)
 }else{
    ctx.fillStyle='#faf6e4';ctx.beginPath();ctx.roundRect(17,441,203,139,43);ctx.fill()
    face(q.code,63,38,515,162,channels[q.line],770)
    face(q.name,83,259,485,726);if(q.localizedName!==q.name)face(q.localizedName,49,262,572,682)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const pts=[],uv=[],ix=[]
 function board(i,a,b,h){
   const V=[[0,197],[211,181],[407,216]][i]
   const first=pts.length/3
   pts.push(...a,...b,b[0],b[1]+h,b[2],a[0],a[1]+h,a[2])
   const y=1-(V[0]+V[1]-2)/1024,Y=1-(V[0]+2)/1024
   uv.push(.006,y,.994,y,.994,Y,.006,Y);ix.push(first,first+1,first+2,first,first+2,first+3)
 }
 function put(){
   if(!pts.length)return
   const g=new T.BufferGeometry().setIndex(ix)
   g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
   mat.userData.disposable=true
   const mesh=new T.Mesh(g,mat);mesh.name='MRT • '+q.code+' '+q.name
   mesh.layers.enable(5);root.add(mesh)
   pts.length=uv.length=ix.length=0
 }
 return {board,put}
}
function structure(sg,q,k,root,level){
 const END=q.route.span,start=root.children.length,scale=END/74.8
 const p=(u,y,v)=>railPoint(q,u,v,y)
 const box=(c,x,y,z,w,h,l)=>k.box(c,...p(x,y,z),w,h,l,q.yaw)
 const rod=(c,a,b,r,R=r,N=6)=>k.rod(c,p(...a),p(...b),r,R,N)
 const near=level===2,mid=level>0
 const text=mid?signs(q,root):null
 const board=(id,u,h,d,w,H)=>{
   box(0x1b3035,u,h+H*.5,d,w+.034,H+.056,.141)
   for(const s of [1,-1])text.board(id,p(u+s*w*.5,h,d+s*.076),p(u-s*w*.5,h,d+s*.076),H)
 }
 const sideboard=(id,u,h,d,w,H,s=1)=>{
   box(0x1b3035,u,h+H*.5,d,.121,H+.056,w+.034)
   text.board(id,p(u+s*.065,h,d-s*w*.5),p(u+s*.065,h,d+s*w*.5),H)
 }
 const floor=(a,b,z,Z,height,c,mode=2)=>{
   k.surface(c,p(a,height,z),p(b,height,z),p(b,height,Z),p(a,height,Z),a,b,z,Z,mode)
 }
 const W=q.envelope
 const ranges=q.outer?[[-q.edge,-q.outer.edge],[q.outer.edge,q.edge]]:
   q.side?[[-q.deck,-q.edge],[q.edge,q.deck]]:[[-q.edge,q.edge]]
 for(const [a,b] of ranges){
   const surface=(u,v,i,j)=>{
     if(u>=v||i>=j)return
     floor(u,v,i,j,0,0xc4c0b3)
     box(0xa4a79e,(u+v)*.5,-.554,(i+j)*.5,v-u,1.083,j-i)
   }
   const m=q.stair,u=q.stairX
   if(!m||a>u||b<u)surface(a,b,-END,END)
   else{
     surface(a,u-m.width*.5,-END,END);surface(u+m.width*.5,b,-END,END)
     surface(u-m.width*.5,u+m.width*.5,-END,m.start)
     surface(u-m.width*.5,u+m.width*.5,m.end,END)
   }
   if(!mid)continue
   for(const side of [-1,1]){
     const x=side>0?b:a
     floor(x-side*.601,x-side*.251,-END,END,.014,amber,3)
     floor(x-side*.793,x-side*.743,-END,END,.011,0x605a48)
     box(slate,x-side*.039,-.089,0,.082,.175,2*END)
   }
   for(const h of [.334,.703,1.128])for(const v of [-1,1])rod(rail,[a,h,v*END],[b,h,v*END],.035)
 }
 if(q.stair){
   const s=q.stair,x=q.stairX,z=s.start,Z=s.end,H=s.height
   const n=max(11,round(H/.163))
   for(let i=0;i<n;i++){
     const v=z+(i+.5)*(Z-z)/n
     box(stone,x,-H+(i+1)*H/n-.118,v,s.width,.235,(Z-z)/n+.005)
     if(near)box(0x625f51,x,-H+(i+1)*H/n+.014,v-(Z-z)/n*.5+.044,s.width-.14,.029,.058)
   }
   for(const d of [-1,1]){
     const u=x+d*(s.width*.5-.047)
     for(const h of [0,.622,1.033])rod(h===0?slate:rail,[u,-H+h,z],[u,h,Z],h===0?.12:.043)
     for(let i=0;i<=11;i++){
       const v=z+(Z-z)*i/11,y=-H*(1-i/11)
       rod(rail,[u,y-.031,v],[u,y+1.037,v],.031)
       rod(slate,[u,-.173,v],[u,1.104,v],.037)
     }
     for(const h of [.485,.911,1.09])rod(rail,[u,h,z],[u,h,Z],.036)
   }
   if(mid){
     board(1,x,2.267,1.511,2.515,.463)
     for(const s of [-1,1])rod(slate,[x+s*.947,2.721,1.51],[x+s*.947,q.sub?3.44:6.502,1.51],.027)
   }
 }
 const bays=13
 if(!q.sub){
   const pitch=q.code==='EW7'
   const arched=pair(root,pitch?mid?'pavilion':'gable':mid?'vault':'canopy',bays,false,near)
   for(let j=0;j<bays;j++){
     const [x,y,z]=p(0,0,(j-6)*CAR*.5)
     arched.push(pose({x,y,z,yaw:q.yaw},0,(W+.476)/11.946))
   }
   arched.commit()
   for(const s of [-1,1]){
     const a=W*s
     box(0xbec0b8,a,-.931,0,.279,2.881,2*END)
     box(0x74817e,a,.624,0,.271,.327,2*END)
     box(0x616b69,a,-1.986,0,.372,.153,2*END)
     box(q.code==='EW18'?0xa44730:0xa0aca7,a,-.541,0,.381,.353,2*END)
     if(!mid)continue
     for(let j=-6;j<=6;j++){
       const v=j*CAR*.5
       box(pale,a,2.199,v,.205,3.681,.277)
       for(let f=0;f<5;f++)box(0x89938e,a,3.177+f*.117,v,.234,.046,CAR*.5-.031)
     }
     for(const v of [-45.5,0,45.5])sideboard(0,a+s*.147,-1.345,v,6.603,1.244,s)
   }
 }else{
   for(const s of [-1,1]){
     box(0x848e8d,s*W,1.883,0,.286,7.919,2*END)
     box(0xd3dacf,s*(W-.161),1.316,0,.141,3.012,2*END)
     box(colors[q.line],s*(W-.269),1.423,0,.115,.29,2*END)
   }
   box(0x929f9c,0,3.841,0,W*2,.394,2*END)
   if(mid)for(let j=-Math.floor(END/2.338);j<=Math.floor(END/2.338);j++){
     box(0x718184,0,3.611,j*2.338,W*2,.065,.066)
     if(j%5===0)box(0xb9b8b2,0,1.801,j*2.338,.729,3.61,1.062)
   }
   k.mode=4
   for(const x of [-4.219,-2.449,2.449,4.219])box(0xf6f5e2,x,3.503,0,.219,.062,2*END)
   k.mode=0
   platformFinish(k,q,near)
 }
 if(!mid)return
 const seat=pair(root,'seating',20,false,near)
 for(const [a,b] of ranges){
   const x=(a+b)*.5
   for(const v of [-51,-32,19,42,56].map(v=>v*scale)){
     const [X,Y,Z]=p(x-.68,0,v)
     seat.push(pose({x:X,y:Y,z:Z,yaw:q.yaw}))
   }
   for(const [j,v] of [-58.531,-29.11,7.866,32.22,58.531].map(v=>v*scale).entries()){
     if(j%2)continue
     const u=x
     const h=q.sub?3.543:6.227
     board(0,u,2.221,v,3.148,.613)
     for(const s of [-1,1])rod(slate,[u+s*1.179,2.855,v],[u+s*1.179,h,v],.023)
   }
 }
 seat.commit()
 for(const s of [-1,1]){
   const e=s*q.edge,t=q.side?-s:s
   for(let j=0;j<q.route.count;j++)for(const d of DOORS){
     const z=(j-centre(q.route))*CAR+d
     if(near){
       for(const f of [-1,1]){
         const col=0x9f4946
         floor(e-t*.896,e-t*1.667,z+f*1.169,z+f*1.26,.018,col,0)
         floor(e-t*1.643,e-t*1.73,z+f*.879,z+f*1.26,.018,col,0)
       }
       k.face(0x467960,p(e-t*1.484,.016,z-.19),p(e-t*1.484,.016,z+.19),p(e-t*1.893,.016,z))
     }
   }

 }
 if(q.sub){
   // The same atlas serves the platform and street. Split meshes before
   // adding the street signs so looking across an interchange never draws
   // another deep-level platform or its trains through this one.
   text.put()
   k.putRail(root,'MRT • '+q.code+' platform',false)
   for(let j=start;j<root.children.length;j++){
      const child=root.children[j]
      child.layers.set(q.route.layer);child.castShadow=false;child.receiveShadow=false
   }
   k=new TrackKit()
 }
 for(const a of q.gates){
   if(a.shared)continue
   const far=q.sub||abs(a.x-q.x)+abs(a.z-q.z)>68
   const x=cos(a.yaw),z=sin(a.yaw)
   const entryDepth=q.code==='CG2'?4.617:0
   const point=(u,h,v)=>[a.x+x*u+z*(v+entryDepth),a.y+h,a.z+z*u-x*(v+entryDepth)]
   const bar=(c,U,h,V,W,H,D)=>k.box(c,...point(U,h,V),W,H,D,a.yaw)
   const height=far?3.067:q.stair&&a===q.entrance?3.075:3.711
   for(const s of [1,-1])bar(0x606d6d,s*1.513,height*.48,0,.133,height+1.012,.157)
   bar(ink,0,height,0,3.298,.749,.363)
   for(const s of [-1,1])text.board(2,point(1.57*s,height-.327,.187*s),point(-1.57*s,height-.327,.187*s),.654)
   if(!far&&q.stair){
     // Street-side ticket barriers are grouped around a wide accessible
     // aisle. The centre remains walkable all the way to the upper deck.
     const center=a===q.entrance
     const awning=center?5.73:4.06
     if(center){
       for(const sign of [-1,1]){
         const U=sign*2.807
         for(const V of [-2.761,1.946]){
           bar(0x626e72,U,1.868,V,.154,4.053,.156)
           bar(0x283d3c,U,.362,V,.248,.94,.263)
           bar(0xb8ada1,U,3.679,V,.267,.171,.256)
         }
         bar(0x617072,U,3.623,-.406,.258,.219,5.375)
         bar(0x4e6260,sign*2.229,3.581,-.448,.203,.171,5.377)
         k.mode=4;bar(0xf7f2d9,sign*2.229,3.491,-.448,.133,.073,5.196);k.mode=0
         for(const V of [-1.789,-.877,.052,1.032])bar(0x91a29f,U,1.185,V,.054,.987,.879)
         bar(0x656f69,U,1.719,-.373,.087,.102,3.861)
       }
       bar(0x778889,0,3.974,-.459,6.11,.217,5.498)
       for(let j=-7;j<=7;j++)bar(0x8b9392,j*.394,3.858,-.488,.204,.047,5.362)
       bar(0x516762,0,3.784,-3.144,6.191,.572,.187)
       bar(0xb1b6ae,0,4.104,-3.135,6.238,.112,.251)
       bar(0x087957,0,3.514,-3.242,6.006,.039,.142)
       for(const s of [-1,1]){
         const x=1.632*s
         const [X,Y,Z]=point(x,0,-1.503)
         const yy=sg.surface(X,Z,a.y+1.092)-a.y
         // Powder-coated kiosk with a sunk glass screen, keypad, reader,
         // receipt tray and a recessed toe kick.
         bar(0x384545,x,.877+yy,-1.436,.913,1.866,.762)
         bar(0xb1bab8,x,1.128+yy,-1.809,.879,1.341,.071)
         bar(0x269477,x,1.763+yy,-1.849,.887,.178,.101)
         bar(ink,x,1.346+yy,-1.857,.677,.477,.084)
         k.mode=4
         bar(0x547689,x,1.346+yy,-1.905,.602,.392,.013)
         for(let j=0;j<4;j++)bar(j?0x81a6ac:0xe3ca7c,x-.057,1.454+yy-j*.058,-1.914,.419,.029,.008)
         k.mode=0
         bar(0x4a5759,x,.844+yy,-1.817,.893,.199,.321)
         bar(ink,x,.932+yy,-1.971,.63,.042,.136)
         bar(amber,x+.187,.963+yy,-1.979,.174,.019,.087)
         bar(0x182421,x,.649+yy,-1.861,.281,.067,.063)
         bar(0x536166,x,.314+yy,-1.868,.669,.224,.084)
       }
     }
     for(const u of center?[-1.793,-.727,.727,1.793]:[-.833,.833]){
       const [x,_,z]=point(u,0,1.216)
       const y=sg.surface(x,z,a.y+.83)-a.y
       bar(0x646f70,u,.522+y,1.216,.311,1.092,1.296)
       bar(0xb5bfbc,u,.725+y,1.216,.322,.569,1.377)
       bar(0x223335,u,1.021+y,1.216,.291,.11,1.438)
       bar(0x9aabac,u,1.173+y,1.121,.278,.208,.577)
       bar(ink,u,1.156+y,.822,.211,.138,.034)
       bar(0xeab54e,u,1.097+y,.642,.196,.041,.208)
       for(const s of [-1,1]){
         const n=u+s*.143
         bar(sage,n,.929+y,1.577,.031,.708,.102)
         const X=point(u,.632+y,.508),Y=point(u+s*.081,.734+y,.508)
         k.mode=4;k.rod(0x35cf8c,X,Y,.021);k.mode=0
       }
     }
   }

   if(far){
     bar(0x778883,0,height+.432,1.502,3.889,.217,4.037)
     bar(0xa0aaa1,0,-.009,1.479,3.789,.194,3.497)
     for(const s of [1,-1]){
       bar(0x6d8783,s*1.554,.629,1.694,.168,1.116,3.116)
       bar(0x516868,s*1.554,height*.521,3.112,.138,height+.148,.205)
     }
     bar(ink,0,1.132,3.115,3.036,2.324,.078)
     if(near)entranceGlass(k,point,bar,q.route)
     if(q.code==='NE4'&&a.ref==='D'){
       // The Upper Cross footway continues below the same shallow roof
       // to the State Courts end, with a recessed escalator head.
       bar(0x8f9187,0,3.837,-.268,4.374,.485,20.871)
       bar(0xf2f0e6,0,3.567,-.268,4.186,.072,20.73)
       for(const v of [-10.35,-5.023,4.96,9.823])for(const side of [-1,1]){
         bar(0x898c85,side*1.765,1.719,v,.283,3.79,.302)
         bar(0xbcc1bb,side*1.77,.386,v,.359,1.04,.38)
       }
       if(near){
          for(const side of [-1,1]){
             bar(0x3f4a46,side*1.784,3.476,-.268,.091,.147,20.806)
             for(let j=0;j<8;j++){
               k.mode=4
               bar(0xfffae7,side*1.196,3.509,j*2.55-9,.126,.051,1.728)
               k.mode=0
             }
          }
          for(let j=0;j<24;j++)bar(0xa2aaa3,0,3.506,j*.848-10,4.043,.038,.021)
          for(let j=0;j<16;j++)bar(0xcda82d,-.384,.043,-1.144-j*.572,.207,.065,.522)
          const sign=(x,y,w,h)=>bar(white,x,y,-.208,w,h,.035)
          bar(0x222620,1.878,3.071,0,.542,.758,.396)
          sign(1.761,3.071,.057,.387)
          sign(1.827,3.237,.162,.052)
          sign(1.827,2.904,.162,.052)
          const letter=(a,r)=>point(1.897+cos(a)*r*.771,3.071+sin(a)*r,-.225)
          for(let i=0;i<11;i++){
             const a=PI*(i/11-.5),b=PI*((i+1)/11-.5)
             k.face(white,letter(a,.194),letter(b,.194),letter(b,.137),letter(a,.137))
          }
       }
     }
   }
 }
 text.put()
 if(q.sub)k.putRail(root,'MRT • '+q.code+' street entrances',near)
}
export function stationTile(root,sg,id,level){
 const halls=sg.rail.halls.get(id)
 if(!halls)return
 for(const q of halls){
   if(q.sub&&!level)continue
   const k=new TrackKit()
   structure(sg,q,k,root,level)
   if(!q.sub)k.putRail(root,'MRT • '+q.name+' concourse',level===2)
 }
}

