// Two precincts share the surveying and LOD pipeline. The glazed
// national library venue has its own transparent panes and an exhibition.
import * as T from 'three'
import * as coast from '../../art/sg-resort/beach.js'
import exhibition from '../../art/sg-resort/beach-exhibition.json' with {type:'json'}
import {district} from './finance.js'
import {printedMatter} from './bindery.js'
import {blockVertex,blockWorld,blockFragment,blockUniforms} from './glass.js'

const streets=district(coast,[137933,136511,137863,136480,136481],'Beach Road')
export const installBeach=streets.install
export const beachOrigin=new T.Vector3(...coast.origin)
// The mounted exhibition cards preserve their bilingual print layout and credits.
function panel(g,card,i){
 const width=608,ink='#223037',a=card.color
 const line=(s,x,y,size,color=ink,weight=500,family='Arial, sans-serif',max=width-72)=>{
   g.fillStyle=color;g.font=weight+' '+size+'px '+family
   g.fillText(s,x,y,max)
 }
 g.fillStyle='#eeeadd';g.fillRect(0,0,width,1000)
 g.fillStyle=a;g.fillRect(0,0,width,14)
 line('C I T Y P A T C H    /    S I N G A P O R E',36,57,18,a,700)
 line('0'+(i===3?0:i+1),530,57,25,a,700)
 line(card.era,31,192,i===1?91:129,a,700,'Georgia, serif',386)
 // A physical cut mark ties the display's icon to the model beside it.
 g.save();g.translate(495,142);g.lineWidth=5;g.strokeStyle=a;g.fillStyle=a
 const path=v=>{g.beginPath();v.forEach(([x,y])=>g.lineTo(x,y));g.stroke()}
 if(i===0){
    for(let r=0;r<4;r++)for(let c=0;c<(r%2?2:3);c++)g.strokeRect(-58+c*39+(r%2)*19,-37+r*22,37,19)
 }else if(i===1){
    path([[-67,3],[62,-8],[32,22],[-38,22],[-67,3]]);path([[-54,3],[-54,-26],[-17,-26],[-17,-4]])
    path([[-65,-29],[-39,-38],[-5,-29]])
    for(let k=0;k<4;k++)path([[-64+k*31,36],[-50+k*31,32],[-37+k*31,36]])
 }else if(i===2){
    for(let j=0;j<9;j++)g.fillRect(-61+j*14,-21,8,54)
    path([[-69,-31],[68,-31]])
 }else{
    g.lineWidth=3
    for(let j=0;j<6;j++){
       g.beginPath();g.ellipse(0,0,64-j*4,54-j*4,.52+j*.112,0,Math.PI*2);g.stroke()
    }
 }
 g.restore()
 line(card.zh,36,268,46,ink,700,'"PingFang SC","Noto Sans CJK SC",sans-serif')
 line(card.title,38,323,42,a,500,'Georgia, serif')
 g.fillStyle=a;g.fillRect(36,360,536,2)
 for(const [n,s] of card.text.entries())line(s,37,414+43*n,28,ink,500,'"PingFang SC","Noto Sans CJK SC",sans-serif')
 for(const [n,s] of card.lines.entries())line(s,37,665+40*n,32,ink,400,'Georgia, serif')
 g.fillStyle=a;g.fillRect(36,923,536,2)
 line(card.credit,38,966,20,a,700)
}
function cards(){
 const canvas=document.createElement('canvas')
 const c=canvas.getContext('2d')
 canvas.width=1248;canvas.height=2032
 const vert=[],uv=[],faces=[]
 for(const [id,[x,y,z],a,w,h] of coast.catalog){
   const dx=8+624*(id%2),dy=8+1016*Math.floor(id/2)
   c.save();c.translate(dx,dy);panel(c,exhibition[id],id);c.restore()
   const q=vert.length/3
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     vert.push(x-i*w*.5*Math.cos(a),y+j*h*.5,z-i*w*.5*Math.sin(a))
     uv.push((dx+304+i*303)/canvas.width,1-(dy+500-499*j)/canvas.height)
   }
   faces.push(q,q+1,q+2,q,q+2,q+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vert,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(faces)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 const mat=new T.MeshBasicMaterial({map,color:0xf4f1eb})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='National Library / bilingual exhibit captions'
 return mesh
}

export function beachDistrict(root,sg){
 const update=streets(root,sg)
 const glass=root.children.filter(o=>o.name.endsWith(' / glazing'))
 if(!glass.length||typeof document==='undefined')return update
 const cover=new T.MeshPhongMaterial({color:0xb0d5dd,specular:0xffffff,shininess:91,transparent:true,
    opacity:.089,depthWrite:false,side:T.DoubleSide})
 cover.forceSinglePass=true
 cover.onBeforeCompile=s=>{
   blockUniforms(s,sg)
   s.vertexShader=blockVertex+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+blockWorld)
   s.fragmentShader=blockFragment+s.fragmentShader.replace('#include <opaque_fragment>',`
    float rim=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.4);
    float distanceToPane=distance(cameraPosition,worldBlock);
    vec3 axis=inverseTransformDirection(normal,viewMatrix);
    vec3 reflection=reflect(normalize(worldBlock-cameraPosition),axis);
    vec3 view=reflectedGlazing(reflection,worldBlock,distanceToPane,.574);
    float fromStreet=smoothstep(19.,42.,distanceToPane);
    float sheen=pow(max(0.,dot(reflection,sgLightDir)),510.);
    diffuseColor.a+=.377*rim+.314*fromStreet+.445*sheen;
    outgoingLight=outgoingLight*.437+view*vec3(.562,.786,.838)+rim*vec3(.093,.143,.169);
    outgoingLight+=sgDirect*sgSunTint*sheen;
    #include <opaque_fragment>
   `)
 }
 for(const pane of glass){
   pane.material=cover
   pane.renderOrder=2
 }
 const books=printedMatter(root,sg,coast.artwork)
 let prints
 return (d,time,p)=>{
   update(d,time,p)
   books?.(p)
   const near=(p.x+3036.493)**2+(p.z+2509.083)**2+(p.y-83.)**2<86*86
   if(near&&!prints)root.add(prints=cards())
   if(prints){
     prints.visible=near
     prints.material.color.setScalar(1.-(sg.weather?.night||0)*.346)
   }
 }
}

