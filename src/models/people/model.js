import * as T from 'three'
import {fabricDepth,dressShirt,raceTop,travelPack,readerTop} from './tailoring.js'
import {daySleeve,wristWatch} from './arms.js'
import {footwear} from './footwear.js'
import {runningCap,sunglasses} from './sportswear.js'
import {libraryGuide} from './reading.js'
import {auricles} from './auricle.js'
import {contour,smoothJaw,lipRings} from './expression.js'
import {deskWear,kitchenWear} from '../actors/rig-uniform.js'
import {hotelWear} from './raffles-wear.js'
import {holidayWear,cycleHelmet} from './visitors.js'
import {workshopPalm} from '../actors/rig-power-grip.js'
import {citizenHand,railHand,shutterHand,greetingHand} from './hands.js'
import {neckPosition,joinNeck} from './neck.js'
import {eyelids,eyebrows} from './features.js'
import {eyelid} from '../actors/rig-lids.js'
import {groom} from '../actors/rig-groom.js'
import {haircut} from './hair.js'
import {male,female} from '../../../art/sg-people-head.js'

// One indexed mesh per outfit. Rings around the neck, hip, shoulder, elbow
// and knee interpolate neighbouring bones. Dimensions are metres in
// bind space. The swatch selects a colour from this person's wardrobe.
const {sin,cos,PI:pi,abs,pow,max}=Math
const {lerp}=T.MathUtils
const white=0,skin=1,hair=2,shirt=3,legs=4,shoe=5,bag=6,trim=7
const samples=new Map(),parts=new Map()
const rgb=new T.Color()
const shade=(ink,factor=1,hex=0xffffff)=>[ink,factor,hex]

function tailor(low,fitted,middle){
 const pos=[],colors=[],joints=[],links=[],swatches=[],idx=[],comb=[]
 const clips=[]
 let bone=0,continuousWrist=false
 const dye=(c,p,gain=1,u=0,t=0,neck=undefined)=>{
   const dyed=Array.isArray(c),slot=dyed?c[0]:c
   const tone=dyed?c[1]*gain:gain
   pos.push(p[0],p[1],p[2])
   if(!dyed||c[2]===0xffffff)colors.push(tone,tone,tone)
   else{
     rgb.setHex(c[2])
     colors.push(rgb.r*tone,rgb.g*tone,rgb.b*tone)
   }
   // The weighted bone's local rest position differs only by a fixed
   // translation. Keep it per vertex to avoid computing inverse binds on
   // mobile GPUs. Rigid sections skip the second lookup in the shader.
   const [x,y,z]=p,s=bone%2?-1:1
   const smooth=T.MathUtils.smoothstep
   const weight=(joint,a,b,c,w)=>{joints.push(bone,joint);links.push(a,b,c,w)}
   if(neck!==undefined){
     weight(0,0,.697,-.022,neck)
   }else if(!low&&bone===1&&slot===skin&&z>-.054&&y<-.078){
     weight(0,0,.697,-.022,smooth(-y,.078,.135)*smooth(z,-.054,-.017))
   }else if(!low&&(bone===2||bone===3)&&y>-.104){
     weight(0,-s*.084,0,0,smooth(y,-.104,.036))
   }else if(!low&&(bone===2||bone===3)&&y<-.344){
     weight(bone+2,0,.418,0,smooth(-y,.344,.492))
   }else if(!low&&(bone===8||bone===9)&&y>-.072){
     const q=(fitted?.159:.179)*-s
     weight(0,q,.472,0,smooth(y,-.072,.048)*.89)
   }else if(!low&&(bone===8||bone===9)&&y<-.219){
     weight(bone+2,0,.292,0,smooth(-y,.224,.36))
   }else weight(bone,0,0,0,0)
   swatches.push(slot)
   comb.push(u,t)
 }
 const set=n=>{bone=n}
 const blend=(to,w)=>{joints[joints.length-1]=to;links[links.length-1]=w;continuousWrist=true}
 function surface(c,n,rows,point,closed=true){
   const count=closed?n:n+1
   for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
     const a=i/n,t=j/(rows-1),k=pos.length/3,l=i===n-1&&closed?k-n+1:k+1
     const [x,y,z,w,col,g,h]=point(a,t,i,j)
     dye(col??c,[x,y,z],w,g,h)
     if(j&&(closed||i<n))idx.push(k-count,k,l,l,l-count,k-count)
   }
 }
 // Rings ordered top to bottom, clockwise looking down the +Y axis.
 function loft(c,rings,x=0,y=0,z=0,n=low?6:12,square=1){
   if(middle){
      n=Math.max(5,Math.round(n*.562))
      if(rings.length>8)rings=rings.filter((_,i)=>!i||i===rings.length-1||i%2)
   }
   const curve=a=>Math.sign(a)*pow(abs(a),square)
   surface(c,n,rings.length,(u,t,i,j)=>{
     const [h,w,d=w,cx=0,cz=0,a=1,m=0]=rings[j]
     const theta=u*2*pi,b=sin(theta),v=cos(theta)
     const fold=m*sin(3*theta+h*24)*cos(h*62-theta)
     return [x+cx+(w+fold)*curve(b),y+h+.7*fold,z+cz+(d+fold)*curve(v),a+fold*21]
   })
 }
 function ell(c,x,y,z,w,h=w,d=w,n=low?6:10){
   if(middle)n=Math.max(5,Math.round(n*.586))
   const rows=low||middle?5:Math.max(5,Math.round(n*.6))
   surface(c,n,rows,(u,t)=>{
     const a=2*pi*u,r=sin(pi*t)
     return [x+sin(a)*w*r,y+cos(pi*t)*h,z+cos(a)*d*r,1-.24*t*t]
   })
 }
 function box(c,x,y,z,w,h,d,rz=0,ry=0,rx=0){
   const a=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z)
   const corners=[]
   for(let i=0;i<8;i++)corners.push(new T.Vector3(i&1?w/2:-w/2,i&2?h/2:-h/2,i&4?d/2:-d/2).applyMatrix4(a).toArray())
   for(const face of [[0,2,3,1],[5,7,6,4],[4,6,2,0],[1,3,7,5],[2,6,7,3],[0,1,5,4]]){
     const k=pos.length/3
     for(const i of face)dye(c,corners[i])
     idx.push(k,k+1,k+2,k,k+2,k+3)
   }
 }
 function rod(c,a,b,r1,r2=r1,n=7){
   if(middle)n=4
   const start=new T.Vector3(...a),end=new T.Vector3(...b)
   const axis=end.clone().sub(start)
   const u=(abs(axis.x)>.96*axis.length()?new T.Vector3(0,0,1):new T.Vector3(1,0,0)).cross(axis).normalize()
   const v=axis.clone().cross(u).normalize()
   surface(c,n,2,(f,t)=>{
     const q=f*pi*2,r=t?r2:r1
     return start.clone().addScaledVector(axis,t).addScaledVector(u,r*sin(q)).addScaledVector(v,r*cos(q)).toArray()
   })
 }
 // Facial scans, hands and shoes repeat across clothing colours and
 // prop poses. Build and smooth these sections once per anatomical cut.
 function piece(key,draw){
   if(!parts.has(key)){
      const v=tailor(false,fitted,false)
      v.set(bone)
      draw(v)
      parts.set(key,v.sew())
   }
   clips.push(parts.get(key))
 }
 function sew(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setAttribute('jointID',new T.Uint8BufferAttribute(joints,2))
   g.setAttribute('link',new T.Float32BufferAttribute(links,4))
   g.setAttribute('swatch',new T.Uint8BufferAttribute(swatches,1))
   if(!low&&!middle)g.setAttribute('comb',new T.Float32BufferAttribute(comb,2))
   g.setIndex(idx)
   if(continuousWrist){
     // Compute normals across the joined wrist in a single bind space.
     // The actual vertex data stays in the local frame of each bone.
     const xyz=g.attributes.position.array
     for(let i=0;i<joints.length;i+=2)
       if(joints[i]===10||joints[i]===11)xyz[1+i*1.5]-=.292
     g.computeVertexNormals()
     xyz.set(pos)
   }else g.computeVertexNormals()
   if(!clips.length)return g
   const pieces=[g,...clips]
   const count=pieces.reduce((n,part)=>n+part.attributes.position.count,0)
   const length=pieces.reduce((n,part)=>n+part.index.count,0)
   const out=new T.BufferGeometry()
   for(const [key,attr] of Object.entries(g.attributes)){
      const array=new attr.array.constructor(count*attr.itemSize)
      let offset=0
      for(const part of pieces){
        const a=part.attributes[key].array
        array.set(a,offset);offset+=a.length
      }
      out.setAttribute(key,new T.BufferAttribute(array,attr.itemSize))
   }
   const order=count<65535?new Uint16Array(length):new Uint32Array(length)
   let v=0,index=0
   for(const part of pieces){
      const a=part.index.array
      for(let i=0;i<a.length;i++)order[index++]=a[i]+v
      v+=part.attributes.position.count
   }
   out.setIndex(new T.BufferAttribute(order,1))
   return out
 }
 return {piece,loft,set,blend,ell,box,surface,sew,low,middle,pos,idx,dye,colors,rod}
}

