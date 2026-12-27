import {placement} from '../../cities/singapore/layers/canopy-maze.js'
import {mazeSite} from '../../plugins/canopy/route.js'

export {apmInfo,transfer,onSite,carriage,progress} from './skytrain-diagnostic.js'
const {entry,approach,stair,tower,exit,plaques,path,returning}=mazeSite(placement)
export const mazePoints={entry,approach,stair,tower,exit,plaques,path,returning}
