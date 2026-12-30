import {key} from '../../../src/engine/survey/data.js'
import names from '../geo/labels.json' with {type:'json'}
import {survey} from './sections.js'
import {islands,trees} from '../xiaozhai/islands.js'

const {abs,min,max,floor,ceil}=Math
const nandajie={from:90,to:686,nose:76,left:-82,right:-43}
const beidajie={from:-526,to:-96,left:-76,right:-38,centreOnly:true}
const dongdajie={from:32,to:1402,left:-11,right:34,across:true,name:names.eastStreet}
const xidajie={from:-1340,to:-158,left:-31,right:24,across:true,name:names.westStreet}

// Two small surveyed structures sit in the eastern strip on either
// side of Fenxiang. The survey gives their outlines but no use or height.
export function claimsNandajie(f){
  return f.type===1&&f.left===-53.5&&((f.top===400&&f.right===-51.125)||(f.top===468.625&&f.right===-51.25))
}

function enclosures(data,section,sites){
  return sites.map(f=>{
    const pts=[]
    for(let j=0;j<f.pts.length;j+=2){
      const z=f.pts[j+1],band=section(z)[2]
      const half=band.width/2-.305
      pts.push(max(band.x-half,min(band.x+half,f.pts[j])),z)
    }
    return data.obstacle(pts,data.grade(f.x,f.z)-.19,f.h+.19)
  })
}

function runs(data,tiles,{section,junctions,axis},cabinets){
  const {from,to,nose,across}=axis
  const spans=ceil((to-from)/2.96)
  const last=[]
  let before,previous
  for(let i=nose?-5:0;i<=spans;i++){
    const at=from+(i<0?(from-nose)*i/5:(to-from)*i/spans)
    const after=section(at)
    if(before&&after){
      const mid=(at+previous)/2
      const open=junctions.some(([l,r])=>l<=at&&r>=previous)
      for(let lane=0;lane<3;lane++){
        if(i<=0&&lane!==1)continue
        const a=before[lane],b=after[lane]
        if(!a||!b)continue
        const w=min(a.width,b.width)
        if(w<=.01)continue
        const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
        const id=key(floor(x/256),floor(z/256))
        if(!tiles.has(id))tiles.set(id,[])
        const centre=lane===1
        const clear=open||data.crossings.at(x,z,2.54,4.6)
        const planted=centre&&axis.planted?.(mid)
        const rail=centre&&!planted&&!clear&&w>(across?.36:.54)
        const occupied=!across&&lane===2&&cabinets.some(p=>a.z<=p.bottom+.15&&b.z>=p.top-.15)
        const plant=across?w>1.44:w>.977&&mid>101&&abs(mid-136)>4
        const shrub=!clear&&plant&&(!!planted||!centre&&!occupied&&!(across&&throat(mid)))
        const prev=last[lane]
        const joins=prev?.b===a&&prev.rail===rail&&prev.shrub===shrub
        if(joins)prev.end=false
        const strip=last[lane]={a,b,rail,shrub,lane,i,start:!joins,end:true,approach:i<=0,asphalt:axis.asphalt}
        tiles.get(id).push(strip)
      }
    }
    previous=at
    before=after
  }
}

function barriers(data,tiles){
  for(const row of tiles.values()){
    for(const p of row){
      const {a,b,rail,shrub}=p
      if(!rail&&!shrub)continue
      const width=q=>rail?.078:max(.22,q.width*.5-.268)
      const l=width(a),r=width(b),y=min(a.y,b.y)
      const height=rail?.985:.68
      const ring=a.across?[a.x,a.z+l,a.x,a.z-l,b.x,b.z-r,b.x,b.z+r]:
        [a.x-l,a.z,a.x+l,a.z,b.x+r,b.z,b.x-r,b.z]
      data.obstacle(ring,y-.03,height+.03)
    }
  }
}

// Route 611 changes from the outside lane into the frontage roads at
// these openings. Keep the full turning envelope paved and free of trees.
function throat(x){
  return x>=378&&x<=436||x>=1155&&x<=1198||x< -1320||x<0&&x> -178
}

function inMedian({axis,section},x,z){
  const at=axis.across?x:z,u=axis.across?-z:x
  if(at<axis.from||at>axis.to||u<axis.left||u>axis.right)return false
  const strips=section(at)
  if(!strips)return false
  for(const strip of strips){
    if(strip&&abs(u-(axis.across?-strip.z:strip.x))<strip.width*.5+.15)return true
  }
  return false
}

export function installDividers(data,sites){
  const south=survey(data,nandajie),north=survey(data,beidajie)
  const east=survey(data,dongdajie),west=survey(data,xidajie)
  const tiles=new Map(),streets=new Map()
  const cabinets=enclosures(data,south.section,sites)
  const crossing=islands(data)
  for(const road of [south,north,east,west,...crossing]){
    for(const way of road.main)streets.set(way,road.axis)
    runs(data,tiles,road,cabinets)
  }
  barriers(data,tiles)
  function between(x,z){
    if(z>4029&&z<4085){
      if(x< -212||x>162)return false
      return crossing.some(road=>inMedian(road,x,z))||x> -109.1&&x< -65.7&&z>=4048&&z<=4072.25
    }
    if(z>=nandajie.from&&z<=nandajie.to)return x> -78.7&&x< -45.9
    if(z<=beidajie.to)return inMedian(north,x,z)
    return x>=dongdajie.from?inMedian(east,x,z):inMedian(west,x,z)
  }
  return {
    tiles,between,cabinets,trees:trees(data,tiles),
    besideShops(f,x,z){
      const axis=streets.get(f)
      if(!axis||axis===nandajie)return false
      const at=axis.across?x:z
      return at>=axis.from&&at<=axis.to
    },
    merge(f,x){
      const axis=streets.get(f)
      return axis?.across&&axis!==crossing[0].axis&&throat(x)
    },
    noInnerKerb(f,x,z){
      const axis=streets.get(f)
      if(!axis)return false
      const at=axis.across?x:z
      return at>=(axis.nose??axis.from)&&at<=axis.to
    },
    surface(x,z,y,limit){
      if(!between(x,z))return y
      const top=data.grade(x,z)+.068
      return top<=limit?max(y,top):y
    }
  }
}
