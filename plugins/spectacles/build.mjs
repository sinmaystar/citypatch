import assert from 'node:assert/strict'

export function select({config,enabled,omit}){
  for(const [i,show] of (config.waits??[]).entries()){
    if(!show.hintRequires)continue
    if(!show.desktopHint)throw Error('waits/'+i+'/hintRequires — missing desktopHint')
    if(!enabled(show.hintRequires))omit(show,'desktopHint')
    omit(show,'hintRequires')
  }
}

export function check({config,sites,layers}){
  assert(config.waits||config.desk,'/config — configure at least one show or lighting desk')
  const markers=new Set(sites.map(site=>site.id))
  const bound=new Set()
  function site(id,where){
    assert(markers.has(id),where+' — missing arrival marker '+id+' in /sites')
    assert(!bound.has(id),where+' — repeated arrival marker '+id)
    bound.add(id)
  }
  for(const [i,show] of (config.waits??[]).entries()){
    const where='/config/waits/'+i
    site(show.site,where+'/site')
    assert(show.prompt.split('{time}').length===2,where+'/prompt — include {time} exactly once')
    if('halfWidth' in show.audience){
      assert(layers.has('show-rigs'),where+'/audience — quay audience requires the show-rigs scenery layer')
    }else{
      assert(show.audience.inner<show.audience.outer,where+'/audience — outer radius must exceed inner radius')
    }
    const {pitch,y,maxPitch}=show.aim
    assert(pitch==null?y!=null&&maxPitch!=null:y==null&&maxPitch==null,where+'/aim — set either pitch or both y and maxPitch')
    assert(!show.rig||layers.has('show-rigs'),where+'/rig — venue effects require the show-rigs scenery layer')
    assert(!show.sound||show.rig,where+'/sound — spatial sound requires a venue effect rig')
    assert((show.fadeIn??0)+(show.fadeOut??0)<show.duration,where+'/duration — fades must leave time for the performance')
    assert(!show.photoWindow||show.photoWindow[0]+show.photoWindow[1]<show.duration,where+'/photoWindow — photo margins must leave a usable interval')
    assert(show.leadIn<show.duration,where+'/leadIn — arrival must be before the show ends')
    for(const [i,slot] of show.slots.entries()){
      const end=slot.hour+show.duration/3600
      const next=show.slots[i+1]?.hour??24
      assert(end<=next,where+'/slots/'+i+' — show slots must be in order, finish before midnight and never overlap')
    }
  }
  const rigs=(config.waits??[]).map(show=>show.rig).filter(Boolean)
  assert(new Set(rigs).size===rigs.length,'/config/waits — duplicate venue effect rig')
  if(config.showtime){
    const {site,slot,offset}=config.showtime
    const show=config.waits?.find(show=>show.site===site)
    assert(show?.slots[slot],'/config/showtime — reference a configured show site and slot index')
    assert(offset<show.duration,'/config/showtime/offset — preset must land within the show')
  }
  if(config.desk){
    site(config.desk.site,'/config/desk/site')
    assert(layers.has('show-rigs'),'/config/desk — the lighting desk requires the show-rigs scenery layer')
  }
  for(const id of markers)assert(bound.has(id),'/sites — unused arrival marker '+id)
}
