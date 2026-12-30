import {climb} from './flights.js'

export const guanyin={x:2914.5,z:30062.4,angle:.144}
export const wenshu={x:2970.7,z:29978.9,angle:-.699}
export const lingying={x:3139.2,z:29763,angle:-.189}

function summit(area,crest){
  const at=(u,v,h)=>[...area.point(guanyin,u,v),h]
  area.terrace(guanyin,0,0,18,28,1688,15)
  area.terrace(guanyin,-43.5,0,9,7,1668.8,11)
  area.path([at(-39,0,1668.8),at(-29.1,0,1675.2),at(-28,0,1675.2),
    at(-19.2,0,1681.1),at(-18.1,0,1681.1),at(-9,0,1688)],2.35,'ridge',2)
  area.path([crest[37],at(-46,0,1668.8)],2.72,'ridge')
  area.terrace(guanyin,-48.9,30,22,36,1664.2,12)
  area.path([crest[36],at(-56,16,1664.2)],2.64,'ridge')
  area.terrace(guanyin,-8,26.5,22,23,1671.2,16)
}

function middle(area,crest){
  const at=(u,v,h)=>[...area.point(wenshu,u,v),h]
  area.terrace(wenshu,0,0,25,12,1650.2,14)
  climb(area,[crest[47],at(16,-7,1647.8),at(16.2,0,1650.2),at(12.5,0,1650.2)],2.08)
  const [x,z,y]=crest[55]
  area.terrace({x,z,angle:-.58},0,0,5.75,5.75,y,6)
}

function east(area,crest){
  const at=(u,v,h)=>[...area.point(lingying,u,v),h]
  area.terrace(lingying,0,-35,15.4,8,1647,19)
  area.path([crest[67],at(7.7,-37,1647)],2.8,'ridge')
  area.path([at(0,-31,1647),at(0,-25.4,1650.4)],3.24,'ridge',2)
  area.terrace(lingying,0,-10,15.4,30.8,1650.4,13)
}

export function sanctuaries(area,crest){
  summit(area,crest)
  middle(area,crest)
  east(area,crest)
}
