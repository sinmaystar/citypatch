// Offline atlas build inputs. CC0 texture scans from Poly Haven, see
// design/SG-STREETS.md for artists. The game never contacts an asset CDN.
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const scans=[
 ['palm_tree_bark','diff','38da1d987ea88af120cedd66ad7d2f26ea3351d23c061e7d22bebc37ed22d9ef'],
 ['fern_02','alpha','4d8c4d57373651e500f1a3b2071cd59d2d9cc031bc30ff73bc8a5d2b2c91571a'],
 ['fern_02','diff','a828a6e7b4c01c826911e2eac4b3afc7457dab7b3b392a31c681ed88b7d50029'],
 ['anthurium_botany_01','diff','7ef41c8fb14951c8fb74e9924a60ce6b2fc8c150b8f0c21e59af29b88df36762',2],
 ['island_tree_01','leaves_alpha','554272801b722756a02a32530ea12bae1a2a46fb72c1d294cd2751817ae5ea95'],
 ['island_tree_01','leaves_diff','f56d762a1507754752abf164cc12acbc1e87ce87fa609ac44b98a1b0037c89d8'],
 ['periwinkle_plant','diff','32d61084e6c07fa3ca8e03b35b347a12717f971efc90e8fe1185931ee2298c56'],
 ['periwinkle_plant','opacity','b8da8db432705c834e35bb6334f21ef420f6b1fdbe02695718a4030f34a9b0ff']
]
export async function specimens(){
 const dir=process.env.SCANS||join(tmpdir(),'citypatch-cc0')
 await mkdir(dir,{recursive:true})
 const data={}
 for(const [plant,kind,digest,size=1] of scans){
   const file=plant+'_'+kind+'_'+size+'k.jpg'
   let bytes=await readFile(join(dir,file)).catch(()=>null)
   if(!bytes){
     const channel=plant==='palm_tree_bark'?'Textures':'Models'
     const src='https://dl.polyhaven.org/file/ph-assets/'+channel+'/jpg/'+size+'k/'+plant+'/'+file
     const response=await fetch(src)
     if(!response.ok)throw new Error('Could not read '+src)
     bytes=Buffer.from(await response.arrayBuffer())
   }
   if(createHash('sha256').update(bytes).digest('hex')!==digest)throw new Error('Scan changed '+file)
   await writeFile(join(dir,file),bytes)
   data[plant]??={}
   data[plant][kind.endsWith('diff')?'color':'alpha']='data:image/jpeg;base64,'+bytes.toString('base64')
 }
 return data
}
