// Read-only observers for the isolated local Wrangler CLI. Record origins,
// never request headers, bodies, API keys or query strings. Native workerd
// sockets are outside the scope of the Node diagnostics channels.
import {subscribe} from 'node:diagnostics_channel'
import {appendFileSync} from 'node:fs'

const log=entry=>appendFileSync(process.env.CITYPATCH_NETWORK_LOG,JSON.stringify(entry)+'\n')
log({event:'watch',pid:process.pid})
subscribe('net.client.socket',({socket})=>{
  socket.once('connect',()=>{
    if(socket.remoteAddress)log({event:'connect',address:socket.remoteAddress,port:socket.remotePort})
  })
})
subscribe('undici:request:create',({request})=>{
  log({event:'request',origin:new URL(request.origin).origin,method:request.method})
})
subscribe('http.client.request.start',({request})=>{
  log({event:'http',hostname:request.host,method:request.method})
})
