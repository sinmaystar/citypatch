// Knit panels are traced over the same cut as the explorer's clothes.
// Their seams and the flexible hem use the same skin weights as the body.
import * as T from 'three'
import {canvas,skin,leather,loft} from './rig-surfaces.js'
import {drape,welting} from './gear-tailor.js'
import {bronze} from './rig-profile.js'
import {sides} from './actors-model.js'
import {palmGeometry} from './rig-palm.js'
import {closedPalm} from '../mounts/grip.js'
import {gripMesh as basketballHand} from '../../../art/sg-people-basket-hand.js'
import {gripMesh as openHand} from '../../../art/sg-people-open-hand.js'
export const shotPalm=palmGeometry(basketballHand)
const openPalm=palmGeometry(openHand)
const {smoothstep:S}=T.MathUtils
const {sin,cos,PI,abs}=Math
const flesh=skin(bronze)
let otherHead
function dye(g,face=false){
 const {finish,color:c,position:p,swatch}=g.attributes
 for(let i=0;i<c.count;i++){
   if(face?swatch.getX(i)!==1:finish.getX(i)!==7)continue
   c.setXYZ(i,.579*c.getX(i),.526*c.getY(i),.499*c.getZ(i))
 }
 if(!face)return
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const jaw=1-S(y,-.099,-.04),fore=S(-z,.044,.074)
   const curls=S(y,.042,.105)*(1+sin(239*x+48*y)*.07*cos(134*z))
   const nose=fore*(1-S(abs(x),.012,.023))*(1-S(abs(y+.034),.005,.026))
   p.setXYZ(i,x*(.986+.106*jaw+.18*nose),y-.0048*jaw-.026*curls,z-.0032*jaw*fore+.002*nose)
 }
 g.computeVertexNormals()
}
// Clip the sloping stripe to each individual triangle on the draped
// fabric. A grid of coloured whole triangles visibly stair-steps in a
// close-up, and a flat decal can't follow the wrinkles or tapered side.
function insert(add,shirt,color,side,low,high){
 const {position:p,normal:n,occlusion:ao}=shirt.attributes
 const dots=[],normals=[],dye=[],index=[]
 const clip=(poly,fn)=>{
    const out=[]
    let b=poly.at(-1),u=fn(b)
    for(const a of poly){
      const v=fn(a)
      if(v*u<0)out.push(b.map((x,i)=>x+(a[i]-x)*u/(u-v)))
      if(v>=0)out.push(a)
      b=a;u=v
    }
    return out
 }
 const h=p=>p[1]-.471*side*p[0]
 for(let i=0;i<shirt.index.count;i+=3){
    const row=[]
    for(let j=0;j<3;j++){
       const k=shirt.index.getX(i+j)
       row.push([p.getX(k),p.getY(k),p.getZ(k),n.getX(k),n.getY(k),n.getZ(k),ao.getX(k)])
    }
    if(row.every(r=>h(r)<low)||row.every(r=>r[0]*side<0))continue
    let poly=clip(row,r=>r[0]*side)
    if(poly.length>2)poly=clip(poly,r=>h(r)-low)
    if(poly.length>2)poly=clip(poly,r=>high-h(r))
    if(poly.length<3)continue
    const k=dye.length
    for(const [x,y,z,nx,ny,nz,c] of poly){
      dots.push(x+.00083*nx,y+.00083*ny,z+.00083*nz)
      normals.push(nx,ny,nz)
      dye.push(c*(.79+.21*S(y,.392,.516)))
    }
    for(let j=2;j<poly.length;j++)index.push(k,k+j-1,k+j)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setAttribute('occlusion',new T.Float32BufferAttribute(dye,1))
 g.setIndex(index);add(g,color)
}
export function competitionKit(sport,away){
 const shot=sport==='basketball'
 const panel=canvas(away?0xc4422c:shot?0x234080:0x136280)
 const trim=canvas(away?0x6e1720:0x14283e),piping=canvas(away?0xffd992:0x94ebdf)
 const sneaker=leather(away?0xf0e3c9:0xd9e4e9),chalk=canvas(0xebece2)
 const trousers=canvas(away?0x201f2a:0x162332)
 function torso({add,box},shirt){
    for(const s of sides){
       insert(add,shirt,canvas(away?0x951d1c:0x183d63),s,.392,.434)
       insert(add,shirt,piping,s,.382,.386)
    }
    add(loft([[.026,.154,.091],[.007,.162,.102,.004,.824],[-.008,.157,.107,.009,.75],
      [-.066,.121,.097,.011,.825],[-.102,.081,.068,.01,.639],[-.113,.041,.036,.01,.51],[-.117,0]],28,.943),trousers)
    for(let i=0;i<3;i++)box(i===2?piping:chalk,.068+.009*i,.506-.004*i,-.136+.0038*i,.006,.021,.0018,0,.048,-.314,-.51)
    // The yoke carries a small, three-panel tab on the centre back.
    for(let i=-1;i<=1;i++)box(i===0?trim:piping,.009*i,.56,.116,.009,.016,.006,0,.582)
 }
 function legs({add},s){
   const h=shot?-.307:-.245
   const panelLeg=drape([[.061,.034],[.006,.087,.114,.003,.695],[-.023,.096,.126,.006,.701,.002],
     [-.074,.103,.124,.007,.91,.004],[-.128,.103,.115,.005,.969,.003],
     [-.182,.099,.109,.002,.936,.005],[h+.034,.098,.108,.002,.981,.006],
     [h+.021,.097,.111,.002,1,.006],[h+.006,.102,.113,.002,.98,.005],
     [h,.1,.115,0,.86,.005],[h+.002,.093,.108,0,.64,.004],[h+.026,.056,.068,0,.42]],28,s*.762,
     [[-.079,.044,.006,.011,-2.86],[-.115,.073,.007,.014,.36],[-.146,.053,.004,.011,-2.15*s],
      [h+.043,.022,.004,.009,1.497*s]],.92)
   const p=panelLeg.attributes.position
   for(let i=0;i<p.count;i++){
      const y=p.getY(i)
      if(y<-.146)continue
      const w=1-S(-y,.037,.146),a=2*PI*(i%28)/28
      const t=.5+.5*s*sin(a)
      const z=Math.sqrt(1-t*t)*Math.sign(cos(a))*(.12-.031*S(y,-.027,.054))+.003
      const x=s*((.185-.034*S(y,-.027,.054))*t-.098)
      p.setXYZ(i,p.getX(i)*(1-w)+x*w,y,p.getZ(i)*(1-w)+z*w)
   }
   panelLeg.computeVertexNormals()
   add(panelLeg,trousers)
   welting(add,panelLeg,28,s>0?7:21,panel,h,-.027,.025)
   welting(add,panelLeg,28,s>0?8:20,piping,h+.008,-.047,.0042)
   // Vastus medialis, patella, calf belly and inset Achilles.
   const limb=loft([[-.148,.071,.069,0,.52],[-.197,.079,.086,.001,.552],[-.236,.078,.085,0,.649],
      [-.249,.076,.084,0,.792],[-.264,.073,.081,0,1],[-.296,.066,.078,0,1,0,-s*.002],
      [-.333,.062,.07,-.005,1,0,-s*.004],[-.353,.059,.064,-.006,.977,0,-s*.005],
      [-.375,.054,.06,-.009],[-.391,.053,.064,-.009,.943],[-.404,.054,.063,-.009,.971],
      [-.416,.054,.057,-.007],[-.431,.052,.054,-.005,.949],[-.452,.05,.052,-.002,.966],
      [-.481,.055,.059,.007,.991,0,-s*.002],[-.516,.059,.068,.019,1,0,-s*.004],
      [-.546,.058,.069,.021,.982,0,-s*.004],[-.577,.055,.065,.02,.996,0,-s*.003],
      [-.604,.05,.058,.018],[-.643,.043,.051,.014],[-.696,.035,.043,.007],
      [-.741,.032,.04,.003],[-.779,.035,.04,.002,.891],[-.816,.028,.038,.001,.62]],28)
   add(limb,flesh)
   add(loft([[-.645,.041,.048,.012],[-.648,.046,.053,.012],[-.667,.044,.052,.012],[-.697,.04,.049,.008],[-.739,.039,.045,.001,.972,.002],
     [-.764,.042,.045,.002],[-.78,.043,.046,.003,.864,.003],[-.813,.045,.052,.002],[-.836,.041,.051]],22),chalk)
   for(const [j,material] of [[0,trim],[1,panel]]){
      add(loft([[-.656-.011*j,.046-.0006*j,.0537-.0002*j,.012],[-.662-.011*j,.046-.0006*j,.0537-.0002*j,.012]],22),material)
   }
 }
 function wrist({add},s){
   if(s<0)return
   add(loft([[-.458,.032,.037,.006],[-.461,.04,.044,.005],[-.466,.041,.045,.004,.91],[-.477,.039,.044,.004,1,.001],
     [-.491,.037,.043,.002,.96,.001],[-.508,.036,.042],[-.512,.032,.041,.001],[-.515,.025,.03]],20),chalk)
   add(loft([[-.47,.041,.046,.004],[-.474,.04,.046,.004]],20),trim)
 }
 return {key:'Court • '+sport+(away?' • away':' • home'),panel,trim,piping,sneaker,shot,away,torso,legs,wrist,tone:dye,
   palm:shot?shotPalm:side=>side<0?openPalm(side):closedPalm(side),
   style(mesh){
      if(!away)return
      if(!otherHead){otherHead=mesh.geometry.clone();dye(otherHead,true)}
      mesh.geometry=otherHead
   }}
}
