import {strict as assert} from 'node:assert'
import {Singapore} from '../cities/singapore/map/data.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {CityKit} from '../cities/singapore/streets/kit.js'
import {kerbs,mountKerbs,kerbHeight} from '../cities/singapore/streets/kerbs.js'
import {installPlatforms,expressway} from '../cities/singapore/streets/layout.js'
import {signalSites} from '../cities/singapore/streets/signals.js'
import * as T from 'three'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const {floor,abs,min,max}=Math
installPlatforms(sg)
const sites=[[-3508.9,-2146.6],[-5935.6,-3510.7],[-3327.4,-2064.1],[-4611.1,-627],[-3155,-2190],[-7214,-3609],[-4671,-129],[6581,-3610],[11820,-9420]]
const stats={tiles:0,roads:0,tris:0,samples:0,hits:0,low:0,clip:0,high:0,cross:0,ramp:0,missing:0,maxOffset:0,peakData:0,ms:0,maxMs:0}
const errors=[]
for(const [x,z] of sites){
 const geometry=[]
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const tile=sg.tile(x+i*256,z+j*256)
   const kit=new CityKit(),bed={p:[],ix:[],uv:[],marks:[]}
   const started=performance.now()
   for(const f of tile.ways){
     if(f.flags&3||f.h<4||f.type>18||expressway(f))continue
     kerbs(kit,sg,f,bed);stats.roads++
   }
   const g=new T.BufferGeometry()
   mountKerbs(sg,g,bed.kerbCells)
   geometry.push(g)
   const d=performance.now()-started
   stats.tiles++;stats.ms+=d;stats.maxMs=max(stats.maxMs,d);stats.tris+=bed.ix.length/3+kit.ix.length/3
   for(let k=0;k<bed.ix.length;k+=3){
     const a=bed.ix[k]*3,b=bed.ix[k+1]*3,c=bed.ix[k+2]*3
     const X=(bed.p[a]+bed.p[b]+bed.p[c])/3,Y=(bed.p[a+1]+bed.p[b+1]+bed.p[c+1])/3,Z=(bed.p[a+2]+bed.p[b+2]+bed.p[c+2])/3
     const hit=kerbHeight(sg,X,Z),floor=sg.stopY(X,Z)
     stats.samples++
     if(hit==null){stats.low++;continue}
     stats.hits++
     if(hit<Y-.004)stats.low++
     if(floor<Y-.004)stats.clip++
     if(hit>Y+.043){stats.high++;if(errors.length<5)errors.push([X,Z,Y,hit])}
     stats.maxOffset=max(stats.maxOffset,abs(hit-Y))
   }
 }
 const found=signalSites(sg,sg.tile(x,z)).list
 for(const p of found)for(const side of [-1,1]){
    const X=p.x+side*p.ux*(p.width+.446),Z=p.z+side*p.uz*(p.width+.446)
    const y=kerbHeight(sg,X,Z),land=sg.land(X,Z)
    if(y==null){stats.missing++;continue}
    stats.cross++
    if(y-land<.124)stats.ramp++
 }
 let bytes=0
 for(const array of sg.kerbFloors?.values()||[])for(const row of array)bytes+=row.byteLength
 stats.peakData=max(stats.peakData,bytes)
 for(const g of geometry)g.dispose()
 assert.equal(sg.kerbFloors?.size||0,0)
}
console.log(stats,errors)
assert.equal(stats.clip,0)
assert.equal(stats.low,0)
assert(stats.ramp>stats.cross*.88)

