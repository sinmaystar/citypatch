// Public airport fit-out. Keep collision and path registration stable
// across tile changes, and only submit the nearby furnished rooms.
import {travelators} from './travelators.js'
import {arrivals} from './welcome.js'
import {boutiques} from './boutiques.js'
import {airSigns} from './jewel-signs.js'
export function concourse(root,sg,mats){
  const items=[],placards=[]
  const belts=travelators(root,sg,mats,placards,items)
  arrivals(root,sg,mats,placards,items)
  boutiques(root,sg,mats,placards,items)
  const signs=airSigns(root,placards)
  if(signs)signs.name='Jewel • public arrivals wayfinding'
  return (p,t)=>{
    belts(sg.jewelSteps?.powered?t:0)
    if(signs)signs.visible=p.y<62&&p.z> -242&&p.z<489&&Math.abs(p.x)<307
    for(const {mesh,box,range} of items){
       mesh.visible=p.y<55&&box.distanceToPoint(p)<range+(mesh.visible?8:0)
    }
  }
}

