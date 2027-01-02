import {indexParkConnectors} from './path-grid.js'
import {installPunggol,punggolTile} from '../places/punggol/punggol.js'
import {installBarrage,barrageTile} from '../places/barrage/barrage.js'
import {installBotanic,botanicTile} from '../places/botanic/botanic.js'
import {installOrchard} from '../places/orchard/orchard.js'
import {buildPinnacle} from './pinnacle.js'
import {courtTile} from './court-model.js'
import {installCourts} from '../map/street-courts.js'
import {installBoardwalks,boardwalkTile} from './boardwalk.js'
import {installParking} from './parking.js'
import {scottsBridge} from './scotts.js'
import {installUnderpass,underpassTile} from './underpass.js'
import {installHenderson} from '../places/parks/henderson-grid.js'
import {hendersonTile} from '../places/parks/henderson.js'
import {installRails} from '../transit/rail-data.js'
import {trackTile} from '../transit/rail-viaduct.js'
import {stationTile} from '../transit/rail-station.js'
import {installPlatforms} from './layout.js'
import {riverUpdate} from './river.js'
import {attachQuays} from './quays.js'
import {tactileMarkers} from './kerbs.js'
import {Paving} from './paving.js'
import {infrastructure,signalTime,singaporeStreetFixtures} from './hardware.js'
import {forest,plantTile,singaporeTrees,streetBeds} from '../places/plants/flora.js'

import {installLaneSurvey} from './survey.js'
export function initStreets(sg,scene,coat){
 sg.destructionStreetFixtures=(tile,layer)=>singaporeStreetFixtures(sg,tile,layer)
 sg.destructionTrees=(tile,visit)=>singaporeTrees(sg,tile,visit)
 installLaneSurvey(sg)
 installRails(sg)
 installPlatforms(sg)
 attachQuays(sg)
 installHenderson(sg)
 installBotanic(sg,scene)
 installBarrage(sg)
 installPunggol(sg)
 installBoardwalks(sg)
 scottsBridge(sg)
 installUnderpass(sg)
 installParking(sg)
 const duxton=buildPinnacle(sg,scene),orchard=installOrchard(sg,scene)
 installCourts(sg)
 indexParkConnectors(sg)
 const grow=forest(sg,scene,coat),markers=tactileMarkers(sg,scene)
 const update=(p,time)=>{duxton(p);orchard(p);sg.botanic?.move(p,time);signalTime(time);riverUpdate(sg,p,time);grow(p,time);markers(p)}
 update.ready=Promise.all([grow.ready,duxton.ready])
 return update
}
export function buildStreet(root,sg,tile,level){
 for(const _ of streetLayers(root,sg,tile,level)){}
}
// Do not swap an incomplete block into the visible scene. Roads, props
// and vegetation may be prepared on successive frames during movement.
export function* streetLayers(root,sg,tile,level){
 const bed=new Paving()
 for(const f of tile.ways){
   if(f.type===22&&/^(East West Line|North South Line)/.test(f.name))continue
   if(!level&&f.type>18&&!(f.flags&1))continue
   if(level===1&&f.type===20&&!(f.flags&1))continue
   if(!f.streetParts)bed.way(sg,f,level)
 }
 if(level===2)for(const f of sg.pathDraw?.get(tile.id)||[])bed.way(sg,f,level,tile.id)
 underpassTile(root,sg,tile,level,bed)
 if(level)yield
 infrastructure(root,sg,tile,level,bed,streetBeds)
 bed.put(root,sg)
 if(level)yield
 if(sg.rail){trackTile(root,sg,tile.id,level);stationTile(root,sg,tile.id,level)}
 boardwalkTile(root,sg,tile,level)
 botanicTile(root,sg,tile,level)
 barrageTile(root,sg,tile,level)
 punggolTile(root,sg,tile,level)
 courtTile(root,sg,tile,level)
 hendersonTile(root,sg,tile,level)
 if(level)yield
 plantTile(root,sg,tile,level)
}
