// The headless planner uses the same footprint replacement and slab
// installers as the scene. It never needs an image, mesh decoder or WebGL.
import {Singapore} from './map/data.js'
import {singaporeSurface} from './surface.js'
import {installRails} from './transit/rail-data.js'
import {installParking} from './streets/parking.js'
import {quayPaving} from './streets/quay-paving.js'
import {installPinnacle} from './streets/pinnacle-data.js'
import {installStage} from './places/bay/spectra-plan.js'
import {installTheatres,theatreOrigin} from './places/bay/durians.js'
import {installCourts} from './map/street-courts.js'
import {installAtrium,JEWEL} from './places/resort/jewel.js'
import {installGrove,groveOrigin} from './places/landmarks/garden.js'
import {installBeach,beachOrigin} from './places/buildings/finance-north.js'
import {monumentSites} from './places/bay/monuments.js'
import {shopLots} from './world/lots.js'

const site=(x,y,z,yaw=0)=>({position:{x,y,z},rotation:{y:yaw}})
export function layoutSurface(bytes,description){
  const sg=new Singapore(bytes,description)
  installRails(sg)
  installParking(sg)
  if(sg.quays?.length)sg.plazaY=quayPaving(sg).top
  installPinnacle(sg)
  installCourts(sg)
  installStage(sg)
  installTheatres(site(...theatreOrigin),sg)
  installBeach(site(...beachOrigin),sg)
  installGrove(site(...groveOrigin),sg)
  installAtrium(site(JEWEL.X,0,JEWEL.Z,-JEWEL.yaw),sg)
  monumentSites(sg)
  shopLots(sg)
  return {...singaporeSurface(sg),reserved:f=>sg.customBuildings.has(f)||f.resortIcon}
}
