import trades from './trades.json' with {type:'json'}

// Inferred shifts, in local hours. Make adjacent traders independent
// while keeping each counter on the same shift across tile reloads.
const times=(opening,closing)=>({opening,closing})
const breakfast=[times(7,19.75),times(7.25,20.5),times(7.5,21.25),times(7.75,22)]
const craft=[times(9,20.75),times(9.5,21.5),times(10,22),times(10.25,21.75)]
const supper=[times(10.5,22.25),times(11,22.5),times(11.25,22.75),times(11.5,23)]
const regular=[times(8.25,21.75),times(8.5,22.25),times(9.25,22.5),times(9,22.75)]

export function hoursFor({kind,seed}){
  if(kind==='house')return trades
  const shifts=kind==='soup'||kind==='steam'?breakfast:kind==='grill'?supper:kind==='craft'?craft:regular
  return shifts[(seed>>>10)%shifts.length]
}