// Studio CC0 base mesh, simplified and AO-baked at build time. Local origin
// is halfway between the eyes, moved 72 mm backwards for an atlas pivot.
// Facial tint and hair are authored here so each wardrobe can be recolored.
const headBuild=style=>style===27||style===29||style===0||style===21||style===7?1:style===3||style===20?.63:0
function portrait(b,fitted,source,style){
 const data=Uint8Array.from(atob(source??(fitted?female:male)),c=>c.charCodeAt(0))
 const raw=new DataView(data.buffer)
 const n=raw.getUint16(0,true),start=b.pos.length/3
 const soft=(v,d)=>Math.exp(-((v/d)**2))
 for(let i=0,k=2;i<n;i++,k+=7){
    const x=raw.getInt16(k,true)/16384,y=raw.getInt16(k+2,true)/16384,z=raw.getInt16(k+4,true)/16384
    const occ=raw.getUint8(k+6)/255
    const a=abs(x),front=T.MathUtils.smoothstep(-z,.05,.075)
    const mouth=soft(a,.022)*soft(y+(fitted?.069:.071),.0084)*front
    const seam=soft(a,.021)*soft(y+(fitted?.068:.071),.00195)*front
    const socket=soft(a-.033,.016)*soft(y-.002,.012)*front
    const cheek=soft(a-.044,.026)*soft(y+.03,.021)*front
    const stubble=fitted?0:.22*T.MathUtils.smoothstep(-y,.059,.101)
    const neckline=T.MathUtils.smoothstep(-y,.102,.137)*T.MathUtils.smoothstep(z,-.065,-.015)
    const nose=soft(a-.01,.0051)*soft(y+.042,.0043)*front
    const bridge=soft(a,.011)*soft(y+.019,.031)*front
    const hairline=T.MathUtils.smoothstep(y,.033,.065)
    const weight=occ*(1-.521*seam-.198*socket-stubble-.315*nose+.064*bridge)*(1-.34*neckline)*(1-.336*hairline)
    // Decimated portrait boundaries are irregular below the jaw. Tuck
    // the final two rings inside the weighted neck, preserving the jaw tip.
    const seamFade=T.MathUtils.smoothstep(-y,.072,.129)*T.MathUtils.smoothstep(z,-.075,-.028)
    const jaw=soft(y+.08,.032)*soft(a-.034,.041)
    const bone=soft(y+.026,.019)*soft(a-.045,.022)
    const lip=soft(y+.07,.011)*soft(a,.022)*front
    const tip=soft(y+.037,.013)*soft(a,.014)*front
    const curl=soft(y+.071,.009)*soft(a-.022,.011)*front
    const build=source?0:headBuild(style)
    const breadth=style===20?.031:style===21?.051:fitted?-.045:.112
    const X=x*(1-(source?.39:0)*seamFade+build*(breadth*jaw+.054*bone+.073*tip))
    const Y=y+build*((fitted?.00296:.00114)*curl+(fitted?.0028:-.0017)*jaw)
    const Z=z+(.011-z)*seamFade*(source?.558:0)+build*((fitted?.0029:.0016)*tip-.0036*bone-.0017*lip)
    const [cx,cy,cz]=source?[X,Y,Z]:contour(X,Y,Z,fitted,build,style)
    if(!source&&cy<-.04&&cz>-.074){
       const [a,v,neck,tone]=neckPosition(cx,cy,cz,fitted)
       b.dye(skin,[a,cy,v],lerp(weight,tone,neck),0,0,neck)
    }else b.dye(skin,[cx,cy,cz],weight)
    const l=b.colors.length
    b.colors[l-3]*=1+(source?.034:.031)*cheek+.026*mouth
    b.colors[l-2]*=1-(source?.471:.329)*mouth-(source?.061:.046)*cheek
    b.colors[l-1]*=1-(source?.32:.247)*mouth-(source?.044:.029)*cheek
 }
 const faceIndex=b.idx.length
 for(let k=2+n*7;k<data.length;k+=2)b.idx.push(start+raw.getUint16(k,true))
 if(source)return
 smoothJaw(b,start,n,faceIndex)
 if(style===20||style===21)lipRings(b,start,n,faceIndex)
 joinNeck(b,faceIndex,fitted)
 // Cast from just in front of the brow to fit a tapered eyebrow to this
 // particular forehead and keep it in contact in every profile.
 const end=b.idx.length,candidates=[]
 // Project only onto the supraorbital band. A whole-head scan for each
 // end of each eyebrow delayed the first visible guest on a new block.
 for(let i=faceIndex;i<end;i+=3){
    const a=b.idx[i]*3,d=b.idx[i+1]*3,e=b.idx[i+2]*3
    if(Math.min(b.pos[a+1],b.pos[d+1],b.pos[e+1])>.026||
       max(b.pos[a+1],b.pos[d+1],b.pos[e+1])<-.012||
       Math.min(b.pos[a+2],b.pos[d+2],b.pos[e+2])>-.048)continue
    candidates.push(i)
 }
 return (x,y)=>{
   let z=0
   for(let j=0;j<candidates.length;j++){
     const i=candidates[j]
     const a=b.idx[i]*3,d=b.idx[i+1]*3,e=b.idx[i+2]*3
     const ax=b.pos[a],ay=b.pos[a+1],u=b.pos[d]-ax,v=b.pos[d+1]-ay,w=b.pos[e]-ax,r=b.pos[e+1]-ay
     const det=u*r-v*w
     if(abs(det)<1e-12)continue
     const s=((x-ax)*r-(y-ay)*w)/det,t=(u*(y-ay)-v*(x-ax))/det
     if(s>=0&&t>=0&&s+t<=1)z=Math.min(z,b.pos[a+2]*(1-s-t)+s*b.pos[d+2]+t*b.pos[e+2])
   }
   return z
 }
}
function facialFeatures(b,fitted,style,source){
 const {surface,ell}=b
 const depth=portrait(b,fitted,source,style)
 auricles(b,fitted)
 for(const s of [-1,1]){
   const eyeX=s*(fitted?.0327:.03298)
   // A single cornea sits inside the eyelids. Inserting smaller
   // spheres for iris and pupil caused the iris to break through
   // the lid as the commuter looked down at a phone.
   surface(shade(white),source?24:30,source?15:19,(u,t)=>{
     const a=t*pi,k=2*pi*u,r=.01204*sin(a)
     return [eyeX+sin(k)*r,.01204*cos(a),-.072+cos(k)*r,1,undefined,-1,eyeX]
   })
   // The player mesh retains the actual eyelid rim after subdivision.
   if(source){eyelid(b,s,eyeX);continue}
   eyelids(b,s,eyeX,fitted,style,depth)
   eyebrows(b,s,depth,fitted,style)
 }
 if(!source){
    // An inset inside the mouth follows the cheeks and jaw. The source
    // scan is open beyond the lips, especially visible from underneath.
    surface(shade(skin,.57,0x562327),16,4,(u,t)=>{
       const v=1-2*u
       return [.0246*v,(fitted?-.0678:-.0714)+.011*(.5-t),-.095+.008*v*v]
    },false)
    // The upper dental arch lives just behind the oral opening and
    // slides behind the unlit cavity at rest. Each incisor has a soft
    // rounded edge. The last pair recedes into the corners.
    if(style===20||style===21)for(const s of [-1,1]){
       for(const [left,width] of [[0,8.18],[8.18,6.4],[14.58,4.83]]){
          surface(shade(white,.589,0xffeacf),7,6,(u,t)=>{
            if(s<0)u=1-u
            const x=left+u*width
            const centre=(fitted?-66.91:-71.27)+.0042*x*x
            const round=(1-sin(pi*u))**2
            const y=centre-1.58+7.73*t+.454*round*(1-t)**3
            const z=(fitted?-100.13:-99.77)+.0193*x*x+.282*round+.549*t*t
            const power=(.819-.28*t-.368*round-.126*(1-t)**10)*(1-.022*x)
            return [s*x*.001,y*.001,z*.001,power,undefined,-3.495,t]
          },false)
       }
    }
    for(const s of [-1,1]){
       ell(shade(skin,.806,0xffac9b),s*.02274,fitted?-.00157:-.00237,-.0781,.00181,.00113,.00172,9)
    }
 }
}
function face(b,fitted,runner,longHair,style,source){
 const {set,surface,ell,loft,box,rod,low}=b
 set(1)
 if(low){
   loft(skin,[[.102,.041,.044],[.049,.079,.092],[.016,.078,.095],[-.012,.078,.088,0,.002,.72],[-.049,.069,.083,0,-.01],[-.089,.049,.061,0,-.018],[-.115,.027,.032,0,-.041],[-.115,0]],0,0,0,8)
   loft(hair,[[.138,0],[.107,.065,.068],[.071,.086,.101],[.044,.084,.104],[.041,.067,.076]],0,0,.009,9)
   ell(hair,0,.018,.047,.082,.096,.068,7)
   loft(skin,[[.009,.006,.006],[-.036,.014,.032],[-.046,.017,.018]],0,0,-.083,5)
   for(const s of [-1,1])rod(hair,[s*.018,.001,-.089],[s*.049,.005,-.067],.006,.004,4)
   return
 }
 if(b.middle){
   loft(skin,[[.101,0],[.094,.044,.056],[.051,.071,.092],[.016,.075,.093,0,.012,.77],[-.018,.073,.094,0,.008,1],[-.06,.064,.073,0,-.012],[-.087,.046,.06,0,-.024,.92],[-.113,.023,.029,0,-.052,.72],[-.116,0]],0,0,0,17)
   loft(hair,[[.137,0],[.126,.048,.054],[.088,.079,.091],[.056,.086,.106],[.043,.083,.099],[.045,.074,.087]],0,0,.009,19)
   ell(hair,0,.026,.049,.084,.1,.068,14)
   loft(skin,[[.013,.005,.006],[-.02,.009,.021],[-.035,.015,.031],[-.043,.015,.022],[-.046,.006,.004]],0,0,-.078,10)
   loft(shade(skin,.69,0xf2b7a3),[[-.064,.017,.006],[-.069,.023,.009],[-.074,.014,.004]],0,0,-.085,9)
   for(const s of [-1,1]){
     ell(skin,.072*s,-.015,.001,.012,.022,.014,6)
     ell(hair,s*.033,.001,-.081,.016,.005,.004,6)
   }
   if(longHair)ell(hair,.008,-.083,.139,.032,.118,.036,9)
   if(fitted&&!longHair)ell(hair,0,-.046,.058,.083,.104,.08,11)
   if(runner&&style!==23)ell(trim,0,.042,-.091,.083,.009,.071,12)
   return
 }
 if(source)facialFeatures(b,fitted,style,source)
 else{
    const build=headBuild(style)
    const faceStyle=style===20||style===21?style:build===1?0:build===.63?3:fitted?1:4
    b.piece('face'+fitted+faceStyle,mesh=>facialFeatures(mesh,fitted,faceStyle))
 }
 if(source)groom(b)
 else if(style!==27)haircut(b,fitted,runner,longHair,style)
 if(runner&&style!==23)runningCap(b)
 if(runner||style===4)sunglasses(b,runner)

}

