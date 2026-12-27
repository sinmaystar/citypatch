import {point} from '../cities/singapore/places/parks/henderson-grid.js'
const deck=(s,v,yaw,pitch=0,fps=true)=>{
  const p=point(s,v)
  return [p.x,p.z,p.yaw+yaw,pitch,fps?p.y:undefined]
}
export const ridgeViews={
  bench:deck(146.56,-1.259,-.32,-.112),
  nightBench:deck(166.5,-1.259,-.13,-.043),
  benchWest:deck(49.173,-1.417,-.32,-.077),
  benchEast:deck(226.17,-1.417,-.32,-.077),
  ridge:deck(145,-1.63,-.303,-.046,false),wave:deck(145,-1.63,-.303,-.046),
  spine:deck(164,-2.85,-.203,.015),alcove:deck(152,-.81,-.691,-.107),
  seat:deck(53.3,-.804,-1.07,-.233),section:deck(165,-2.69,-1.14,.23),
  swing:deck(132,-1.651,-.214,.081),open:deck(120,-1.94,-.097,-.068),
  highland:deck(37,-1.39,-.077,-.127),hedge:deck(6,-1.63,-.192,-.136),
  timber:deck(217,-1.97,-.27,-.079),faber:deck(269,-1.145,Math.PI+.027,.039),
  landing:deck(267,-1.46,-.368,-.051),ridgeWest:deck(46,-1.337,.026,-.12),
  valley:deck(210,-1.51,Math.PI+.08,-.009),crest:deck(188,-1.8,Math.PI+.291,.006),
  south:deck(162,-2.381,1.496,-.087),gap:deck(132,-1.23,-.862,-.182),
  nightWave:deck(145,-1.881,-.214,-.029),nightCrest:deck(188,-1.89,Math.PI+.249,.017),
  nightSeat:deck(53,-.762,-1.104,-.188),nightDown:deck(212,-1.5,Math.PI+.095,.014),
  duskSpine:deck(166,-2.62,-.192,.024),duskHills:deck(166,-2.32,.936,-.063),
  bird:[-7472.776,-9.008,.494,-.249,97],curve:[-7472,-21,.484,-.071,71],
  air:[-7379,-214,-2.842,-.129,85],leaf:[-7428,-67,-.51,.431,36.8],
  fork:[-7370.89,-141.38,-2.423,.786,30.065],vista:[-7363,-222,-2.74,.295,38.98],
  nightPier:[-7394,-158,-2.971,.154,51.34],nightAir:[-7379,-214,-2.842,-.129,85],
  woodTop:[-7413,-166,.038,-1.2,147],
  road:[-7371.72,-141.56,-2.533,.46],lane:[-7441,-97,.64,.483],
  eastGate:[-7297,-72,-1.039,-.097,61.46],westGate:[-7528.7,-236.33,-3.036,-.06,71.68]
}

