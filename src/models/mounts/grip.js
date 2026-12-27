import {knuckles} from '../actors/rig-grasp.js'
import {palmGeometry} from '../actors/rig-palm.js'
import {gripMesh} from '../../../art/sg-people-grip.js'

export const closedPalm=palmGeometry(gripMesh,{grip:true})
export const fingerGrip=Object.freeze({shape:closedPalm,weights:knuckles})
