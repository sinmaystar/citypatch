import {t as msg} from './messages.js'
import {companions} from '../places/barrage/barrage-picnic.js'
import {lawnCompanion,cityPeople} from '../people/people.js'
import {exitClearance} from '../driving/kerb.js'
import {inLobby} from '../places/heritage/raffles-plan.js'
import {carpark} from '../driving/carpark.js'
import {wave} from '../render/waves.js'
import {CityRenderer} from '../world/world.js'

const {abs}=Math

export class City{
 constructor(g){
  this.g=g
  this.sg=g.sg
  g.sg.wave=wave
  this.graphics=new CityRenderer(g)
  this.people=cityPeople(g,g.sg)
  this.picnic=g.sg.barrage?companions(g.sg,lawnCompanion):null
  this.lastName=-100
  this.title=msg('area.marina')
 }
 locate(){
  const {g,sg}=this
  const home=g.places?.inside(g.p)
  if(home){this.street=home.tag??msg('area.model');return home.name}
  if(g.t>this.lastName+.5||!this.last||this.last.distanceToSquared(g.p)>900){
   this.last=g.p.clone();this.lastName=g.t
   const {x,z}=g.p,road=sg.road(x,z,22,true)
   this.street=road?.f.name||''
   if(!this.street&&road&&[234631,238319,238318].some(k=>sg.ways[k]===road.f))this.street='Raffles Arcade'
   if(carpark(g.p))this.street='Cecil Street'
   else if(sg.parking?.inside(x,z))this.street=(sg.parking.near(x,z,60)[0]?.lot.name||this.street).slice(0,26)
   const c=sg.cover(x,z)
   this.title=inLobby(g.p)?msg('area.lobby'):sg.memorial?.within(x,z)?msg('area.memorial'):abs(x+4530)<116&&abs(z+186)<194&&sg.pinnacle?.clear(x,z)?msg('area.pinnacle'):carpark(g.p)?msg('area.cecil'):sg.parking?.inside(x,z)?msg('area.parking'):sg.inJewel?.(x,z)?msg('area.jewel'):abs(x+3060)<43&&abs(z+1303)<38?msg('area.merlion'):
    c===0&&sg.water(x,z)>0?msg('area.reservoir'):c===0&&sg.surface(x,z)<0?msg('area.strait'):c===4?msg('area.forest'):c===3?msg('area.park'):g.pack.city.title
  }
  return this.title
 }
 open(x,z,r=1.2,arrival=false){
  const pg=this.sg
  const y=pg.surface(x,z)
  if(y<pg.water(x,z)+.1||pg.inside(x,z))return false
  // Neighbouring map visits keep the same traffic. Land outside both
  // the current body and the strip it sweeps while the camera settles.
  if(arrival&&exitClearance(this.g,{x,y,z})<r+.21)return false
  for(let i=0;i<8;i++){
   const a=i*.785398,b=x+r*Math.cos(a),c=z+r*Math.sin(a)
   if(pg.inside(b,c)||abs(pg.surface(x,z)-pg.surface(b,c))>r*.28)return false
  }
  return true
 }
 safe(x,z,landing){
  const {west,east,north,south}=this.g.space.map.bounds
  const check=(u,v)=>u>=west&&u<=east&&v>=north&&v<=south&&this.open(u,v,.56,true)&&landing(u,v)
  const centre=check(x,z)
  if(centre)return centre
  for(let r=2;r<=128;r+=2)for(let j=0;j<24;j++){
   const angle=j*Math.PI/12
   const target=check(x+r*Math.sin(angle),z+r*Math.cos(angle))
   if(target)return target
  }
 }
 update(dt){
  const {g}=this
  this.picnic?.(g)
  this.people(dt)
 }
}
