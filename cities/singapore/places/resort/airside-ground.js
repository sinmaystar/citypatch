// Elevations and clear zones for the two civil runways, aprons and
// taxiways. Generated from the same OSM snapshot as the city. The patch
// lives in memory; no change to the source terrain file is needed.
import grid from '../../art/sg-resort/airside-height.json' with {type:'json'}
import {X,Z,W,H} from '../../map/data.js'

const installed=new WeakSet()
const [ix,iz,w,h]=grid.crop
const lowX=X+ix*8,lowZ=Z+iz*8
const m=new Uint8Array(w*h)
function fill(array,triples){
 for(let i=0;i<triples.length;i+=3){
    const k=triples[i]
    array.fill(triples[i+2],k,k+triples[i+1])
 }
}
fill(m,grid.clearing)
function inClearZone(x,z){
 if(x<lowX||z<lowZ||x>=lowX+w*8||z>=lowZ+h*8)return false
 const a=Math.round((x-lowX)/8),b=Math.round((z-lowZ)/8)
 return a<w&&b<h&&m[b*w+a]!==0
}
export function levelAirside(sg){
 if(installed.has(sg))return
 if(W!==grid.grid[0]||H!==grid.grid[1]||X!==grid.origin[0]||Z!==grid.origin[1])return
 installed.add(sg)
 fill(sg.dem,grid.patch)
 sg.airsideClear=inClearZone
}

