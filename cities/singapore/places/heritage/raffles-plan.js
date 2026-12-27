// Public side of the Raffles precinct. Coordinates in metres, looking
// from Beach Road towards the entrance. +u goes towards Seah Street.
import {t} from '../messages.js'
const {cos,sin}=Math
export const hotelAxis=.976
const c=cos(hotelAxis),s=sin(hotelAxis)
const X=-3040.499417965,Z=-2174.80863243
export const hotelOrigin=[X,Z,2,c,s]
export const hotelPoint=(u,b)=>({x:X+u*c+b*s,z:Z-u*s+b*c})
export const hotelLocal=(x,z)=>({u:(x-X)*c-(z-Z)*s,b:(x-X)*s+(z-Z)*c})
// Only the public atrium, below its first gallery. Ignore flyovers and the
// veranda outside the doors even when their map position is close.
export function inLobby({x,y,z}){
 if(y<2.2||y>5.6||Math.abs(x-X)>36||Math.abs(z-Z)>36)return false
 const {u,b}=hotelLocal(x,z)
 return Math.abs(u)<8.3&&b< -5.98&&b> -25.5
}
export const forecourt={osm:'raffles',name:t('places.rafflesForecourt'),ref:'R',slots:[]}
for(const side of [-1,1])for(let j=0;j<3;j++){
 const id=forecourt.slots.length+1
 const [model,paint]=[[],['e200',0x111519],[],['alphard',0xeae8df],[],['es',0x1c212a],['bmw3',0x363b40]][id]
 forecourt.slots.push({...hotelPoint(15.652*side,10.173+j*5.692),y:2.144,
   yaw:-hotelAxis+(side>0?Math.PI:0),width:2.416,length:5.692,id,lot:forecourt,model,paint})
}

