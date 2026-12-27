import * as T from 'three'
import {plate} from '../../../../src/models/materials/stone.js'

// A single continuous non-skid surface keeps paint, expansion joints and
// landing wear in register even along the catwalk / apron boundary.
function stencil(){
 if(typeof document==='undefined')return null
 const canvas=document.createElement('canvas')
 canvas.width=3072;canvas.height=864
 const c=canvas.getContext('2d')
 const white='#f5f0d8',yellow='#ffc046',red='#e04e38',steel='#83929a',dark='#273543'
 let state=72
 const rng=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 c.scale(canvas.width/140,canvas.height/39)
 c.translate(70,-172)
 const rect=(color,x,z,w,d)=>{
   c.fillStyle=color
   c.fillRect(x-w/2,z-d/2,w,d)
 }
 const line=(color,width,...p)=>{
   c.strokeStyle=color;c.lineWidth=width;c.beginPath()
   c.moveTo(p[0],p[1])
   for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
   c.stroke()
 }
 const disk=(color,x,z,r)=>{
   c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill()
 }
 function stamp(text,x,z,w,h,color=white,rot=-Math.PI/2){
   c.save();c.translate(x,z);c.rotate(rot);c.textAlign='center';c.textBaseline='middle'
   c.fillStyle=color
   c.font='900 100px Arial, sans-serif'
   c.scale(w/c.measureText(text).width,h/72)
   c.fillText(text,0,5)
   c.restore()
 }
 function wear(x,z,w,d,alpha){
   c.save();c.translate(x,z);c.scale(w,d)
   const soot=c.createRadialGradient(0,0,0,0,0,1)
   soot.addColorStop(0,'rgba(18,23,29,'+alpha+')')
   soot.addColorStop(1,'rgba(25,23,31,0)')
   rect(soot,0,0,2,2);c.restore()
 }
 rect('#535e66',0,191.5,140,39)
 rect('#4b535b',0,184,140,14.3)
 rect('#606a71',18,203.4,80,14.7)
 // Welded plate seams with slightly mismatched coatings.
 for(let i=0;i<13;i++){
   for(let j=0;j<21;j++){
     const x=-70+7*(j+.5*(i%2)),z=173.5+3*i
     rect('rgba(190,186,176,'+rng()*.091+')',x,z,7,3)
     rect('#25303a73',x-3.5,z,.045,3)
     rect('#bdc5c529',x-3.44,z,.049,3)
     rect('#202b386a',x,z-1.5,7,.047)
   }
 }
 for(let i=0;i<87;i++)wear(-70+140*rng(),172+40*rng(),2+rng()*10,.5+2*rng(),.14)
 // Foul lines on both sides of the launch axis, paired with dashed deck-edge paint.
 for(const sign of [-1,1]){
   const z=184+7*sign
   rect(white,0,z,139.8,.21)
   rect(yellow,0,z+sign*.34,139.8,.096)
   rect(white,0,z+sign*1.15,140,.35)
   for(let i=0;i<70;i++)rect(red,-69.5+2*i,z+sign*1.15,1,.35)
   for(let i=0;i<11;i++){
     const x=60-12*i
     rect(white,x,z-sign*.54,.24,.85)
     rect(yellow,x,z+sign*.72,1.4,.32)
     stamp(String(11-i).padStart(2,'0'),x,z+sign*2.04,.84,.56,white)
   }
   for(const x of [-65.5,65.5]){
     for(let j=0;j<5;j++)rect(white,x,184+(1.75+j*.95)*sign,5.7,.49)
   }
   for(const x of [-48,-35,-22,-9,4,17,30])rect(white,x,184+5.69*sign,2.4,.42)
   for(let i=0;i<6;i++){
     const x=-47+15.9*i
     line(yellow,.21,x+1,184+sign*3.92,x-.4,184+sign*2.31,x+.24,184+sign*1.8)
   }
 }
 // A recessed shuttle track. No coplanar meshes or floating decals.
 rect(dark,-1,184,111,.93)
 rect('#8f9591',-1,184,110.74,.79)
 rect('#172431',-1,184,110.52,.23)
 for(const sign of [-1,1]){
   for(let x=-56;x<55;x+=1.4){
     rect('#36414a',x,184+sign*.273,.062,.29)
     disk('#454942',x+.15,184+sign*.275,.058)
   }
   rect(yellow,-1,184+sign*.59,110.98,.14)
 }
 for(let x=-55;x<=52;x+=3.9)rect(white,x,184,2.56,.31)
 for(const x of [59,-59])stamp('27',x,184,7.2,4.88)
 for(const sign of [-1,1]){
   for(let x=-53;x<49;x+=.55){
     const d=sign*(1.28+.024*Math.sin(x*.22))
     wear(x,184+d,6,.34,.055)
   }
   for(let i=0;i<72;i++){
     const z=184+sign*(.94+.7*rng()),x=rng()*84-43
     line('rgba(18,22,25,'+(.05+rng()*.21)+')',.025+.15*rng(),x,z,x+rng()*11+2,z+.22*rng()-.11)
   }
 }
 for(let i=0;i<6;i++){
   const x=52+i*.67
   rect(dark,x,184,.67,10.1)
   rect(i%2?'#657279':'#747e83',x,184,.61,10)
   for(let j=0;j<14;j++)rect('#202f39',x,179.13+.74*j,.67,.057)
 }
 // Apron stands and towing guides. Curved tyre scrubs follow the guides.
 for(const [x,no] of [[36,'02'],[13,'03']]){
   const z=202
   c.beginPath();c.roundRect(x-8,z-5.6,16,11.2,1)
   c.lineWidth=.17;c.strokeStyle='#e6e7d0';c.stroke()
   c.strokeStyle=yellow;c.setLineDash([.46,.37]);c.lineWidth=.23
   c.beginPath();c.roundRect(x-8.33,z-5.93,16.66,11.86,1.3);c.stroke()
   c.setLineDash([])
   for(const sign of [-1,1]){
     c.beginPath();c.moveTo(x+5,z+sign*1.28);c.lineTo(x-3,z+sign*1.28)
     c.bezierCurveTo(x-12,z+sign*1.28,x-7,193+sign*1.28,x-18,193+sign*1.28)
     c.strokeStyle='#20273443';c.lineWidth=.38;c.stroke()
   }
   c.beginPath();c.moveTo(x+5.4,z);c.lineTo(x-3,z)
   c.bezierCurveTo(x-12,z,x-7,193,x-18,193)
   c.strokeStyle=yellow;c.lineWidth=.15;c.stroke()
   rect(yellow,x-2.4,z,.17,2)
   stamp(no,x+6.32,z,2.85,1.82)
   for(const s of [-1,1])rect(white,x+6.4,z+s*3.5,1.6,.18)
 }
 for(const s of [-1,1]){
   for(const dx of [-1,1])rect(white,44+3.72*dx,184+s*5.82,5.63,.19)
   stamp('01',44,184+s*5.82,1.89,1.15,white)
 }
 for(let i=0;i<3;i++)line(white,.25,39-i,171.9,39-i,172.4)
 stamp('ACCESS',39,173.03,3.34,.54,white,Math.PI)
 stamp('C I T Y P A T C H',18,209.36,13.4,.94,white,0)
 // The recessed lift is flush with the surrounding deck.
 rect(dark,-11,202.5,13.7,11.93)
 rect('#505e66',-11,202.5,13.45,11.61)
 c.strokeStyle=yellow;c.lineWidth=.24;c.setLineDash([.54,.54]);c.strokeRect(-17.45,197,12.9,11);c.setLineDash([])
 c.beginPath();c.arc(-11,202.5,4.39,0,Math.PI*2);c.strokeStyle=white;c.lineWidth=.19;c.stroke()
 stamp('H',-11,202.5,4.64,5.12,yellow)
 // Cast shadows where the deckhouse meets the steel, even on low quality.
 wear(-35,201,11.6,6.2,.76)
 wear(-35,201,10.3,5.7,.64)
 // Perimeter guard tape follows the actual overhangs rather than the hull.
 const path=[-69.48,172.45,36.89,172.45,36.89,172.91]
 const path2=[41.08,172.91,41.08,172.45,69.49,172.45,69.49,195.5,57.54,195.5,57.54,210.5,-21.5,210.5,-21.5,205.5,-47.52,205.5,-47.52,195.5,-69.48,195.5,-69.48,172.45]
 for(const edge of [path,path2]){
   line(dark,.46,...edge);c.setLineDash([.68,.53]);line(yellow,.39,...edge);c.setLineDash([])
 }
 // Small embedded tie-downs, with the highlight to the port side.
 for(let row=0;row<15;row++)for(let col=0;col<54;col++){
   const x=-68.3+(col+row%2*.5)*2.52,z=173.69+row*2.56
   if(Math.abs(z-184)<1||Math.abs(z-184)>5.54&&Math.abs(z-184)<8.8)continue
   disk('#afb3aa',x,z,.145);disk('#24313d',x+.02,z-.023,.131)
   for(let k=0;k<5;k++){
     const a=2*k*Math.PI/5
     line('#899496',.035,x,z,x+.14*Math.cos(a),z+.14*Math.sin(a))
   }
 }
 // Powdery paint loss and dragged, abraded skid coatings.
 for(let i=0;i<9400;i++){
   rect(i%4===0?'#babdbd20':'#363a41'+(30+Math.floor(99*rng())).toString(16),rng()*140-70,rng()*39+172,.035+rng()*.27,.03+.081*rng())
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.name='27 • worn anti-slip deck'
 return map
}

export function pave(parent,floors){
 const pts=[],uv=[],ix=[]
 for(const [x,z,w,d] of floors){
   const n=pts.length/3
   for(const [a,b] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
     const u=x+w/2*a,v=z+d/2*b
     pts.push(u,4.5,v)
     uv.push((u+70)/140,(211-v)/39)
   }
   ix.push(n,n+1,n+2,n+2,n+3,n)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 const map=stencil()
 const paint=new T.MeshStandardMaterial({map,color:map?0xffffff:0x566268,roughness:.79,metalness:.14})
 // Tighter aggregate than a road surface. The non-skid wears smooth
 // on the launch rail, revealing more of the reflected light.
 const nonskid=plate('asphalt')
 const parked=new T.Vector3()
 if(map&&nonskid)paint.onBeforeCompile=shader=>{
   shader.uniforms.nonSkid={value:nonskid}
   shader.uniforms.parked={value:parked}
   shader.fragmentShader='uniform sampler2D nonSkid; uniform vec3 parked;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 coord=vMapUv*vec2(140.,-39.)+vec2(-70.,211.);
      vec3 grain=texture2D(nonSkid,coord*.287).rgb-vec3(.502);
      vec3 grain2=texture2D(nonSkid,coord.yx*.081).rgb-vec3(.502);
      float track=(1.-smoothstep(.36,.49,abs(coord.y-184.)))*(1.-smoothstep(54.7,55.1,abs(coord.x+1.)));
      roughnessFactor=mix(roughnessFactor,.38,track);
      diffuseColor.rgb*=clamp(1.+grain.b*1.74+.81*grain2.b,.46,1.51);
      vec3 grit=vec3(grain.r,0.,grain.g)*mix(1.46,.37,track);
      // Resolve a recessed five-bar tie-down at close range. The low
      // frequency version remains baked into the filtered atlas at distance.
      float row=round((coord.y-173.69)/2.56);
      float z=173.69+2.56*row;
      float side=abs(z-184.);
      float col=(coord.x+68.3)/2.52-.5*mod(row,2.);
      vec2 local=vec2(2.52*(col-round(col)),coord.y-z);
      float r=length(local),aa=max(.0005,.58*length(fwidth(coord)));
      if(aa<.045&&r<.25&&row>=0.&&row<=14.&&col>-.5&&col<53.5&&
          side>=1.&&(side<=5.54||side>=8.8)){
        float s=max(local.x,max(.309017*local.x+.951057*abs(local.y),
                         -.809017*local.x+.587785*abs(local.y)));
        float spoke=sqrt(max(0.,r*r-s*s));
        float edge=1.-smoothstep(.153-aa,.153+aa,r);
        float rim=smoothstep(.118-aa,.118+aa,r);
        float beams=1.-smoothstep(.013-aa,.013+aa,spoke);
        vec3 metal=mix(vec3(.013,.017,.024),vec3(.148,.159,.159)*(1.+grain.b*1.3),max(beams,rim));
        float amount=edge*(1.-smoothstep(.02,.045,aa));
        diffuseColor.rgb=mix(diffuseColor.rgb,metal,amount);
        roughnessFactor=mix(roughnessFactor,.44,amount);
        float bevel=1.-smoothstep(.0,.016+aa,abs(r-.126));
        grit=mix(grit,-vec3(local.x,0.,local.y)*bevel*4.,amount);
      }
      normal=normalize(normal+mat3(viewMatrix)*grit);`).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      // Distant parked jets lie outside the moving sun shadow map. Mask
      // direct light only so the edge of the map never doubles the shadow.
      bool mainStand=coord.y<193.;
      bool deltaWing=!mainStand&&coord.x>24.;
      float activeStand=mainStand?parked.x:(deltaWing?parked.y:parked.z);
      if(activeStand>.001){
        vec2 local=coord-(mainStand?vec2(44.,184.):vec2(deltaWing?36.:13.,202.));
        // The sun is west of the deck, 49:75:39. Offset the centre of
        // pressure and leave softer contact beneath the wheels.
        vec2 p=local-vec2(1.11,-.884);
        float x=p.x,z=abs(p.y);
        float body=max(abs(x)-5.69,z-clamp((x+6.)*.233,.08,1.22));
        float wing=max(z-4.1,max(z*1.04-2.35-x,x-(deltaWing?3.93:2.55)));
        float tail=max(z-2.65,max(z*.94+1.86-x,x-5.25));
        float plan=min(min(body,wing),deltaWing?8.:tail);
        float shade=(1.-smoothstep(-.18,.29,plan))*activeStand;
        reflectedLight.directDiffuse*=1.-.96*shade;
        reflectedLight.directSpecular*=1.-.96*shade;
        reflectedLight.indirectDiffuse*=1.-.18*activeStand*(1.-smoothstep(.3,2.47,length(local*vec2(.56,1.))));
      }`)
 }
 const deck=new T.Mesh(geo,paint)
 deck.name='South Cape • Non-skid'
 deck.receiveShadow=true;parent.add(deck)
 return shadows=>{
   for(const [i,shade] of shadows.entries())parked.setComponent(i,shade)
 }
}
