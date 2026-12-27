import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,realpathSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {digest} from '../../tools/build/site.mjs'

test('interrupted launch recovers only its own dead scratch and never passes as proof',async t=>{
  const cwd=process.cwd()
  const base=realpathSync(mkdtempSync(join(tmpdir(),'citypatch-interrupted-')))
  t.after(()=>{process.chdir(cwd);rmSync(base,{recursive:true,force:true})})
  process.chdir(base)
  const {folder,write,cleanup,retired,identify}=await import('../../tools/verification/session.mjs')
  assert.throws(()=>folder('../run'))
  const id='test-run'
  const dir=folder(id)
  mkdirSync(dir,{recursive:true})
  const scratch=join(dir,'.scratch'), marker=join(scratch,'owner')
  const file=join(dir,'session.json'),diagnosis=join(dir,'startup.txt')
  writeFileSync(diagnosis,'preserve me')
  const pid=Number(execFileSync(process.execPath,['-p','process.pid']))
  const session={id,owner:'probe',checkout:digest(base),state:'building',pid}
  write(file,{...session,checkout:digest(cwd)})
  await assert.rejects(()=>cleanup(id),/Wrong worktree/)
  write(file,{...session,pid:process.pid})
  await assert.rejects(()=>cleanup(id),/Wait for launch/)
  await assert.rejects(()=>identify(id),/not live/)
  write(file,{...session,builder:process.pid})
  await assert.rejects(()=>cleanup(id),/Build process still present/)
  write(file,session)
  symlinkSync(dir,scratch,'dir')
  await assert.rejects(()=>cleanup(id),/original scratch/)
  rmSync(scratch)
  mkdirSync(scratch)
  writeFileSync(marker,'not ours')
  await assert.rejects(()=>cleanup(id),/Wrong scratch owner/)
  writeFileSync(marker,session.owner)
  await cleanup(id)
  await cleanup(id)
  assert(!existsSync(scratch))
  assert.equal(readFileSync(diagnosis,'utf8'),'preserve me')
  assert.equal(JSON.parse(readFileSync(file)).interrupted,'building')
  assert.throws(()=>retired(id),/Diagnosis only/)
})
