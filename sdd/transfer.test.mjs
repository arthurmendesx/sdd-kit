import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync,appendFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'

test('published handoff and stale revision rejection',{skip:process.platform==='win32'},()=>{
  const cwd=mkdtempSync(join(tmpdir(),'transfer-'))
  const cli=resolve('sdd/cli.mjs')
  const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:'pipe'}).trim()
  const run=(...args)=>execFileSync(process.execPath,[cli,...args],{cwd,encoding:'utf8',stdio:'pipe'})
  try {
    git('init','-b','main')
    git('config','user.name','Test fixture')
    git('config','user.email','fixture@example.invalid')
    git('init','--bare','remote.git')
    git('remote','add','origin','remote.git')
    git('config','--local','core.excludesFile',join(cwd,'fixture.ignore'))
    appendFileSync(join(cwd,'fixture.ignore'),'remote.git/\nfixture.ignore\n')
    run('new','cart')
    git('add','tasks')
    git('commit','-m','fixture')
    git('push','-u','origin','main')
    const head=git('rev-parse','HEAD')
    assert.ok(run('handoff','cart').includes(head))
    assert.ok(run('check','cart',head).includes(head))
    appendFileSync(join(cwd,'tasks/cart/prd.md'),'change')
    assert.throws(()=>run('handoff','cart'),/Dirty checkout/)
    git('commit','-am','change')
    assert.throws(()=>run('check','cart',head),/Stale revision/)
    assert.throws(()=>run('handoff','cart'),/Push and refresh/)
  } finally {rmSync(cwd,{recursive:true,force:true})}
})
