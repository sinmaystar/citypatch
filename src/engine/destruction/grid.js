import {traceGrid} from '../trace-grid.js'

export const cellSize=16
export const cell=x=>Math.floor(x/cellSize)
export const cellKey=(i,j)=>i+j*65536

export function anyCell(bins,match,left,top,right,bottom){
  const endX=cell(right),endZ=cell(bottom),startZ=cell(top)
  for(let i=cell(left);i<=endX;i++)for(let j=startZ;j<=endZ;j++){
    const bin=bins.get(cellKey(i,j))
    if(bin&&match(bin))return true
  }
  return false
}

export function traceCells(bins,o,d,len,visit){
  return traceGrid(bins,cellSize,cellKey,o,d,len,visit)
}
