import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {constants,cpSync,existsSync,mkdirSync,readdirSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

export const source=fileURLToPath(new URL('../../',import.meta.url))
export const env={...process.env}
for(const name of ['CITYPATCH_CITIES','CITYPATCH_BUILD_DIR','CITYPATCH_GRAPH_DIR','CITYPATCH_EXPECT_RELEASE',
  'INIT_CWD','GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_COMMON_DIR','GIT_OBJECT_DIRECTORY'])delete env[name]
const git=(...args)=>execFileSync('git',args,{cwd:source,env,encoding:'utf8'}).trim()
export const revision=git('rev-parse','HEAD')

export function exportCity(game,city){
  assert(/^[a-z][a-z0-9-]{0,47}$/.test(city))
  const entries=git('ls-tree','--name-only',revision).split('\n').filter(name=>name!=='cities')
  const archive=game+'.tar'
  git('archive','--output',archive,revision,...entries,'cities/'+city)
  mkdirSync(game)
  execFileSync('tar',['-xf',archive,'-C',game])
  rmSync(archive)
  cpSync(join(source,'node_modules'),join(game,'node_modules'),{
    recursive:true,mode:constants.COPYFILE_FICLONE,verbatimSymlinks:true
  })
  assert.deepEqual(readdirSync(join(game,'cities')),[city])
  assert.equal(existsSync(join(game,'geo')),false)
}
