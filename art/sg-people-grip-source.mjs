// Millimetres, local bar at the origin, long axis Z. The Blender voxel
// merge uses capped knuckles, so shape the palm and fingers as solids.
import {workshopPalm} from '../src/models/actors/rig-power-grip.js'
import {mkdirSync,writeFileSync} from 'node:fs'
mkdirSync('test/output/sg-cars',{recursive:true})
const cycle=process.argv.includes('--brake-grip')
const shooting=process.argv.includes('--basketball')
const swimming=process.argv.includes('--swim')
const walk=process.argv.includes('--relaxed')||shooting||swimming
if(walk){
  // The CC0 neutral hand matches the pedestrians. Only the exposed
  // forearm needs the extra 32-vertex transition at the sleeve hem.
  const {citizenHand}=await import('../src/models/people/hands.js')
  const xyz=[],dye=[],tri=[]
  const b={pos:[],idx:[],colors:[],dye(c,p,w){this.pos.push(...p);this.colors.push(w,w,w)}}
  citizenHand(b,1,shooting?'basketball':swimming?'swim':'walk',false)
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  for(let i=0;i<b.pos.length;i+=3){
     const x=1000*b.pos[i],y=302+1000*b.pos[i+1],z=1000*b.pos[i+2]
     const collar=ease((y-26)/43)
     let u=x*(1+.39*collar)+1.52*collar
     let v=y,w=z*(1+.24*collar)+.73*collar
     if(shooting){
        const spread=1-ease((y-19)/35)
        w*=1+.072*spread
        u+=spread*(4.4-.114*Math.max(0,-y))
     }
     xyz.push([u,v,w])
     dye.push([b.colors[i]+.19*collar,0])
  }
  if(shooting){
     // On a relaxed follow-through the metacarpals stay shallow. Only
     // the five distal pads curl over the surface of the vulcanised shell.
     const source=xyz.slice()
     for(let i=0;i<xyz.length;i++){
        const [x,y,z]=source[i]
        const s=ease((-y-6)/34)+ease((-z-38)/23)
        if(s===0)continue
        let nearest=180
        for(const [u,v,w] of source){
           const d=(y-v)**2+(z-w)**2
           if(d<1562)nearest=Math.min(nearest,Math.hypot(145+u,v,w)+d*.021)
        }
        const shift=Math.min(s,1)*Math.max(-28,Math.min(7,120.23-nearest))
        const a=shift/Math.hypot(145+x,y,z)
        xyz[i]=[x+(145+x)*a,y+y*a,z+z*a]
     }
  }
  for(let i=0;i<b.idx.length;i+=3)tri.push(b.idx.slice(i,i+3))
  writeFileSync('test/output/sg-cars/'+(shooting?'basketball':swimming?'swim':'walk')+'-input.json',JSON.stringify({xyz,tri,dye}))
  process.exit(0)
}
const g=workshopPalm(1,false,cycle?'cycle':true)
const position=g.attributes.position
const xyz=[]
for(let i=0;i<position.count;i++)xyz.push([position.getX(i)*1000,319+position.getY(i)*1000,position.getZ(i)*1000])
const idx=Array.from(g.index.array),tri=[]
for(let i=0;i<idx.length;i+=3)tri.push(idx.slice(i,i+3))
const {caps,dye}=g.userData
for(const ring of caps){
   const start=xyz.length
   const center=[0,0,0]
   for(const i of ring)for(let j=0;j<3;j++)center[j]+=xyz[i][j]/ring.length
   xyz.push(center)
   dye.push([.92,0])
   for(let i=0;i<ring.length;i++)tri.push([start,ring[i],ring[(i+1)%ring.length]])
}
writeFileSync('test/output/sg-cars/'+(cycle?'cycle':'grip')+'-input.json',JSON.stringify({xyz,tri,dye}))

