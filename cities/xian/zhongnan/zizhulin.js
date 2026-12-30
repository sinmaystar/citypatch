import {brush} from '../cuihua/woods.js'
import {slab} from '../cuihua/stone.js'
import {bench,piece,rail,solid} from './structures.js'

function stone(area,terrace){
  const marker=piece(area,terrace,'marker',3.32,3.27,{angle:2.28})
  solid(area,marker,0,0,.964,.31,1.971)
  solid(area,marker,0,0,1.26,.84,.257)
  // The rounded tablet in 4_7 stands in front of the split rock.
  for(const [u,v,w,d,h,dip,tilt,turn] of [
    [0,-1.17,4.14,2.07,1.57,.053,-.19,0],
    [-.74,-1.64,3.06,2.43,3.83,-.52,-.03,0],
    [1.2,-1.92,2.68,2.72,3.12,.74,-.32,.36],
    [-.54,-2.59,4.64,2.87,4.72,-.33,-.39,-.28],
    [-1.27,-3.52,3.8,3.18,5.78,.35,-.14,.49],
    [1.29,-4.46,5.42,4.33,4.93,-.46,.12,.55],
    [-2.29,-1.29,1.62,1.62,2.83,.65,-.11,-.39],
    [2.32,-1.12,1.41,1.58,1.92,-.52,.04,.29],
    [.95,-.19,1.32,1.05,.59,-.091,.012,.29],
    [-1.51,-.17,1.92,1.14,.48,.15,-.04,-.16]
  ]){
    const [x,z]=area.point(marker,u,v)
    slab(area,x,z,w,d,marker.angle+turn,{low:terrace.y-2.14,top:terrace.y+h,check:false,
      tilt,dip,rake:.22,quartz:2,shade:2.17})
  }
  return marker
}

export function grove(area,marker){
  for(const [u,v,h] of [[0,-4.69,4.66],[-1.24,-5.83,4.03],[2.37,-4.18,4.37],[3.23,-3.91,3.81],
    [-2.78,-3.99,3.47],[-3.42,-4.56,4.24]]){
    brush(area,...area.point(marker,u,v),'shrub',h)
  }
  area.tree(...area.point(marker,-2.48,-6.13),12.74,'oak')
  area.tree(...area.point(marker,3.54,-7.12),14.13,'tabuliformis')
  area.tree(...area.point(marker,0,-9.75),9.68,'oak')
  brush(area,2718.14,29871.3,'oak',16.87,.84)
  brush(area,2709.47,29871.14,'oak',15.86,.75)
  brush(area,2695.17,29886.84,'tabuliformis',16.93,.83)
  for(let i=0;i<6;i++){
    const x=2707.76+i*1.53,z=29879.93+i%2*.176
    const y=area.soil(x,z)-.14
    area.add('canes',x,z,{angle:0,y,h:marker.y+2.36+(i*7%5)*.23-y})
  }
}

export function crossing(area){
  const site={x:2708.5,z:29884,y:1503.53,angle:0}
  bench(area,site,-1.68,7.9,-2.83,5.43,11)
  rail(area,site,[[-1.52,-2.67],[7.74,-2.67]],'lions')
  rail(area,site,[[7.74,-2.67],[7.74,-1.23]])
  rail(area,site,[[7.74,1.23],[7.74,5.27],[5.41,5.27]])
  rail(area,site,[[.991,5.27],[2.83,5.27]])
  rail(area,site,[[-1.52,.48],[-1.52,5.27]])
  for(let i=0;i<6;i++){
    const vat=piece(area,site,'basin',-.77+i*1.548,-1.992)
    solid(area,vat,0,0,.812,.812,1.037)
  }
  const marker=stone(area,site)
  // The three stairs land under the edge of a single level pavement.
  const at=length=>[site.x,site.z,site.y-.03,length]
  return {marker,lower:at(3.48),right:at(5.65),left:at(8.12)}
}
