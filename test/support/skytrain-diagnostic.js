import {routePlacement} from '../../cities/singapore/layers/skytrain.js'
import {railway} from '../../plugins/skytrain/railway.js'

export const {line:apmInfo,platforms:transfer,world:onSite,carriage,progress}=railway(routePlacement)
