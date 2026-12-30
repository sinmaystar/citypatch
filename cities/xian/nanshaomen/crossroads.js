import {fixture,ground,pavement} from './plan.js'

const north=Math.PI,west=north/2,east=-west

function stripe(area,x,z,w,d,angle,finish){
  const raised=finish!=='marking'
  const height=raised?ground(area):(a,b)=>area.data.grade(a,b)+.065
  area.add('stripe',x,z,{w,d,angle,finish,y:height(x,z),height})
}

function tactile(area,x1,z1,x2,z2){
  const w=Math.hypot(x2-x1,z2-z1)
  const angle=Math.atan2(z2-z1,x2-x1)
  stripe(area,(x1+x2)/2,(z1+z2)/2,w,.315,angle,'tactile')
  for(const [x,z] of [[x1,z1],[x2,z2]])stripe(area,x,z,.61,.61,angle,'studs')
}

function crossing(area,x,z,span,angle=0){
  const n=Math.floor((span-.14)/.907)
  const step=(span-.21)/n
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*step
    stripe(area,x+u*Math.cos(angle),z+u*Math.sin(angle),.454,3.1,angle,'marking')
  }
}

function junction(area){
  // The surveyed zebra marks end at the edges of the through lanes.
  // Extend them over the unmarked service lanes, leaving the refuge paved.
  crossing(area,-90.71,1993.745,6.4)
  crossing(area,-52.27,1994.63,6.4)
  crossing(area,-90.46,2043.868,6.4)
  crossing(area,-96.2,2011.58,6.4,west)
  crossing(area,-46.95,2035.62,6.4,west)
  for(const [x1,z1,x2,z2] of [
    [-98.9,1991.37,-94.19,1996.19],[-98.9,2003.48,-94.46,2008.11],
    [-48.73,2003.81,-46.17,2008.27],[-47.71,2039.02,-45,2042.26],
    [-47.68,1755.53,-45.98,1759.22],[-47.68,1769.59,-46.17,1773.34],[-48.73,1992.34,-46.17,1996.83],
    [-77.47,1992.11,-65.17,1996.14],[-98.9,2041.65,-94.19,2046.05],
    [-74.54,2040.81,-63.85,2045.11]
  ])pavement(area,x1,z1,x2,z2,'band')
  for(const [x,z] of [[-95.17,1993.75],[-47.88,1994.63],[-95.23,2043.87],
    [-76.69,1993.98],[-66.03,1994.39],[-73.81,2043],[-64.59,2041.91]]){
    stripe(area,x,z,2.94,.603,west,'studs')
  }
  for(const path of [
    [-101,1618,-101,1750.3],[-101,1750.3,-109.37,1750.3],[-109.37,1750.3,-109.37,1752.16],
    [-109.37,1765.62,-109.37,1767],[-109.37,1767,-101,1767],[-101,1767,-101,1781],[-104.45,1787,-104.45,1934],
    [-104.45,1934,-104.45,1941.47],[-100.3,1941.47,-100.3,1993.73],[-109.45,1941.47,-100.3,1941.47],
    [-100.3,1993.73,-100.3,2004.31],[-100.3,2004.31,-96.2,2004.31],[-96.2,2004.31,-96.2,2007.43],
    [-100.3,1993.73,-95.41,1993.73],[-100.3,2043.87,-95.41,2043.87],
    [-100.3,2043.87,-100.3,2062.17],[-100.3,2062.17,-104.01,2062.17],
    [-104.01,2062.17,-104.01,2058.58],[-104.01,2058.58,-124.5,2058.58],
    [-124.5,2058.58,-124.5,2062.17],[-117.57,2058.58,-117.57,2043.56],
    [-100.3,2043.87,-117.57,2043.56],[-117.57,2043.56,-276,2043.56],
    [-276,2043.56,-276,2053],[-276,2053,-281.62,2053],
    [-104.01,2062.17,-104.01,2093],[-104.01,2093,-104.01,2183.83],
    [-111.98,2183.83,-104.01,2183.83],[-44.48,1602,-44.48,1757],
    [-44.48,1757,-47.275,1757],[-47.275,1772,-44.48,1772],
    [-44.48,1772,-44.48,1867.98],[-44.48,1867.98,-44.48,1994.62],
    [-44.48,1994.62,-44.48,2005.02],[-44.48,2005.02,-46.67,2005.02],
    [-46.67,2005.02,-46.67,2007.73],[-46.95,2039.87,-46.95,2044.17],[-46.95,2044.17,-44.53,2044.17],
    [-44.48,1994.62,-47.57,1994.62],[-44.53,2044.17,-44.53,2074],
    [-44.53,2074,-40.57,2074],[-44.53,2074,-44.53,2095.34],
    [-43.55,2097.42,-43.55,2169.92],[-43.55,2169.92,-41.1,2169.92]
  ])tactile(area,...path)
}

