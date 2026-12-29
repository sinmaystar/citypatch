import {start} from './start.js'

start(pack=>import('../models/survey/world.js').then(m=>m.surveyWorld(pack)))
