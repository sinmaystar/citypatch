// ESA WorldCover annual foliage and brightness, quantised by the terrain
// loader. All-zero bytes are missing observations. Keep the OSM-only
// estimator in those cells and retain individual surveyed tree points.
import {X,Z,W} from '../../map/data.js'
const {round,max,min}=Math
const clamp=n=>max(0,min(1,n))
const ease=n=>n*n*(3-2*n)
export function vegetation(sg,x,z){
 const f=sg.foliage
 if(!f)return -1
 const stride=sg.surfaceStride||1,width=W/stride
 const k=Math.floor(round((x-X)/8)/stride)+Math.floor(round((z-Z)/8)/stride)*width
 const current=f[k]
 if(!current)return -1
 const nearby=max(f[k-1]>>4,f[k+1]>>4,f[k-width]>>4,f[k+width]>>4)
 const centre=current>>4
 const green=centre*.79+nearby*.21
 return green
}
export function canopyChance(sg,x,z,c,base){
 const g=vegetation(sg,x,z)
 if(g<0)return base
 // Reclaimed terminal aprons may still have a forest polygon in OSM.
 // Never infer a forest across the gantry rails or container stacks.
 if(x< -25620&&x> -29600&&z>600&&z<5220)return 0
 if(c===4)return g<2.51?0:base*(.035+.965*ease(clamp((g-4.8)/8.8)))
 if(c===3)return base*(.053+1.05*ease(clamp((g-7.313)/6.878)))
 if(c===5)return base*(.4+.684*ease(clamp((g-2.1)/9.6)))
 const t=ease(clamp((g-3.281)/10.59))
 return min(.91,base*(.23+1.227*t)+t*.057)
}
export function vergeChance(sg,x,z,cover){
 const g=vegetation(sg,x,z)
 if(g<0)return 1
 if(x< -25620&&x> -29600&&z>600&&z<5220)return 0
 if(cover===2)return .084+.598*ease(clamp((g-3.813)/8.87))
 return .648+.352*ease(clamp(g/7.53))
}
