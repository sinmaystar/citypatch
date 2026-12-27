import {inline} from './inline.mjs'
import {icon} from './brand.mjs'
import {cityPath} from '../installation.mjs'
import {readCatalog} from '../locales.mjs'
import {languages,translator} from '../../src/engine/locale.js'

const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const style=`
:root{font:16px/1.6 system-ui,sans-serif;color:#143742;background:#f5f7f5}
body{max-width:41rem;margin:0 auto;padding:1.2rem clamp(1rem,4vw,2rem) 4rem;overflow-wrap:anywhere}
header{display:flex;align-items:center;justify-content:space-between;gap:1rem}
a{color:#006b6c;text-underline-offset:3px}header a{font-weight:660;text-decoration:none}
select{font:inherit;max-width:45%;min-height:44px;padding:.35rem;border:1px solid #678187;border-radius:8px;background:white;color:inherit}
h1{line-height:1.1;letter-spacing:-.02em;font-size:clamp(1.9rem,5vw,2.7rem);margin:2rem 0 1.4rem}
h2{margin:1.7rem 0 .4rem;font-size:1.15rem;line-height:1.42}
ol{padding:0;list-style:none;background:white;border-radius:12px}
li{position:relative;display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;padding:.8rem 1rem;border-bottom:1px solid #dfe9ea;gap:.25rem;min-height:28px}
li a{font-weight:620}li a:after{content:'';position:absolute;inset:0}
li span{color:#42616b;font-variant-numeric:tabular-nums}
code{display:block;font:14px/1.6 ui-monospace,monospace;background:#143742;color:#f5fbf8;border-radius:10px;padding:1rem;user-select:all}
footer{border-top:1px solid #cedadd;margin-top:2rem;color:#39535e;font-size:.9rem}`

export function archivePage({city,labels},home,{name,parts,sha256}){
  const catalog=readCatalog('src/client/locales')
  const tables={}
  for(const lang of languages){
    const t=translator('archive',catalog,lang)
    const keys=Object.keys(catalog.en).filter(k=>k.startsWith('archive.')||k==='language')
    tables[lang]=Object.fromEntries(keys.map(key=>[
      key,key==='archive.bytes'?catalog[lang][key]:t(key,{city:labels.tables[lang].title,name})
    ]))
  }
  const t=translator('archive',tables,'en')
  const copy=(tag,key)=>'<'+tag+' data-copy="archive.'+key+'">'+escape(t('archive.'+key))+'</'+tag+'>'
  const help=languages.slice(1).map(code=>'<p lang="'+code+'">'+escape(tables[code]['archive.guide'])+'</p>')
  return [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    icon,
    '<title>CityPatch · '+escape(t('archive.title'))+'</title><style>'+style+'</style></head><body>',
    '<header><a rel="home" href="'+cityPath(city.id,home)+'">← '+copy('span','return')+'</a></header>',
    '<main>',copy('h1','title'),copy('p','guide'),'<noscript>'+help.join('')+'</noscript>',
    copy('h2','parts'),'<ol>',
    ...parts.map(p=>'<li><a href="/'+p.url+'" download="'+p.name+'">'+p.name+'</a><span data-copy="archive.bytes" data-bytes="'+p.size+'">'+escape(t('archive.bytes',{size:p.size}))+'</span></li>'),
    '</ol>',copy('h2','join'),
    '<p>macOS / Linux</p><code>cat survey-*.bin &gt; '+name+'</code>',
    '<p>Windows (cmd)</p><code>copy /b '+parts.map(p=>p.name).join('+')+' '+name+'</code>',
    copy('h2','verify'),'<code>'+sha256+'</code></main>',
    '<footer><p>© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a></p>',
    copy('p','license'),'</footer>',
    '<script type="application/json" id="labels">'+JSON.stringify(tables).replaceAll('<','\\u003c')+'</script>',
    inline('src/client/map-files.js'),'</body></html>'
  ].join('\n')
}
