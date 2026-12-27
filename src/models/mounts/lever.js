import {MathUtils} from 'three'
import {palmGeometry} from '../actors/rig-palm.js'
import {gripMesh} from '../../../art/sg-people-cycle-hand.js'

const {smoothstep:S}=MathUtils
export const leverGrip=Object.freeze({
  shape:palmGeometry(gripMesh),
  weights:(i,y,_x,z)=>y<-.303?[18+i,(1-S(z,-.003,.003))*S(-y,.316,.364),16+i]:[16+i,S(-y,.246,.292)]
})