function sign(area,x,z,angle,left,through,right){
  const board=area.add('guide',x,z,{angle,left,through,right,w:6.72,d:.278})
  area.block(board,0,0,.374,.374,8.71)
  area.block(board,-3.86,0,6.72,.618,8.62,5.37)
  area.plot(board,1.6,1.6)
}

function directions(area){
  sign(area,-96.33,1949.11,north,'wenyi','xiaozhai','youyi')
  sign(area,-46.08,2088.49,0,'youyi','yongning','wenyi')
  sign(area,-175.7,2041.63,west,'yongning','wenyi','xiaozhai')
  sign(area,34.85,2005.26,east,'xiaozhai','pagoda','yongning')
  for(const [x,z,angle,name] of [[-98.27,1998.63,east,'youyi'],[-98.51,2048.36,east,'changan'],
    [-42.13,2002.68,west,'stationName'],[-99.54,1768.61,east,'stationName']]){
    const blade=fixture(area,'blade',x,z,.197,.197,3.53,angle,{name})
    area.block(blade,0,0,2.31,.236,3.51,2.51)
    area.plot(blade,2.5,.95)
  }
}

function fence(area,x,z,w,angle){
  const s=fixture(area,'fence',x,z,w,.145,.912,angle)
  area.plot(s,w,.514)
}

function median(area){
  for(const [start,end] of [[1636,1691],[1705,1743],[1784,1831],[1849,1908],[1922,1988]]){
    const n=Math.ceil((end-start)/15)
    for(let i=0;i<n;i++){
      const w=(end-start)/n,z=start+w*(i+.5)
      for(const x of [-76.97,-65.23])fence(area,x,z,w,west)
    }
  }
  for(const x of [-73.9,-68.44]){
    for(const z of [1664,1731,1803,1874,1951,1977]){
      const s=fixture(area,'bed',x,z,14.91,1.61,.24,west)
      area.plot(s,s.w,s.d)
      for(let j=-7;j<=7;j++)area.trees.push({
        x:x+.18*Math.cos(j*1.94),z:z+j*.98,y:s.y+.17,h:.93+.14*Math.sin(j*3.7),kind:'shrub'
      })
    }
  }
  for(const [x,z,w] of [[-111.2,2005.57,11.73],[-26.23,2004.23,13.42],[-112.07,2041.92,10.36]]){
    fence(area,x,z,w,0)
  }
}

function footpaths(area){
  const height=ground(area)
  for(const [from,to,spacing] of [
    [[-105.62,1632],[-105.62,1734],8.4],[[-104.48,1786],[-104.48,1934],6.7],
    [[-101.92,1941.47],[-101.92,1994],6.41],[[-100.38,1941.47],[-108.84,1941.47],4.12],
    [[-100.38,1958],[-100.38,1993],7.2],[[-44.32,1922],[-44.32,1995],7.8],
    [[-44,1783],[-44,1867.98],9.72],[[-44.48,1621],[-44.48,1749],10.71],
    [[-103.29,2070],[-103.29,2170],10.36],[[-43.39,2098],[-43.39,2168],7.1],
    [[-33.33,1842.46],[16.85,1842.46],10.6],[[-115,1933],[-164,1933],8.45]
  ])area.walk(from,to,height,spacing,'market')
}

export function crossroads(area){
  junction(area)
  directions(area)
  median(area)
  footpaths(area)
}
