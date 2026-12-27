// One set of dimensions for the authored deck, stairs, cover and initial targets.
export function structure(config,block){
    if(config.deck){
      const [width,length,depth]=config.deck
      block(0,0,width,length,-depth,0)
    }
    for(const row of config.obstacles??[])block(...row)
    for(const stairs of config.stairs??[]){
      const {x,z,width,length,run,rise,steps,rails}=stairs
      for(let i=0;i<=steps;i++){
        const start=i*run,end=i===steps?length:(i+1)*run
        if(end>start)block(x,z+(start+end)*.5,width,end-start,-8,-rise*i)
      }
      if(rails)for(const sign of [-1,1])block(
        x+(width+rails.width)*.5*sign,z+length*.5,rails.width,length,-8,rails.height)
    }
}

export function targetVolume({x,z,relay}){
  return [x,z,relay?2.61:1.06,relay?2.17:1.06,0,relay?2.26:1.14]
}

export function volume([x0,y0,z0],x,z,width,length,bottom,top){
  return [x0+x,z0+z,width*.5,length*.5,y0+bottom,y0+top,'metal']
}
