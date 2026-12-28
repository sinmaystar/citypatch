import {inflate} from '../archive.js'
import {Survey} from './data.js'

// Both the standard and specialised renderers receive the same network or
// embedded payload. Art-specific overrides run after the raster is attached.
export async function loadSurvey(description,create){
  const bytes=new Uint8Array(await inflate(description.url,description.decodedBytes))
  if(create)return create(bytes,description)
  const data=new Survey(bytes,description)
  data.readVectors(bytes)
  return data
}
