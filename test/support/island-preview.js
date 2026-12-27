// Standalone art studies have no city page. Use the same local data file.
import url from '../../cities/singapore/survey.bin.gz'
import description from '../../cities/singapore/survey.json' with {type:'json'}
import {loadCity as load} from '../../cities/singapore/map/load.js'
export {loadSurface} from '../../cities/singapore/map/load.js'
export const loadCity=()=>load({...description,url})