function clothes(b,fitted,runner,office,bagged,phone,style,pole,grip){
 const {loft,box,ell,set,low}=b,slim=fitted?.894:1
 set(0)
 const w=fitted?.153:.169
 if(low){
   loft(shirt,[[.555,.071,.064],[.49,.185,.113],[.36,.173,.125],[.17,.146,.097],[.016,.166,.104],[-.016,.17,.107]],0,0,0,8)
   loft(skin,[[.639,.047],[.486,.059]])
 }else{
   // Splay the neck into both trapezius muscles. The sternomastoid
   // ridges turn inward as they meet the clavicle.
   if(b.middle)b.surface(skin,14,6,(u,t)=>{
      const a=2*pi*u,s=sin(a),c=cos(a)
      const throat=Math.exp(-((Math.abs(s)-(.91-.673*t))**2)/.026)*max(0,-c)
      const swell=.0041*throat*sin(pi*t)
      const w=(fitted?.0421:.0486)+.041*pow(t,3.7)-.002*sin(pi*t)
      const shift=.009-.022*(1-t)**2
      const r=.053+.016*t*t
      return [(w+swell)*s,.646-.146*t,shift+(r+swell)*c,.623+.256*sin(pi*t)+.053*throat]
   })
   const torsoStart=b.idx.length
   loft(shirt,[[.535,.056,.061,0,0,.71],[.524,.108,.075],[.501,.152*slim,.094],[.482,.185*slim,.104],[.441,.183*slim,.116,0,-.003,.93,.002],
    [.41,.181*slim,fitted?.13:.121,0,-.006,.97,.002],
    [.379,.177*slim,fitted?.133:.124,0,-.008,1,.003],[.336,.17*slim,fitted?.129:.117,0,-.003,.95,.004],
    [.308,w*(fitted?.894:.956),.114,0,-.002,.924,.004],[.292,w*(fitted?.878:.949),.109,0,0,.88,.005],
    [.268,w*(fitted?.849:.937),.106,0,.001,.936,.006],[.243,w*(fitted?.816:.912),.101,0,.001,.89,.005],
    [.203,w*.865,.1,0,.005,.934,.008],[.185,w*.867,.097,0,.005,.891,.006],
    [.161,w*.887,.098,0,.007,.96,.008],[.133,w*.907,.102,0,.003,.94,.006],[.12,w*.914,.104,0,0,.88,.006],
    [.107,w*.931,.107,0,.001,.961,.009],[.088,w*.954,.112,0,0,.98,.007],
    [.069,w*.976,.114,0,0,.81,.005],[.055,w*.969,.109,0,0,.91,.003],[.049,w*.927,.103,0,0,.59],[.024,w*.789,.084]],0,0,0,b.middle?20:28,.91)
   const depth=b.front=fabricDepth(b,torsoStart)
   if(office)dressShirt(b,depth,slim)
   else if(style!==27&&style!==28)loft(shade(shirt,.812),[[.532,.044,.047],[.538,.049,.054],[.54,.057,.062],[.537,.063,.068],[.526,.088,.082],[.519,.083,.075]],0,0,.002,b.middle?13:27)
   if(runner)raceTop(b,depth)
   if(style===31)readerTop(b,depth)
 }
 loft(legs,[[.078,.136,.089],[.042,w*.978,.107],[.008,w,.113,0,.008],[-.051,w*.956,.11,0,.009],[-.103,w*.7,.061,0,.013,.74],[-.118,.01,.015]],0,0,0,low?6:12,.82)
 if(!low&&!runner){
   loft(shade(white,1,0x312c28),[[.057,w*.948,.109],[.053,w*.978,.112],[.023,w*.997,.115],[.021,w*.971,.111]],0,0,0,12,.81)
   box(shade(white,1,0x827e72),0,.033,-.115,.058,.032,.008)
 }
 if(bagged&&!low)travelPack(b,slim)
 for(let i=0;i<2;i++){
   const s=i?1:-1,leg=runner?skin:legs
   set(2+i)
   if(low)loft(legs,[[.062,.076,.091],[0,.089,.096],[-.319,.062,.076],[-.446,.054,.06]])
   else{
     // Legs use a single continuous surface across the kneecap.
     const fold=runner?0:.003,hem=runner?.032:.046
     loft(leg,[...(runner?[[-.137,.053,.061]]:[[.046,.024,.04],[.029,.073,.076],[-.02,.083,.094,0,.005,.89,fold],[-.129,.082,.092,0,0,.95,fold]]),
      [-.205,.076,.084,0,-.003,.92,fold],[-.297,.067,.072,0,-.006,.98,fold],[-.351,.062,.065,0,-.007,.89,fold],[-.384,.06,.064,0,-.006,.99,fold],
      [-.407,.058,.062,0,-.003,.98,fold],[-.427,.056,.06,0,-.001,.92,fold],[-.463,.056,.061,0,.009,.87,fold],
      [-.502,.058,.064,0,.011,.94,fold],[-.544,.061,.068,0,.013,.96,fold],[-.59,.059,.067,0,.011,.93,fold],
      [-.696,hem+.004,hem+.011,0,.007],...(runner?[[-.737,.036,.041,0,.005],[-.751,.031,.036,0,.004],[-.759,.001,.001,0,.004]]:[
      [-.774,hem,hem+.004,0,.001,.87,fold],[-.807,hem+.003,hem+.008,0,.001,1,fold],[-.829,hem+.001,hem+.008],
      [-.845,.037,.039],[-.852,.017,.022],[-.856,0]])],0,0,0,12)
     if(runner){
       loft(legs,[[.033,.072,.079],[-.051,.091,.106],[-.166,.092,.098,0,0,.9,.003],[-.234,.086,.094],[-.237,.079,.089]],0,0,0,12)
       loft(trim,[[-.214,.089,.097],[-.222,.089,.097]],0,0,0,12)
       loft(shoe,[[-.75,.029,.033],[-.742,.034,.04],[-.742,.039,.045],[-.745,.0395,.046],
         [-.766,.037,.042],[-.789,.035,.041],[-.805,.035,.041],[-.816,.036,.042],[-.827,.035,.041],[-.849,.034,.037],[-.864,.022,.034]],0,0,.0038,17)
       if(!b.middle){
          loft(shade(shoe,.826),[[-.746,.0397,.046],[-.748,.0398,.046],[-.751,.0397,.046]],0,0,.0038,17)
          loft(shade(trim,.803),[[-.756,.0389,.045],[-.759,.0387,.0448]],0,0,.0038,17)
       }
     }
   }
   set(4+i)
   if(low)loft(legs,[[.042,.058,.067],[-.154,.056,.062],[-.42,.039,.044]])
   set(6+i)
   if(low)loft(shoe,[[.019,.038,.041,0,.008],[-.013,.049,.073,0,-.01],[-.052,.055,.13,0,-.062],[-.077,.056,.13,0,-.062,.74],[-.088,.052,.124,0,-.061,.72],[-.088,0]],0,0,0,7,.74)
   else if(!b.middle){
     const formal=office||style>=24&&style<=30
     b.piece('shoe'+s+formal+runner,mesh=>footwear(mesh,s,formal,runner))
   }
   else{
     loft(shoe,[[.022,.038,.043,0,.01],[.008,.048,.053,0,.012],[-.019,.052,.078,0,-.012],[-.039,.053,.12,0,-.048],[-.056,.053,.132,0,-.062],[-.069,.053,.13,0,-.062]],0,0,0,12,.76)
     loft(shade(shoe,.71),[[-.066,.054,.131],[-.082,.055,.132],[-.089,.052,.126],[-.089,0]],0,0,-.061,12,.71)
     for(let j=0;j<3;j++)box(shade(shoe,.64),0,-.015-j*.009,-.088-j*.015,.062,.005,.015,0,0,-.41)
   }
   set(8+i)
   const long=office&&!fitted||style===24||style===26||style===27||style===28||style===29,arm=long?shirt:skin
   if(low)loft(shirt,[[.036,.035],[-.013,.063],[-.294,.046]])
   else{
     const seam=[[.052,0,0,-s*.071],[.044,.037,.047,-s*.051],[.03,.061,.067,-s*.032],[.012,.064,.073,-s*.017],
        [-.019,.066,.072],[-.079,.065,.068,0,0,.94,.003],[-.113,.063,.067,0,0,.92,.003]]
     if(long){
       // The shoulder, elbow and gathered gauntlet are one cloth surface.
       // Extra folds on the inside of the elbow run into the buttoned cuff.
       loft(shirt,[...seam,[-.169,.059,.062,0,0,.98,.003],[-.221,.055,.059,0,0,.93,.002],
         [-.252,.052,.056,0,0,.95,.003],[-.269,.053,.056,0,.002,.91,.006],[-.284,.049,.054,0,.004,.84,.004],
         [-.298,.051,.052,0,.004,.87,.005],[-.314,.047,.051,0,.001,.95,.004],[-.329,.046,.05,0,.001,1,.005],
         [-.358,.047,.049,0,0,.94,.005],[-.382,.044,.047,0,0,.95,.003],[-.435,.041,.044,0,0,.93,.003],
         [-.462,.041,.044,0,0,.97,.004],[-.478,.039,.045,0,0,.89,.004],[-.487,.039,.043,0,0,.93,.003],
         [-.493,.034,.039,0,0,.81],[-.501,.031,.037]],0,0,0,14)
       // A rolled annulus and a short wrist close the cuff from all
       // angles. Leave a little white shirting under the bell sleeve.
       const suit=pole==='desk'
       const lip=suit?-.527:-.537
       loft(shade(shirt,1.02),[[-.491,.034,.039],[-.494,.038,.044],[-.498,.038,.043],[lip,.036,.041],
           [lip-.002,.034,.039,0,0,.887],[lip-.0024,.029,.032,0,0,.418],[lip-.001,.017,.019,0,0,.33]],0,0,0,16)
       if(suit)loft(shade(white,1,0xf4f0ea),[[-.524,.031,.035],[-.53,.033,.037],[-.541,.032,.036],
           [-.543,.03,.034,0,0,.873],[-.5432,.027,.029,0,0,.496],[-.541,.012,.015,0,0,.284]],0,0,0,16)
       loft(skin,[[-.51,.026,.028,0,0,.612],[-.529,.025,.028,0,0,.789],[-.538,.02,.024,0,0,.829],
          [-.539,.009,.012,0,0,.891],[-.54,0]],0,0,0,14)
       if(!b.middle&&!suit){
          box(shade(shirt,.812),s*.037,-.517,.002,.0013,.04,.009)
          ell(shade(shirt,1.374),s*.038,-.516,.003,.0022,.005,.005,7)
       }
     }else if(!b.middle)daySleeve(b,s,fitted,style,pole)
     else{
       loft(skin,[[-.094,.03,.035],[-.121,.051,.055],[-.164,.052,.053],[-.197,.047,.051,0,0,.95],
         [-.226,.046,.049,0,0,.98],[-.262,.043,.046,0,0,.91],[-.284,.046,.044,0,.003,.84],[-.298,.045,.045,0,.003,.87],
         [-.322,.043,.045,0,0,.97],[-.34,.043,.046],[-.389,.038,.041,0,0,.96],[-.479,.027,.031,0,0,.96],
         ...(style===31||style===18||style===19||pole==='show'?[[-.51,.026,.027],[-.52,.021,.025],[-.529,.009,.012],[-.53,0]]:[[-.522,.026,.028],[-.544,.021,.024]])],0,0,0,11)
       loft(shirt,[...seam,[-.153,.063,.063,0,0,.97,.002],[-.167,.064,.064,0,0,1,.002],
         [-.172,.064,.064,0,0,.82],[-.173,.052,.054,0,0,.72]],0,0,0,16)
     }
   }
   set(10+i)
   if(low)loft(arm,[[.032,.022],[.013,.039,.041],[-.041,.041,.044],[-.096,.038,.041],[-.187,.028,.032],[-.228,.024,.029],[-.252,.021,.024]],0,0,0,5)
   if(style===30&&i)set(13)
   // Both palms of the reader are part of the book rig.
   if((style===18||style===19)&&!b.middle){
     set(12);shutterHand(b,s,fitted)
     ell(skin,.131*s,-.051,.06,.026,.024,.026,12)
   }else if(pole==='desk'||pole==='kitchen'){
     set(12+i)
     if(b.middle)ell(skin,0,-.293,.016,.032,.069,.039,6)
     else citizenHand(b,s,pole==='desk'?'typing':'keys',fitted)
   }else if(pole==='greet'||pole==='peace'){
     greetingHand(b,s,fitted,b.forearm[i],pole==='peace'&&!i)
   }else if(pole==='show'){
     set(12+i);citizenHand(b,s,'applause',fitted)
     ell(skin,0,-.231,0,.026,.023,.027,10)
   }else if(style!==31&&(low||b.middle))ell(skin,0,-.282,0,.023,.069,.04,low?5:8)
   else if(pole==='driver'||i&&pole==='luggage'){
     // Independent wrist matrices are available on the seated driver.
     // Reuse the player's closed palm, oriented to the turning rim.
     set(12+i)
     const hand=workshopPalm(s,true),points=hand.attributes.position,shade=hand.attributes.occlusion
     const start=b.pos.length/3
     for(let j=0;j<points.count;j++)b.dye(skin,[points.getX(j),points.getY(j)+.319,points.getZ(j)],shade.getX(j))
     for(const j of hand.index.array)b.idx.push(start+j)
     set(10+i)
   }else if(i&&pole){
     set(13);railHand(b,fitted)
     ell(skin,.017,-.016,.064,.021,.023,.019,11)
     set(11)
   }else{
     const hold=style===30&&i||style===26||style>=7&&style<16||style===23||grip||!i&&office&&fitted
     const pose=phone&&!i||style===18||style===19?'phone':hold?'grip':runner?'fist':'relax'
     if(style!==31)b.piece('palm'+s+pose+fitted,mesh=>citizenHand(mesh,s,pose,fitted))
   }
   set(10+i)
   if(!low){
     if(i===1&&!long&&pole!=='kitchen'){
       if(!b.middle)wristWatch(b,fitted)
       else loft(shade(hair,.74),[[-.192,.031,.036],[-.213,.028,.032]],0,0,0,8)
     }
     if(i===0&&phone){
       const ox=-.0009,oy=-.305,oz=-.014
       box(shade(white,.88,0x333739),ox,oy,oz,.013,.078,.149,.27,.035,.128)
       box(shade(white,.97,0x4d5e66),ox+.007,oy+.002,oz-.001,.003,.071,.141,.27,.035,.128)
       if(!b.middle){
         box(shade(white,1,0x1e2228),ox-.008,oy+.024,oz-.045,.006,.027,.033,.27,.035,.128)
         for(const j of [0,1])ell(shade(white,1,0x394451),ox-.012,oy+.024,oz-.052+j*.014,.004,.006,.006,7)
       }
     }
   }
   if(!i&&fitted&&!bagged&&!runner&&office){
    set(12)
    for(const j of [-1,1])box(bag,0,-.073,.048*j,.011,.169,.012,0,.03*j,-.382*j)
    box(bag,0,-.269,0,.113,.239,.287)
    if(!low)box(shade(bag,.63),-.058,-.212,0,.009,.091,.277)
   }
 }
}
function marketWear({set,loft,ell,box,rod},style){
 if(style===7||style===8){
   set(0)
   const cloth=shade(trim,.794),hem=shade(trim,.584)
   const bib=(y,w0,w1,h,z,tilt=0)=>{
      box(cloth,0,y,z,w0,h,.017,0,0,tilt)
      for(const s of [-1,1])box(hem,s*w1,y,z+.006,.016,h,.021,0,-s*.185,tilt)
   }
   // Apron hangs off the neck. Side ties follow the waist.
   bib(.341,.231,.112,.234,-.133,.07)
   bib(.153,.294,.142,.161,-.119,.009)
   bib(-.009,.298,.142,.173,-.119)
   loft(hem,[[.221,.173,.133],[.203,.173,.134],[.19,.171,.13]],0,0,0,12,.771)
   for(const s of [-1,1]){
     rod(cloth,[s*.052,.537,-.071],[s*.078,.448,-.136],.012,.013,5)
     rod(cloth,[s*.052,.537,-.071],[s*.067,.542,.042],.012,.013,5)
     rod(cloth,[s*.067,.542,.042],[s*.129,.205,.088],.012,.013,5)
   }
   box(hem,0,.102,-.132,.224,.103,.019)
   box(cloth,0,.108,-.136,.217,.098,.019)
   box(shade(white,1,0xd8cdb6),.063,.396,-.147,.076,.04,.007)
   box(shade(white,1,0x83523b),.063,.398,-.152,.045,.011,.006)
   set(1)
   if(style===7){
      loft(bag,[[.147,0],[.139,.047,.06],[.117,.076,.089],[.079,.092,.111],[.046,.093,.115],[.044,.084,.112]],0,0,0,16)
      ell(bag,0,.052,-.103,.085,.009,.062,12)
      box(trim,0,.077,-.114,.044,.026,.006)
   }else{
      loft(trim,[[.077,.067,.093],[.07,.082,.102],[.06,.085,.106],[.055,.077,.095]],0,0,.004,20)
      ell(trim,.066,.053,.087,.016,.018,.031,9)
   }
   set(12)
   // Small folded paper held in one hand.
   box(shade(white,1,0xd5c3a3),0,.021,-.012,.074,.078,.009,0,.128)
   box(shade(white,1,0xb94837),0,.043,-.017,.036,.019,.004,0,.128)
 }else if(style===9||style===10||style===13||style===14){
   set(12)
   const plastic=shade(white,1,0x54301f)
   for(const i of [-1,1])rod(plastic,[i*.012,.085,0],[i*.003,-.142,0],.004,.0028,6)
   // The table is fixed in world space. A dedicated bone holds the bowl
   // steady while the diner leans, nods and lifts food.
   set(13)
   const porcelain=shade(white,1,0xe3dad0),line=shade(white,1,0x536c81)
   const chicken=shade(white,1,0xc68d5e),herb=shade(white,1,0x72833b)
   loft(porcelain,[[.074,0],[.081,.096],[.086,.099],[.084,.103],[.069,.101],[.031,.082],[.009,.046],[.001,.047],[.001,0]],0,0,0,17)
   loft(line,[[.077,.103],[.071,.102]],0,0,0,17)
   ell(shade(white,1,0xb7763f),0,.073,0,.093,.011,.093,12)
   ell(porcelain,0,.081,.024,.059,.022,.062,10)
   for(let i=0;i<4;i++){
      ell(chicken,-.042+.026*i,.087,-.036,.016,.011,.036,6)
      ell(herb,Math.sin(i*5)*.063,.091,.016+.042*Math.cos(i*5),.013,.007,.011,6)
   }
 }else if(style===11||style===12){
    if(style===11){
       set(1)
       const straw=shade(white,1,0xcea977)
       loft(straw,[[.148,.022,.027],[.144,.065,.069],[.128,.085,.095],[.063,.098,.111],[.046,.101,.115],[.037,.127,.138],[.021,.175,.189],[.013,.184,.191],[.009,.175,.184],[.029,.131,.139],[.039,.083,.105]],0,0,0,23)
       loft(bag,[[.079,.099,.112],[.053,.104,.117]],0,0,0,23)
    }else{
       set(0)
       for(const s of [-1,1]){
         rod(hair,[s*.087,.522,-.072],[s*.11,.361,-.12],.005,.006,5)
         rod(hair,[s*.11,.361,-.12],[s*.062,.247,-.148],.006,.006,5)
       }
       box(shade(white,1,0x2d3538),0,.235,-.151,.154,.087,.053)
       rod(shade(white,1,0x232a2b),[0,.233,-.175],[0,.233,-.222],.04,.036,10)
       rod(shade(white,1,0x55676c),[0,.233,-.222],[0,.233,-.226],.028,.028,10)
    }
    set(12)
    const kraft=style===11?shade(white,1,0xbf8253):trim
    for(const i of [-1,1]){
       rod(bag,[.048*i,-.142,-.071],[0,0,0],.004,.006,5)
       rod(bag,[.048*i,-.142,.071],[0,0,0],.004,.006,5)
    }
    loft(kraft,[[-.122,.049,.118],[-.115,.059,.13],[-.137,.064,.127],[-.35,.068,.134],[-.372,.064,.132],[-.374,0]],0,0,0,10,.294)
    box(shade(white,1,0xe6d2b0),-.062,-.215,0,.007,.045,.112)
    box(shade(white,1,0x9a5236),-.067,-.214,0,.006,.017,.057)
 }
}

