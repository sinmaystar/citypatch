// Index by the product (0–39), then the mapped premises in trades.json.
// Each column pairs the projecting enamel sign with a separate fascia.
const enamel=[
  0,5,3,6,10,8,2,4,1,9,5,7,1,4,0,3,3,6,2,5,
  7,2,9,8,5,11,1,4,10,7,6,3,0,1,2,6,11,4,5,8,
  2,0,4,7,8,3,10,0,5,1,4,7,0,11,9,3
]

export function board(i){return enamel[i]}
export const columns=8
export const cardHeight=180

// Section heights (from the base) and equal insets at each end. The
// signwriter and the cut metal return follow the same outline.
const panel=[[0,0],[1,0]]
const brass=[[0,.085],[.035,0],[.965,0],[1,.085]]
const keystone=[[0,.41],[.044,.225],[.061,.12],[.074,0],[.958,0],[.96,.138],[1,.178]]
const dome=[[0,0],[.802,0],[.89,.053],[.96,.21],[1,.45]]
const scroll=[[0,.17],[.032,.17],[.032,.074],[.069,.074],[.069,0],[.928,0],[.928,.069],[.966,.069],[.966,.17],[1,.17]]
const blade=[[0,.43],[.039,.131],[.04,0],[1,0]]
const shapes=[brass,keystone,dome,dome,panel,scroll,panel,brass,blade,scroll,brass,panel]
export function outline(i){
  return shapes[board(i)]
}
