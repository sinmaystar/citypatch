import {District} from '../tang/layout.js'
import {stadium} from './stadium.js'

export function claimsChanba(f){
  return f.pts[0]===6752.5&&f.pts[1]===-12991.375
}

export function installChanba(data){
  if(data.chanba)return data.chanba
  const park=new District(data)
  stadium(park)
  return data.chanba=park
}