function skipper({set,loft,box,ell}){
 const navy=shade(white,1,0x233343),brass=shade(white,1,0xc7ac62),grey=shade(white,1,0xc3c9bf)
 set(1)
 loft(navy,[[.151,0],[.149,.058,.069],[.134,.081,.093],[.096,.093,.107],[.07,.095,.112],[.039,.095,.112],[.034,.091,.104]],0,0,0,24)
 ell(navy,0,.04,-.095,.086,.008,.076,16)
 ell(brass,0,.078,-.105,.014,.012,.007,8)
 set(0)
 for(const s of [-1,1]){
   box(navy,s*.126,.511,0,.089,.011,.057,-s*.154,0,0)
   for(let i=0;i<3;i++)box(brass,s*(.112+.014*i),.519-i*.0022,0,.005,.004,.052,-s*.154,0,0)
   box(grey,s*.089,.372,-.114,.081,.084,.013)
   box(shirt,s*.089,.398,-.12,.081,.029,.009)
 }
 box(navy,.089,.447,-.111,.064,.019,.009)
}
export function walkMesh(style,middle=false,pole=false,wardrobe){
 const key=style+(middle?32:0)+(pole==='peace'?416:pole==='greet'?384:pole==='luggage'?320:pole==='kitchen'?256:pole==='desk'?192:pole==='show'?160:pole==='driver'?128:pole?64:0)
 if(!wardrobe&&samples.has(key))return samples.get(key)
 const low=style===5,fitted=style===25||style===28||style===30||style===1||style===3||style===8||style===10||style===11||style===14||style===16||style===18||style===20||style===22,runner=style===2||style===22||style===23
 const pattern=tailor(low,fitted,middle)
 face(pattern,fitted,runner,style===30||style===1||style===11||style===8||style===14||style===16||style===18||style===22,style)
 clothes(pattern,fitted,runner,style===0||style===3,style===4||style===1||style===19,style===1||style===4,style,pole,wardrobe?.grip)
 if(style>=18&&style<=21)holidayWear(pattern,style)
 if(style===23)cycleHelmet(pattern)
 if(pole==='desk')deskWear(pattern,fitted)
 else if(style>=24&&style<=30)hotelWear(pattern,style)
 if(style===31)libraryGuide(pattern)
 if(style===15)skipper(pattern)
 if(pole==='kitchen')kitchenWear(pattern,fitted)
 else if(style>=7&&style<15)marketWear(pattern,style)
 wardrobe?.dress(pattern,{bag,trim,white,shade})
 const mesh=pattern.sew()
 if(!wardrobe)samples.set(key,mesh)
 return mesh
}


