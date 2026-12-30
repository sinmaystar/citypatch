import {sharedBed} from '../railway/crossfall.js'
import {local} from './survey.js'

const {abs,min,max}=Math

// A stop on either side of the guideway must share its datum with the
// other side. Propagate the available climb from each portal first.
function ceiling(queue){
  for(let i=0;i<queue.length;i++){
    const p=queue[i]
    for(const {node,limit} of p.edges){
      if(!node.rapid||node.cap<=p.cap+limit)continue
      node.cap=p.cap+limit
      queue.push(node)
    }
  }
}

function stoppingLevel(site,tracks,queue){
  const stop=[]
  let cap=Infinity
  for(const f of site.rails){
    for(const p of tracks.get(f)){
      const [u,v]=local(site,p.x,p.z)
      if(abs(u)>site.w*.5+8||abs(v)>site.d*.5+1)continue
      cap=min(cap,p.cap)
      stop.push(p)
    }
  }
  const levels=stop.map(p=>p.y).sort((a,b)=>a-b)
  // Either main at Qinhanxincheng is surveyed at grade. Raise the bed
  // above the highest ground sample to keep both edges level and dry.
  const level=site.id===70?levels.at(-1)+.21:levels[levels.length>>1]
  site.datum=min(cap,level)
  for(const p of stop){
    p.stop=true
    p.cap=site.datum
    queue.push(p)
  }
}

function approach(p,line){
  if(p.end)return
  // Layer numbers describe ordering. A value of three on just one of
  // the two tracks at Linwan Lu should not add another six metres.
  const east=line===5&&p.x>9560&&p.z>3800
  let rise=east?12.16:min(p.lift,12.16)
  if(line===10&&p.z< -28920&&abs(p.x-14919)<23)rise=12.16
  if(line===14&&abs(p.x+8164)<85&&abs(p.z+15762)<85)rise=7.35
  if(line===14&&abs(p.x+13806)<60&&abs(p.z+19487)<23){
    // The last approach to the airport tunnel passes below Dizhang St.
    p.cap=p.land+.08
  }
  if(p.lift)p.y=p.land+rise
  // Keep the crossing above the banks. The terrain raster falls into
  // the Ba River below the middle of the bridge.
  if(line===3&&p.z< -6470&&p.z> -7240&&p.x>9020&&p.x<9420){
    p.y=max(p.y,398.77+.00183*(p.z+6620))
  }
}

function climb(nodes){
  const queue=nodes.slice()
  for(let i=0;i<queue.length;i++){
    const p=queue[i]
    for(const {node,limit} of p.edges){
      if(!node.rapid||node.y>=p.y-limit-.00001)continue
      const h=min(node.cap,p.y-limit)
      if(h<=node.y)continue
      node.y=h
      queue.push(node)
    }
  }
}

export function gradeTracks(data,decks,rails){
  const queue=[],nodes=[],tracks=new Map()
  for(const {f,points} of decks){
    if(f.rapid==null)continue
    tracks.set(f,points)
    for(const p of points){
      if(p.cap!=null)continue
      p.cap=p.end?p.land:Infinity
      approach(p,f.rapid)
      if(p.cap<Infinity)queue.push(p)
      nodes.push(p)
    }
  }
  ceiling(queue)
  queue.length=0
  for(const q of data.overhead.sites)if(q.line>=0)stoppingLevel(q,tracks,queue)
  ceiling(queue)
  // Span tags often step up a full layer at a single joint. Begin
  // climbing on the preceding span instead, respecting both fixed ends.
  for(const p of nodes)p.y=p.stop?p.cap:min(p.y,p.cap)
  climb(nodes)
  const movable=nodes.filter(p=>!p.end&&!p.stop&&p.edges.length>1)
  for(let pass=0;pass<24;pass++){
    for(const p of movable){
      let sum=0,weight=0
      for(const {node,limit} of p.edges){
        sum+=node.y/limit
        weight+=1/limit
      }
      p.next=min(p.cap,max(p.land,.3*p.y+.7*sum/weight))
    }
    for(const p of movable)p.y=p.next
  }
  sharedBed(decks,rails)
  climb(nodes)
}
