import * as T from 'three'
import {paintSheet} from '../../../src/models/materials/source.js'
import {coating} from './falcon-coating.js'

// Shared projection in airframe coordinates. An otherwise empty area beside
// the nose carries the fin decal. Filtering across the seams happens in the
// atlas rather than by piling alpha-tested polygons on the wings.
const liveries=[]
function stencil(alt){
 if(typeof document==='undefined')return new T.Texture()
 const canvas=paintSheet(1536,2048)
 const c=canvas.getContext('2d'),scale=2048/12
 c.scale(scale,scale);c.translate(4.5,6)
 const ice=alt?'#3e5968':'#c4cdcb',navy=alt?'#15212b':'#263343'
 const coral=alt?'#36c9ba':'#d65b33',chalk='#e5e2d4',slate=alt?'#28404a':'#94a3ab'
 const ink=alt?'#071d2fa9':'#20354c85'
 function line(color,px,...points){
   c.strokeStyle=color;c.lineWidth=px/scale
   c.beginPath()
   for(const [x,y] of points)c.lineTo(x,y)
   c.stroke()
 }
 function shape(color,...points){
   c.fillStyle=color;c.beginPath()
   for(const [x,y] of points)c.lineTo(x,y)
   c.closePath();c.fill()
 }
 function hatch(x,y,w,h,r=.035){
   c.beginPath();c.roundRect(x,y,w,h,r)
   c.strokeStyle=ink;c.lineWidth=.009;c.stroke()
   c.fillStyle=ink
   if(h>.17&&w>.17)for(const u of [x+.028,x+w-.042])for(const v of [y+.028,y+h-.042])c.fillRect(u,v,.014,.014)
 }
 function label(x,y,txt,size,color){
   c.font='900 '+Math.round(size*1000)+'px Arial,sans-serif'
   c.fillStyle=color;c.save();c.translate(x,y);c.scale(.001,.001)
   c.fillText(txt,0,0);c.restore()
 }
 c.fillStyle=ice;c.fillRect(-4.5,-6,9,12)
 c.fillStyle=navy;c.fillRect(-1,-6,2,1.36)
 for(const s of [-1,1]){
   c.save();c.scale(s,1)
   // Broken diagonal racing sash. The rear stabilisers carry a continuation.
   shape(navy,[0,-4.65],[.24,-4.65],[.61,-2],[.61,-.1],[.23,1.32],[.19,4.9],[0,5.61])
   line(coral,7,[.541,-2.692],[.68,-2.04],[.68,-.08],[.32,1.29])
   shape(navy,[1.83,-.87],[2.73,-.6],[4.4,1.74],[4.4,3.55],[3.85,3.35])
   shape(coral,[1.57,-.74],[1.87,-.87],[4,3.55],[3.61,3.55])
   line(navy,8,[1.53,-.62],[3.53,3.57])
   line(chalk,4,[2.21,-.57],[4.15,3.27])
   shape(slate,[.58,-2.65],[1.41,-1.33],[1.59,3.2],[1.18,4.49],[.63,4.7],[.39,1.23],[.71,-.23])
   shape(navy,[1.52,3.04],[2.96,3.7],[2.96,6],[2.47,6])
   line(coral,36,[1.37,3.2],[2.35,5.8]);line(navy,6,[1.28,3.4],[2.15,5.82])
   line(ink,2.3,[.2,-3.89],[.98,-2.14],[1.45,-.97],[3.56,1.43],[4.1,1.85])
   line(ink,1.6,[1.57,-.42],[3.02,1.29],[3.75,1.76],[4.22,1.87])
   line(ink,1.8,[1.64,-.64],[1.67,1.88],[1.41,2.16],[1.41,2.76])
   line(ink,2,[1.37,2.19],[3.99,2.19],[4.05,1.8])
   line(ink,1.8,[2.67,.54],[2.67,1.26],[2.82,1.46],[2.82,2.94])
   line(ink,1.5,[1.2,3.25],[2.72,4.81],[2.69,5.53],[1.27,5.24])
   line(ink,2,[.18,1.32],[.49,1.08],[.49,.02],[1.66,.02])
   for(const z of [.5,1.41,2.6,3.88,4.32]){
    line(ink,1.6,[.21,z],[.49,z-.09],[1.22,z-.09],[1.38,z])
    for(let x=.56;x<1.25;x+=.065){c.fillStyle=ink;c.fillRect(x,z-.07,.013,.013)}
   }
   for(const [x,y,w,h] of [[.8,-1,.27,.62],[.71,.57,.42,.29],[.5,1.67,.39,.73],[1.08,1.63,.14,.37],[1.54,2.02,.92,.12],[1.75,1.8,.38,.13],[2.2,1.7,.21,.21],[3.13,2.21,.57,.09],[1.57,4.69,.23,.21]])hatch(x,y,w,h)
   for(let j=0;j<9;j++)line('#102237bd',4,[.62,.17+j*.031],[1.11,.17+j*.031])
   for(let x=1.6;x<4;x+=.087){
     c.fillStyle=ink;c.fillRect(x,2.14,.013,.013)
   }
   for(const x of [1.58,2.57,2.98,3.84]){
     c.fillStyle=slate;c.fillRect(x,2.14,.062,.115);hatch(x,2.14,.062,.115,.009)
   }
   // Removable panels. The slow wash along the aft edge stays legible
   // when the individual captive fasteners have reached a lower mip.
   for(const [x,z,w,h] of [[.704,-1.38,.237,.286],[.773,-.219,.213,.178],[.61,2.901,.416,.28],
     [.552,3.343,.571,.311],[1.831,1.481,.263,.181],[2.834,1.858,.172,.193],[1.743,4.543,.364,.134]]){
      c.save();c.translate(x,z)
      shape('#a5a79e24',[0,.023],[.029,0],[w-.026,0],[w,.022],[w,h-.022],[w-.026,h],[.029,h],[0,h-.029])
      line('#f8f4e257',1.62,[0,h-.02],[.019,h],[w-.028,h],[w,h-.025])
      hatch(0,0,w,h,.022)
      if(w>.23)for(let k=1;k<5;k++){
         c.fillStyle=ink
         c.fillRect(k*w/5,.017,.009,.009)
         c.fillRect(k*w/5,h-.026,.009,.009)
      }
      c.restore()
   }
   for(const [x,z] of [[.91,1.355],[1.828,2.085],[2.767,1.291],[2.211,5.069]]){
      c.save();c.translate(x,z)
      if(s<0)c.scale(-1,1)
      label(-.096,0,/* on sign */'NO STEP',.043,ink)
      c.restore()
   }
   for(let k=0;k<8;k++){
      line('#1624289e',2.3,[.684,3.380+k*.027],[.911,3.381+k*.027])
      line('#cfd6cc75',1,[.683,3.396+k*.027],[.911,3.397+k*.027])
   }
   for(const f of [1.631,2.232,2.719,3.251]){
      const x0=f-.03,z0=f*.752-.724
      line(ink,1,[x0,z0],[f,2.157])
      for(let z=z0+.026;z<2.151;z+=.059){
        c.fillStyle='#10233765';c.fillRect(f+.017,z,.009,.011)
      }
   }
   const soot=c.createLinearGradient(0,3.674,0,4.83)
   soot.addColorStop(0,'#29252000');soot.addColorStop(.713,'#29252025');soot.addColorStop(1,'#322d292f')
   c.fillStyle=soot;c.fillRect(.4,3.674,.744,1.156)
   // Original split wave symbol.
   c.save();c.translate(2.19,1.27);c.rotate(-.23)
   shape(navy,[-.43,-.21],[.01,-.04],[.39,-.19],[.04,.14])
   shape(coral,[-.29,.04],[.02,.2],[.31,.04],[.02,.32])
   c.restore()
   c.restore()
 }
 for(const z of [1.7,1.91,2.12])line(coral,7,[-.115,z],[0,z-.073],[.115,z])
 // Separate fin islands let both lettering directions read correctly.
 for(const side of [-1,1]){
   c.save();c.translate(3*side,-3.75)
   c.fillStyle=navy;c.fillRect(-1.46,-2.2,3.22,2.6)
   shape(ice,[-1.46,-2.2],[-.89,-2.2],[.33,.32],[-1.46,.32])
   line(coral,39,[-.68,-2.22],[.53,.31])
   line(chalk,5,[-.49,-2.22],[.71,.31])
   c.fillStyle=coral;c.fillRect(-1.46,-2.2,3.22,.47)
   line('#adc9d976',1.6,[.87,-1.49],[.68,-.44],[.5,-.28],[1.34,-.28])
   line('#adc9d978',1.7,[-.13,-1.63],[1.33,-1.63])
   c.save()
   if(side>0){c.translate(.653,0);c.scale(-1,1)}
   label(.068,-.9,alt?'12':'07',.448,chalk)
   label(.06,-.79,'C I T Y P A T C H',.063,chalk)
   c.restore()
   for(let i=0;i<3;i++)line(coral,5,[.11+.08*i,-.66],[.15+.08*i,-.71])
   c.restore()
 }
 // Each flank gets its own view of the pilot's rescue marking and nose ID.
 for(const side of [-1,1]){
   c.save();c.scale(side,1);c.translate(3,-2.44)
   c.fillStyle=ice;c.fillRect(-1.46,-.72,2.8,1.51)
   shape(navy,[-.49,-.71],[-.38,-.71],[.47,.78],[.18,.78])
   line(coral,24,[-.24,-.71],[.577,.78])
   line(ink,1.4,[-.84,-.574],[-.912,.005],[-.857,.51])
   line(ink,1.2,[-.892,.153],[.34,.15],[.402,.088],[1.083,.088])
   hatch(-.723,.059,.273,.101,.018)
   hatch(.697,-.136,.225,.158,.016)
   shape(coral,[-.773,-.094],[-.683,-.094],[-.728,-.026])
   shape(chalk,[-.749,-.083],[-.707,-.083],[-.728,-.053])
   line(ink,1,[-1.11,-.184],[-.894,-.181],[-.719,-.261],[.536,-.248])
   for(let k=0;k<19;k++){
      c.fillStyle=ink;c.fillRect(-.649+k*.056,.124,.008,.012)
   }
   c.save();c.translate(.815,-.242)
   if(side>0)c.scale(-1,1)
   label(-.082,.016,/* on sign */'RESCUE',.041,alt?chalk:navy)
   shape('#c68c37',[.103,.006],[.157,-.036],[.157,.048])
   c.restore()
   if(side>0){c.translate(-1.136,0);c.scale(-1,1)}
   label(-.668,-.012,alt?'12':'07',.179,alt?chalk:navy)
   c.restore()
 }
 // Paint abrasion, stable across frames and mip levels.
 let seed=345
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<10500;i++){
   c.fillStyle=rnd()<.5?'#0b2e4733':'#fff6d82e'
   c.fillRect(rnd()*9-4.5,rnd()*12-6,.003+rnd()*.009,.005+rnd()*.025)
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export function airframe(livery){
 const i=livery?1:0
 const map=liveries[i]??=stencil(i)
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.471,metalness:.227})
 mat.userData.pilotFinish=true
 mat.onBeforeCompile=s=>{
  coating(s)
  s.uniforms.atlas={value:map}
  const vary='varying vec3 airPoint; varying float faceFinish; varying float sideOfFin; varying vec2 panelUV;\n'
  s.vertexShader='attribute float finish;\n'+vary+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   airPoint=position;
   faceFinish=finish;
   sideOfFin=normal.x;
   vec2 p=position.xz;
   if(finish==2.)p=vec2(position.z-7.35,-2.02-position.y);
   if(finish==5.)p.y+=2.2;
   panelUV=vec2(.5+p.x/9.,.5-p.y/12.);
  `)
  s.fragmentShader='uniform sampler2D atlas;\n'+vary+s.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    float steel=1.-step(.4,abs(faceFinish-3.));
    float lit=1.-step(.4,abs(faceFinish-4.));
    vec2 uvPlate=panelUV;
    if(abs(faceFinish-2.)<.4&&sideOfFin>0.)uvPlate.x+=2./3.;
    // Take derivatives before jumping between the two mirrored fin decals.
    vec3 paint=textureGrad(atlas,uvPlate,dFdx(panelUV),dFdy(panelUV)).rgb;
    if(faceFinish>5.5&&airPoint.z<-2.24&&airPoint.z>-4.65){
      vec2 cheek=vec2(.5+sign(airPoint.x)*(airPoint.z+6.48)/9.,.5+(.755+airPoint.y)/12.);
      float sideBlend=smoothstep(.17,.57,abs(sideOfFin))*smoothstep(-4.65,-4.36,airPoint.z)*(1.-smoothstep(-2.65,-2.24,airPoint.z));
      paint=mix(paint,texture2D(atlas,cheek).rgb,sideBlend);
    }
    if((faceFinish>.5&&faceFinish<2.5)||faceFinish>4.5)diffuseColor.rgb*=paint;
   `)
   .replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    metalnessFactor+=steel*.53;roughnessFactor-=.16*steel;
    totalEmissiveRadiance+=lit*diffuseColor.rgb*1.56;
   `)
 }
 return mat
}