export function playerFeatures(source){
 const b=tailor(false,false,false)
 face(b,false,false,false,17,source)
 return b.sew()
}
export function playerPalm(side,closed=false){
 const b=tailor(false,false,false)
 b.set(side<0?10:11)
 citizenHand(b,side,closed?'grip':'walk',false)
 const g=b.sew(),color=g.attributes.color
 const weight=new Float32Array(color.count)
 for(let i=0;i<weight.length;i++)weight[i]=color.getX(i)
 g.setAttribute('occlusion',new T.BufferAttribute(weight,1))
 for(const key of ['color','link','comb','swatch','jointID'])g.deleteAttribute(key)
 g.translate(0,-.017,0)
 if(closed){
   // The bar runs across the metacarpals along local Z. Move the
   // webbing of the thumb over the crown and shape the curled digits
   // around a 38 mm grip. Preserve the wrist seam at the cuff.
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
      const y0=p.getY(i)
      const u=T.MathUtils.smoothstep(-y0,.229,.298)
      let x=side*p.getX(i)+.021*u,y=y0+.319+.014*u
      const r=Math.hypot(x,y)
      if(r<.024&&r>.00001){
         const d=.0167+Math.max(0,r-.016)*.626
         x*=d/r;y*=d/r
      }
      // Follow the outside of the rim under the fingertips. Keep the
      // raised knuckle mound and neutral cast at the bracelet.
      const lip=T.MathUtils.smoothstep(-x,.008,.039)*T.MathUtils.smoothstep(-y0,.252,.322)
      const v=1-.215*lip
      p.setXY(i,side*x*v,y*v-.319)
   }
   g.computeVertexNormals()
 }
 return g
}
