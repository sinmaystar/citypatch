import {key} from '../../../src/engine/survey/data.js'

const {abs,min,max,floor,ceil}=Math
const nandajie={north:90,south:686,nose:76,west:-82,east:-43}
const beidajie={north:-526,south:-96,west:-76,east:-38,centreOnly:true}

// Each one-way line bends at different stations. Measure the clear strips
// between edges at the same northing. On Beidajie the outer ways split and
// join the main road, so only the central pair has a continuous divider.
function survey(data,{north,south,nose=north,west,east,centreOnly}){
  const ways=new Set()
  for(let j=floor(nose/64);j<=floor(south/64);j++)for(const i of [-2,-1]){
    for(const f of data.lines.get(key(i,j))??[])ways.add(f)
  }
  const main=new Set(),tracks=[[],[],[],[]],junctions=[]
  for(const f of ways){
    if(f.flags&3||f.type>20||f.arc||f.bottom<north||f.top>south)continue
    if(f.right<west||f.left>east)continue
    const p=f.pts
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
      const low=min(z,p[i+1]),high=max(z,p[i+1])
      if(low>south||high<nose||max(x,p[i])<west||min(x,p[i])>east)continue
      if(abs(dz)<abs(dx)*.86){
        const end=min(east,max(x,p[i])),start=max(west,min(x,p[i]))
        const a=z+dz*(start-x)/dx,b=z+dz*(end-x)/dx
        const clearance=f.h/2+(f.type<19?2.25:1.36)
        junctions.push([min(a,b)-clearance,max(a,b)+clearance])
        continue
      }
      if(!(f.flags&4)||abs(dx)>.35*abs(dz)||!dz)continue
      if(f.type!==17&&f.type!==18)continue
      if(f.type===17)main.add(f)
      const col=f.type===17?(dz>0?1:2):(dz>0?0:3)
      tracks[col].push({low,high,x,z,slope:dx/dz,half:f.h/2})
    }
  }
  function section(z){
    const lanes=tracks.map(way=>way.find(line=>line.low<=z&&z<=line.high))
    if(!lanes[1]||!lanes[2]||(!centreOnly&&(!lanes[0]||!lanes[3])))return
    const edges=lanes.map(l=>{
      if(!l)return null
      const x=l.x+(z-l.z)*l.slope
      return [x-l.half,x+l.half]
    })
    return edges.slice(0,3).map((edge,i)=>{
      if(centreOnly&&i!==1)return null
      const a=edge[1],b=edges[i+1][0],x=(a+b)*.5
      return {x,z,width:b-a,y:data.grade(x,z)+.068}
    })
  }
  return {main,section,junctions}
}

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

function runs(data,tiles,{section,junctions},cabinets,{north,south,nose}){
  const spans=ceil((south-north)/2.96)
  const last=[]
  let before
  for(let i=nose?-5:0;i<=spans;i++){
    const z=north+(i<0?(north-nose)*i/5:(south-north)*i/spans)
    const after=section(z)
    if(before&&after){
      const mid=(z+before[1].z)/2
      const id=key(-1,floor(mid/256))
      if(!tiles.has(id))tiles.set(id,[])
      const open=junctions.some(([l,r])=>l<=z&&r>=before[1].z)
      for(let lane=0;lane<3;lane++){
        if(i<=0&&lane!==1)continue
        const a=before[lane],b=after[lane]
        if(!a||!b)continue
        const w=min(a.width,b.width)
        if(w<=.01)continue
        const centre=lane===1
        const clear=open||data.crossings.at((a.x+b.x)*.5,mid,2.54,4.6)
        const rail=centre&&!clear&&w>.54
        const occupied=lane===2&&cabinets.some(p=>a.z<=p.bottom+.15&&b.z>=p.top-.15)
        const shrub=!centre&&!occupied&&!clear&&w>.977&&mid>101&&abs(mid-136)>4
        const previous=last[lane]
        const joins=previous?.b===a&&previous.rail===rail&&previous.shrub===shrub
        if(joins)previous.end=false
        const strip=last[lane]={a,b,rail,shrub,lane,i,start:!joins,end:true,approach:i<=0}
        tiles.get(id).push(strip)
      }
    }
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
      data.obstacle([a.x-l,a.z,a.x+l,a.z,b.x+r,b.z,b.x-r,b.z],y-.03,height+.03)
    }
  }
}

export function installDividers(data,sites){
  const south=survey(data,nandajie),north=survey(data,beidajie)
  const tiles=new Map()
  const cabinets=enclosures(data,south.section,sites)
  runs(data,tiles,south,cabinets,nandajie)
  runs(data,tiles,north,[],beidajie)
  barriers(data,tiles)
  function between(x,z){
    if(z>=nandajie.north&&z<=nandajie.south)return x> -78.7&&x< -45.9
    if(z<beidajie.north||z>beidajie.south||x<beidajie.west||x>beidajie.east)return false
    const strip=north.section(z)?.[1]
    return !!strip&&abs(x-strip.x)<strip.width*.5+.15
  }
  return {
    tiles,between,cabinets,
    besideShops:(f,z)=>z>=beidajie.north&&z<=beidajie.south&&north.main.has(f),
    noInnerKerb(f,z){
      return z>nandajie.nose&&z<=nandajie.south&&south.main.has(f)||
        z>=beidajie.north&&z<=beidajie.south&&north.main.has(f)
    },
    surface(x,z,y,limit){
      if(!between(x,z))return y
      const top=data.grade(x,z)+.068
      return top<=limit?max(y,top):y
    }
  }
}
