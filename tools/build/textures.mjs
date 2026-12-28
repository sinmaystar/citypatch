import {readFileSync} from 'node:fs'
import {basename} from 'node:path'
import sharp from 'sharp'

// Device choice happens before decoding the texture. This avoids holding a
// full-resolution image, a resizing canvas and a WebGL copy simultaneously.
// Only images explicitly used as 3D textures get a second edition.
export async function texture(file,output){
  const bytes=readFileSync(file),name=basename(file)
  const webp=name.endsWith('.webp')
  if(!output)return 'data:image/'+(webp?'webp':'jpeg')+';base64,'+bytes.toString('base64')
  const full='/'+output.asset(name,bytes)
  const image=sharp(bytes)
  const {width,height}=await image.metadata()
  if(width*height<=512**2)return full
  const scale=Math.max(width,height)>4096?3:2
  const reduced=image.resize(Math.round(width/scale),Math.round(height/scale),{fit:'fill'})
  const small=await (webp?reduced.webp({quality:88,alphaQuality:95}):
    reduced.jpeg({quality:87,chromaSubsampling:'4:4:4'})).toBuffer()
  return [full,'/'+output.asset('small-'+name,small)]
}

export function textureImports(output){
  return {name:'texture-variants',setup(builder){
    builder.onLoad({filter:/\.(jpg|webp)$/},async({path,suffix})=>{
      if(suffix!=='?texture')return
      return {loader:'js',contents:'export default '+JSON.stringify(await texture(path,output))}
    })
  }}
}
