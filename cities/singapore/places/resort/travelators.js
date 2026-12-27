import * as T from 'three'
import {Fittings} from './handwork.js'
import {axis,edge,linkLevel,rise,speed,terminalLinks} from './link.js'
const {PI,round,cos,sin}=Math
const chrome=0xb1b6b1,alloy=0x778487,dark=0x343b3e,rubber=0x171b1d,black=0x15242b
const brass=0xd8ad5f,cream=0xfff4dc,green=0x77ffd0,scarlet=0xe84b37
// The tread texture uses local metric distances, with a filter width
// large enough for an oblique view along the length of a 70 m belt.
function conveyorMaterial(){
 const clock={value:0}
 const mat=new T.MeshPhongMaterial({color:0x949c9d,shininess:26,specular:0x343a40,side:T.DoubleSide})
 mat.customProgramCacheKey=()=> 'Changi / travelator'
 mat.onBeforeCompile=s=>{
   s.uniforms.drift=clock
   s.vertexShader='varying vec2 board;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nboard=uv;')
   s.fragmentShader='varying vec2 board;\nuniform float drift;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float along=(board.x-drift)/.398;
      float teeth=board.y*92.7;
      float aa=clamp(fwidth(along),.003,.99);
      float rib=1.-smoothstep(.067,.48,fwidth(teeth));
      float seam=abs(fract(along+.5)-.5);
      float gap=(1.-smoothstep(.003,.017+aa,seam))*(1.-smoothstep(.018,.17,aa));
      float grooves=pow(.5+.5*cos(teeth*6.283185),2.);
      float lip=smoothstep(.552,.565,abs(board.y));
      float warning=1.-smoothstep(.013,.021+min(.014,fwidth(board.y)),abs(abs(board.y)-.521));
      float pulse=pow(.5+.5*cos(along*.313),4.)*warning;
      float glancing=1.-abs(dot(normal,normalize(vViewPosition)));
      vec3 plating=(outgoingLight+.047)*(.532+.742*(grooves-.375)*rib+.245*glancing);
      plating=mix(plating,vec3(.694,.451,.115)*(.812+.182*pulse),warning*.945);
      outgoingLight=plating*(1.-.79*gap)*(1.-.6*lip);
      #include <opaque_fragment>
   `)
 }
 return {mat,clock}
}

function post(f,x,v,approach){
 // Thumb rail curves back over the pulley at the comb plate.
 const led=approach?green:scarlet,sign=Math.sign(x)
 f.box(dark,x,.434,v,.294,.826,.138,2)
 f.box(chrome,x,.438,v,.316,.832,.11,2)
 const s=sign*.167
 f.box(black,x+s,.637,v,.017,.225,.163)
 if(!approach)f.box(led,x+s+.013*sign,.64,v,.01,.027,.109,7)
 else{
   for(const m of [-1,1])f.rod(green,[x+s+.009*sign,.687,v],[x+s+.009*sign,.632,v+.055*m],.01,7,5)
   f.box(led,x+s+.009*sign,.626,v,.018,.108,.017,7)
 }
 f.box(0xca3f32,x+s,.318,v,.029,.05,.058)
}
function rail(f,x,v,d,flow){
 // Keep each pane separate. A double-sided plane has one optical
 // interface and does not darken when viewed down the whole passage.
 const n=Math.max(1,round(2*x/3.342))
 f.q(9,0x9ebec5,[-x,.251,v],[x,.251,v],[x,.936,v],[-x,.936,v])
 f.box(dark,0,.118,v,2*x+.565,.236,.144,2)
 f.box(chrome,0,.256,v,2*x+.473,.075,.082,2)
 f.box(alloy,0,.914,v,2*x,.094,.074,2)
 f.box(rubber,0,.99,v,2*x,.079,.111)
 f.box(0xf0e2c3,0,.889,v+.041*d,2*x,.018,.008,7)
 for(let j=1;j<n;j++){
   const u=x*(-1+2*j/n)
   f.box(chrome,u,.554,v,.019,.743,.036,2)
   f.box(0x677376,u,.282,v,.091,.108,.082)
 }
 for(const j of [-1,1]){
    let p=[x*j,.983,v]
    for(let k=1;k<=9;k++){
       const angle=PI*k/9
       const q=[(x+.32*sin(angle))*j,.662+.321*cos(angle),v]
       f.rod(rubber,p,q,.057,0,6)
       p=q
    }
    post(f,j*(x+.078),v,j!==flow)
 }
}
function portal(f,x,id){
 f.box(black,x,2.931,0,.324,.493,4.434)
 f.box(0x809291,x,3.194,0,.343,.039,4.602,2)
 f.box(brass,x,2.679,0,.329,.026,4.434,2)
 for(const s of [-1,1]){
    f.rod(alloy,[x,3.192,1.727*s],[x,3.513,1.727*s],.024,2,6)
    f.box(cream,x+s*.179,2.714,0,.032,.017,4.301,7)
 }
 f.label('↑   T'+id+'     •    MRT',x-.177,2.939,0,3.948,.361,'transit',-PI/2)
 f.label('↑    JEWEL    L2',x+.177,2.939,0,3.942,.352,'way',PI/2)
}
export function travelators(root,sg,mats,placards,items){
 const {mat,clock}=conveyorMaterial()
 for(const {terminal,spans} of terminalLinks){
   const f=new Fittings(sg,'T'+terminal+' • public travelators',placards)
   if(terminal===3){
      f.frame(-145.39,linkLevel,292.571)
      f.box(chrome,0,-.007,0,6.122,.031,.171,2)
      f.box(rubber,0,.008,0,6.118,.01,.045)
   }
   const position=[],uv=[],index=[],normals=[]
   for(const [i,path] of spans.entries()){
      f.frame(path.x,linkLevel,path.z,path.angle)
      // Cross-braces slope into the roof at alternate steel window bays.
      const modules=Math.max(1,round(path.length/2.85))
      for(let j=1;j<modules;j+=2){
         const u=path.length*j/modules
         for(const k of [-1,1]){
            f.rod(chrome,[u,2.324,3.019*k],[u,3.458,1.981*k],.067,2,5)
            f.rod(alloy,[u,2.288,3.029*k],[u,2.284,2.924*k],.093,2,6)
            f.box(0xf7f3df,u,3.402,2.59*k,.909,.049,.136,7)
         }
      }
      if(i===0)portal(f,6.694,terminal)
      if(i===spans.length-1)portal(f,path.length-5.57,terminal)
      for(const {a,b} of path.banks){
        const half=(b-a)*.5
        const [x,z]=path.point(a+half)
        f.frame(x,linkLevel,z,path.angle)
        if(b-a>43)portal(f,0,terminal)
        for(const direction of [-1,1]){
           const offset=-direction*axis
           const first=position.length/3
           for(const [u,d] of [[-half,-.602],[-half,.602],[half,.602],[half,-.602]]){
             position.push(...f.at(u,rise,offset+d));uv.push(u*direction,d);normals.push(0,1,0)
           }
           index.push(first,first+1,first+2,first,first+2,first+3)
           for(const side of [-1,1]){
             const v=offset+edge*side
             rail(f,half+.107,v,side,direction)
             f.box(chrome,side*(half+.436),.013,offset,.846,.028,1.269,2)
             f.box(dark,side*(half+.885),.011,offset,.061,.024,1.229,2)
             f.box(brass,side*(half+.022),.019,offset,.104,.025,1.194,2)
             for(let j=-2;j<3;j++){
                f.box(alloy,side*(half+.406+j*.117),.029,offset,.018,.012,1.151,2)
             }
           }
        }
      }
   }
   f.finish(root,mats,203,items)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(position,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(index)
   g.computeBoundingBox();g.computeBoundingSphere()
   const mesh=new T.Mesh(g,mat)
   mesh.name='T'+terminal+' • aluminium moving pavement';mesh.visible=false;mesh.receiveShadow=true
   root.add(mesh);items.push({mesh,range:203,box:g.boundingBox})
 }
 return t=>{clock.value=t*speed}
}

