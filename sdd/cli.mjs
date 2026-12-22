import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const templates = {
  prd: '# Problem and audience\nTODO\n## Outcome, exclusions and assumptions\nTODO\n## AC-1\nTODO',
  techspec: '# Draft\n## Contracts, invariants and risks\nTODO\n## AC-1\nTODO\n## Rollout and rollback\nTODO',
  qa: '# Pending\n## AC-1\nSetup, action, expected, observed, evidence and result: TODO',
  review: '# Optional reviews\n## Spec\nPending\n## Code\nPending\n## Findings and resolution\n',
  handoff: '# Writer and base\nTODO\n## Decisions and next steps\nPending\n## Completed, blocked and next role\nTODO'
}
const read = path => readFileSync(path,'utf8')
const ensure = (ok,msg) => { if (!ok) throw Error(msg) }
const unique = xs => [...new Set(xs)]
const list = xs => Array.isArray(xs) && xs.every(x => typeof x==='string' && x.trim())
const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).trim()
const overlap = (a,b) => a.paths.some(x => b.paths.some(y =>
  (x+'/').toLowerCase().startsWith((y+'/').toLowerCase()) ||
  (y+'/').toLowerCase().startsWith((x+'/').toLowerCase())))

export function waves(jobs) {
  const done = new Set(), result = []
  while (done.size < jobs.length) {
    const wave = []
    for (const j of jobs) {
      if (!done.has(j.id) && j.depends.every(d=>done.has(d)) && !wave.some(k=>overlap(j,k))) wave.push(j)
    }
    ensure(wave.length,'Cycle or missing dependency')
    result.push(wave.map(j=>j.id))
    wave.forEach(j=>done.add(j.id))
  }
  return result
}

export function run(cmd='status', name, sha) {
  if (cmd==='status' && !name) {
    const names = existsSync('tasks') ? readdirSync('tasks',{withFileTypes:true}).filter(d=>d.isDirectory()) : []
    for (const d of names) run('status',d.name)
    if (!names.length) console.log('No features yet. Run node sdd/cli.mjs new <slug>')
    return
  }
  ensure(/^[a-z][a-z0-9-]*$/.test(name||''),'Expected feature slug')
  const dir='tasks/'+name, folder=dir+'/jobs'
  if (cmd==='new') {
    ensure(!existsSync(dir),'Feature exists')
    mkdirSync(folder,{recursive:true})
    for (const [key,value] of Object.entries(templates)) writeFileSync(dir+'/'+key+'.md',value+'\n')
    const job={id:'T1',objective:'TODO',writer:'TODO',paths:['src'],depends:[],criteria:['AC-1'],checks:['TODO'],state:'todo'}
    writeFileSync(folder+'/T1.json',JSON.stringify(job,null,2)+'\n')
    return
  }
  ensure(['plan','status','handoff','check'].includes(cmd),'Unknown command')
  const docs={}
  for (const key of Object.keys(templates)) {
    if (key==='review') continue
    docs[key]=read(dir+'/'+key+'.md')
    ensure(docs[key].trim(),'Empty '+key)
  }
  const ids = s => unique(s.match(/\bAC-[1-9]\d*\b/g)||[]).sort().join(',')
  const expected=ids(docs.prd)
  ensure(expected && [docs.qa,docs.techspec].every(s=>ids(s)===expected),'AC mismatch in '+name)
  const jobs=readdirSync(folder).filter(f=>f.endsWith('.json')).sort().map(f=>{
    const j=JSON.parse(read(folder+'/'+f))
    ensure(/^T[1-9]\d*$/.test(j.id) && f===j.id+'.json','Invalid ID '+f)
    ensure(list([j.objective,j.writer]) && list(j.depends) && ['paths','criteria','checks'].every(k=>list(j[k]) && j[k].length),'Incomplete '+f)
    ensure(j.paths.every(p=>p.split('/').every(s=>/^[\w.-]+$/.test(s) && !/^\.+$/.test(s))),'Unsafe scope '+f)
    ensure(j.criteria.every(c=>expected.split(',').includes(c)) && ['todo','active','blocked','done'].includes(j.state),'Invalid criterion or state '+f)
    return j
  })
  ensure(ids(jobs.flatMap(j=>j.criteria).join(' '))===expected,'Unassigned AC')
  const plan=waves(jobs)
  for(const j of jobs.filter(j=>['active','done'].includes(j.state))) {
    ensure(j.depends.every(id=>jobs.find(k=>k.id===id)?.state==='done'),'Unfinished dependency '+j.id)
    if(j.state==='active') ensure(!jobs.some(k=>k!==j && k.state==='active' && overlap(j,k)),'Concurrent edit '+j.id)
  }
  console.log(dir,plan.map(w=>w.join(' + ')).join(' -> '), jobs.map(j=>j.id+'='+j.state).join(' '))
  if (cmd==='status'||cmd==='plan') return
  ensure(!git('status','--porcelain'),'Dirty checkout')
  const head=git('rev-parse','HEAD')
  if(cmd==='check') ensure(head===sha,'Stale revision')
  const branch=git('branch','--show-current')
  if(cmd==='handoff') {
    ensure(branch && git('rev-parse','@{u}')===head,'Push and refresh upstream first')
    ensure(git('ls-remote','--exit-code','origin','refs/heads/'+branch).split(/\s/)[0]===head,'Remote changed')
  }
  console.log('Branch',branch||'(detached)','HEAD',head,'\n'+docs.handoff)
  for(const j of jobs.filter(j=>j.state!=='done')) console.log(JSON.stringify(j))
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try { run(...process.argv.slice(2)) } catch(e) { console.error(e.message); process.exitCode=1 }
}
