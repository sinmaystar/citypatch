import {Masonry} from '../heritage/mesh.js'
import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'
import {canopy,finial} from './eaves.js'
import {gallery,core} from './gallery.js'
import {glazing} from './glass.js'
import {floors,plinth,foot,verge,bed,gateway} from './tower.js'

const warm=paint(0xffd477,2.76),bronze=paint(0x696052,.34,0,.31)
const rise=plinth-.17

function lantern(f,x,y,z){
  f.box(x,y,z,.38,1.57,.38,bronze)
  f.box(x,y+1.55,z,.51,1.48,.51,warm)
  f.box(x,y+3.04,z,.68,.12,.68,bronze)
  f.rod([x,y+3.16,z],[x,y+3.42,z],.19,M.champagne,4,.67,false)
  if(f.level===0)return
  for(const u of [-.247,.247])for(const v of [-.247,.247]){
    f.box(x+u,y+1.57,z+v,.032,1.52,.032,M.steel)
  }
  f.box(x,y+2.28,z,.535,.079,.535,bronze)
}

function panel(f,x){
  const r=x+.21,l=x-.21
  for(const u of [l,r]){
    f.quad(M.stone,[u,-.31,verge],[u,-.31,foot],[u,1.22,foot],[u,plinth+1.05,verge])
  }
  f.quad(M.edge,[l,1.22,foot],[r,1.22,foot],[r,plinth+1.05,verge],[l,plinth+1.05,verge])
  f.wall(l,-.36,r,1.23,foot,M.edge)
  if(f.level<0)return
  for(let j=0;j<=4;j++){
    const z=foot-(foot-verge)*j/4,y=.17+rise*j/4
    lantern(f,x,y,z)
  }
}

function stairs(f,g,flower){
  const n=36,width=flower?bed:0
  for(let i=0;i<n;i++){
    const z=foot-(foot-verge)*i/n,v=foot-(foot-verge)*(i+1)/n
    const y=.17+rise*i/n,h=.17+rise*(i+1)/n
    for(const s of [-1,1]){
      f.floor(width*s,v,g*s,z,h,i%9?M.tread:M.edge)
      f.wall(width*s,y,g*s,h,z,M.stone)
      if(f.level>0)f.wall(width*s,h-.052,g*s,h-.016,z+.012,warm)
    }
  }
  for(const s of [-1,1]){
    panel(f,s*g)
    const a=(g+verge)*.5*s,z=verge-.12
    f.box(a,plinth,z,verge-g,.28,.29,M.edge)
    f.box(a,plinth+1.038,z,verge-g,.12,.27,M.stone)
    const n=12
    for(let k=0;k<n;k++){
      f.box((g+(verge-g)*k/n)*s,plinth+.28,z,.16,.761,.21,M.alu)
    }
    if(flower)panel(f,s*bed)
  }
  if(flower){
    f.wall(-bed,-.27,bed,.94,foot,M.edge)
    f.quad(M.hedge,[-bed,.945,foot],[bed,.945,foot],[bed,plinth+.77,verge],[-bed,plinth+.77,verge],[0,0,1,4])
  }
}

export function pagoda(batch,site,root,uniforms){
  const f=batch.facade(site),glass=new Masonry(batch.level)
  f.box(0,-.36,0,2*verge,plinth+.36,2*verge,M.stone)
  for(let i=0;i<4;i++){
    const side=batch.facade(site,i)
    canopy(side)
    if(batch.level>=0)stairs(side,gateway(i),i===2)
    else{
      const g=gateway(i)
      side.quad(M.steps,[-g,.17,foot],[g,.17,foot],[g,plinth,verge],[-g,plinth,verge])
    }
  }
  core(f)
  for(const floor of floors)gallery(batch,site,glass,floor)
  finial(f)
  glazing(glass,root,uniforms)
}
