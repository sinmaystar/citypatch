import {P} from './finishes.js'
import {roofHeight} from './cover.js'

const {abs,min,round,hypot,floor}=Math

// Roof ends on the two public approaches. A short hexagonal drip tile
// projects past the eave at the foot of each barrel tile.
function endTile(g,x,y,z){
  const a=[x-.073,y+.043,z],b=[x,y+.086,z],c=[x+.073,y+.043,z]
  const d=[x+.073,y-.043,z],e=[x,y-.086,z],f=[x-.073,y-.043,z]
  g.quad(P.drip,f,e,b,a,[.07,.25,.5,0,.5,1,.07,.75])
  g.quad(P.drip,e,d,c,b,[.5,0,.93,.25,.93,.75,.5,1])
}

// Preserve a constant spacing across the facade. Columns run parallel
// up the roof until the hip cuts across their path.
export function courses(g,site,rows,span,lip){
  const {w,d,dx,dz,rise}=site
  const count=round(w*2*4.6),step=w*2/count
  // On the taller main hall only the part nearest the eave stands proud.
  // The same continuous tile pattern is in the material above this band.
  const stop=site.building==='hall'&&d===dz?1/rows:1
  const surface=(x,t)=>{
    const u=x/(w-dx*t)
    const l=floor((1+u)*span/2)*2/span-1
    const a=roofHeight(site,l,t),b=roofHeight(site,l+2/span,t)
    return a+(b-a)*(u-l)*span/2
  }
  for(let i=0;i<count;i++){
    const x=step*(i+.5)-w
    const end=min(stop,(w-abs(x)-.079)/dx)
    const clay=i%7===3?P.fired:P.barrel
    let last,normals,along
    for(let j=0;j<=rows;j++){
      const t=min(end,j/rows)
      const z=d-dz*t+(j?0:lip-.002)
      const scale=t===stop&&stop<1 ? .025 : 1
      const point=(u,h)=>[x+u,surface(x+u,t)+h*scale,z]
      const row=[point(-.077,.008),point(0,.079),point(.077,.008)]
      const slope=rise*(.49+1.02*t)/dz,lift=1/hypot(1,slope)
      const normal=[[-.8,.6*lift,.6*lift*slope],[0,lift,lift*slope],[.8,.6*lift,.6*lift*slope]]
      const v=3.5*dz*t
      if(!j)endTile(g,x,row[1][1]-.086,z+.002)
      else for(let k=0;k<2;k++){
        g.quad(clay,last[k],last[k+1],row[k+1],row[k],[k*.5,along,(k+1)*.5,v],
          null,[normals[k],normals[k+1],normal[k+1],normal[k]])
      }
      if(t===end)break
      last=row
      normals=normal
      along=v
    }
  }
}
