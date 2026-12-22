import test from 'node:test'
import assert from 'node:assert/strict'
import {waves,run} from './cli.mjs'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const job=(id,p,...depends)=>({id,paths:[p],depends})
test('disjoint scopes run together, nested paths wait',()=>{
  assert.deepEqual(waves([job('a','src'),job('b','src/a'),job('c','src2'),job('d','docs','b')]),[['a','c'],['b'],['d']])
})
test('invalid graph',()=>{
  assert.throws(()=>waves([job('a','x','a')]),/Cycle/)
  assert.throws(()=>waves([job('a','x','b')]),/missing/)
})
test('draft and coverage',()=>{
  const cwd=process.cwd(), temp=mkdtempSync(join(tmpdir(),'sdd-test-'))
  try {
    process.chdir(temp)
    assert.throws(()=>run('new','../bad'))
    run('new','cart')
    rmSync('tasks/cart/review.md')
    run('status')
    assert.throws(()=>run('new','cart'))
    writeFileSync('tasks/cart/qa.md','AC-2')
    assert.throws(()=>run('plan','cart'),/AC mismatch/)
  } finally { process.chdir(cwd); rmSync(temp,{recursive:true}) }
})
