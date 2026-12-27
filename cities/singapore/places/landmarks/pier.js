import * as T from 'three'
import {Batch,steel,ceramic,iron,shadow,sin,cos,noise} from './model.js'

// The raw roof record at Marina South Pier has min_level == levels == 5.
// Its footprint follows the scalloped canopy. The underlying terminal has
// two enclosed storeys and a public upper terrace with roof trusses.
export function portFeatures(sg){
 const terminal=sg.tile(-2096.25,447.09).buildings.find(f=>Math.abs(f.x+2096.248)<.05&&Math.abs(f.z-447.089)<.05)
 if(terminal){
   terminal.portIcon=true
   terminal.bot=13.85;terminal.h=16.6
 }
 const entrance=sg.tile(-3180,-1100.625).buildings.find(f=>f.x===-3180&&f.z===-1100.625)
 if(entrance&&!entrance.portIcon){
   // The small footprint at the top of the stairs straddles the widened
   // carriageway. Retain a lighter canopy on the kerb side of the passage.
   entrance.portIcon=true;entrance.h=3.237;entrance.bot=2.96
   const rectangle=(a,b,c,d)=>{
     const p=[]
     for(const [u,v] of [[a,c],[b,c],[b,d],[a,d]])p.push(-3176.174+.91049*u-.41352*v,-1099.536+.41352*u+.91049*v)
     return p
   }
   const pts=rectangle(-1.33,1.33,-6.381,6.381)
   const xs=pts.filter((_,i)=>i%2===0),zs=pts.filter((_,i)=>i%2)
   Object.assign(entrance,{pts:new Float32Array(pts),left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...zs),bottom:Math.max(...zs)})
   for(const s of [-1,1])sg.obstacle(rectangle(s*1.15-.074,s*1.15+.074,-6.031,6.031),2,2.982)
 }
}
export function clifford(site){
 const b=new Batch()
 b.block(0xadb8b4,0,3.106,0,2.66,.137,12.764)
 b.block(iron,0,2.988,0,2.57,.103,12.64)
 for(const side of [-1,1]){
   b.block(0x495756,side*1.293,3.151,0,.081,.196,12.77)
   b.block(0xc9c7bc,side*1.154,.311,0,.221,.627,12.214)
   b.block(0x495456,side*1.154,.639,0,.236,.093,12.169)
   for(let j=0;j<=8;j++){
     const z=(j-4)*1.504
     b.block(steel,1.15*side,1.816,z,.094,2.433,.084)
     if(j<8){
       b.block(j%2?0x58757c:0x688a91,1.15*side,1.86,z+.752,.042,2.374,1.47)
       b.block(0xc2c2bb,1.193*side,1.29,z+.752,.024,.041,1.5)
     }
   }
   b.rod(steel,[side*.92,.986,-5.92],[side*.92,.986,5.92],.034,.034,8)
 }
 b.put(site,'Clifford Square · underpass canopy')
}
function pierTitle(site){
 if(typeof document==='undefined')return
 const c=document.createElement('canvas')
 c.width=1536;c.height=124
 const ctx=c.getContext('2d')
 ctx.fillStyle='#283e44';ctx.fillRect(0,0,c.width,c.height)
 ctx.textBaseline='middle';ctx.textAlign='center'
 ctx.fillStyle='#eee9d6';ctx.font='600 82px Arial, sans-serif'
 ctx.fillText('M A R I N A   S O U T H   P I E R',768,67)
 const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(19.52,1.576),new T.MeshBasicMaterial({map:a}))
 m.name='Marina South Pier · arrival hall'
 m.position.set(34.6,7.076,47.895)
 m.rotation.y=-.0039
 site.add(m)
}
export function marinaPier(site){
 const shell=new Batch(),fine=new Batch()
 const enamel=0xebe8dc,soffit=0x928e80,blue=0x4f7986
 for(let i=0;i<8;i++){
   const X=10*i
   // Slightly vaulted white standing-seam roof with a deep turned fascia,
   // slotted clerestory and matching line of exposed triangulated rafters.
   const edge=(t,s,v=0)=>{
     const crown=sin(Math.PI*t),z=s>.5?29.68+1.884*crown:1.018-1.479*crown
     return [X+10*t,13.964+2.633*crown-v,z]
   }
   shell.patch(enamel,12,1,(u,v)=>edge(u,v))
   shell.patch(soffit,12,1,(u,v)=>edge(u,v,.323))
   for(const s of [0,1]){
     shell.patch(ceramic,12,1,(u,v)=>edge(u,s,v*.324))
     fine.line(steel,.091,12,t=>edge(t,s,.349),6)
     const z=s?27.334:3.008
     shell.block(0x29464c,X+5,12.769,z,10.019,.863,.433)
     shell.block(0xd47c3e,X+5,12.611,z,10.028,.402,.47)
     shell.block(blue,X+5,11.956,z,9.73,.726,.238)
     fine.block(iron,X+5,13.347,z,9.91,.272,.443)
     for(let j=0;j<10;j++){
       const a=edge(j/10,s,.366),b=edge((j+1)/10,s,.366)
       a[2]=b[2]=z
       const heel=[X+j+.5,13.306,z]
       fine.rod(shadow,heel,a,.051)
       fine.rod(shadow,heel,b,.051)
     }
   }
   for(let j=0;j<9;j++){
     const t=(j+.5)/9
     fine.rod(steel,edge(t,0),edge(t,1),.047,.047,4)
   }
 }
 for(let i=0;i<=8;i++){
   const x=Math.min(79.84,Math.max(.317,10*i))
   shell.block(0xb1b8b7,x,13.778,15.5,.371,.477,29.32)
   for(const z of [3.01,15.4,27.33]){
     shell.rod(0xe1dfcf,[x,7.35,z],[x,13.84,z],.237,.169,8)
     fine.drum(iron,x,7.495,z,.296,.159,.286,8)
     for(const d of [-1,1]){
       shell.rod(0xd6d8cf,[x,10.823,z],[x+d*1.977,13.217,z],.136,.104)
       fine.rod(steel,[x,11.168,z],[x,13.619,z+d*2.25],.091,.071,6)
     }
   }
 }
 // Set back the hall from both edges. The front of the second floor
 // remains a shaded gallery, open to the arriving passenger ferries.
 shell.block(0x374b4e,39.98,9.798,15.86,69.95,4.458,15.131)
 for(const z of [8.18,23.53]){
   for(let i=0;i<35;i++){
     const x=6+i*2
     shell.block(noise(i)>.57?0x446776:0x365968,x,9.697,z,1.938,4.36,.16)
     fine.block(iron,x-1,9.73,z,.094,4.381,.284)
   }
   fine.block(steel,40,10.651,z,70,.064,.262)
   shell.block(0xc8c6b9,40,12.036,z,70.35,.311,.86)
 }
 for(const z of [2.3,29.4]){
   shell.block(steel,39.95,8.582,z,78.382,.081,.093)
   for(let j=0;j<53;j++){
     const x=.91+1.5*j
     fine.block(shadow,x,7.987,z,.053,1.072,.061)
     if(j<52)for(const y of [7.811,8.013,8.316])
       fine.block(steel,x+.749,y,z,1.499,.036,.052)
   }
 }
 shell.block(0xbec4bc,33.8,6.199,47.41,72.31,.351,1.208)
 shell.block(iron,33.8,6.033,47.38,72.186,.096,1.109)
 shell.block(0xd0cec0,33.8,7.407,46.881,72.017,.284,.764)
 for(let j=0;j<12;j++){
   const x=-1.516+j*6.39
   shell.rod(0xccc8b9,[x,.091,47.28],[x,6.122,47.28],.211,.166,7)
   for(const s of [-1,1])fine.rod(steel,[x,4.692,47.28],[x+s*1.57,6.023,47.28],.071,.047)
 }
 shell.put(site,'Marina South Pier · vaulted terrace')
 const detail=fine.put(site,'Pier · railings, rafters and glazing')
 pierTitle(site)
 return d=>{detail.visible=d<402}
}
