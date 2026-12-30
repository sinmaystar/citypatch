import {box,point} from '../passage/stairs.js'

const bronze=0x67442e,iron=0x263138,silver=0xc1c2bd
function board(k,signs,f,t,roof,front,back,c=0){
  const width=4.01
  box(k.rail,iron,f,t,c,roof-.541,width+.11,.812,.16)
  for(const side of [-1,1])box(k.rail,silver,f,t,c+side*1.36,roof-.09,.034,.18,.045)
  for(const [side,[ref,arrow]] of [[1,front],[-1,back]]){
    signs?.sign(f,t-.083*side,roof-.54,width,ref,arrow,side,c)
  }
}

function ticketHall(k,hall,open,signs){
  const {station:f,base,roof,barrier:t}=hall
  const w=14.09
  box(k.rail,0x28292a,f,t+.59,0,base+1.642,w,3.284,.129)
  box(k.rail,0x6a7779,f,t+.46,0,base+1.643,w,2.158,.209)
  box(k.rail,0x9f2026,f,t+.333,0,base+2.842,w,.41,.122)
  if(!open){
    for(let j=0;j<29;j++){
      box(k.rail,0x53575a,f,t+.05,0,base+.07+.091*j,w,.033,.132)
    }
    return
  }
  for(let i=-3;i<=3;i++){
    const c=i*1.176
    box(k.rail,0x49565c,f,t+.55,c,base+.511,.247,1.022,1.084)
    box(k.rail,silver,f,t+.55,c,base+.913,.26,.147,1.1)
    box(k.rail,iron,f,t+.134,c,base+1.009,.182,.105,.25)
    box(k.light,0x89f7c7,f,t+.133,c,base+1.064,.093,.009,.134)
    box(k.light,i===3?0xff473a:0x88ec8a,f,t,c,base+.631,.158,.064,.034)
    if(i<3)box(k.rail,0x29565c,f,t+.28,c+.588,base+.72,.988,1.169,.04)
  }
  for(const side of [-1,1]){
    const c=side*5.33
    box(k.rail,0x626663,f,t+.169,c,base+1.288,3.501,2.58,.375)
    box(k.rail,0x203a44,f,t-.041,c,base+1.677,3.366,1.171,.073)
    box(k.rail,bronze,f,t-.115,c,base+1.045,3.433,.086,.214)
    for(const s of [-1,1])box(k.rail,silver,f,t-.103,c+.61*s,base+1.679,.052,1.227,.089)
  }
  board(k,signs,f,t-2.136,roof,['in',0],['square',0])
}

export function concourse(hall,k,signs,open){
  const {tracks,station,roof,base}=hall
  ticketHall(k,hall,open,signs)
  board(k,signs,station,8.5,roof,['metro',0],['A1',-1],2.11)
  board(k,signs,station,8.5,roof,['in',0],['D1',1],-2.11)
  board(k,signs,tracks[1],14,roof,['square',0],['A2',0])
  board(k,signs,tracks[2],4.8,roof,['A1',-1],['A2',0])
  board(k,signs,tracks[3],6,roof,['metro',0],['A1',1])
  board(k,signs,tracks[3],16,roof,['metro',1],['A1',0])
  board(k,signs,tracks[3],32,roof,['D1',0],['metro',-1])
  board(k,signs,tracks[3],tracks[3].len-6,roof,['D1',-1],['metro',0])
  board(k,signs,tracks[4],4.5,roof,['D2',0],['D1',1])
  board(k,signs,tracks[5],25,roof,['D2',0],['square',0])
  // Facing south from the central stairs, A2 is on the right.
  board(k,signs,tracks[7],7.44,roof,['metro',-1],['A1',0],-2.11)
  board(k,signs,tracks[7],7.44,roof,['A2',1],['A1',0],2.11)
  board(k,signs,tracks[8],7.44,roof,['D2',-1],['D1',0],-2.11)
  board(k,signs,tracks[8],7.44,roof,['metro',1],['D1',0],2.11)
  for(const {t,c} of hall.pillars){
    const p=y=>point(station,t,c,base+y)
    k.rail.rod(0x6b5c50,p(0),p(.185),.525,.495,12)
    k.rail.rod(0xafa695,p(.185),p(3.124),.45,.45,12)
    k.rail.rod(bronze,p(3.118),p(3.441),.53,.613,12)
    k.light.rod(0xffe1b7,p(3.171),p(3.207),.564,.569,12)
  }
}
