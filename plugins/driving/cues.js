function wiper(cutoff){
  return ({pulse,rush})=>{
    rush(.041,cutoff,.124,.243)
    pulse('noise',731,268,.09,.039)
  }
}
export const cues={wipeL:wiper(1124),wipeR:wiper(1380)}
