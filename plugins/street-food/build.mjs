export function check({sites,config}){
  if(!sites.length)throw Error('Street food needs at least one counter')
  for(const {id,menu} of sites){
    if(new Set(menu.map(item=>item.id)).size!==menu.length)throw Error('Duplicate dish ID at '+id)
    if(!menu.some(item=>item.price<=config.gift))throw Error('No affordable first dish at '+id)
  }
}

export function checkLayout({space,sites}){
  for(const {id,x,z} of sites){
    const y=space.height(x,z)
    if(!Number.isFinite(y)||space.move({x,y,z},0,0,.4,1.84,.18))throw Error('Blocked counter approach at '+id)
  }
}
