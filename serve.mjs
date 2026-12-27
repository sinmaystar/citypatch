// Localhost only. Never expose the checkout or the QA build by default.
import {createServer} from 'node:http'
import {stat,readFile,realpath} from 'node:fs/promises'
import {createReadStream} from 'node:fs'
import {pathToFileURL, fileURLToPath} from 'node:url'
import {join,resolve} from 'node:path'
import {once} from 'node:events'
import {releaseMetadata} from './tools/build/check.mjs'
import {digest} from './tools/build/site.mjs'

const root=fileURLToPath(new URL('.',import.meta.url))
const types={
  html:'text/html;charset=utf-8',png:'image/png',jpg:'image/jpeg',webp:'image/webp',
  mp4:'video/mp4',js:'text/javascript;charset=utf-8',gz:'application/gzip',
  bin:'application/octet-stream',mp3:'audio/mpeg',glb:'model/gltf-binary',zip:'application/zip',json:'application/json',
  css:'text/css;charset=utf-8',svg:'image/svg+xml',txt:'text/plain;charset=utf-8'
}
async function inventory(directory,studioInfo){
  const {record:{channel,hashes},pages}=releaseMetadata(await readFile(join(directory,'release.json')))
  if(studioInfo&&channel!=='studio')throw Error('The studio endpoint requires a studio build')
  const manifest=await readFile(join(directory,'manifest.json'))
  if(digest(manifest)!==hashes['manifest.json'])throw Error('Stale asset manifest')
  const routes=new Set(['manifest.json','release.json'])
  for(const [,page] of pages){
    routes.add(page)
    const data=page.replace(/index[.]html$/,'survey.html')
    if(Object.hasOwn(hashes,data))routes.add(data)
  }
  if(studioInfo)routes.add('plan.html')
  return {channel,routes,assets:JSON.parse(manifest)}
}

export async function serve({
  port=0,
  directory=join(root,'dist'),
  studioInfo,
  headers={}
}={}) {
  directory=await realpath(directory)
  await stat(join(directory,'index.html'))
  let {channel,assets,routes}=await inventory(directory,studioInfo)
  const localOnly=channel==='private'||channel==='studio'
  const server=createServer(async (req,res)=>{
    const stop=status=>{res.writeHead(status);res.end()}
    if(!['GET','HEAD'].includes(req.method))return stop(405)
    if(localOnly){
      const origin='127.0.0.1:'+server.address().port
      if(req.headers.host!==origin||req.headers.origin&&req.headers.origin!=='http://'+origin)return stop(403)
      if(req.headers['sec-fetch-site']==='cross-site'&&req.headers['sec-fetch-mode']!=='navigate')return stop(403)
      res.setHeader('Cross-Origin-Resource-Policy','same-origin')
      res.setHeader('Referrer-Policy','no-referrer')
    }
    let path=(req.url||'').split('?')[0].replace(/^\//,'')
    if(studioInfo&&path==='_studio.json'){
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
      return res.end(JSON.stringify(studioInfo()))
    }
    if(!path)path='index.html'
    if(/^[a-z][a-z0-9-]*\/?$/.test(path)&&routes.has(path.split('/')[0]+'/index.html')){
      if(!path.endsWith('/')){res.writeHead(308,{Location:'/'+path+'/'});return res.end()}
      path+='index.html'
    }
    try{
      let file,longCache=false
      if(routes.has(path)){
        file=join(directory,path)
      }else if(/^assets\/[A-Za-z0-9_][A-Za-z0-9_.-]+$/.test(path)&&Object.hasOwn(assets,path)){
        file=join(directory,path)
        longCache=true
      }else return stop(404)
      if(await realpath(file)!==file)return stop(404)
      const info=await stat(file)
      if(!info.isFile())return stop(404)
      const {size}=info
      const fields={
        'Content-Type':types[path.split('.').pop()]||'application/octet-stream',
        'Cache-Control':longCache&&!localOnly?'public,max-age=31536000,immutable':'no-store',
        'X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes',...headers
      }
      let start=0,end=size-1
      const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
      if(range){
        start=Number(range[1])
        if(range[2])end=Math.min(end,Number(range[2]))
        if(start>end){res.setHeader('Content-Range','bytes */'+size);return stop(416)}
        fields['Content-Range']='bytes '+start+'-'+end+'/'+size
      }
      res.writeHead(range?206:200,{...fields,'Content-Length':end-start+1})
      if(req.method==='HEAD'||size===0)return res.end()
      const body=createReadStream(file,{start,end})
      res.on('close',()=>body.destroy())
      body.on('error',()=>res.destroy()).pipe(res)
    }catch{if(!res.headersSent)stop(404);else res.destroy()}
  })
  server.listen(port,'127.0.0.1')
  await once(server,'listening')
  return {
    url:'http://127.0.0.1:'+server.address().port+'/',
    async refresh(){
      if(!studioInfo)throw Error('Only the local studio refreshes in place')
      const next=await inventory(directory,studioInfo)
      assets=next.assets
      routes=next.routes
    },
    async close(){
      if(!server.listening)return
      const stopped=once(server,'close')
      server.close()
      server.closeAllConnections()
      await stopped
    }
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const test=process.argv.includes('--webtest')
  const privateMode=process.argv.includes('--private')
  const directory=join(root,privateMode?'test/output/private':test?'test/output/qa':'dist')
  try{
    for(const flag of process.argv.slice(2))if(!['--webtest','--private'].includes(flag))throw Error('Unknown preview option '+flag)
    const app=await serve({port:Number(process.env.PORT??(privateMode?4181:test?4193:4179)),directory})
    console.log('CITYPATCH '+app.url)
    for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>app.close())
  }catch(error){
    console.error(error.code==='ENOENT'?'No build. Run '+(test?'node build.mjs --web --test':'npm run build:web')+' first.':error.message)
    process.exitCode=1
  }
}
