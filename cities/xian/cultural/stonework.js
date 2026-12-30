import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {layers as L} from './prints.js'
import {sides} from './timber.js'
import words from './words.json' with {type:'json'}

const {PI,cos,sin}=Math
const slate=paint(0x777573,.33,L.granite,.213)
const limestone=paint(0xaca69a,.41,L.granite,.119)
const edge=paint(0xb4aea1,.33,L.mottle,.157)
const recess=paint(0x382e26,.23,L.granite,.107)
const relief=paint(0xe3d5bd,.37,L.sculpture,.197,9)
export const scripts=words.verses.map((_,i)=>paint(0xeeeae3,.461,L.verse+i,.217,9))
const chapters=scripts.filter((_,i)=>words.verses[i][0].startsWith('孝經'))

function rounded(g,x,y,z,w,h,p){
  for(let j=0;j<9;j++){
    const pt=i=>[x+w*cos(PI*i/9),y+h*sin(PI*i/9),z]
    const base=[x,y,z]
    g.quad(p,base,pt(j),pt(j+1),base)
  }
}

function socket(g,x,y,z){
  g.wall(x-.07,y-.066,x+.074,y+.069,z,edge)
  g.wall(x-.062,y-.049,x+.067,y+.066,z+.002,recess)
  g.wall(x-.042,y-.039,x+.067,y+.043,z+.004,M.limestone)
}

function standing(g,x,z,w,h,i){
  const light=i===1||i===3
  const slab=light?limestone:slate
  const top=h-w*.7
  const base=.176+.071*(i%3)
  g.wall(x-w,base,x+w,top,z,slab)
  if(i===2){
    g.quad(slab,[x-w,top,z],[x+w,top,z],[x+w*.727,h,z],[x-w*.704,h,z])
  }else rounded(g,x,top,z,w,h-top,slab)
  if(light)g.wall(x-w+.042,base+.031,x+w-.042,top,z+.003,limestone)
  g.wall(x-w+.063,base+.183,x+w-.063,top-.328,z+.007,scripts[i+6],
    [0,0,1,1],light?[.694,.767,.88,.87]:[.813,.862,.716,.773])
  for(const a of sides){
    const u=x+w*a*.491
    g.wall(u-.168,top-.304,u+.168,top+.051,z+.008,relief,[.04,.402,.532,.936])
  }
  if(i===0||i===1){
    socket(g,x-.031,top+.033,z+.016)
    socket(g,x+.036,base+.167,z+.016)
  }
}

export function wallStones(g,s){
  const z=s.d+.036
  if(s.rowOfStones==='standing'){
    for(const [i,w] of [.68,.591,.657,.587,.626].entries()){
      standing(g,-8.51+i*1.498,z,w,[2.986,2.84,2.93,2.52,2.71][i],i)
    }
    return
  }
  for(let j=0;j<3;j++){
    const lengths=j===0?[3.49,2.112,2.249]:j===1?[1.983,1.421,1.991,2.336]:[2.213,1.612,2.551,1.363]
    const y=[.228,1.237,2.167][j],h=[.915,.848,.644][j]
    let x=1.217
    for(const [k,w] of lengths.entries()){
      g.wall(x,y,x+w,y+h,z,slate)
      const n=Math.round(w*1.947)
      const span=(w-.066)/n
      for(let i=0;i<n;i++){
        const u=x+.033+i*span
        const p=scripts[(i+k*2+3*j)%11]
        g.wall(u,y+.051,u+span,y+h-.04,z+.005,p,[.018,.034,.827,.962],[.89,.882,.761,.742])
      }
      x+=w+.064
    }
  }
}

function dragon(f){
  const points=[
    [.832,4.493,1.077],[.623,4.605,1.128],[.602,4.793,1.088],
    [.744,4.914,1.018],[.904,4.903,.916],[.943,4.758,.813],
    [.959,4.652,.776],[1.042,4.542,.832]
  ]
  for(let j=1;j<points.length;j++){
    f.rod(points[j-1],points[j],.131,limestone,7,j===3?.162:.134)
  }
  const head=[.477,4.767,1.115]
  f.rod(points[2],head,.183,limestone,9,.146)
  f.rod(head,[.322,4.699,1.13],.131,edge,8,.083)
  f.rod([.508,4.827,1.183],[.487,4.827,1.261],.043,slate,8,.029)
  f.rod([.417,4.624,1.141],[.279,4.654,1.156],.049,limestone,7,.036)
  for(const a of sides){
    f.rod([.516,4.843,1.113+a*.053],[.604,5.022,1.082+a*.099],.046,edge,7,.031)
    f.rod([.604,5.01,1.082+a*.099],[.721,5.107,1.043+a*.091],.031,edge,7,.008)
  }
  for(const y of [4.673,4.73]){
    f.rod([.366,y,1.189],[.262,y-.089,1.166],.014,edge,6,.013)
    f.rod([.262,y-.089,1.166],[.138,y-.048,1.122],.013,edge,6,.004)
  }
}

// One face per reading. The raised stone tiers and the corner carvings
// remain within the square occupied by the monument in the game.
export function filial(batch,s){
  const g=batch.facade(s)
  for(let j=0;j<3;j++){
    const w=1.749-.219*j
    g.box(0,j*.274,0,2*w,.274,2*w,limestone)
    g.box(0,j*.274+.205,0,2*w+.07,.069,2*w+.07,edge)
  }
  g.box(0,.822,0,1.92,3.56,1.92,slate)
  g.box(0,4.279,0,2.22,.137,2.22,limestone)
  const cap=[[4.409,1.08],[4.807,1.073],[5.112,.967],[5.343,.841],[5.544,.557],[5.682,.231],[5.721,0]]
  for(let i=0;i<4;i++){
    const f=batch.facade(s,i)
    for(let j=1;j<cap.length;j++){
      const [a,r]=cap[j-1],[b,w]=cap[j]
      f.quad(relief,[-r,a,r],[r,a,r],[w,b,w],[-w,b,w],
        [0,.338+(a-4.409)*.494,1,.338+(b-4.409)*.494],[.811,.786,.838,.827])
    }
    if(batch.level<1)continue
    f.wall(-.942,.871,.942,4.25,.966,chapters[i])
    f.wall(-.17,4.57,.17,4.986,1.099,slate)
    for(const x of [-.934,.934])f.box(x,.847,.966,.039,3.418,.023,M.limestone)
    for(let j=0;j<3;j++){
      const w=1.749-.219*j
      const y=j*.274
      f.wall(.041-w,y+.017,w-.041,y+.196,w+.005,relief,[0,.013,1,.304])
    }
    if(batch.level===2)dragon(f)
  }
}
