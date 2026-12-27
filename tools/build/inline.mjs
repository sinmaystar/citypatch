import {buildSync} from 'esbuild'
import {checkDependencies} from './dependencies.mjs'

export function inline(entry){
  const result=buildSync({
    entryPoints:[entry],bundle:true,metafile:true,minify:true,
    target:'es2022',write:false,format:'iife',legalComments:'none'
  })
  checkDependencies(result.metafile.inputs)
  const code=result.outputFiles[0].text
  if(code.length>12000)throw Error('Keep initial navigation independent of the renderer')
  return '<script>'+code.replaceAll(/<\/script/ig,'<\\/script')+'</script>'
}
