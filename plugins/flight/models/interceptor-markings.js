import * as T from 'three'
import {paintSheet} from '../../../src/models/materials/source.js'

// Original airframe graphics. Draw once per squadron; the three UV islands
// hold the upper wing, unwrapped fuselage and fin. All dimensions in metres.
const stock = []
export function markings(foe) {
  if (stock[foe]) return stock[foe]
  if (typeof document === 'undefined' || !document.createElement) return null
  const c=paintSheet(2048,2048)
  const g=c.getContext('2d')
  if (!g) return null
  const primary=foe?'#354052':'#c7ccc6', secondary=foe?'#ba332c':'#153649'
  const edge=foe?'#fb5a2d':'#edb039', accent=foe?'#fdad56':'#279591'
  const dark='#102531',lite='#f8f3e6',hair=foe?'rgba(9,16,27,.68)':'rgba(23,41,56,.49)'
  const number=foe?'83':'21'
  let seed=211
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function dot(color,x,y,r){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  function path(color,pts,width=0){
    g.beginPath()
    for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
    if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke()}
    else {g.closePath();g.fillStyle=color;g.fill()}
  }
  function label(str,col,x,y,size,max){
    g.fillStyle=col; g.textAlign='center';g.font='900 '+size+'px Arial, sans-serif'
    g.fillText(str,x,y,max)
  }
  function plate(x,y,w,h){
    const k=Math.min(.048,w*.14,h*.14)
    path(hair,[x+k,y,x+w-k,y,x+w,y+k,x+w,y+h-k,x+w-k,y+h,x+k,y+h,x,y+h-k,x,y+k,x+k,y],.008)
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)dot(hair,x+k+(w-2*k)*i,y+k+(h-2*k)*j,.008)
  }
  function mark(x,y,s){
    g.save();g.translate(x,y);g.scale(s,s)
    if(foe){
      path(dark,[-.95,-.78,0,-.36,.95,-.78,.59,.41,0,.95,-.59,.41])
      path(edge,[-.83,-.68,0,-.24,.83,-.68,.52,.27,0,.84,-.52,.27])
      path(dark,[-.48,-.26,0,.03,.48,-.26,.36,.06,0,.54,-.36,.06])
    }else{
      dot(lite,0,0,1);dot(secondary,0,0,.94);dot(edge,0,0,.66);dot(secondary,0,0,.53)
      path(lite,[-1.32,.21,0,-.52,1.32,.21,.42,.08,0,.61,-.42,.08])
      path(accent,[-.58,.16,0,.37,.58,.16,0,.55])
    }
    g.restore()
  }
  function seams(points,n=0) {
    path('rgba(255,255,255,.42)',points.map((x,i)=>x+(i%2?.008:0)),.009)
    path(hair,points,.008)
    if(!n)return
    for(let i=0;i<points.length-2;i+=2) {
      const [x,y,X,Y]=points.slice(i,i+4),len=Math.hypot(x-X,y-Y)
      for(let k=.034;k<len;k+=.076)dot(hair,x+(X-x)*k/len,y+(Y-y)*k/len+.03,.0063)
    }
  }
  function section(x,y,sx,sy,callback){g.save();g.translate(x,y);g.scale(sx,sy);callback();g.restore()}
  rect(primary,0,0,2048,2048)
  // Upper planes, including outboard elevons. Gold trim follows the break
  // in the leading edge, with the squadron emblem clear of the moving hinge.
  for (let side of [-1,1]) section(1024,370,side*222,222,()=>{
    path(secondary,[.4,-1.8,4.4,2.41,4.4,4,3.62,4,3.46,2.95,.36,-1.08])
    path(accent,[1.25,.13,3.76,2.77,3.87,4,3.72,4,3.61,2.98])
    path(edge,[.5,-1.74,4.24,2.50,4.24,2.74,3.93,2.54])
    path(edge,[1.54,.63,3.47,3.03,3.55,4,3.47,4,3.35,3.14])
    path(secondary,[.3,-1.48,1.25,-.06,1.36,2.4,1.83,3.13,1.81,4,.4,4])
    path(edge,[1.11,.28,1.27,2.41,1.7,3.08,1.62,3.08,1.19,2.46])
    path(accent,[1.09,1.01,1.14,2.42,1.53,3,1.47,3,1.08,2.56])
    for (let i=0;i<4;i++) {
      const x=1.23+i*.055
      path(lite,[x,2.96,x+.06,3.05],.018)
    }
    path('rgba(0,0,0,.11)',[.6,1.9,1.48,2.13,1.52,2.62,1.83,3.06,.84,3.06])
    path('rgba(34,55,75,.09)',[1.81,2.98,1.81,1.13,2.12,1.53,2.12,2.98])
    seams([.4,-1.17,1.34,-.05,2.7,1.67,4.16,3.04],1)
    seams([.65,-.94,1.21,-.06,2.51,1.65,3.31,2.59,3.42,4])
    seams([.52,.91,1.55,.93,1.84,1.3,1.86,3.04],1)
    seams([1.23,.55,1.69,1.26,1.7,2.32,2.66,2.32,2.66,3])
    seams([1.25,1.75,2.09,1.74,2.91,2.68,3.86,2.82,3.97,3.03],1)
    seams([.51,2.98,4.3,2.98],1)
    seams([2.42,1.46,2.43,3.68],1)
    seams([3.88,2.3,3.88,3.48])
    for(const x of [1.21,2.18,2.77,3.42]){
      rect(dark,x,3.03,.062,.134);rect('#70848b',x+.009,3.05,.044,.094)
    }
    for(let k=0;k<4;k++)plate(1.86+k*.194,2.80,.132,.092)
    for(let k=0;k<3;k++)plate(1.94,1.87+k*.117,.294,.094)
    plate(1.39,1.21,.21,.43)
    plate(2.73,2.86,.15,.092)
    mark(2.39,2.22,.379)
    if(side<0)section(1.607,2.72,-1,1,()=>label(number,foe?lite:dark,0,0,.27,.37))
    else label(/* on sign */'MANTA',foe?lite:dark,1.64,2.74,.115,.397)
    for(let k=0;k<240;k++){
      const x=.88+random()*3.1, y=.34+random()*3
      const grad=g.createLinearGradient(x,y,x,y+.32)
      grad.addColorStop(0,'rgba(19,28,41,'+(.03+random()*.06)+')');grad.addColorStop(1,'rgba(19,28,41,0)')
      rect(grad,x,y,.01+random()*.036,.32)
    }
  })
  // Cylindrical unwrap. Angle 0 is the top centreline.
  section(702,1615,119,99,()=>{
    rect(foe?'#231f2f':'#3d4a54',-5.88,-3.35,1.26,6.7)
    path(secondary,[-5.1,0,-3.3,-.79,-1.68,-.78,-.67,-.52,2.16,-.32,4.9,-.49,4.9,.49,2.16,.32,-.67,.52,-1.68,.78,-3.3,.79])
    for(let side of [-1,1])section(0,0,1,side,()=>{
      path(edge,[-4.73,.22,-3.34,.859,-1.63,.86,-.55,.58,2.46,.39,-.55,.65,-1.63,.94,-3.34,.94])
      path(accent,[-.76,.72,2.53,.433,3.96,.57,3.96,.66,2.52,.53])
      path(secondary,[-1.31,2.12,.77,1.27,4.77,.65,4.87,1.65,3.99,1.53,2.96,1.66,1.65,1.98,.62,2.02])
      path(edge,[1.24,2.31,3.97,1.44,4.93,1.66,4.92,1.81,3.96,1.56])
      for(let x of [-4.58,-4.12,-3.2,-1.34,-.46,.13,.89,1.94,2.82,3.49,4.21,4.73]){
        path(hair,[x,0,x,3.42],.013)
        path('rgba(255,255,255,.3)',[x+.013,0,x+.013,3.42],.009)
        for(let a=.03;a<3.23;a+=.08)dot(hair,x+.033,a,.009)
      }
      for(let y of [.42,.96,1.26,1.94,2.76])path(hair,[-4.6,y,4.89,y],.009)
      for(let i=0;i<5;i++){
        plate(-.96+i*.68,.72,.543,.281)
        plate(-1+i*.77,2.34,.64,.28)
      }
      for(let i=0;i<9;i++){
        path(dark,[2.1+i*.063,.73,2.17+i*.063,.93],.034)
        path(dark,[3.68+i*.05,2.33,3.73+i*.05,2.61],.024)
      }
      plate(-3.93,1.39,.41,.45); plate(-2.48,1.84,.53,.49)
      path('#b9332d',[-2.37,1.01,-2.08,1.01,-2.235,1.31,-2.37,1.01],.038)
      path(edge,[-2.34,1.052,-2.12,1.052,-2.232,1.258])
      section(-2.87,1.6,-side,1,()=>{label(number,foe?lite:dark,0,0,.43,.546);label('CP  /  09',foe?lite:dark,0,.154,.092,.53)})
      section(3.19,2.23,-side,1,()=>label(foe?/* on sign */'RIFT':/* on sign */'MANTA',foe?lite:dark,0,0,.24,.89))
      section(-2.72,1.164,-side,1,()=>label(/* on sign */'△  RESCUE',foe?lite:dark,0,0,.084,.602))
      for(let i=0;i<3;i++)rect(edge,-1.87+i*.091,1.08,.056,.314)
      for(let i=0;i<140;i++){
        const x=-4+random()*8,y=random()*3
        rect('rgba(30,38,43,.044)',x,y,.045+random()*.447,.015)
      }
    })
  })
  // Vertical fin. x runs from z=1.64 to 5.99, y runs bottom to top.
  for (const side of [-1,1]) section(1350,side>0?1654:2001,153,-135,()=>{
    rect(secondary,0,0,4.35,2.82)
    path(accent,[.41,.53,2.36,2.2,3.46,2.2,3.61,1.99,2.39,1.99])
    path(edge,[.22,.239,2.23,1.76,3.43,1.76,3.47,1.84,2.26,1.84])
    path(edge,[1.88,2.09,4,2.09,4,2.61,2.33,2.61])
    path(primary,[2.4,.12,3.88,.22,3.37,1.77,3.22,1.77])
    path(dark,[3.09,.33,3.659,.34,3.432,1.47,3.265,1.47])
    path(hair,[2.1,.22,2.69,1.66,3.76,1.66],.022)
    for(let k=0;k<6;k++)path(hair,[.41,.36+k*.265,3.95,.36+k*.265],.008)
    section(2.41,1.33,1,-.72,()=>mark(0,0,.452))
    section(1.91,.52,-side,-.74,()=>label(number,lite,0,0,.587,.75))
    section(1.927,.34,-side,-1,()=>label('CP   /   91',lite,0,0,.092,.69))
  })
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  tex.flipY=false;tex.anisotropy=4
  stock[foe]=tex
  return tex
}
