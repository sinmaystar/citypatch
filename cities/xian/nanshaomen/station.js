import {block,building,fixture,ground,pavement,shops} from './plan.js'
import {planter} from './court.js'

const east=-Math.PI/2,west=-east

function bikes(area,x,z,n,angle){
  const w=n*.822+.43
  const s=area.add('parking',x,z,{w,d:1.86,n,angle,height:ground(area)})
  area.block(s,0,0,w-.49,1.55,.919)
}

function shelter(area,x,z,w,angle,occupied){
  const s=area.add('shelter',x,z,{w,d:3.31,angle,occupied})
  area.roof(s,0,0,w,3.31,3.57,3.14)
  for(const u of [-w*.42,0,w*.42])area.block(s,u,-.71,.229,.298,3.29)
  if(occupied)bikes(area,x,z,Math.floor(w/.87)-2,angle)
}

function rooms(area,p){
  block(area,'stationRoom',-111.75,1943.25,-104.625,1952.25,3.8,{face:2})
  block(area,'stationRoom',-122.16,2060.04,-114.19,2075.61,3.96,{face:2})
  block(area,'stationRoom',-113.96,2061.26,-106.54,2088,4.23,{face:3})
  building(area,p.roadside,'office',{h:6.9})
  shops(area,-130.5,2045.88,-147.5,2046.36,['shop','supply'])
  for(const [z,w] of [[2140.48,9.56],[2154.41,9.56],[2165.72,7.26]]){
    shelter(area,-46.13,z,w,west,z!==2154.41)
  }
  shelter(area,-86.3,2136.4,12.6,east,false)
  shelter(area,-86.7,2191.7,12.6,east,false)
  for(const z of [2148,2158.6,2169.2,2179.8]){
    const x=-86.55-.009*(z-2164)
    area.trees.push({x,z,y:area.data.grade(x,z),h:11.45+Math.cos(z),kind:'plane'})
  }
  for(const [x,z,n,a] of [[-115.25,1955.17,6,0],[-115,1984.3,6,east],
    [-111.72,2055.1,6,0],[-114.45,2094.11,5,0],[-115.97,2181.58,5,west],
    [-31.7,2069.36,7,0],[-34.03,2105.44,6,0],[-103.49,1685.59,5,east]])bikes(area,x,z,n,a)
}

function forecourt(area){
  pavement(area,-216,1936,-98.9,1957)
  pavement(area,-124,1957,-98.9,2006)
  pavement(area,-286,2041.4,-151,2046.82)
  pavement(area,-286,2046.82,-273,2057)
  pavement(area,-151,2041.4,-98.9,2099)
  pavement(area,-117,2099,-99.7,2198)
  pavement(area,-141.25,1617,-98.9,1752.7)
  pavement(area,-143,1764.9,-98.9,1785)
  pavement(area,-45.98,1596,-27.6,1758.1)
  pavement(area,-46.17,1769.59,-31,1995.27)
  pavement(area,-46.17,1995.27,17,2005.16)
  pavement(area,-47.71,2042.26,78,2065)
  pavement(area,-46.58,2065,-26,2110.5)
  pavement(area,-47.15,2110.5,-28.2,2201)
  for(const [x,z,w,a] of [[-104.18,1968.49,7.7,east],[-104.18,1980.11,7.7,east],
    [-117.26,1972.43,11.7,west],[-114.1,1998.17,14.41,0],[-108.39,2050.95,12.23,0],
    [-111.54,2098.45,9.12,0],[-108.95,2123.46,14.04,east],[-111.71,2141.8,11.71,east],
    [-33.25,2080.72,13.17,west],[-33.25,2096.01,10.39,west],
    [-103.14,1624.17,8.7,west],[-103.14,1645.77,9.39,west],[-103.14,1671.32,5.7,west],
    [-103.14,1701.74,8.43,west],[-103.14,1722.81,8.43,west],[-104.09,1772.35,7,west]]){
    planter(area,x,z,w,a)
    const type=w>9&&a===0?'plane':'ginkgo'
    area.trees.push({x,z,y:ground(area)(x,z)+.37,kind:type,h:7.61+Math.sin(z)*1.33})
  }
  for(const [x,z,a] of [[-105.11,1969.34,west],[-105.11,1979.95,west],[-116.29,1973.15,east],
    [-114.7,1997.17,Math.PI],[-106.73,2051.91,0],[-103.96,1625.28,west],[-103.98,1703.72,west],
    [-103.97,1723.3,west],[-34.41,2082.3,west]])fixture(area,'bench',x,z,2.54,.61,.912,a)
  for(const [x,z,a] of [[-103.8,1631.45,west],[-106.41,1956.97,east],[-103.61,1986.84,east],
    [-104.89,2056.61,east],[-36.54,2081.61,west],[-39.75,1863.43,west]])fixture(area,'bin',x,z,1.141,.537,1.12,a)
}

function hospitalCourt(area){
  pavement(area,-31,1826.5,18.58,1875.38)
  for(const z of [1832.14,1853.96,1870.09]){
    for(const x of [-22.67,-4.16,11.25]){
      planter(area,x,z,10)
      area.trees.push({x,z,y:ground(area)(x,z)+.38,kind:'scholar',h:8.61+.88*Math.sin(x+z)})
      fixture(area,'bench',x,z+(z===1832.14?1:-1),2.54,.61,.912,z===1832.14?0:Math.PI)
    }
  }
  for(const z of [1835.86,1848.3]){
    fixture(area,'directory',-33.31,z,1.12,.262,2.08,west,{name:'hospital'})
    for(const x of [-30.7,-27.2,-23.7,-20.2])fixture(area,'bollard',x,z,.292,.292,.77)
  }
  bikes(area,-29.75,1864.2,7,0)
  bikes(area,-19.38,1864.2,7,0)
}

export function station(area,parcels){
  forecourt(area)
  hospitalCourt(area)
  rooms(area,parcels)
}
