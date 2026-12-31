import {court} from './court.js'
import {garden,gardenDeck} from './garden.js'
import {islands,plaza,passers} from './apron.js'
import {services} from './services.js'
import {eaves} from './hips.js'
import {contains} from '../../../src/engine/survey/data.js'
import {footprints,openings} from './footprint.js'
import {basement,street,terrace,roof,rim,circulation,deck,runAt} from './decks.js'
import {apron,envelope,promenade} from './arcades.js'

const {cos,sin,max,min}=Math

function land(x,z,y){
  if(x>=1248&&x<=1376&&z>=4720&&z<=4800)return min(y,basement-.55)
  return y
}

function reserve(x,z){
  return x>=1232&&x<=1420&&z>=4651&&z<=4877
}

export function installJoy(data){
  const site={...footprints(data),...islands(data),floors:[],rails:[],runs:[],pavilions:[],stores:[]}
  site.walls=rim(site.ring)
  site.doors=openings(site.walls)
  for(const f of site.doors){
    f.c=cos(f.angle)
    f.s=sin(f.angle)
  }
  envelope(data,site)
  circulation(data,site)
  site.roofs=eaves(data)
  site.services=services(data,site)
  const visitors=garden(data,site)
  const guests=court(data,site)
  site.decks=[...site.floors,site.top,site.garden,site.dome]
  const tiles=new Map([[data.tile(1324,4776).id,site]])
  function surface(x,z,upTo,y){
    if(x<1232||x>1417||z<4649||z>4877)return y
    y=plaza(data,x,z,upTo,y)
    if(upTo>street-2&&y<street)for(const door of site.doors){
      const h=apron(door,x,z)
      if(h!=null)y=max(y,h)
    }
    const base=deck(site,x,z,upTo,y)
    const top=gardenDeck(site,x,z,base)
    return top<=upTo?top:base
  }
  function indoors({x,y,z}){
    if(y<basement-.5||y>roof-.46||!reserve(x,z))return false
    if(y<street-.5)return contains(site.floors[0].slab,x,z)
    if(y<terrace-.5)return contains(site.floors[2].slab,x,z)||contains(site.floors[1].slab,x,z)||
      contains(site.dome.slab,x,z)
    return contains(site.top.slab,x,z)||contains(site.garden.slab,x,z)||contains(site.dome.slab,x,z)
  }
  const match=p=>runAt(site,p)
  return data.joy={...guests,site,tiles,land,surface,trees:site.trees,paths:[...promenade(data,site),...passers(data),...visitors],reserve,indoors,stairs:match,runAt:match}
}
