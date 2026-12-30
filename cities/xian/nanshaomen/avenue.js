import {block,building,plant,placard,shops} from './plan.js'

const west=Math.PI/2,east=-west,north=Math.PI

function branch(area,name,x,start,end){
  const w=Math.abs(end-start),angle=end>start?west:east
  const s=area.add('bank',x,(start+end)/2,{angle,w,name})
  area.block(s,0,.24,w,.53,4.87)
  area.block(s,w*.31,.59,w*.26,1.15,3.122)
  area.roof(s,0,1.061,w,2.17,4.87,3.12)
}

function northFront(area,p){
  const flats=building(area,p.flats,'taupe',{h:27,base:9.26})
  block(area,'podium',-161.125,1622,-110.125,1655.25,9.26,{y:flats.y})
  plant(area,flats,-133.65,1639.9,9.7,6.4)
  shops(area,-110.125,1655.25,-110.125,1622,['clothes','pharmacy','phone'])
  placard(area,'share',-109.74,1639.48,east,10.15,8.31,1.52,'copper')
  placard(area,'flatsName',-109.74,1650.27,east,5.94,9.4,1.25)
  const banks=building(area,p.banks,'glass',{h:22.7})
  plant(area,banks,-123,1683,6.59,10.27)
  building(area,p.offices,'office',{h:22.7})
  building(area,p.branch,'glass',{h:22.7})
  shops(area,-110.375,1668,-110.375,1655.375,['oppo'])
  branch(area,'everbright',-110.375,1688.5,1668)
  shops(area,-110.375,1697,-110.375,1688.5,['tel'])
  branch(area,'guangfa',-110.375,1714.625,1697)
  shops(area,-110.625,1732.625,-110.625,1714.875,['optics','clothes'])
  branch(area,'changanBank',-138.5,1748.5,1732.8)
  const hotel=building(area,p.ibis,'cream',{h:32.2})
  plant(area,hotel,-24.8,1637.6,5.43,9.72)
  branch(area,'industrial',-35.91,1602.75,1620)
  shops(area,-35.87,1620,-35.938,1632.31,['daily'])
  shops(area,-35.938,1632.31,-36.125,1664.125,['ibis','travel','shop'])
  placard(area,'ibis',-36.52,1636.81,west,26.31,13.4,2.78,'red')
}

function campus(area,p){
  building(area,p.annex,'taupe',{h:13.3})
  building(area,p.schoolNorth,'office',{h:7.1})
  building(area,p.schoolWest,'office',{h:4.15})
  building(area,p.schoolSouth,'school',{h:25.6})
  building(area,p.schoolMain,'school',{h:11.3})
  building(area,p.porter,'office',{h:7.1})
  const s=area.add('schoolGate',-40.625,1731.17,{angle:west,w:11.52,d:2.8})
  for(const side of [-1,1])area.block(s,side*5.18,0,1.156,2.79,4.48)
  area.roof(s,0,0,11.52,2.8,5.23,3.77)
  area.block(s,-3.52,.24,2.22,.68,1.57)
  placard(area,'schoolName',-42.77,1715.72,west,6.76,17.32,1.75,'stone','gold')
  const hospital=building(area,p.hospital,'office',{h:25.6})
  plant(area,hospital,57.62,1843.85,12.91,7.43)
  placard(area,'hospital',30.06,1842.84,west,20.15,18.43,2.14,'cream','red')
  placard(area,'hospitalBlock',30.06,1839.88,west,16.61,4.87,1.72,'ocean')
}

function northEast(area,p){
  building(area,p.pharmacy,'office',{h:10})
  shops(area,-41.75,1893.25,-41.75,1911.125,['medical','health'])
  building(area,p.corner,'office',{h:4.8})
  shops(area,-40.375,1911.375,-40.375,1918.625,['shop'])
  const inn=building(area,p.inn,'cream',{h:75.3})
  plant(area,inn,-32.2,1938,6.14,9.64)
  branch(area,'chinaBank',-42,1918.875,1938.5)
  shops(area,-42,1938.5,-42,1951.75,['inn'])
  placard(area,'inn',-42.474,1943.91,west,9.85,12.88,2.32,'amber','navy')
  const tower=building(area,p.fanmei,'office',{h:67.4})
  plant(area,tower,-15.2,1970.5,7.6,8.47)
  placard(area,'fanmei',-8.28,1988.442,0,61.6,15.69,3.42,'stone')
  building(area,p.mobile,'glass',{h:19.6})
  shops(area,-37.75,1954.5,-37.75,1980.875,['travel','phones','tel'])
  shops(area,-24.75,1994.25,14.25,1994.25,['mobile','phones','mobile'])
  placard(area,'mobile',-4.47,1994.68,0,13.85,22.4,3.36,'ocean')
  const corner=area.add('rotunda',-22.7,1979.53,{r:15.87,angle:0})
  for(let i=0;i<8;i++){
    const angle=(i+.5)*Math.PI/16
    const piece={...corner,x:corner.x-15.38*Math.sin(angle),z:corner.z+15.38*Math.cos(angle),angle}
    area.block(piece,0,0,3.143,1.124,8.29)
  }
}

function southEast(area,p){
  const tower=building(area,p.geology,'office',{h:36.1})
  plant(area,tower,13.38,2053.12,15.77,5.71)
  block(area,'podium',-42.125,2062.15,50.5,2066.37,19.3,{y:tower.y})
  block(area,'podium',36.375,2066.37,47.375,2070.25,19.3,{y:tower.y})
  block(area,'podium',50.875,2063.42,76.25,2067.47,13.3,{y:tower.y})
  placard(area,'geology',7.31,2043.41,north,29.7,24.74,4.65,'stone')
  shops(area,73.89,2044.125,31.94,2044.043,['travel','supply','shop'])
  shops(area,31.94,2044.043,-18.15,2043.925,['work','service','work'])
  shops(area,-18.15,2043.925,-43.5,2043.875,['tel','bread'])
  const plaza=building(area,p.dahua,'stone',{h:16.4})
  block(area,'podium',-35.25,2193.01,14.625,2200.375,16.37,{y:plaza.y})
  plant(area,plaza,-11.73,2156.27,12.69,8.17)
  shops(area,-37.625,2111.375,-37.704,2129.7,['miniso','shop'])
  shops(area,-37.704,2129.7,-37.802,2151.75,['mcd','fresh'])
  shops(area,-37.802,2151.75,-37.868,2166.375,['clothes','fashion'])
  shops(area,-37.941,2178.17,-38,2194.5,['seven','teaHouse'])
  placard(area,'dahua',-38.413,2145.6,west,10.97,26.23,3.22,'slate')
  placard(area,'dahua',-14.27,2111.013,north,11.3,24.6,3.28,'stone')
  placard(area,'fresh',-38.56,2146.45,west,5.09,12.84,2.12,'turquoise')
}

export function avenue(area,parcels){
  northFront(area,parcels)
  campus(area,parcels)
  northEast(area,parcels)
  southEast(area,parcels)
}
