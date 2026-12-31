// Chart coordinates use two canvas pixels per CSS pixel. Pin centres can
// merge as a group grows, so run another pass after moving a centroid.
const gap=52

function compact(list){
  const groups=[]
  for(const p of list){
    let nearest,distance=gap*gap
    for(const g of groups){
      const d=(g.x-p.x)**2+(g.y-p.y)**2
      if(d<distance){nearest=g;distance=d}
    }
    if(!nearest){groups.push(p);continue}
    const n=nearest.count+p.count
    nearest.x+=(p.x-nearest.x)*p.count/n
    nearest.y+=(p.y-nearest.y)*p.count/n
    nearest.count=n
    nearest.row=null
  }
  return groups.length===list.length?groups:compact(groups)
}

function free(boxes,x,y,w,h){
  return !boxes.some(([a,b,c,d])=>x+w>a&&x<a+c&&y+h>b&&y<b+d)
}

export function pinLabel(x,y,width,w,h,boxes){
  const left=Math.max(5,Math.min(w-5-width,x-width/2))
  const above=y-63,below=y+19
  let top=y>82?above:below
  if(boxes){
    if(x<0||x>w||y<0||y>h)return
    const fits=v=>v>=0&&v+44<h&&free(boxes,left,v,width,44)
    if(!fits(top)){
      top=top===above?below:above
      if(!fits(top))return
    }
  }
  return [left,top,width,44]
}

export function groupPins(pins,focus,{player,w,h,boxes,detail}){
  const chosen=[],others=[]
  for(const {row,x,y} of pins){
    if(x<0||x>w||y<0||y>h)continue
    if(row===focus)chosen.push({row,x,y,r:16})
    else others.push({row,x,y,count:1})
  }
  const groups=detail?others:compact(others)
  const fixed=[{x:player[0],y:player[1],r:20},...chosen]
  const fits=(x,y,r)=>x>=r&&x<=w-r&&y>=r&&y<=h-r&&free(boxes,x-r,y-r,2*r,2*r)&&
    !fixed.some(p=>(x-p.x)**2+(y-p.y)**2<(r+p.r+4)**2)
  const move=[]
  for(const g of groups){
    g.r=g.row?detail?15:9:23
    if(fits(g.x,g.y,g.r))fixed.push(g)
    else move.push(g)
  }
  // Keep unobstructed pins still. Tethers lead to their exact coordinates
  // even at street level, where several activities can share a doorway.
  for(const g of move){
    search:for(let radius=12;radius<=132;radius+=12){
      for(let i=0;i<16;i++){
        const angle=i*Math.PI/8
        const x=g.x+radius*Math.cos(angle),y=g.y+radius*Math.sin(angle)
        if(!fits(x,y,g.r))continue
        g.anchor=[g.x,g.y]
        g.x=x
        g.y=y
        fixed.push(g)
        break search
      }
    }
  }
  return groups.concat(chosen)
}

export function pickPin(pins,x,y){
  let nearest,distance=33**2
  for(const p of pins){
    const d=(p.x-x)**2+(p.y-y)**2
    if(d<distance){nearest=p;distance=d}
  }
  return nearest
}
